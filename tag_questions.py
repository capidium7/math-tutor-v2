import os
import json
import asyncio
from pydantic import BaseModel, Field
from typing import List
from tqdm.asyncio import tqdm
import build_category_index

# --- NEW GOOGLE GEN AI SDK (v1.0+) ---
from google import genai
from google.genai import types

# ==========================================
# 1. CONFIGURATION
# ==========================================
API_KEYS = [
    "AIzaSyDDBgL9kL-xJCXKxHAqRM1iGy9ZbTUt-r4",
    "AIzaSyBu04D7SUfcv2F5PUHz89GbeIwJYB8i8cc",
    "AIzaSyBCSNevZMC7VkgUTRX1f4tqbvzdom6gFUo"
]

MODEL_ID = "gemini-2.5-pro"

BASE_DIR = "math_atlas"
PARSED_DIR = os.path.join(BASE_DIR, "parsed_questions")
TAGGED_DIR = os.path.join(BASE_DIR, "tagged_questions")
TAGS_FILE = "math_tags.json"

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
class TagAssignment(BaseModel):
    category_id: str = Field(..., description="The ID of the top-level category (e.g., 'geometry').")
    tag_id: str = Field(..., description="The ID of the specific tag (e.g., 'triangles').")
    tag_name: str = Field(..., description="The human-readable name of the tag.")

class QuestionCategorization(BaseModel):
    difficulty: int = Field(..., description="Rating 1 (Easy Q1-5) to 5 (Hard Q21-25).", ge=1, le=5)
    assigned_tags: List[TagAssignment] = Field(..., description="List of applicable tags from the provided taxonomy.")

# ==========================================
# 3. HELPER FUNCTIONS
# ==========================================
def get_tags_context():
    if not os.path.exists(TAGS_FILE):
        return "Error: Tags file not found."
    
    with open(TAGS_FILE, 'r') as f:
        data = json.load(f)
    
    lines = ["Available Categories and Tags:"]
    for category in data.get('categories', []):
        lines.append(f"\nCategory: {category['name']} (ID: {category['id']})")
        for tag in category.get('tags', []):
            lines.append(f"  - Tag: {tag['name']} (ID: {tag['id']})")
            lines.append(f"    Description: {tag['description']}")
    
    return "\n".join(lines)

TAGS_CTX = get_tags_context()

