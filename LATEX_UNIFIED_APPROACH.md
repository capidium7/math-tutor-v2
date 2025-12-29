# Unified LaTeX Approach for Math Atlas

## Overview
This document describes the unified approach for parsing and rendering LaTeX mathematics in the Math Atlas project.

## Unified Format Standard

### LaTeX Delimiters
- **Inline Math**: `$...$` (single dollar signs)
- **Display Math**: `$$...$$` (double dollar signs)

### Why This Standard?
1. **Simplicity**: Only two delimiter types to handle
2. **Universality**: Widely supported across LaTeX renderers
3. **KaTeX Native**: KaTeX handles these delimiters natively
4. **Clean JSON**: Single backslashes in JSON (no double-escaping needed)

> **Note on MathJax**: MathJax was considered but **REJECTED** after a deep-dive analysis of the dataset confirmed that KaTeX is fully capable of handling all Math Competition math content (including arrays). KaTeX was chosen for its superior performance (10-100x faster).

## Pipeline Flow

### Stage 1: Parsing (LLM Extraction)
**File**: `parse_questions.py`

The LLM extracts content from HTML and converts to clean HTML with standardized LaTeX:
- Converts MathML to LaTeX with `$...$` delimiters
- Converts any existing LaTeX to use `$...$` and `$$...$$` only
- Uses **single backslashes** in LaTeX (e.g., `\frac`, `\times`)
- Stores in JSON with proper escaping (JSON automatically escapes backslashes)

**Example Output**:
```json
{
  "question_html": "<p>Calculate $\\frac{3 \\times 5}{9 \\times 11}$</p>",
  "solutions": ["<p>We have $$\\frac{3 \\times 5}{9 \\times 11} = \\frac{15}{99}$$</p>"]
}
```

### Stage 2: Rendering (React/KaTeX)
**File**: `amc8_web/src/App.jsx`

The React component uses `react-katex` to render:
- Parses HTML with `html-react-parser`
- Detects `$...$` and `$$...$$` in text nodes
- Renders with `<InlineMath>` and `<BlockMath>` components
- KaTeX handles all LaTeX rendering

## Implementation Details

### LLM Prompt Guidelines
The prompt instructs the LLM to:
1. Convert all MathML to LaTeX
2. Use ONLY `$...$` for inline and `$$...$$` for display math
3. Use single backslashes (e.g., `\frac{a}{b}`)
4. Never mix MathML and LaTeX
5. Keep LaTeX clean and standard

### Rendering Logic
The renderer:
1. Splits text nodes on `$...$` and `$$...$$` patterns
2. Passes LaTeX content to KaTeX components
3. Handles errors gracefully (shows raw LaTeX on error)
4. Preserves HTML structure

## Benefits

1. **Consistency**: Single source of truth for math representation
2. **Reliability**: KaTeX is robust and well-tested
3. **Maintainability**: Simple, clear rules for both parsing and rendering
4. **Performance**: KaTeX is fast and efficient
5. **Debugging**: Easy to identify and fix LaTeX issues

## Migration Notes

- Old data with MathML or `\(` delimiters will still render via fallback handlers
- New parsing uses only the unified format
- Gradual migration: re-parse questions to update to new format
