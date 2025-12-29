# Math Tutor Backend

Backend proxy server for the Gemini AI chatbot.

## Key Design Choices

- **Model**: Gemini 2.5 Pro (most capable model for math tutoring)
- **Security**: API key stored server-side only, never exposed to frontend
- **Rate Limiting**: 30 requests per 15 minutes per IP to prevent abuse
- **Architecture**: Express.js proxy between React frontend and Gemini API

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Create a `.env` file (or copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```
   
   **Get your API key from:** https://makersuite.google.com/app/apikey

3. **Start the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-30T18:25:00.000Z"
}
```

### `POST /api/chat`
Send a message to the AI chatbot.

**Request:**
```json
{
  "message": "What is 2 + 2?",
  "history": [
    { "role": "user", "text": "Hello!" },
    { "role": "model", "text": "Hi! How can I help?" }
  ]
}
```

**Response:**
```json
{
  "response": "2 + 2 equals 4.",
  "timestamp": "2025-11-30T18:25:00.000Z"
}
```

**Note:** The initial AI greeting message is automatically filtered from history to ensure compatibility with Gemini API requirements.

## Rate Limiting

- **30 requests per 15 minutes** per IP address
- Prevents API abuse and controls costs

## Security Features

- ✅ API key stored securely in environment variables
- ✅ CORS configured for frontend only
- ✅ Rate limiting per IP
- ✅ Input validation
- ✅ Error handling without exposing sensitive details

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Your Google Gemini API key | Required |
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment (development/production) | development |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |
