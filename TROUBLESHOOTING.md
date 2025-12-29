# Troubleshooting & Common Issues

This document records common issues that cause the Math Atlas web app to crash or behave unexpectedly, along with their standard fixes.

## 1. Blank Screen (White Screen of Death)

**Symptoms:**
- The page loads but is completely white.
- No UI elements are visible.
- Browser console may show "Uncaught Error" or "React Error".

**Common Causes:**
1.  **Critical Data Missing**: The app fails to load `category_map.json` during initialization.
2.  **Invalid JSON**: `category_map.json` or a question file contains syntax errors (e.g., unescaped LaTeX backslashes).
3.  **Unhandled Fetch Errors**: A `fetch` call returns 404 (HTML), and `res.json()` fails.

**Solutions:**
- **Check `category_map.json`**: Ensure it exists in `amc8_web/public/` and is valid JSON.
- **Check Console**: Look for "Failed to load taxonomy" or `SyntaxError`.
- **Verify Data Paths**: Ensure you are fetching from `/questions/` (correct) and not a wrong path.
- **Restart Server**: Sometimes Vite gets stuck serving old cached files.

## 2. "Localhost refused to connect"

**Symptoms:**
- Browser shows a connection error page.
- The site is unreachable.

**Common Causes:**
1.  **Server Crash**: The `npm run dev` process died. This often happens if you edit a configuration file (like `vite.config.js`) or introduce a severe syntax error that the hot-reloader can't handle.
2.  **Port Conflict**: Another process stole port 5173.

**Solutions:**
- **Restart Server**: Go to the terminal running `npm run dev` and restart it.
- **Check Terminal Output**: Look for the crash error message (e.g., "Error: ...").

## 3. UI Flashing or Inconsistent Data

**Symptoms:**
- Data appears and then disappears.
- "No questions found" flashes before content loads.
- Debug page shows wrong counts.

**Common Causes:**
- **Race Conditions**: Multiple `useEffect` hooks updating the same state variable without using functional updates.
- **Overwriting State**: `setQuestions(newData)` replaces existing data instead of merging.

**Solutions:**
- **Use Functional Updates**: Always use `setState(prev => ({ ...prev, ...newData }))` when merging data from multiple async sources.
- **Check Dependencies**: Ensure `useEffect` dependency arrays `[]` are correct.

## 4. LaTeX Rendering Issues

**Symptoms:**
- Math looks like `20imes20` instead of `20 \times 20`.
- Math formulas are raw text or cut off.

**Common Causes:**
- **Single Backslashes in JSON**: JSON requires double backslashes for LaTeX commands (e.g., `\\times`, not `\times`).

**Solutions:**
- **Run Fix Script**: Use the utility script to auto-fix these issues:
  ```bash
  python3 fix_json_latex.py amc8_atlas/tagged_questions/*.json
  ```
- **Copy to Web**: Remember to copy the fixed files to `amc8_web/public/questions/`.

## 5. "Production Parity" Issues

**Symptoms:**
- A bug is fixed in the Debug Page but still exists in the Main App (or vice versa).

**Common Causes:**
- **Different Data Sources**: One view loads from `/questions/` and the other from root `/`.

**Solutions:**
- **Enforce Single Source**: Ensure ALL components fetch from `/questions/${id}.json`.
- **Check `DEBUG_PAGE.md`**: Verify you are following the parity guidelines.
