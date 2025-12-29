# Sparky AI Tutor - Backend & Equation Rendering Reference

**Last Updated:** 2025-12-01  
**Purpose:** Complete reference guide for the Sparky AI Tutor backend, chat functionality, and equation rendering

---

## Table of Contents
1. [Overview](#overview)
2. [Backend Architecture](#backend-architecture)
3. [Starting the Servers](#starting-the-servers)
4. [Equation Rendering Setup](#equation-rendering-setup)
5. [Key Learnings](#key-learnings)
6. [Troubleshooting](#troubleshooting)
7. [File Structure](#file-structure)

---

## Overview

**Sparky** is an AI-powered math tutor that helps students with Math Competition problems. The system uses:
- **Frontend:** React (Vite) running on `http://localhost:5173`
- **Backend:** Express.js proxy server running on `http://localhost:3001`
- **AI Model:** Google Gemini 2.5 Pro (accessed via backend API)

The backend acts as a **secure proxy** to protect the API key and handle all AI communication.

---

## Backend Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   Frontend      │         │   Backend        │         │   Gemini API    │
│  (React/Vite)   │────────▶│  (Express.js)    │────────▶│   (Google AI)   │
│  Port 5173      │         │  Port 3001       │         │                 │
└─────────────────┘         └──────────────────┘         └─────────────────┘
     │                              │
     │                              │
     │  - FloatingAITutor.jsx       │  - server.js
     │  - Sends chat messages       │  - Proxies API requests
     │  - Renders responses         │  - Manages API key
     │  - KaTeX math rendering      │  - CORS handling
     └──────────────────────────────┘
```

### Key Components

#### Backend (`/backend/`)
- **`server.js`**: Express server that proxies requests to Gemini API
- **`.env`**: Contains `GEMINI_API_KEY` (never commit to git!)
- **`package.json`**: Dependencies (express, @google/generative-ai, dotenv, cors)

#### Frontend (`/amc8_web/src/components/`)
- **`FloatingAITutor.jsx`**: Main chat interface component
- **Imports:**
  - `react-markdown`: Renders markdown from AI responses
  - `remark-math`: Parses LaTeX math syntax
  - `rehype-katex`: Renders LaTeX equations
  - `katex/dist/katex.min.css`: Equation styling

---

## Starting the Servers

### Option 1: Start Both Servers Together (Recommended)
```bash
cd /Users/sydai/Documents/mathTutorV2
./start_servers.sh
```

This script:
1. Checks for `.env` file and API key
2. Starts backend server on port 3001
3. Starts frontend server on port 5173
4. Press `Ctrl+C` to stop both

### Option 2: Start Servers Individually

**Terminal 1 - Backend:**
```bash
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd /Users/sydai/Documents/mathTutorV2/amc8_web
npm run dev
```

### Verify Backend is Running
You should see:
```
🚀 Backend server running on http://localhost:3001
📡 Accepting requests from: http://localhost:5173
🔑 API Key configured: ✅ Yes
```

---

## Email Configuration (Feedback System)

To enable the "Feedback" feature (which sends emails to the developer), you must configure your email credentials in `backend/.env`.

### 1. Get an App Password (for Gmail)
- Go to [Google Account Security](https://myaccount.google.com/security)
- Enable **2-Step Verification**
- Search for **"App passwords"**
- Create a new one named "MathTutor"
- Copy the 16-character code

### 2. Update `.env`
Add these lines to your `backend/.env` file:
```env
GEMINI_API_KEY="your_gemini_key_here"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="abcd efgh ijkl mnop"  # Your 16-char App Password
EMAIL_TO="developer@example.com"  # Optional: Defaults to EMAIL_USER
```

### 3. Restart Backend
```bash
cd backend
npm run dev
```

You should see: `📧 Email configured: ✅ Yes`

---

## Equation Rendering Setup

### The Problem
Initially, when Sparky sent messages with LaTeX equations, the UI would **break** with large white spaces because:
1. ReactMarkdown wasn't configured to parse math syntax
2. No KaTeX plugins were included
3. Wide equations would overflow and break the layout

### The Solution

**Step 1: Install Dependencies** (already done)
```json
// In amc8_web/package.json
{
  "dependencies": {
    "katex": "^0.16.x",
    "react-katex": "^3.x.x",
    "remark-math": "^6.x.x",
    "rehype-katex": "^7.x.x"
  }
}
```

**Step 2: Configure FloatingAITutor.jsx**

```jsx
// Import math rendering libraries
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import 'katex/dist/katex.min.css';

// Configure ReactMarkdown with math plugins
<ReactMarkdown 
    remarkPlugins={[remarkMath]}           // Parse $...$ and $$...$$ syntax
    rehypePlugins={[rehypeRaw, rehypeKatex]} // Render equations with KaTeX
    components={{
        // Prevent layout breaks
        p: ({node, ...props}) => <p className="my-1 break-words" {...props} />,
        code: ({node, inline, ...props}) => 
            inline 
                ? <code className="px-1 py-0.5 bg-slate-100 rounded text-[11px]" {...props} /> 
                : <code className="block p-2 bg-slate-50 rounded my-2 text-[11px] overflow-x-auto" {...props} />
    }}
>
    {msg.text}
</ReactMarkdown>
```

**Step 3: Add Overflow Protection**
```jsx
// Add overflow-x-auto to message container
<div className="p-2 rounded-lg text-xs leading-relaxed shadow-sm overflow-x-auto">
    {/* ReactMarkdown here */}
</div>
```

### Math Syntax Support

**Inline Math:**
```
The equation $x^2 + y^2 = z^2$ is Pythagorean theorem.
```
Renders: The equation x² + y² = z² is Pythagorean theorem.

**Block Math:**
```
$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$
```
Renders as a centered display equation.

---

## Key Learnings

### 1. **Two Servers Required**
- ❌ **Don't** expose API keys in frontend JavaScript
- ✅ **Do** use a backend proxy to handle API communication
- The backend server is essential for Sparky to work

### 2. **Math Rendering Requires Plugin Chain**
```
User Input → remarkMath → rehypeRaw → rehypeKatex → Rendered HTML
```
- `remarkMath`: Parses markdown with math syntax
- `rehypeRaw`: Allows HTML in markdown
- `rehypeKatex`: Converts LaTeX to HTML + CSS

### 3. **Layout Protection is Critical**
Without proper overflow handling, wide equations cause:
- Horizontal scrollbar on entire page
- Broken layouts
- White space at bottom
- Unusable chat interface

**Solution:** Add `overflow-x-auto` on message containers and `break-words` on text elements.

### 4. **Window Sizing Matters**
- **Original:** 500px width caused overlap with problem content
- **Updated:** 420px width provides better spacing
- Height: `75vh` (max 700px) is optimal for most screens

### 5. **Component Customization Prevents Breaks**
Custom components in ReactMarkdown allow:
- Proper text wrapping (`break-words`)
- Scrollable code blocks
- Controlled spacing
- Prevents default markdown styles from breaking layout

---

## Troubleshooting

### Error: "Cannot connect to the server"

**Symptoms:**
```
Sorry, I encountered an error. Cannot connect to the server. 
Please make sure the backend is running.
```

**Solution:**
1. Check if backend is running: `http://localhost:3001`
2. If not running, start it:
   ```bash
   cd /Users/sydai/Documents/mathTutorV2/backend
   npm run dev
   ```
3. Verify `.env` file exists with valid `GEMINI_API_KEY`

---

### Equations Not Rendering

**Symptoms:**
- Math shows as raw text: `$x^2$` instead of x²
- Equations look broken

**Solutions:**
1. Verify all imports are present in `FloatingAITutor.jsx`:
   ```jsx
   import rehypeKatex from 'rehype-katex';
   import remarkMath from 'remark-math';
   import 'katex/dist/katex.min.css';
   ```

2. Check ReactMarkdown has plugins configured:
   ```jsx
   remarkPlugins={[remarkMath]}
   rehypePlugins={[rehypeRaw, rehypeKatex]}
   ```

3. Ensure KaTeX CSS is loaded (check browser console for CSS errors)

---

### Large White Space at Bottom

**Symptoms:**
- Chat window has huge empty area below messages
- Can't see all content

**Solutions:**
1. Add `overflow-x-auto` to message container:
   ```jsx
   <div className="... overflow-x-auto">
   ```

2. Ensure custom components use proper classes:
   ```jsx
   components={{
       p: ({node, ...props}) => <p className="my-1 break-words" {...props} />
   }}
   ```

---

### API Quota Exceeded

**Symptoms:**
```
API quota exceeded. Please try again later.
```

**Solutions:**
1. Wait for quota to reset (usually 24 hours)
2. Check [Google AI Studio](https://aistudio.google.com) for quota limits
3. Consider upgrading API plan if needed
4. Implement rate limiting in backend if making too many requests

---

### Frontend and Backend Port Mismatch

**Symptoms:**
- CORS errors in browser console
- "Failed to fetch" errors

**Solutions:**
1. Verify `API_URL` in `FloatingAITutor.jsx`:
   ```jsx
   const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
   ```

2. Check backend CORS configuration in `server.js`:
   ```javascript
   const corsOptions = {
       origin: 'http://localhost:5173',
       // ...
   };
   ```

3. Ensure both servers are running on correct ports

---

## File Structure

```
mathTutorV2/
├── backend/
│   ├── .env                      # API key (DO NOT COMMIT)
│   ├── .env.example             # Template for .env
│   ├── package.json             # Backend dependencies
│   ├── server.js                # Express proxy server
│   └── README.md                # Backend-specific docs
│
├── amc8_web/
│   ├── src/
│   │   ├── components/
│   │   │   └── FloatingAITutor.jsx  # Sparky chat component
│   │   └── contexts/
│   │       └── ActiveQuestionContext.jsx  # Tracks current question
│   └── package.json             # Frontend dependencies
│
├── start_servers.sh             # Start both servers
├── setup_backend.sh             # Initial backend setup
├── BACKEND_SETUP.md            # Backend setup guide
├── BACKEND_PROXY_QUICKSTART.md # Quick start guide
└── SPARKY_BACKEND_REFERENCE.md # This file
```

---

## Best Practices

### 1. **Always Run Backend for Sparky**
Sparky requires the backend to function. No backend = no AI responses.

### 2. **Never Commit `.env` File**
The `.env` file contains your API key. It's in `.gitignore` for security.

### 3. **Test Equation Rendering**
When making changes to the chat interface, test with equations:
```
Can you explain $f(x) = x^2 + 2x + 1$?

Show me:
$$
\sum_{i=1}^{n} i = \frac{n(n+1)}{2}
$$
```

### 4. **Monitor Console for Errors**
- Backend console: Shows API errors, request logs
- Browser console: Shows rendering errors, CORS issues

### 5. **Keep Window Dimensions Balanced**
- Width: 420px (doesn't overlap problem content)
- Height: 75vh (max 700px)
- These provide optimal UX without breaking layout

---

## Quick Reference Commands

```bash
# Start both servers
./start_servers.sh

# Start backend only
cd backend && npm run dev

# Start frontend only
cd amc8_web && npm run dev

# Check backend status
curl http://localhost:3001/api/health

# Stop all node processes (use carefully!)
pkill -f "node"

# View backend logs
cd backend && npm run dev
# (logs appear in console)
```

---

## Related Documentation

- **BACKEND_SETUP.md**: Initial backend installation and configuration
- **BACKEND_PROXY_QUICKSTART.md**: Quick start guide for backend
- **BACKEND_STRATEGY.md**: Architecture decisions and rationale
- **AI_TUTOR_IMPLEMENTATION.md**: Sparky's personality and features
- **AI_CHATBOT_SUMMARY.md**: Overall chatbot functionality

---

## Maintenance Notes

### When to Restart Backend
- After changing `.env` file
- After API key rotation
- After modifying `server.js`
- If experiencing connection issues

### When to Restart Frontend
- After changing React components
- After adding new dependencies
- After modifying Vite config
- Usually auto-reloads via HMR (Hot Module Replacement)

### Updating Dependencies
```bash
# Backend
cd backend
npm update
npm audit fix

# Frontend
cd amc8_web
npm update
npm audit fix
```

---

## Support & Resources

- **Google Gemini API Docs**: https://ai.google.dev/tutorials
- **React Markdown**: https://github.com/remarkjs/react-markdown
- **KaTeX**: https://katex.org/
- **Express.js**: https://expressjs.com/

---

## Version History

- **v2.1** (2025-12-01): Added Email Feedback System (Nodemailer) and Streaming Responses
- **v1.1** (2025-12-01): Added equation rendering with KaTeX, fixed layout issues
- **v1.0** (Initial): Basic chat functionality with backend proxy

---

**End of Reference Document**
