# Sparky Quick Troubleshooting Guide

**Quick reference for common Sparky issues and fixes**

---

## 🚨 "Cannot connect to the server"

### Quick Fix:
```bash
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev
```

### Verification:
You should see:
```
🚀 Backend server running on http://localhost:3001
🔑 API Key configured: ✅ Yes
```

---

## 🚨 Equations Not Rendering (Show as $x^2$ instead of x²)

### Check List:
1. ✅ Backend is running
2. ✅ Browser console shows no errors
3. ✅ KaTeX CSS is loaded

### If Still Broken:
Restart frontend dev server:
```bash
cd /Users/sydai/Documents/mathTutorV2/amc8_web
# Press Ctrl+C to stop current server
npm run dev
```

---

## 🚨 White Space or Broken Layout

### Quick Fix:
Clear browser cache and hard reload:
- **Mac:** `Cmd + Shift + R`
- **Windows/Linux:** `Ctrl + Shift + R`

### If Persists:
Check browser console for CSS errors. The issue is likely from missing overflow protection.

---

## 🚨 Both Servers Not Starting

### Use the Helper Script:
```bash
cd /Users/sydai/Documents/mathTutorV2
./start_servers.sh
```

This handles:
- ✅ Checking for API key
- ✅ Starting backend first
- ✅ Starting frontend after backend is ready
- ✅ Proper shutdown on Ctrl+C

---

## 🚨 API Quota Exceeded

### Immediate Actions:
1. Wait 24 hours for quota reset
2. Check Google AI Studio: https://aistudio.google.com
3. Reduce request frequency

### Prevention:
Don't spam Sparky with rapid requests!

---

## 🚨 Port Already in Use

### Backend (Port 3001):
```bash
lsof -ti:3001 | xargs kill -9
cd backend && npm run dev
```

### Frontend (Port 5173):
```bash
lsof -ti:5173 | xargs kill -9
cd amc8_web && npm run dev
```

---

## 🚨 Changes Not Showing Up

### For Frontend Changes:
Usually auto-reloads (Vite HMR), but if not:
- Check terminal for errors
- Hard refresh browser (`Cmd+Shift+R`)
- Restart dev server if needed

### For Backend Changes:
Always restart backend after changes:
```bash
# In backend terminal: Ctrl+C
npm run dev
```

---

## 🧪 Test if Everything is Working

### 1. Check Backend Health:
```bash
curl http://localhost:3001/api/health
```
Should return: `{"status":"ok"}`

### 2. Check Frontend:
Open: http://localhost:5173
- Should see Math Atlas homepage
- No console errors

### 3. Test Sparky:
1. Click Sparky button (bottom-right)
2. Send message: "What is $x^2 + 1$?"
3. Should see:
   - Response from Sparky
   - Equation renders as: x² + 1

---

## 📋 Daily Startup Checklist

```bash
# Option A: Use helper script (recommended)
cd /Users/sydai/Documents/mathTutorV2
./start_servers.sh

# Option B: Manual start
# Terminal 1:
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev

# Terminal 2:
cd /Users/sydai/Documents/mathTutorV2/amc8_web
npm run dev
```

✅ Verify both are running  
✅ Open http://localhost:5173  
✅ Test Sparky chat  
✅ Ready to work!

---

## 💡 Pro Tips

1. **Keep both terminals visible** so you can see errors immediately
2. **Check backend terminal** for API errors and request logs
3. **Check browser console** for frontend errors
4. **Use the start_servers.sh script** - it handles everything correctly
5. **Don't worry about stopping/restarting** - the dev servers handle hot reload

---

## 📞 When All Else Fails

1. Stop everything:
   ```bash
   pkill -f "node"
   ```

2. Restart from scratch:
   ```bash
   cd /Users/sydai/Documents/mathTutorV2
   ./start_servers.sh
   ```

3. Check for detailed logs in both terminal windows

4. Review full documentation: `SPARKY_BACKEND_REFERENCE.md`

---

**Remember:** Sparky needs BOTH servers running! 🚀
