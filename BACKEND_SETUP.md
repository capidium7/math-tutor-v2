# Backend Setup Guide

## 🎯 Key Design Decisions

### Architecture
- **Backend Proxy**: Express.js server sits between frontend and Gemini API
- **Security First**: API key stored server-side only, never exposed to client
- **Rate Limiting**: 30 requests per 15 minutes per IP to prevent abuse and control costs

### AI Model
- **Gemini 2.5 Pro**: Most capable model for math tutoring
- **Benefits**: 
  - Superior reasoning for complex math problems
  - Up to 8,192 token responses (detailed explanations)
  - Thinking mode for deeper problem-solving
  - 1M token context window

### Why Backend Proxy?
✅ **Security**: API keys never exposed in browser  
✅ **Cost Control**: Rate limiting prevents runaway API usage  
✅ **Flexibility**: Easy to switch models, add features, or implement caching  
✅ **Production Ready**: Can add authentication, logging, analytics  

---

## 🚀 Quick Start

Follow these steps to set up the backend proxy for your AI chatbot:

### 1. Get Your Gemini API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"** or **"Get API Key"**
4. Copy the generated API key (starts with `AIza...`)

### 2. Configure the Backend

**Option A - Interactive (Recommended):**
```bash
cd /Users/sydai/Documents/mathTutorV2
./configure_api_key.sh
```

**Option B - Manual:**
```bash
cd /Users/sydai/Documents/mathTutorV2/backend
cp .env.example .env
# Edit .env and add: GEMINI_API_KEY=your_actual_key_here
```

### 3. Start Everything

**Option A - Both servers at once:**
```bash
cd /Users/sydai/Documents/mathTutorV2
./start_servers.sh
```

**Option B - Separate terminals:**
```bash
# Terminal 1 - Backend
cd /Users/sydai/Documents/mathTutorV2/backend
npm run dev

# Terminal 2 - Frontend  
cd /Users/sydai/Documents/mathTutorV2/amc8_web
npm run dev
```

### 4. Test the Chatbot

1. Open your browser to `http://localhost:5173`
2. Navigate to a page with the AI Tutor chatbot
3. Try asking a question!

---

## 🔧 Troubleshooting

### "Cannot connect to the server"

**Problem:** Frontend can't reach the backend.

**Solutions:**
- Make sure the backend server is running (`npm run dev` in the `backend` folder)
- Check that the backend is on port 3001
- Verify CORS settings in `server.js`

### "API Key not configured"

**Problem:** Backend doesn't have a valid API key.

**Solutions:**
- Check that `.env` file exists in the `backend` folder
- Verify `GEMINI_API_KEY` is set correctly in `.env`
- Restart the backend server after changing `.env`

### "API quota exceeded"

**Problem:** You've hit the free tier limits.

**Solutions:**
- Wait for the quota to reset (usually daily)
- Upgrade to a paid plan in Google Cloud Console
- Check [Google AI pricing](https://ai.google.dev/pricing)

### "Too many requests"

**Problem:** Rate limit triggered (30 requests per 15 minutes).

**Solutions:**
- Wait 15 minutes for the rate limit to reset
- Adjust rate limits in `server.js` if needed

---

## 📊 API Usage & Costs

### Free Tier (Gemini 1.5 Flash)
- **60 requests per minute**
- **1,500 requests per day**
- **1 million requests per month**

This is **very generous** for most educational applications!

### Monitoring Usage

Check your API usage at: https://makersuite.google.com/app/apikey

---

## 🔒 Security Best Practices

✅ **DO:**
- Keep your `.env` file private (it's in `.gitignore`)
- Use environment variables for sensitive data
- Monitor your API usage regularly
- Set appropriate rate limits

❌ **DON'T:**
- Commit `.env` files to Git
- Share your API key publicly
- Hardcode API keys in your code
- Expose your backend publicly without authentication (for production)

---

## 🚀 Deployment (Production)

**👉 See [DEPLOYMENT.md](./DEPLOYMENT.md) for the official production manual.**

It covers:
1.  Deploying Backend to **Render**.
2.  Deploying Frontend to **Vercel**.
3.  Configuring Environment Variables.
4.  Setting up **Manual Release** strategy.

---

## 📝 Development Workflow

### Running Both Servers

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

### Making Changes

- **Backend changes:** Server auto-reloads (using `--watch` flag)
- **Frontend changes:** Vite hot-reloads automatically

---

## 🎯 Next Steps

Consider adding:
- [ ] User authentication
- [ ] Chat history persistence (database)
- [ ] Analytics and usage tracking
- [ ] Custom system prompts for math tutoring
- [ ] Streaming responses for better UX
- [ ] Multi-language support

---

Need help? Check the main README or the backend/README.md for more details!
