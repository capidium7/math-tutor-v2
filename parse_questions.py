import os
import json
import asyncio
from pydantic import BaseModel, Field
from typing import List, Optional
from tqdm.asyncio import tqdm
from bs4 import BeautifulSoup, NavigableString

# --- NEW GOOGLE GEN AI SDK (v1.0+) ---
from google import genai
from google.genai import types

# ==========================================
# 1. CONFIGURATION
# ==========================================
API_KEYS = [
    "AIzaSyBCSNevZMC7VkgUTRX1f4tqbvzdom6gFUo",
    "AIzaSyDDBgL9kL-xJCXKxHAqRM1iGy9ZbTUt-r4",
    "AIzaSyBu04D7SUfcv2F5PUHz89GbeIwJYB8i8cc"
]

MODEL_ID = "gemini-2.5-pro"

BASE_DIR = "math_atlas"
RAW_DIR = os.path.join(BASE_DIR, "raw_questions")
PARSED_DIR = os.path.join(BASE_DIR, "parsed_questions")
IMAGES_DIR = os.path.join(BASE_DIR, "images")

# Concurrency Limit
CONCURRENCY_LIMIT = 5

# API Key rotation state
current_api_key_index = 0
api_key_lock = asyncio.Lock()

def get_client():
    """Get a client with the current API key."""
    return genai.Client(api_key=API_KEYS[current_api_key_index])

async def rotate_api_key():
    """Rotate to the next API key."""
    global current_api_key_index
    async with api_key_lock:
        current_api_key_index = (current_api_key_index + 1) % len(API_KEYS)
        print(f"🔄 Rotating to API key #{current_api_key_index + 1}/{len(API_KEYS)}")
        return current_api_key_index

# ==========================================
# 2. DATA SCHEMAS
# ==========================================
class ParsedQuestion(BaseModel):
    question_html: str = Field(..., description="Question text with LaTeX.")
    solutions: List[str] = Field(..., description="List of distinct solution methods. Each method should be a separate HTML string (keep <p>, <strong>, etc.).")
    options: List[str] = Field(..., description="List of options A-E, remove the indexing characters of A-E from the option string.")
    correct_option: Optional[str] = Field(None, description="The correct option letter.")

# ==========================================
# 3. HELPER FUNCTIONS
# ==========================================
def preprocess_math_tags(html_content):
    """Remove problem title headers and clean up HTML."""
    soup = BeautifulSoup(html_content, 'html.parser')
    
    # Remove h1 headers containing "AMC" and "Problem"
    for h1 in soup.find_all('h1'):
        text = h1.get_text()
        if 'AMC' in text and 'Problem' in text:
            parent = h1.parent
            h1.decompose()
            if parent and len(list(parent.children)) == 0:
                parent.decompose()
    
    return str(soup)

def clean_html_content(html):
    """Clean up HTML content."""
    soup = BeautifulSoup(html, 'html.parser')
    
    # Remove h1 headers with AMC/Problem
    for h1 in soup.find_all('h1'):
        if 'AMC' in h1.get_text() and 'Problem' in h1.get_text():
            h1.decompose()
    
    return str(soup)

def clean_option(option_text):
    """Remove option letters (A), (B), etc. from the beginning."""
    import re
    cleaned = re.sub(r'^\s*\([A-E]\)\s*', '', option_text)
    cleaned = re.sub(r'^\s*[A-E]\.\s*', '', cleaned)
    cleaned = re.sub(r'^\s*[A-E]\)\s*', '', cleaned)
    return cleaned.strip()


