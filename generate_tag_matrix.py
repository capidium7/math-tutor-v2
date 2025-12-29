import json
import os

def generate_heatmap():
    # Load the category map
    json_path = 'amc8_atlas/category_map.json'
    if not os.path.exists(json_path):
        print(f"Error: {json_path} not found.")
        return

    with open(json_path, 'r') as f:
        data = json.load(f)

    # Extract tags and their questions
    tag_to_questions = {}
    all_tags = []
    
    # We want to map tag names to their question IDs
    for category in data.get('categories', []):
        for tag in category.get('tags', []):
            tag_name = tag['name']
            all_tags.append(tag_name)
            # Use a set for fast intersection
            q_ids = set(q['id'] for q in tag.get('questions', []))
            tag_to_questions[tag_name] = q_ids

    # Sort tags for consistent order
    all_tags.sort()
    n = len(all_tags)
    
    # Calculate co-occurrence matrix
    matrix = [[0] * n for _ in range(n)]
    max_val = 0
    
    for i in range(n):
        for j in range(n):
            if i == j:
                # Diagonal: total count for that tag
                count = len(tag_to_questions[all_tags[i]])
            else:
                # Off-diagonal: intersection count
                count = len(tag_to_questions[all_tags[i]].intersection(tag_to_questions[all_tags[j]]))
            
            matrix[i][j] = count
            if i != j and count > max_val:
                max_val = count

    # Generate HTML
    html_content = """
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tag Co-occurrence Matrix</title>
    <style>
        body { font-family: sans-serif; padding: 20px; }
        table { border-collapse: collapse; font-size: 12px; }
        th, td { 
            border: 1px solid #ddd; 
            padding: 5px; 
            text-align: center; 
            width: 30px; 
            height: 30px;
            overflow: hidden;
            white-space: nowrap;
        }
        th { background-color: #f4f4f4; position: sticky; top: 0; left: 0; z-index: 10; text-align: left; writing-mode: vertical-rl; transform: rotate(180deg); max-height: 150px; }
        th.row-header { writing-mode: horizontal-tb; transform: none; min-width: 150px; text-align: right; position: sticky; left: 0; z-index: 5; }
        .cell { width: 100%; height: 100%; display: block; }
        .tooltip { position: relative; display: inline-block; }
        .tooltip .tooltiptext {
            visibility: hidden;
            width: 200px;
            background-color: black;
            color: #fff;
            text-align: center;
            border-radius: 6px;
            padding: 5px 0;
            position: absolute;
            z-index: 100;
            bottom: 125%;
            left: 50%;
            margin-left: -100px;
            opacity: 0;
            transition: opacity 0.3s;
        }
        .tooltip:hover .tooltiptext { visibility: visible; opacity: 1; }
    </style>
</head>
<body>
    <h1>Tag Co-occurrence Matrix</h1>
    <p>This matrix shows how many questions share both tags. Darker blue indicates higher co-occurrence.</p>
    <table>
        <thead>
            <tr>
                <th style="z-index: 20; background: white;"></th>
"""
    
    # Header row
    for tag in all_tags:
        html_content += f"<th>{tag}</th>"
    html_content += "</tr></thead><tbody>"

    # Rows
    for i in range(n):
        tag_i = all_tags[i]
        html_content += f"<tr><th class='row-header'>{tag_i}</th>"
        for j in range(n):
            count = matrix[i][j]
            # Normalize color intensity
            # Use a different color for diagonal to distinguish self-occurrence
            if i == j:
                bg_color = "#eee" # Grey for diagonal
                text_color = "#000"
            else:
                intensity = (count / max_val) if max_val > 0 else 0
                # Blue scale: rgba(0, 0, 255, intensity)
                # Let's use a nice blue gradient
                bg_color = f"rgba(66, 133, 244, {intensity})"
                text_color = "#fff" if intensity > 0.5 else "#000"
            
            tag_j = all_tags[j]
            tooltip = f"{tag_i} & {tag_j}: {count}"
            
            html_content += f"<td style='background-color: {bg_color}; color: {text_color};' class='tooltip'>"
            html_content += f"{count}<span class='tooltiptext'>{tooltip}</span></td>"
        html_content += "</tr>"

    html_content += """
        </tbody>
    </table>
</body>
</html>
"""

    output_path = 'tag_matrix.html'
    with open(output_path, 'w') as f:
        f.write(html_content)
    
    print(f"Successfully generated {output_path}")

if __name__ == "__main__":
    generate_heatmap()
