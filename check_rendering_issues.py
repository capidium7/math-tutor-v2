import os
import json
import re
import glob
from datetime import datetime

PARSED_DIR = "amc8_atlas/parsed_questions"
ISSUES_FILE = "amc8_atlas/rendering_issues.json"

def check_content(text):
    issues = []
    if not text:
        return issues
        
    # 1. Check for Currency Escaping Issue (\$)
    # We look for \$ followed by a digit, which usually indicates currency
    if re.search(r'\\\$\d', text):
        issues.append("Currency: Found \\$ followed by digit (should be <span>$</span>)")
        
    # 2. Check for LaTeX commands outside math mode
    # First, strip out valid math blocks to isolate text
    # Remove $$...$$
    no_block = re.sub(r'\$\$[\s\S]*?\$\$', '', text)
    # Remove $...$
    no_math = re.sub(r'\$[^\$]*?\$', '', no_block)
    
    # Now look for common LaTeX commands in the remaining text
    # We look for \frac, \sqrt, \times, \div, \cdot
    # We use \\\\ because in the python string we need to match a literal backslash
    if re.search(r'\\(frac|sqrt|times|div|cdot)', no_math):
        issues.append("LaTeX: Found math command outside $...$ delimiters")
        
    # 3. Check for unescaped <math> tags (MathML)
    if '<math>' in text or '<math ' in text:
        issues.append("Legacy: Found <math> tags (should be converted to LaTeX)")
        
    return issues

def main():
    print(f"🔍 Starting Auto-Check for Rendering Issues...")
    
    if not os.path.exists(PARSED_DIR):
        print(f"❌ Directory not found: {PARSED_DIR}")
        return

    files = glob.glob(os.path.join(PARSED_DIR, "*.json"))
    all_issues = []
    
    for f in files:
        try:
            with open(f, 'r') as fp:
                data = json.load(fp)
            
            q_id = data.get('id', 'unknown')
            q_issues = []
            
            # Check Question HTML
            q_issues.extend(check_content(data.get('question_html', '')))
            
            # Check Solutions
            for sol in data.get('solutions', []):
                q_issues.extend(check_content(sol))
                
            # Check Options
            for opt in data.get('options', []):
                q_issues.extend(check_content(opt))
            
            # Deduplicate
            q_issues = list(set(q_issues))
            
            if q_issues:
                print(f"⚠️  {q_id}: {'; '.join(q_issues)}")
                all_issues.append({
                    "id": q_id,
                    "issues": q_issues,
                    "detected_at": datetime.now().isoformat(),
                    "status": "open"
                })
                
        except Exception as e:
            print(f"❌ Error processing {f}: {e}")

    # Save report
    with open(ISSUES_FILE, 'w') as f:
        json.dump(all_issues, f, indent=2)
        
    print(f"\n✅ Check Complete.")
    print(f"📊 Found issues in {len(all_issues)} questions.")
    print(f"📝 Report saved to {ISSUES_FILE}")

if __name__ == "__main__":
    main()