# ==========================================
# 4. PROCESSING LOGIC
# ==========================================
async def parse_question(sem, raw_file, progress_file):
    """Parse a single question from raw HTML."""
    with open(raw_file, 'r') as f:
        raw_data = json.load(f)
    
    q_id = raw_data['id']
    year = raw_data['year']
    num = raw_data['number']
    
    output_path = os.path.join(PARSED_DIR, f"{q_id}.json")
    
    # Skip if already successfully parsed
    if os.path.exists(output_path):
        try:
            with open(output_path, 'r') as f:
                existing = json.load(f)
                # Validate it has required fields
                if 'question_html' in existing and 'solutions' in existing:
                    return {'status': 'skipped', 'id': q_id}
        except:
            print(f"⚠️  Found corrupt file {output_path}, reprocessing...")

    async with sem:
        max_retries = 5
        base_wait = 30
        
        for attempt in range(max_retries):
            try:
                # Load images
                ai_images = []
                for img_info in raw_data.get('saved_images', []):
                    local_path = os.path.join(IMAGES_DIR, img_info['filename'])
                    if os.path.exists(local_path):
                        with open(local_path, "rb") as f:
                            img_bytes = f.read()
                            ai_images.append(types.Part.from_bytes(data=img_bytes, mime_type="image/png"))

                cleaned_html = preprocess_math_tags(raw_data['html'])

                prompt = f"""
                You are an expert at parsing math competition problems from HTML and converting them to clean, standardized format.
                
                Source URL: {raw_data.get('url', 'N/A')}
                INSTRUCTION: Use the provided URL to access the live page if needed to verify the content, especially for complex math or images.
                
                Extract the following components from this Math Problem ({year} #{num}):
                
                Question HTML:
                {cleaned_html}
                
                TASKS:
                1. Extract 'question_html' (the problem statement).
                2. Extract 'solutions' as a LIST of HTML strings.
                   - If multiple methods exist (e.g. Method 1, Method 2, OR), split them into separate items in the list.
                   - Remove the 'OR' separators from the text, but keep headers like 'Method 1'.
                   - Preserve HTML formatting (e.g. <p>, <strong>, <br>).
                3. Extract 'options' as a list of answer choices (A-E).
                   - Remove the option letters (A), (B), etc. from the beginning of each option.
                   - Ensure mathematical options are wrapped in $...$ (e.g., "$\\frac{1}{2}$", not "\\frac{1}{2}").
                4. Identify 'correct_option' (the letter A-E of the correct answer).
                
                OUTPUT FORMAT:
                You MUST return a valid JSON object with the following structure:
                {{
                    "question_html": "string",
                    "solutions": ["string", "string"],
                    "options": ["string", "string"],
                    "correct_option": "string"
                }}
                
                CRITICAL LATEX RULES (MOST IMPORTANT):
                
                1. **UNIFIED LATEX FORMAT**: Convert ALL mathematical expressions to LaTeX using ONLY these delimiters:
                   - Inline math: $...$ (single dollar signs)
                   - Display/block math: $$...$$ (double dollar signs)
                   
                2. **CONVERT MATHML TO LATEX**: If you see <math> tags (MathML), you MUST:
                   - Extract the mathematical meaning from the MathML
                   - Convert it to clean LaTeX
                   - Replace the entire <math>...</math> tag with $LaTeX$ or $$LaTeX$$
                   - DO NOT keep both MathML and LaTeX - only output LaTeX with $ delimiters
                   
                3. **LATEX ESCAPING IN JSON**: You are generating a raw JSON string. You MUST escape backslashes.
                   - Correct: $\\frac{{3}}{{5}}$ (double backslash), $\\times$ (double backslash)
                   - Wrong: $\frac{{3}}{{5}}$ (single backslash -> invalid JSON or control char)
                   - RULE: Always use double backslashes for LaTeX commands: \\frac, \\times, \\cdot
                
                4. **STANDARD LATEX COMMANDS**: Use standard LaTeX:
                   - Fractions: \\frac{{numerator}}{{denominator}}
                   - Multiplication: \\times or \\cdot or . (period/dot)
                     * PRESERVE periods/dots when used between expressions (e.g., $(a)(b).(c)(d)$ should stay as-is)
                     * Periods are valid multiplication notation and should NOT be removed
                   - Square root: \\sqrt{{x}}
                   - Superscript: x^{{2}}
                   - Subscript: x_{{i}}

                5. **CONTENT INTEGRITY**:
                   - **CURRENCY**: Write currency as "<span>$</span>5.00". Do NOT use backslashes. Do NOT use plain $. This ensures the dollar sign is treated as text, not math.
                   - **IMAGES**: Keep <img src="..."> attributes EXACTLY as they appear in the input HTML. Do not add domains (like https://wiki.randommath.com) if they are relative paths.
                   
                6. **EXAMPLES OF CONVERSION**:
                   - MathML: <math><mrow><mn>3</mn><mo>×</mo><mn>5</mn></mrow></math>
                     → LaTeX: $3 \\times 5$
                   
                   - MathML: <math><mfrac><mn>1</mn><mn>2</mn></mfrac></math>
                     → LaTeX: $\\frac{{1}}{{2}}$
                   
                   - Display equation in paragraph: <p><math>...</math></p>
                     → <p>$$LaTeX$$</p>
                
                7. **CLEAN OUTPUT**: The final HTML should contain:
                   - Regular HTML tags (<p>, <strong>, <br>, <img>)
                   - LaTeX math in $...$ or $$...$$ delimiters ONLY
                   - NO MathML tags (<math>, <mrow>, etc.)
                   - NO other math delimiters like \\( \\) or \\[ \\]
                """
                
                loop = asyncio.get_running_loop()
                
                def call_gemini():
                    client = get_client()
                    return client.models.generate_content(
                        model=MODEL_ID,
                        contents=[prompt] + ai_images,
                        config=types.GenerateContentConfig(
                            temperature=0.1,
                            tools=[types.Tool(google_search=types.GoogleSearch())]
                        )
                    )

                response = await loop.run_in_executor(None, call_gemini)
                
                # Manual JSON parsing
                try:
                    text = response.text.strip()
                    if text.startswith('```json'):
                        text = text[7:]
                    if text.endswith('```'):
                        text = text[:-3]
                    data = json.loads(text.strip())
                    parsed = ParsedQuestion(**data)
                except Exception as e:
                    raise ValueError(f"Failed to parse JSON response: {e}")
                
                # Clean and repair the parsed content
                parsed.question_html = clean_html_content(parsed.question_html)
                parsed.solutions = [clean_html_content(s) for s in parsed.solutions]
                cleaned_options = [clean_option(o) for o in parsed.options]

                record = {
                    "id": q_id,
                    "metadata": {
                        "year": year,
                        "number": num,
                        "url": raw_data['url']
                    },
                    "question_html": parsed.question_html,
                    "solutions": parsed.solutions,
                    "images": raw_data['saved_images'],
                    "options": cleaned_options,
                    "correct_answer": parsed.correct_option
                }
                
                # Write to file
                with open(output_path, "w") as f:
                    json.dump(record, f, indent=2)
                
                # Update progress file
                with open(progress_file, 'a') as pf:
                    pf.write(f"{q_id}\n")
                
                return {'status': 'success', 'id': q_id}
                
            except Exception as e:
                error_msg = str(e)
                
                # Check for rate limit errors
                if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
                    # Try rotating API key
                    if attempt < max_retries - 1:
                        await rotate_api_key()
                        wait_time = base_wait * (2 ** attempt)
                        print(f"⚠️  Rate limit for {q_id}, rotated API key, waiting {wait_time}s (attempt {attempt + 1}/{max_retries})...")
                        await asyncio.sleep(wait_time)
                        continue
                
                # Check for other retryable errors
                if "500" in error_msg or "503" in error_msg or "timeout" in error_msg.lower():
                    if attempt < max_retries - 1:
                        wait_time = base_wait * (attempt + 1)
                        print(f"⚠️  Server error for {q_id}, retrying in {wait_time}s (attempt {attempt + 1}/{max_retries})...")
                        await asyncio.sleep(wait_time)
                        continue
                
                # If last attempt or non-retryable error, log and fail
                if attempt == max_retries - 1:
                    print(f"❌ Failed to parse {q_id} after {max_retries} attempts: {error_msg}")
                    with open(os.path.join(BASE_DIR, "parsing_errors.log"), 'a') as ef:
                        ef.write(f"{q_id}: {error_msg}\n")
                    return {'status': 'failed', 'id': q_id, 'error': error_msg}
                else:
                    print(f"❌ Error parsing {q_id}: {error_msg}")
                    with open(os.path.join(BASE_DIR, "parsing_errors.log"), 'a') as ef:
                        ef.write(f"{q_id}: {error_msg}\n")
                    return {'status': 'failed', 'id': q_id, 'error': error_msg}

