#!/usr/bin/env python3
"""
Prepare data for the Debug UI.
1. Copies parsed questions to amc8_web/public/debug_data
2. Generates an index.json for the debug UI to list questions
"""

import os
import shutil
import json
import glob

# Configuration
ATLAS_DIR = "amc8_atlas"
PARSED_DIR = os.path.join(ATLAS_DIR, "parsed_questions")
WEB_DEBUG_DIR = "amc8_web/public/debug_data"

def prepare_debug_data():
    print("🔧 Preparing Debug Data...")
    
    if not os.path.exists(PARSED_DIR):
        print(f"❌ Parsed directory not found: {PARSED_DIR}")
        return

    # Create destination directory
    if os.path.exists(WEB_DEBUG_DIR):
        shutil.rmtree(WEB_DEBUG_DIR)
    os.makedirs(WEB_DEBUG_DIR)
    
    # Get all parsed files
    files = glob.glob(os.path.join(PARSED_DIR, "*.json"))
    print(f"   Found {len(files)} parsed questions.")
    
    index = []
    
    # Load issues map
    issues_map = {}
    issues_file = "amc8_atlas/rendering_issues.json"
    if os.path.exists(issues_file):
        try:
            with open(issues_file, 'r') as f:
                issues_list = json.load(f)
                for i in issues_list:
                    issues_map[i['id']] = i['issues']
            print(f"   Loaded {len(issues_map)} flagged questions from issues report.")
        except Exception as e:
            print(f"⚠️  Failed to load issues file: {e}")
    
    for filepath in files:
        try:
            with open(filepath, 'r') as f:
                data = json.load(f)
            
            # Copy file
            filename = os.path.basename(filepath)
            shutil.copy2(filepath, os.path.join(WEB_DEBUG_DIR, filename))
            
            # Add to index
            index.append({
                "id": data.get("id"),
                "year": data.get("metadata", {}).get("year"),
                "number": data.get("metadata", {}).get("number"),
                "filename": filename,
                "issues": issues_map.get(data.get("id"), [])
            })
            
        except Exception as e:
            print(f"⚠️  Error processing {filepath}: {e}")
            
    # Sort index by year desc, then number asc
    index.sort(key=lambda x: (-int(x.get('year', 0) or 0), int(x.get('number', 0) or 0)))
    
    # Save index
    with open(os.path.join(WEB_DEBUG_DIR, "index.json"), "w") as f:
        json.dump(index, f, indent=2)
        
    print(f"✅ Copied {len(index)} files to {WEB_DEBUG_DIR}")
    print(f"✅ Generated index.json")

if __name__ == "__main__":
    prepare_debug_data()
