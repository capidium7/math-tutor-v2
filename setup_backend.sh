#!/bin/bash

# Quick Setup Script for Backend Proxy
# Run this script to set up your backend in one go

echo "🚀 Setting up Math Tutor Backend..."
echo ""

# Check if .env exists
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating .env file..."
    cat > backend/.env << 'EOF'
# Gemini API Key (Get from: https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=

# Server Configuration
PORT=3001
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
EOF
    echo "✅ Created backend/.env"
    echo ""
    echo "⚠️  IMPORTANT: You need to add your Gemini API key to backend/.env"
    echo "   1. Get your API key from: https://makersuite.google.com/app/apikey"
    echo "   2. Edit backend/.env and set GEMINI_API_KEY=your_key_here"
    echo ""
else
    echo "✅ backend/.env already exists"
    echo ""
fi

# Check if API key is set
if grep -q "GEMINI_API_KEY=$" backend/.env || grep -q "GEMINI_API_KEY=your_gemini_api_key_here" backend/.env; then
    echo "⚠️  WARNING: GEMINI_API_KEY is not set in backend/.env"
    echo "   Please edit backend/.env and add your API key"
    echo ""
fi

echo "📦 Installing backend dependencies..."
cd backend && npm install
cd ..

echo ""
echo "✅ Backend setup complete!"
echo ""
echo "📋 Next steps:"
echo "   1. Edit backend/.env and add your Gemini API key"
echo "   2. Start the backend: cd backend && npm run dev"
echo "   3. In another terminal, start the frontend: cd amc8_web && npm run dev"
echo ""
