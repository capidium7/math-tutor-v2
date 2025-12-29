# 🎯 Backend Proxy Setup - Quick Reference

## Key Design Decisions

### 🏗️ Architecture
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│                 │         │                 │         │                 │
│   Frontend      │────────▶│   Backend       │────────▶│  Gemini API     │
│   (React)       │         │   (Express)     │         │  (Google)       │
│                 │         │                 │         │                 │
│  localhost:5173 │         │  localhost:3001 │         │  2.5 Pro Model  │
└─────────────────┘         └─────────────────┘         └─────────────────┘
     User's                    Your Server              Google's Servers
     Browser                   (API Key Here)
```

### 🤖 AI Model Choice
- **Model**: Gemini 2.5 Pro
- **Why**: Most capable model for complex math tutoring
- **Features**: 
  - 1M token context window
  - 8K token max output (detailed explanations)
  - Advanced reasoning and thinking mode
  - Superior performance on mathematical problems

### 🔐 Security Design
- **API Key**: Server-side only (never in browser)
- **Rate Limiting**: 30 requests per 15 minutes per IP
- **CORS**: Restricted to frontend origin only
- **Git Protection**: `.env` file in `.gitignore`

---

## ✅ What's Done

- ✅ Backend server created (`backend/server.js`)
- ✅ Dependencies installed
- ✅ Frontend updated to use backend API
- ✅ Rate limiting configured
- ✅ Error handling implemented
- ✅ Setup scripts created
- ✅ Documentation written
- ✅ Gemini 2.5 Pro configured

---

## 🚀 To Get Started (3 Steps)

### Step 1: Get API Key
Visit: https://makersuite.google.com/app/apikey
- Sign in with Google
- Click "Create API Key"
- Copy the key (starts with `AIza...`)

### Step 2: Configure Backend
```bash
cd /Users/sydai/Documents/mathTutorV2/backend
nano .env  # or use any text editor
```

Add your API key:
```env
GEMINI_API_KEY=AIza...your_actual_key_here
```

### Step 3: Start Everything
```bash
cd /Users/sydai/Documents/mathTutorV2

# Option A: Use the convenience script
./start_servers.sh

# Option B: Manual (in separate terminals)
# Terminal 1:
cd backend && npm run dev

# Terminal 2:
cd amc8_web && npm run dev
```

## 📍 File Locations

```
/Users/sydai/Documents/mathTutorV2/
├── backend/
│   ├── server.js           # Main backend server
│   ├── package.json        # Backend dependencies
│   ├── .env               # YOUR API KEY GOES HERE
│   ├── .env.example       # Template
│   └── README.md          # Backend docs
│
├── amc8_web/
│   └── src/components/
│       └── GeminiChat.jsx # Updated to use backend
│
├── BACKEND_SETUP.md       # Full setup guide
├── setup_backend.sh       # Setup script
└── start_servers.sh       # Start both servers
```

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| **API Key Storage** | Server-side only (`.env` file) |
| **Git Protection** | `.env` in `.gitignore` |
| **Rate Limiting** | 30 requests per 15 minutes per IP |
| **CORS** | Only allows requests from your frontend |
| **Error Handling** | No sensitive data exposed to users |

## 📊 API Limits (Free Tier)

- **Per Minute**: 60 requests
- **Per Day**: 1,500 requests  
- **Per Month**: 1 million requests

This is **very generous** for an educational app!

## 🎨 What Changed in the Frontend

**Before:**
- Frontend called Gemini API directly
- API key stored in browser localStorage
- Security risk if deployed publicly

**After:**
- Frontend calls your backend
- Backend calls Gemini API
- API key secure on server
- Ready for production deployment

## 🧪 Testing

1. Start both servers
2. Open http://localhost:5173
3. Navigate to a page with the AI Tutor
4. Ask a question like "What is 2 + 2?"
5. You should get a response!

## ❌ Troubleshooting

| Error | Solution |
|-------|----------|
| "Cannot connect to server" | Make sure backend is running on port 3001 |
| "API key not configured" | Add `GEMINI_API_KEY` to `backend/.env` |
| "Too many requests" | Wait 15 minutes or adjust rate limit |
| Port 3001 in use | Change `PORT` in `backend/.env` |

## 📚 Documentation

- **Full Setup Guide**: `BACKEND_SETUP.md`
- **Backend API Docs**: `backend/README.md`
- **Main README**: `README.md`

## 🚀 Next Steps (Optional)

Consider adding:
- [ ] User authentication
- [ ] Chat history persistence
- [ ] Custom system prompts for math tutoring
- [ ] Streaming responses
- [ ] Analytics/usage tracking

## 💡 Pro Tips

1. **Development**: Use `npm run dev` for auto-reload
2. **Production**: Deploy backend to Railway/Render/Vercel
3. **Monitoring**: Check usage at https://makersuite.google.com/app/apikey
4. **Cost Control**: Rate limiting prevents runaway costs

---

**Need help?** Check `BACKEND_SETUP.md` for detailed troubleshooting!