async def main():
    os.makedirs(PARSED_DIR, exist_ok=True)
    
    if not os.path.exists(RAW_DIR):
        print(f"❌ Raw directory {RAW_DIR} not found. Run download_questions.py first.")
        return

    # Progress tracking
    progress_file = os.path.join(BASE_DIR, "parsing_progress.txt")
    processed_ids = set()
    
    # Load previously processed IDs
    if os.path.exists(progress_file):
        with open(progress_file, 'r') as pf:
            processed_ids = set(line.strip() for line in pf if line.strip())
        print(f"📝 Found {len(processed_ids)} previously parsed questions")

    raw_files = [os.path.join(RAW_DIR, f) for f in os.listdir(RAW_DIR) if f.endswith('.json')]
    
    # Filter out already processed files
    files_to_process = []
    for raw_file in raw_files:
        q_id = os.path.basename(raw_file).replace('.json', '')
        if q_id not in processed_ids:
            files_to_process.append(raw_file)
    
    # Sort files to process (Latest years first)
    files_to_process.sort(key=lambda x: os.path.basename(x), reverse=True)
    
    print(f"🚀 Starting Parsing Pipeline")
    print(f"📂 Total raw questions: {len(raw_files)}")
    print(f"✅ Already parsed: {len(processed_ids)}")
    print(f"🔄 To parse: {len(files_to_process)}")
    
    if len(files_to_process) == 0:
        print("✨ All questions already parsed!")
        return
    
    sem = asyncio.Semaphore(CONCURRENCY_LIMIT)
    
    tasks = []
    for raw_file in files_to_process:
        tasks.append(parse_question(sem, raw_file, progress_file))
    
    results = {'success': 0, 'failed': 0, 'skipped': 0}
    
    for f in tqdm.as_completed(tasks, desc="Parsing Questions", total=len(tasks)):
        result = await f
        if result:
            results[result['status']] += 1

    print(f"\n📊 Parsing Summary:")
    print(f"   ✅ Successful: {results['success']}")
    print(f"   ⏭️  Skipped: {results['skipped']}")
    print(f"   ❌ Failed: {results['failed']}")
    
    if results['failed'] > 0:
        print(f"\n⚠️  Check {os.path.join(BASE_DIR, 'parsing_errors.log')} for error details")
    
    print(f"✅ Done! Parsed data saved to {PARSED_DIR}")

if __name__ == "__main__":
    asyncio.run(main())
