#!/bin/bash

# Interactive script to configure your Gemini API key

echo "🔑 Gemini API Key Configuration"
echo "================================"
echo ""

# Check if .env exists
if [ -f "backend/.env" ]; then
    echo "✅ Found existing backend/.env file"
    
    # Check if API key is already set
    if grep -q "^GEMINI_API_KEY=AIza" backend/.env; then
        echo "✅ API key appears to be configured"
        echo ""
        read -p "Do you want to update it? (y/n): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "Keeping existing configuration."
            exit 0
        fi
    fi
else
    echo "📝 Creating new backend/.env file..."
    cat > backend/.env << 'EOF'
# Gemini API Key (Get from: https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=

# Server Configuration
PORT=3001
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
EOF
fi

echo ""
echo "📋 Instructions:"
echo "1. Go to: https://makersuite.google.com/app/apikey"
echo "2. Sign in with your Google account"
echo "3. Click 'Create API Key' or 'Get API Key'"
echo "4. Copy the key (it starts with 'AIza...')"
echo ""
read -p "Paste your Gemini API key here: " api_key

# Validate the key format
if [[ ! $api_key =~ ^AIza ]]; then
    echo ""
    echo "⚠️  Warning: The key doesn't start with 'AIza'. Are you sure this is correct?"
    read -p "Continue anyway? (y/n): " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Cancelled. Please try again with the correct API key."
        exit 1
    fi
fi

# Update the .env file
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    sed -i '' "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=$api_key|" backend/.env
else
    # Linux
    sed -i "s|^GEMINI_API_KEY=.*|GEMINI_API_KEY=$api_key|" backend/.env
fi

echo ""
echo "✅ API key configured successfully!"
echo ""
echo "🚀 Next steps:"
echo "   1. Start the backend:  cd backend && npm run dev"
echo "   2. Start the frontend: cd amc8_web && npm run dev"
echo ""
echo "   Or use the convenience script: ./start_servers.sh"
echo ""
