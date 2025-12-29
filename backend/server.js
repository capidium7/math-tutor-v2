/**
 * Math Tutor Backend - Gemini API Proxy
 * 
 * Key Design Decisions:
 * 1. Backend Proxy Architecture: API key stored server-side for security
 * 2. Gemini 2.5 Pro: Most capable model for complex math tutoring
 * 3. Rate Limiting: 30 requests per 15 min per IP to control costs
 * 4. CORS: Restricted to frontend origin only
 * 5. Error Handling: Graceful errors without exposing sensitive details
 * 
 * Architecture:
 * Frontend (React) -> Backend (Express) -> Gemini API (Google)
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    // TODO: Add your production domain to ALLOWED_ORIGINS environment variable
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'];

app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    credentials: true
}));

// Rate limiting
// Prevents abuse and controls API costs
const limiter = rateLimit({
    windowMs: (process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000), // Default 15 minutes
    max: (process.env.RATE_LIMIT_MAX || 100), // Default 100 requests per window
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Apply rate limiting to chat endpoint
app.use('/api/chat', limiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const { message, history, systemInstruction } = req.body;

        // Validate request
        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'Message is required and must be a string' });
        }

        if (!Array.isArray(history)) {
            return res.status(400).json({ error: 'History must be an array' });
        }

        // Check if API key is configured
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('GEMINI_API_KEY is not configured');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        // Initialize Gemini AI with 2.5 Pro model
        // This is the most capable model for complex math tutoring
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: "gemini-2.5-pro",
            systemInstruction: systemInstruction,
            generationConfig: {
                temperature: 0.7,      // Balanced creativity vs consistency
                topK: 64,              // Consider top 64 tokens (2.5 Pro supports higher)
                topP: 0.95,            // Nucleus sampling threshold
                maxOutputTokens: 8192, // Allow detailed explanations (2.5 Pro supports up to 65K)
            },
        });

        // Format history for Gemini API
        // Filter out any initial 'model' messages to ensure history starts with 'user'
        let foundFirstUser = false;
        const formattedHistory = history
            .filter(msg => {
                if (msg.role === 'user') {
                    foundFirstUser = true;
                }
                return foundFirstUser;
            })
            .map(msg => ({
                role: msg.role === 'model' ? 'model' : 'user',
                parts: [{ text: msg.text }],
            }));

        // Start chat session with filtered history
        const chat = model.startChat({
            history: formattedHistory,
        });

        // Send message and get streaming response
        const result = await chat.sendMessageStream(message);

        // Set headers for streaming
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');

        // Stream chunks to client
        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            res.write(chunkText);
        }

        res.end();

    } catch (error) {
        console.error('Gemini API Error:', error);
        console.error('Error details:', {
            message: error.message,
            status: error.status,
            statusText: error.statusText,
            errorDetails: error.errorDetails
        });

        // Handle specific error types
        if (error.status === 404) {
            return res.status(500).json({
                error: 'Model not available. Please check your API key is valid and has access to Gemini models.',
                details: process.env.NODE_ENV === 'development' ? error.message : undefined
            });
        }

        if (error.message?.includes('API key')) {
            return res.status(401).json({ error: 'Invalid API key configuration' });
        }

        if (error.message?.includes('quota')) {
            return res.status(429).json({ error: 'API quota exceeded. Please try again later.' });
        }

        res.status(500).json({
            error: 'Failed to process chat request',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// Feedback endpoint
app.post('/api/feedback', async (req, res) => {
    try {
        const { feedback, context, history, user } = req.body;

        if (!feedback) {
            return res.status(400).json({ error: 'Feedback content is required' });
        }

        // Import nodemailer dynamically
        const nodemailer = await import('nodemailer');

        // Check for email configuration
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.error('Email configuration missing');
            return res.status(500).json({ error: 'Server email configuration missing' });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail', // Or use your preferred service
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const timestamp = new Date().toISOString();

        // Format the email content
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_TO || process.env.EMAIL_USER, // Default to sending to self
            subject: `MathTutor Feedback - ${user?.name || 'Anonymous'}`,
            html: `
                <h2>📝 Feedback Report</h2>
                <p><strong>Time:</strong> ${timestamp}</p>
                <p><strong>User:</strong> ${user?.name || 'Anonymous'} (${user?.email || 'No email'})</p>
                
                <h3>Feedback:</h3>
                <blockquote style="background: #f9f9f9; border-left: 5px solid #ccc; margin: 1.5em 10px; padding: 0.5em 10px;">
                    ${feedback.replace(/\n/g, '<br>')}
                </blockquote>

                <h3>Context:</h3>
                <pre style="background: #f4f4f4; padding: 10px;">${context || 'No active question context'}</pre>

                <h3>Conversation History:</h3>
                <div style="background: #f4f4f4; padding: 10px; max-height: 500px; overflow-y: auto;">
                    ${history.map(msg => `
                        <p><strong>${msg.role}:</strong> ${msg.text}</p>
                    `).join('')}
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({ success: true, message: 'Feedback sent successfully' });
    } catch (error) {
        console.error('Feedback Error:', error);
        res.status(500).json({ error: 'Failed to send feedback email' });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📡 Accepting requests from: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    console.log(`🔑 API Key configured: ${process.env.GEMINI_API_KEY ? '✅ Yes' : '❌ No'}`);
    console.log(`📧 Email configured: ${process.env.EMAIL_USER ? '✅ Yes (' + process.env.EMAIL_USER + ')' : '❌ No'}`);
});
