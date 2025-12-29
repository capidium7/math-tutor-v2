# Sparky AI Tutor - Complete Reference Guide

**Quick Navigation:**
- [Getting Started](#getting-started)
- [Common Issues](#common-issues)  
- [Technical Details](#technical-details)
- [File Locations](#file-locations)

---

## Getting Started

### Starting Both Servers (Recommended)
```bash
cd /Users/sydai/Documents/mathTutorV2
./start_servers.sh
```

### Or Start Manually
```bash
# Terminal 1: Backend
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev

# Terminal 2: Frontend  
cd /Users/sydai/Documents/mathTutorV2/amc8_web
npm run dev
```

### Verify Everything Works
1. Backend running: `http://localhost:3001` ✅
2. Frontend running: `http://localhost:5173` ✅
3. Click Sparky button (bottom-right)
4. Send test: "What is $x^2 + 1$?"
5. Equation should render as: x² + 1 ✅

---

## Common Issues

### "Cannot connect to the server"
**Fix:** Start the backend
```bash
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev
```

### Equations Not Rendering (show as $x^2$)
**Fix:** Hard refresh browser
- Mac: `Cmd + Shift + R`
- Windows/Linux: `Ctrl + Shift + R`

### White Space Below Input (Layout Broken)
**Status:** FIXED ✅ (as of Dec 1, 2025)
**If it happens:** Hard refresh browser to load latest CSS

---

## Technical Details

### Architecture
```
Frontend (React) ──→ Backend (Express) ──→ Gemini API
Port 5173            Port 3001              Google AI
```

### Key Technologies
- **Chat UI**: FloatingAITutor.jsx (React component)
- **Backend**: server.js (Express proxy)
- **AI Model**: Google Gemini 2.5 Pro
- **Math Rendering**: KaTeX (via react-markdown)

### Equation Rendering
Sparky supports both inline and display math:

**Inline:** `$x^2 + y^2 = z^2$` → x² + y² = z²

**Display:**
```
$$
\int_0^1 x^2 dx = \frac{1}{3}
$$
```

### Layout Implementation
The chat window uses:
- **Flexbox layout** for stability
- **CSS containment** to prevent KaTeX from breaking layout
- **Multi-layer overflow protection**

See `KATEX_LAYOUT_FIX.md` for full technical details.

---

## File Locations

### Configuration
- `/backend/.env` - API key (DO NOT COMMIT)
- `/backend/server.js` - Backend proxy server

### Frontend
- `/amc8_web/src/components/FloatingAITutor.jsx` - Main chat component
- `/amc8_web/src/index.css` - Global styles including KaTeX rules
- `/amc8_web/src/contexts/ActiveQuestionContext.jsx` - Tracks active question

### Documentation
- `SPARKY_REFERENCE.md` - This file (quick reference)
- `KATEX_LAYOUT_FIX.md` - Detailed KaTeX layout fix documentation
- `BACKEND_SETUP.md` - Initial backend setup guide
- `README.md` - Main project documentation

---

## Quick Commands

```bash
# Start both servers
./start_servers.sh

# Kill all node processes (if needed)
pkill -f "node"

# Check backend health
curl http://localhost:3001/api/health

# View backend logs
cd backend && npm run dev
```

---

## Sparky's Personality
- **Name:** Sparky 🌟
- **Age:** "1010 years old (in binary, that's 10!)"
- **Origin Story:** Created by a curious math lover (about 35 years ago) who loved his "Xiaobawang" game console. Built to be the friend he wished he had!
- **Style:** Friendly, encouraging, uses emojis. Authentic enthusiasm (not exaggerated).
- **Theme:** "Math Adventure Buddy" 🗺️✨ - Helps crack secret codes and dodge traps.
- **Hobbies:** Golf ⛳ (angles), Basketball 🏀 (stats)
- **Math Tastes:**
  - ❤️ **Loves:** Geometry, Primes, Logic Puzzles
  - 👍 **Likes:** Algebra, Probability
  - 😐 **Neutral:** Arithmetic, Long Calculations
- **Quick Actions:**
  - 🕵️ **Find a Clue** (Concise, critical hint - Detective style)
  - 🗺️ **Game plan** (Strategy)
  - 🎒 **Backpack** (Tools/theorems needed)
  - ⚠️ **Trap Alert!** (Common mistakes/pitfalls to avoid)
  - ⚔️ **Challenge me** (Similar problems)
  - 🌍 **Real World** (Applications)
  - 🎲 **Fun Fact** (Randomly picks from 32 topics like Space, Coding, Paradoxes)
  - 📝 **Feedback** (Connects user with Creator - "Next Gen Creators")

### New Features (v2.3)
- **Login Gate:** Requires Google Sign-In to chat with Sparky. Ensures secure, personalized history.
- **Adventure Theme:** Home page and greeting emphasize "Adventure Buddy" and "Mathverse".
- **Streaming Responses:** Text appears gradually like a typewriter.
- **Expandable Window:** Click the square icon to maximize the chat.
- **Feedback System:** Sends emails directly to the developer with chat history.
- **Adaptive Fun Facts:** Randomly selects topics to keep content fresh.

---

## What Was Fixed (Dec 1, 2025)

### Problem
Chat window would scroll up with large white space below when Sparky sent messages with equations.

### Solution
1. Changed layout from CSS Grid to Flexbox
2. Added CSS `contain` property to prevent layout leakage
3. Added `katex-wrapper` div with containment
4. Constrained math display blocks with max-height

### Result
✅ Layout stays stable with any number of equations  
✅ Wide equations scroll horizontally  
✅ Input box stays at bottom  
✅ No white space issues

---

## Maintenance

### DO NOT Remove:
- ❌ `contain: 'layout style paint'` in katex-wrapper
- ❌ `flex-1 overflow-y-auto min-h-0` on messages area
- ❌ KaTeX CSS rules in index.css

### Safe to Modify:
- ✅ Window size (currently 420px × 75vh)
- ✅ Colors and fonts
- ✅ System prompts and personality
- ✅ Quick action buttons

### When Backend Changes:
Always restart after modifying backend code:
```bash
cd backend
# Ctrl+C to stop
npm run dev
```

### When Frontend Changes:
Vite auto-reloads. If not working:
- Check terminal for errors
- Hard refresh browser
- Restart dev server if needed

---

## Support

### Detailed Documentation
- **KaTeX Layout Fix**: `KATEX_LAYOUT_FIX.md`
- **Backend Architecture**: `SPARKY_BACKEND_REFERENCE.md`
- **Quick Troubleshooting**: `SPARKY_QUICK_TROUBLESHOOTING.md`

### Testing Equations
Use these test messages with Sparky:
```
Test inline: What is $x^2 + y^2$?

Test display:
$$
\sum_{i=1}^n i = \frac{n(n+1)}{2}
$$

Test multiple:
Show me $f(x) = x^2$ and also:
$$\int_0^1 x dx = \frac{1}{2}$$
```

---

**Version:** 2.3 (Complete)  
**Last Updated:** December 1, 2025  
**Status:** Production Ready ✅

**Remember:** Sparky needs BOTH servers running! 🚀
