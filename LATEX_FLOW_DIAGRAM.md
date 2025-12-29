# LaTeX Flow Diagram

## Data Flow: From Source to Display

```
┌─────────────────────────────────────────────────────────────────┐
│                     SOURCE HTML (Wiki)                          │
│  Contains: MathML tags + LaTeX appended + Regular HTML         │
│  Example: <math><mrow>...</mrow>\frac{3}{5}</math>            │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              PARSING (parse_questions.py)                       │
│  LLM Task: Convert to Unified Format                           │
│  • Extracts math from MathML                                   │
│  • Converts to $...$ (inline) or $$...$$ (display)            │
│  • Uses single backslashes: \frac{3}{5}                       │
│  • Removes all MathML tags                                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│           PARSED JSON (parsed_questions/)                       │
│  Clean HTML + Standardized LaTeX                               │
│  {                                                              │
│    "question_html": "<p>Calculate $\\frac{3}{5}$</p>",        │
│    "solutions": ["<p>$$\\frac{3}{5} = 0.6$$</p>"]            │
│  }                                                              │
│  Note: JSON auto-escapes to {"question_html": "...$\\\\frac..."} │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              TAGGING (tag_questions.py)                         │
│  Adds categories, difficulty, tags                             │
│  LaTeX content passes through unchanged                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│           TAGGED JSON (tagged_questions/)                       │
│  Same LaTeX format + metadata                                  │
│  Copied to: amc8_web/public/questions/                        │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│              WEB APP (React + KaTeX)                            │
│  RenderHTML Component:                                          │
│  1. Parse HTML with html-react-parser                          │
│  2. Detect $$...$$ → <BlockMath> (KaTeX)                      │
│  3. Detect $...$ → <InlineMath> (KaTeX)                       │
│  4. Legacy support: <math>, \(...\), \[...\]                  │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                  RENDERED OUTPUT                                │
│  Beautiful math rendered by KaTeX                              │
│  Example: 3/5 displays as proper fraction                     │
└─────────────────────────────────────────────────────────────────┘
```

## Key Points

### Parsing Stage
- **Input**: Mixed MathML + LaTeX
- **Output**: Clean HTML with `$...$` and `$$...$$` only
- **Tool**: Gemini LLM with detailed prompt

### Storage Stage
- **Format**: JSON with escaped backslashes
- **Example**: `"$\\frac{3}{5}$"` stored as `"$\\\\frac{3}{5}$"` in JSON
- **Reading**: JavaScript automatically unescapes to `$\frac{3}{5}$`

### Rendering Stage
- **Library**: KaTeX (via react-katex)
- **Delimiters**: Native support for `$` and `$$`
- **Fallback**: Legacy format handlers for old data

## Benefits of This Flow

1. **Clean Separation**: Each stage has a clear responsibility
2. **Standard Format**: Single source of truth for math representation
3. **Robust Rendering**: KaTeX is battle-tested and fast
4. **Easy Debugging**: Can inspect JSON at any stage
5. **Future-Proof**: Easy to update or migrate to new renderers
