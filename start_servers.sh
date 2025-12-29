#!/bin/bash

# Start both frontend and backend servers
# This script starts both servers in the background

echo "🚀 Starting Math Tutor Application..."
echo ""

# Check if backend/.env exists and has API key
if [ ! -f "backend/.env" ]; then
    echo "❌ Error: backend/.env not found!"
    echo "   Run ./setup_backend.sh first"
    exit 1
fi

if grep -q "GEMINI_API_KEY=$" backend/.env; then
    echo "❌ Error: GEMINI_API_KEY is not set in backend/.env"
    echo "   Please edit backend/.env and add your API key"
    exit 1
fi

echo "🔧 Starting backend server on port 3001..."
cd backend
npm run dev &
BACKEND_PID=$!
cd ..

echo "⏳ Waiting for backend to start..."
sleep 3

echo "🎨 Starting frontend server on port 5173..."
cd amc8_web
npm run dev &
FRONTEND_PID=$!
cd ..

echo ""
echo "✅ Both servers started!"
echo ""
echo "📡 Backend:  http://localhost:3001"
echo "🌐 Frontend: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for user to press Ctrl+C
trap "echo ''; echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT

wait
