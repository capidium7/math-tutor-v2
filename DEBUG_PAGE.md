# Debug Page Documentation

## Overview
The Debug Page (`/debug`) is a critical tool for visually inspecting question rendering and identifying issues. It provides two modes:
1. **Issues Only Mode** - Shows questions with detected rendering/parsing issues
2. **Year Selection Mode** - Shows all questions for a specific year (1985-2024)

## Critical Requirement: Production Parity

**⚠️ IMPORTANT: The debug page MUST use the exact same data sources and rendering code as the production UI.**

### Why This Matters
The debug page is used to verify that questions render correctly. If it uses different data or rendering logic than the production UI, issues may appear fixed in debug but still be broken in production (or vice versa).

### Implementation Requirements

#### 1. Data Source Parity
✅ **MUST USE:**
- Same JSON files from `/amc8_web/public/questions/` directory
- Same question data structure (`question.content.question_html`, `question.content.solutions`)
- Same taxonomy/category data from `category_map.json`

❌ **DO NOT:**
- Load from different directories (e.g., `/amc8_atlas/tagged_questions/` directly)
- Use different JSON field names
- Transform or preprocess data differently

#### 2. Rendering Code Parity
✅ **MUST USE:**
- Same `RenderHTML` component
- Pass the same props (especially the `question` object)
- Use the same CSS classes and styling
- Same image path resolution logic

❌ **DO NOT:**
- Create a separate rendering component for debug
- Skip passing the `question` prop to `RenderHTML`
- Use different HTML structure or classes

### Current Implementation (Correct)

```javascript
// DebugPage.jsx - CORRECT IMPLEMENTATION
import RenderHTML from './RenderHTML';

// Load questions from public directory (same as production)
fetch(`/questions/${id}.json`)
  .then(res => res.json())

// Render using same component and props as production
<RenderHTML 
  html={question.content.question_html} 
  question={question}  // ← CRITICAL: Must pass question object
/>
```

### Comparison with Production

The main question view in `App.jsx` uses:
```javascript
<RenderHTML 
  html={question.content.question_html} 
  question={question} 
/>
```

The debug page uses **identical code** - this is correct and must be maintained.

## File Locations

### Data Files (Production)
- **Question JSONs**: `/amc8_web/public/questions/*.json` (e.g., `2024_amc8_08.json`)
- **Taxonomy**: `/amc8_web/public/category_map.json`
- **Issues List**: `/amc8_web/public/parsing_rendering_issues.json`

### Source Files
- **Debug Page**: `/amc8_web/src/components/DebugPage.jsx`
- **Render Component**: `/amc8_web/src/components/RenderHTML.jsx`
- **Main App**: `/amc8_web/src/App.jsx`

## Data Pipeline

When updating question data:

1. **Source Data**: `/amc8_atlas/tagged_questions/*.json`
2. **Copy to Web**: Run `copy_to_web.py` or manually copy to `/amc8_web/public/questions/`
3. **Both Production and Debug** automatically use the updated files

### Important: Always Copy Updated Data

After modifying questions in `/amc8_atlas/`, you MUST copy them to `/amc8_web/public/questions/`:

```bash
cp /Users/sydai/Documents/mathTutorV2/amc8_atlas/tagged_questions/*.json \
   /Users/sydai/Documents/mathTutorV2/amc8_web/public/questions/
```

## URL Access

- **Issues Only**: `http://localhost:5173/#/debug`
- **Specific Year**: `http://localhost:5173/#/debug?year=2024`
- **Any Year**: `http://localhost:5173/#/debug?year=YYYY`

## Testing Checklist

When making changes to question rendering:

- [ ] Test in production UI (`/question/{id}`)
- [ ] Test in debug page (`/debug?year=YYYY`)
- [ ] Verify both show identical rendering
- [ ] Check that images load correctly in both
- [ ] Verify LaTeX/math renders the same way
- [ ] Confirm HTML structure is identical

## Common Mistakes to Avoid

### ❌ WRONG: Using different data sources
```javascript
// DON'T DO THIS
fetch('/amc8_atlas/tagged_questions/2024_amc8_08.json')
```

### ✅ CORRECT: Using production data
```javascript
// DO THIS
fetch('/questions/2024_amc8_08.json')  // Loads from public directory
```

### ❌ WRONG: Not passing question object
```javascript
// DON'T DO THIS
<RenderHTML html={question.content.question_html} />
```

### ✅ CORRECT: Passing question object
```javascript
// DO THIS
<RenderHTML html={question.content.question_html} question={question} />
```

## Maintenance Notes

- The debug page is NOT shown in the left navigation menu (intentional)
- Access via direct URL only
- The `RenderHTML` component uses the `question` prop for image path resolution
- Any changes to `RenderHTML` automatically apply to both production and debug

## Future Development

When adding new features:

1. **If modifying question rendering**: Update `RenderHTML.jsx` (affects both production and debug)
2. **If adding new data fields**: Ensure both production and debug access them the same way
3. **If changing data structure**: Update both `App.jsx` and `DebugPage.jsx` identically
4. **Always test in both views** before considering a change complete

## Version History

- **2025-11-29**: Initial documentation
- **Current Status**: Debug page correctly uses production data and rendering code
