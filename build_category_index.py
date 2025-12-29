import json
import os
import glob

# Configuration
ATLAS_DIR = "math_atlas"
QUESTIONS_DIR = os.path.join(ATLAS_DIR, "tagged_questions")
TAGS_FILE = "math_tags.json"
OUTPUT_FILE = os.path.join(ATLAS_DIR, "category_map.json")

def load_json(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_json(data, filepath):
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2)

def build_index():
    print("📦 Building Category Index...")

    # 1. Load Tags Skeleton
    if not os.path.exists(TAGS_FILE):
        print(f"❌ Error: Tags file not found at {TAGS_FILE}")
        return

    tags_data = load_json(TAGS_FILE)
    
    # Create a lookup map for easy access to tags by ID
    # Map: tag_id -> tag_node
    tag_lookup = {}

    if 'categories' in tags_data:
        for cat in tags_data['categories']:
            if 'tags' in cat:
                for tag in cat['tags']:
                    tag['questions'] = [] # Initialize questions list
                    tag_lookup[tag['id']] = tag
    else:
        print("❌ Error: Invalid tags file format (missing 'categories' key)")
        return

    # 2. Scan Question Files
    question_files = glob.glob(os.path.join(QUESTIONS_DIR, "*.json"))
    print(f"   Found {len(question_files)} question files.")

    count = 0
    for q_file in question_files:
        try:
            q_data = load_json(q_file)
            
            # Basic validation
            if 'id' not in q_data or 'tags' not in q_data:
                print(f"⚠️  Skipping {q_file}: Missing 'id' or 'tags'")
                continue

            q_meta = {
                "id": q_data['id'],
                "difficulty": q_data.get('difficulty', 0),
                "metadata": q_data.get('metadata', {})
            }

            # Add to appropriate tags (Hierarchical)
            assigned_tags = q_data['tags']
            
            for assignment in assigned_tags:
                if isinstance(assignment, dict):
                    tag_id = assignment.get('tag_id')
                    
                    if tag_id and tag_id in tag_lookup:
                        # Avoid duplicates
                        existing_ids = {q['id'] for q in tag_lookup[tag_id]['questions']}
                        if q_meta['id'] not in existing_ids:
                            tag_lookup[tag_id]['questions'].append(q_meta)
            
            # --- NEW: Populate Top-Level Tags Index for UI Filters ---
            if 'tags' not in tags_data:
                tags_data['tags'] = {}
                
            def add_to_flat_index(name, meta):
                if name not in tags_data['tags']:
                    tags_data['tags'][name] = []
                # Check duplicates
                exist = {x['id'] for x in tags_data['tags'][name]}
                if meta['id'] not in exist:
                    tags_data['tags'][name].append(meta)

            # 1. Year
            if 'year' in q_meta['metadata']:
                add_to_flat_index(str(q_meta['metadata']['year']), q_meta)
                
            # 2. Difficulty
            if q_meta['difficulty']:
                add_to_flat_index(f"Difficulty {q_meta['difficulty']}", q_meta)
                
            # 3. Content Tags (Flattened)
            for assignment in assigned_tags:
                if isinstance(assignment, dict):
                    t_name = assignment.get('tag_name')
                    if t_name:
                        add_to_flat_index(t_name, q_meta)

            count += 1

        except Exception as e:
            print(f"❌ Error processing {q_file}: {str(e)}")

    # 3. Sort questions within tags
    # Sort by Year (descending), then Number (ascending)
    for tag_id, tag_node in tag_lookup.items():
        if 'questions' in tag_node:
            tag_node['questions'].sort(key=lambda x: (-x['metadata'].get('year', 0), x['metadata'].get('number', 0)))

    # 4. Save Index
    save_json(tags_data, OUTPUT_FILE)
    print(f"✅ Index built successfully! Processed {count} questions.")
    print(f"   Saved to {OUTPUT_FILE}")

if __name__ == "__main__":
    build_index()
