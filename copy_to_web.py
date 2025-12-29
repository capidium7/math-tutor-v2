#!/usr/bin/env python3
"""
Copy tagged questions and category index to web UI public folder.
"""

import os
import shutil
import json

# Source directories
ATLAS_DIR = "amc8_atlas"
TAGGED_DIR = os.path.join(ATLAS_DIR, "tagged_questions")
CATEGORY_MAP = os.path.join(ATLAS_DIR, "category_map.json")

# Destination directories
WEB_PUBLIC = "amc8_web/public"
WEB_QUESTIONS = os.path.join(WEB_PUBLIC, "questions")

def copy_to_web():
    """Copy tagged questions and category map to web UI."""
    
    # Check source exists
    if not os.path.exists(TAGGED_DIR):
        print(f"❌ Tagged questions directory not found: {TAGGED_DIR}")
        print("   Run: python3 parse_questions.py && python3 tag_questions.py")
        return False
    
    if not os.path.exists(CATEGORY_MAP):
        print(f"❌ Category map not found: {CATEGORY_MAP}")
        print("   Run: python3 tag_questions.py to generate it")
        return False
    
    # Create destination directory
    os.makedirs(WEB_QUESTIONS, exist_ok=True)
    
    # Count files
    tagged_files = [f for f in os.listdir(TAGGED_DIR) if f.endswith('.json')]
    
    print(f"📦 Copying {len(tagged_files)} tagged questions to web UI...")
    
    # Copy all tagged questions
    for filename in tagged_files:
        src = os.path.join(TAGGED_DIR, filename)
        dst = os.path.join(WEB_QUESTIONS, filename)
        shutil.copy2(src, dst)
    
    # Copy category map
    shutil.copy2(CATEGORY_MAP, os.path.join(WEB_PUBLIC, "category_map.json"))
    
    print(f"✅ Copied {len(tagged_files)} questions to {WEB_QUESTIONS}")
    print(f"✅ Copied category_map.json to {WEB_PUBLIC}")
    print(f"\n🚀 Web UI data is ready!")
    
    return True

if __name__ == "__main__":
    copy_to_web()
