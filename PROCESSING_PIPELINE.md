# Math Atlas Processing Pipeline

## Overview

The processing pipeline consists of three stages:

1. **Parsing** - Extract question components from raw HTML
2. **Tagging** - Categorize and tag questions
3. **Deploy** - Copy to web UI

## Data Structure

```
amc8_atlas/
├── raw_questions/      → Raw HTML + URL from scraper
├── parsed_questions/   → Parsed components with unified LaTeX
├── tagged_questions/   → Final data with categorization (ready for web UI)
└── category_map.json   → Reverse index for categories
```

## Stage 1: Parse Questions

**Script:** `parse_questions.py`

**Input:** `amc8_atlas/raw_questions/*.json`

**Output:** `amc8_atlas/parsed_questions/*.json`

**What it does:**
- Extracts question text, solutions, options, correct answer
- Converts all math to unified LaTeX format
- Cleans HTML and preserves images
- Ready for rendering with a single LaTeX renderer

**Schema:**
```json
{
  "id": "2023_amc8_01",
  "metadata": {
    "year": 2023,
    "number": 1,
    "url": "..."
  },
  "question_html": "...",
  "solutions": ["Method 1: ...", "Method 2: ..."],
  "images": [...],
  "options": ["option A", "option B", ...],
  "correct_answer": "C"
}
```

**Run:**
```bash
python3 parse_questions.py
```

---

## Stage 2: Tag Questions

**Script:** `tag_questions.py`

**Input:** `amc8_atlas/parsed_questions/*.json`

**Output:** 
- `amc8_atlas/tagged_questions/*.json` (complete question data)
- `amc8_atlas/category_map.json` (reverse index)

**What it does:**
- Analyzes question content and solutions
- Assigns difficulty rating (1-5)
- Classifies into taxonomy categories
- Applies relevant concept tags
- Combines with parsed data into final format
- Builds category reverse index

**Schema:**
```json
{
  "id": "2023_amc8_01",
  "metadata": {
    "year": 2023,
    "number": 1,
    "url": "..."
  },
  "content": {
    "question_html": "...",
    "solutions": [...],
    "images": [...],
    "options": [...],
    "correct_answer": "C"
  },
  "difficulty": 2,
  "tags": [
    {
      "category_id": "arithmetic_algebra_data",
      "tag_id": "fundamental_ops_estimation",
      "tag_name": "Fundamental Operations & Estimation"
    }
  ]
}
```

**Run:**
```bash
python3 tag_questions.py
```

---

## Stage 3: Deploy to Web UI

**Script:** `copy_to_web.py`

**Input:**
- `amc8_atlas/tagged_questions/*.json`
- `amc8_atlas/category_map.json`

**Output:**
- `amc8_web/public/questions/*.json`
- `amc8_web/public/category_map.json`

**What it does:**
- Copies all tagged questions to web UI public folder
- Copies category index
- Web UI is ready to serve

**Run:**
```bash
python3 copy_to_web.py
```

---

## Complete Workflow

### First Time Setup:
```bash
# 1. Parse all questions
python3 parse_questions.py

# 2. Tag all questions (includes categorization)
python3 tag_questions.py

# 3. Copy to web UI
python3 copy_to_web.py
```

### Update Only Tagging:
If you want to update categories/tags without re-parsing:

```bash
# Delete tagging data
rm amc8_atlas/tagging_progress.txt
rm -rf amc8_atlas/tagged_questions/*.json

# Re-tag (uses existing parsed data)
python3 tag_questions.py

# Copy to web UI
python3 copy_to_web.py
```

### Reprocess Everything:
```bash
# Clean all processed data
rm amc8_atlas/parsing_progress.txt
rm amc8_atlas/tagging_progress.txt
rm -rf amc8_atlas/parsed_questions/*.json
rm -rf amc8_atlas/tagged_questions/*.json
rm -rf amc8_web/public/questions/*.json

# Run full pipeline
python3 parse_questions.py
python3 tag_questions.py
python3 copy_to_web.py
```

---

## Features

All processing scripts include:

✅ **Multi-API Key Support** - Automatically rotates through 4 API keys
✅ **Resume Capability** - Can resume from where it stopped
✅ **Error Handling** - Retries with exponential backoff
✅ **Progress Tracking** - Saves progress continuously
✅ **Error Logging** - Logs all failures for review
✅ **Rate Limit Handling** - Automatic API key rotation on quota exceeded

---

## Progress Tracking

- `amc8_atlas/parsing_progress.txt` - Parsed question IDs
- `amc8_atlas/tagging_progress.txt` - Tagged question IDs
- `amc8_atlas/parsing_errors.log` - Parsing failures
- `amc8_atlas/tagging_errors.log` - Tagging failures

---

## Data Flow

```
Raw HTML (raw_questions/)
   ↓
[parse_questions.py]
   ↓
Parsed Components (parsed_questions/)
   ↓
[tag_questions.py]
   ↓
Tagged Questions (tagged_questions/) + Category Index
   ↓
[copy_to_web.py]
   ↓
Web UI (amc8_web/public/)
```

---

## Key Principles

1. **Separation of Concerns**
   - Parsing: HTML → structured data
   - Tagging: Analysis → categorization
   - Deploy: Copy to web UI

2. **Unified LaTeX**
   - All equations in consistent LaTeX format
   - Single renderer for entire app
   - No mixed MathML/LaTeX issues

3. **Single Source of Truth**
   - `tagged_questions/` contains complete final data
   - Only this data is copied to web UI
   - Easy to update and redeploy

4. **Flexibility**
   - Can re-tag without re-parsing
   - Can update web UI without reprocessing
   - Clear separation between processing and serving

---

## File Naming

- Raw: `{year}_amc8_{number}.json` (e.g., `2023_amc8_01.json`)
- Parsed: Same as raw
- Tagged: Same as raw
- Web UI: Same as raw

All files use the same ID format for easy tracking across stages.
