---
description: Full Rerun of Data Pipeline
---
1. Clean up old data
// turbo
rm -rf amc8_atlas/raw_questions amc8_atlas/questions amc8_atlas/images amc8_atlas/category_map.json
// turbo
rm -rf amc8_web/public/questions amc8_web/public/images amc8_web/public/category_map.json

2. Download Questions
// turbo
python3 download_questions.py

3. Process Questions
// turbo
python3 process_questions.py

4. Copy to Web Public
// turbo
mkdir -p amc8_web/public/questions amc8_web/public/images
// turbo
cp -r amc8_atlas/questions/* amc8_web/public/questions/
// turbo
cp -r amc8_atlas/images/* amc8_web/public/images/
// turbo
cp amc8_atlas/category_map.json amc8_web/public/