# ==========================================
# 4. PROCESSING LOGIC
# ==========================================
async def categorize_question(sem, parsed_file, progress_file):
    """Categorize a single parsed question."""
    with open(parsed_file, 'r') as f:
        parsed_data = json.load(f)
    
    q_id = parsed_data['id']
    year = parsed_data['metadata']['year']
    num = parsed_data['metadata']['number']
    
    output_path = os.path.join(TAGGED_DIR, f"{q_id}.json")
    
    # Skip if already successfully categorized
    if os.path.exists(output_path):
        try:
            with open(output_path, 'r') as f:
                existing = json.load(f)
                # Validate it has required fields
                if 'difficulty' in existing and 'tags' in existing:
                    return {'status': 'skipped', 'id': q_id}
        except:
            print(f"⚠️  Found corrupt file {output_path}, reprocessing...")

    async with sem:
        max_retries = 5
        base_wait = 30
        
        for attempt in range(max_retries):
            try:
                # Build context from parsed question
                question_context = f"""
                Question: {parsed_data['question_html']}
                
                Options:
                {chr(10).join([f"{chr(65+i)}. {opt}" for i, opt in enumerate(parsed_data['options'])])}
                
                Correct Answer: {parsed_data.get('correct_answer', 'Unknown')}
                
                Solutions:
                {chr(10).join([f"Method {i+1}: {sol}" for i, sol in enumerate(parsed_data['solutions'])])}
                """

                prompt = f"""
                You are an expert math teacher categorizing competition math problems.
                
                Analyze this problem ({year} #{num}) and provide:
                1. Difficulty rating (1-5)
                2. Relevant tags from the provided list.
                
                {question_context}
                
                TAGGING SYSTEM:
                {TAGS_CTX}
                
                DIFFICULTY:
                Rate 1 (Easy, Q1-5) to 5 (Hard, Q21-25).
                
                INSTRUCTIONS:
                - Analyze the problem and solutions to identify ALL applicable mathematical concepts.
                - Select ALL applicable tags from the list above.
                - A problem can and should have multiple tags if it involves multiple concepts (e.g., Geometry AND Algebra).
                - STRICTLY use ONLY the IDs and Names provided in the list.
                - Do NOT invent new tags.
                """
                
                loop = asyncio.get_running_loop()
                
                def call_gemini():
                    client = get_client()
                    return client.models.generate_content(
                        model=MODEL_ID,
                        contents=[prompt],
                        config=types.GenerateContentConfig(
                            response_mime_type="application/json",
                            response_schema=QuestionCategorization,
                            temperature=0.2
                        )
                    )

                response = await loop.run_in_executor(None, call_gemini)
                
                categorization = response.parsed
                if not categorization:
                    raise ValueError("LLM returned None (categorization failed)")
                
                # Convert to final storage format
                # We store a simplified list of tags for the UI, but keep structure if needed
                # For now, let's store the full assignment details
                
                final_tags = []
                # Add year and difficulty as "pseudo-tags" for UI filtering convenience if desired,
                # but strictly speaking, the user asked for the new strategy.
                # Let's keep the explicit tags separate from metadata.
                
                # However, the user said "Update all related code... including UI".
                # The UI likely expects a list of strings or objects.
                # Let's store the structured tags in a 'tags' field, but maybe flatten them for search?
                # The user said "2nd level is renamed as tags".
                
                # Let's construct the record.
                record = {
                    "id": q_id,
                    "metadata": parsed_data['metadata'],
                    "content": {
                        "question_html": parsed_data['question_html'],
                        "solutions": parsed_data['solutions'],
                        "images": parsed_data['images'],
                        "options": parsed_data['options'],
                        "correct_answer": parsed_data.get('correct_answer')
                    },
                    "difficulty": categorization.difficulty,
                    "tags": [t.model_dump() for t in categorization.assigned_tags]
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
                    print(f"❌ Failed to tag {q_id} after {max_retries} attempts: {error_msg}")
                    with open(os.path.join(BASE_DIR, "tagging_errors.log"), 'a') as ef:
                        ef.write(f"{q_id}: {error_msg}\n")
                    return {'status': 'failed', 'id': q_id, 'error': error_msg}
                else:
                    print(f"❌ Error tagging {q_id}: {error_msg}")
                    with open(os.path.join(BASE_DIR, "tagging_errors.log"), 'a') as ef:
                        ef.write(f"{q_id}: {error_msg}\n")
                    return {'status': 'failed', 'id': q_id, 'error': error_msg}

async def main():
    os.makedirs(TAGGED_DIR, exist_ok=True)
    
    if not os.path.exists(PARSED_DIR):
        print(f"❌ Parsed directory {PARSED_DIR} not found. Run parse_questions.py first.")
        return

    # Progress tracking
    progress_file = os.path.join(BASE_DIR, "tagging_progress.txt")
    processed_ids = set()
    
    # Load previously processed IDs
    if os.path.exists(progress_file):
        with open(progress_file, 'r') as pf:
            processed_ids = set(line.strip() for line in pf if line.strip())
        print(f"📝 Found {len(processed_ids)} previously tagged questions")

    parsed_files = [os.path.join(PARSED_DIR, f) for f in os.listdir(PARSED_DIR) if f.endswith('.json')]
    
    # Filter out already processed files
    files_to_process = []
    for parsed_file in parsed_files:
        q_id = os.path.basename(parsed_file).replace('.json', '')
        if q_id not in processed_ids:
            files_to_process.append(parsed_file)
    
    # Sort files to process (Latest years first)
    files_to_process.sort(key=lambda x: os.path.basename(x), reverse=True)
    
    print(f"🚀 Starting Tagging Pipeline")
    print(f"📂 Total parsed questions: {len(parsed_files)}")
    print(f"✅ Already tagged: {len(processed_ids)}")
    print(f"🔄 To tag: {len(files_to_process)}")
    
    if len(files_to_process) == 0:
        print("✨ All questions already tagged!")
        print("📦 Building Category Index...")
        build_category_index.build_index()
        print(f"✅ Done! Tagged data saved to {TAGGED_DIR}")
        return
    
    sem = asyncio.Semaphore(CONCURRENCY_LIMIT)
    
    tasks = []
    for parsed_file in files_to_process:
        tasks.append(categorize_question(sem, parsed_file, progress_file))
    
    results = {'success': 0, 'failed': 0, 'skipped': 0}
    
    for f in tqdm.as_completed(tasks, desc="Tagging Questions", total=len(tasks)):
        result = await f
        if result:
            results[result['status']] += 1

    print(f"\n📊 Tagging Summary:")
    print(f"   ✅ Successful: {results['success']}")
    print(f"   ⏭️  Skipped: {results['skipped']}")
    print(f"   ❌ Failed: {results['failed']}")
    
    if results['failed'] > 0:
        print(f"\n⚠️  Check {os.path.join(BASE_DIR, 'tagging_errors.log')} for error details")
    
    print("\n📦 Building Category Index...")
    build_category_index.build_index()
    print(f"✅ Done! Tagged data saved to {TAGGED_DIR}")

if __name__ == "__main__":
    asyncio.run(main())
