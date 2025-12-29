# Data Management Strategy

## Core Principle: Incremental Updates & Point Fixes

**⚠️ CRITICAL STRATEGY CHANGE (Effective 2025-11-29)**

We have moved away from full dataset regeneration. All future updates to the Math Competition dataset must follow an **incremental update** and **point-fix** strategy.

### Why?
- **Stability**: Prevents accidental regressions in previously verified data.
- **Efficiency**: Avoids reprocessing thousands of questions when only a few need correction.
- **Precision**: Allows for targeted fixes to specific rendering, parsing, or tagging issues.

---

## 1. Point Fixes (Rendering & Tagging)

When a specific issue is identified (e.g., a rendering glitch in `2024_amc8_08` or a wrong tag):

### ✅ DO:
1. **Identify the specific file**: Locate the JSON file for the problem (e.g., `amc8_atlas/tagged_questions/2024_amc8_08.json`).
2. **Edit ONLY that file**: Manually correct the JSON content (HTML, LaTeX, tags, etc.).
3. **Verify locally**: Use the **Debug Page** (`/#/debug`) to visually verify the fix.
4. **Promote to Web**: Copy **only** the modified file to the web public directory.
   ```bash
   cp amc8_atlas/tagged_questions/2024_amc8_08.json amc8_web/public/questions/
   ```

### ❌ DO NOT:
- **Do NOT** re-run the entire parsing pipeline (`parse_all.py`).
- **Do NOT** regenerate the entire taxonomy unless absolutely necessary for a structural change.

---

## 2. Incremental Updates (New Data)

When adding a new year of competition data (e.g., adding 2025 data):

### ✅ DO:
1. **Process only the new year**: Run scripts targeted specifically at the new input files.
2. **Generate new JSONs**: Create the new question files in `amc8_atlas/tagged_questions/`.
3. **Update Index**: Append the new questions to `category_map.json` (or regenerate the map if needed, but keep existing question IDs stable).
4. **Copy new files**: Copy the new JSONs to `amc8_web/public/questions/`.

---

## 3. Workflow for Fixing Issues

1. **Detect**: Issue found (e.g., via `parsing_rendering_issues.json` or user report).
2. **Fix**:
   - Open `amc8_atlas/tagged_questions/{ID}.json`.
   - Edit the `question_html`, `solutions`, or `tags`.
3. **Deploy**:
   - Copy to `amc8_web/public/questions/{ID}.json`.
4. **Verify**:
   - Check `http://localhost:5173/#/debug?year={YEAR}`.
   - Check `http://localhost:5173/#/question/{ID}`.

## 4. Key Files & Locations

- **Source of Truth**: `amc8_atlas/tagged_questions/*.json`
- **Production Data**: `amc8_web/public/questions/*.json`
- **Taxonomy Index**: `amc8_web/public/category_map.json`
- **Issues Log**: `amc8_web/public/parsing_rendering_issues.json`

## 5. Utility Scripts

### `fix_json_latex.py`
Use this script to fix common LaTeX escape issues (e.g., `\times` becoming `\t` + `imes`) in JSON files.
```bash
python3 fix_json_latex.py amc8_atlas/tagged_questions/*.json
```
This script automatically:
- Detects single backslashes before LaTeX commands (`\times`, `\to`, `\frac`, etc.)
- Replaces them with double backslashes (`\\times`) for valid JSON.
- Preserves valid escapes like `\n` (newline) where appropriate.

### `run_incremental_pipeline.sh`
Use this shell script to run the entire end-to-end pipeline in the background. It sequentially runs parsing, tagging, and deployment.
```bash
bash run_incremental_pipeline.sh
```
**Status Check:**
```bash
tail -f pipeline_log.txt
```

---

## Summary
**"Touch only what is broken. Add only what is new."**
