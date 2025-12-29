#!/usr/bin/env python3
"""
Validate the processing pipeline data integrity.
Checks that files exist and have correct structure.
"""

import os
import json
import sys

BASE_DIR = "amc8_atlas"
RAW_DIR = os.path.join(BASE_DIR, "raw_questions")
PARSED_DIR = os.path.join(BASE_DIR, "parsed_questions")
TAGGED_DIR = os.path.join(BASE_DIR, "tagged_questions")
WEB_DIR = "amc8_web/public/questions"

def count_files(directory):
    """Count JSON files in a directory."""
    if not os.path.exists(directory):
        return 0
    return len([f for f in os.listdir(directory) if f.endswith('.json')])

def validate_json(filepath):
    """Check if a file is valid JSON with required fields."""
    try:
        with open(filepath, 'r') as f:
            data = json.load(f)
        return True, data
    except Exception as e:
        return False, str(e)

def check_parsed_structure(data):
    """Validate parsed question structure."""
    required = ['id', 'metadata', 'question_html', 'solutions', 'options']
    missing = [field for field in required if field not in data]
    return len(missing) == 0, missing

def check_tagged_structure(data):
    """Validate tagged question structure."""
    required = ['id', 'metadata', 'content', 'difficulty', 'taxonomies', 'tags']
    missing = [field for field in required if field not in data]
    if missing:
        return False, missing
    
    # Check content structure
    content_required = ['question_html', 'solutions', 'options']
    content_missing = [field for field in content_required if field not in data.get('content', {})]
    if content_missing:
        return False, [f"content.{field}" for field in content_missing]
    
    return True, []

def main():
    print("🔍 Validating AMC8 Atlas Pipeline\n")
    
    # Count files in each stage
    raw_count = count_files(RAW_DIR)
    parsed_count = count_files(PARSED_DIR)
    tagged_count = count_files(TAGGED_DIR)
    web_count = count_files(WEB_DIR)
    
    print(f"📊 File Counts:")
    print(f"   Raw questions:    {raw_count:4d}")
    print(f"   Parsed questions: {parsed_count:4d}")
    print(f"   Tagged questions: {tagged_count:4d}")
    print(f"   Web UI questions: {web_count:4d}")
    print()
    
    # Check for missing stages
    issues = []
    
    if raw_count == 0:
        issues.append("❌ No raw questions found. Run download_questions.py")
    
    if parsed_count == 0 and raw_count > 0:
        issues.append("⚠️  No parsed questions. Run parse_questions.py")
    
    if tagged_count == 0 and parsed_count > 0:
        issues.append("⚠️  No tagged questions. Run tag_questions.py")
    
    if web_count == 0 and tagged_count > 0:
        issues.append("⚠️  No web UI questions. Run copy_to_web.py")
    
    if web_count != tagged_count and tagged_count > 0:
        issues.append(f"⚠️  Web UI has {web_count} questions but tagged has {tagged_count}. Run copy_to_web.py")
    
    # Sample validation
    if parsed_count > 0:
        sample_file = os.path.join(PARSED_DIR, os.listdir(PARSED_DIR)[0])
        valid, data = validate_json(sample_file)
        if valid:
            valid_struct, missing = check_parsed_structure(data)
            if not valid_struct:
                issues.append(f"❌ Parsed questions missing fields: {missing}")
        else:
            issues.append(f"❌ Parsed questions have invalid JSON: {data}")
    
    if tagged_count > 0:
        sample_file = os.path.join(TAGGED_DIR, os.listdir(TAGGED_DIR)[0])
        valid, data = validate_json(sample_file)
        if valid:
            valid_struct, missing = check_tagged_structure(data)
            if not valid_struct:
                issues.append(f"❌ Tagged questions missing fields: {missing}")
        else:
            issues.append(f"❌ Tagged questions have invalid JSON: {data}")
    
    # Print results
    if issues:
        print("🔴 Issues Found:")
        for issue in issues:
            print(f"   {issue}")
        print()
        return 1
    else:
        print("✅ All checks passed!")
        print()
        if tagged_count == raw_count:
            print("🎉 Pipeline is complete! All questions processed.")
        elif tagged_count > 0:
            print(f"📝 Progress: {tagged_count}/{raw_count} questions tagged ({tagged_count*100//raw_count}%)")
        return 0

if __name__ == "__main__":
    sys.exit(main())
