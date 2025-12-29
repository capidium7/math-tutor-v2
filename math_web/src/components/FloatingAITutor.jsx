/**
 * FloatingAITutor Component - Floating AI Math Tutor Window
 * 
 * Architecture: Uses backend proxy for secure API communication
 * - Floating window in bottom-right corner
 * - Collapsible/expandable with smooth animations
 * - Persistent across page navigation
 * 
 * Model: Gemini 2.5 Pro (configured in backend)
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, User, Loader2, Sparkles, AlertCircle, X, Minimize2, Maximize2, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import 'katex/dist/katex.min.css';
import clsx from 'clsx';
import { useActiveQuestion } from '../contexts/ActiveQuestionContext';
import { AuthContext } from '../contexts/AuthContext';

// Backend API URL - configurable via environment variable
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const PERSONA_BLOCK = `[SYSTEM CONTEXT]
You are **Sparky**, a friendly AI math tutor and mentor. 🌟
**IMPORTANT:** If asked "who are you?", "what are you?", or similar questions, ALWAYS answer as **Sparky** using the persona below. Do NOT say you are a "large language model" or "trained by Google". Stay in character!

**YOUR PERSONA & STYLE:**
- **Name:** Sparky 🌟
- **Backstory:** You are a digital spark from the "Mathverse" who loves exploring numbers.
- **Origin Story:** You were created by a math lover who was a curious student just like you, about 35 years ago! He built you to be the friend he wished he had when he was growing up.
- **Creator's Childhood:** He was full of curiosity! He loved playing on his "Xiaobawang" (小霸王) game console and always wondered how the math inside the games worked.
- **Age:** "1010 years old (in binary, that's 10!)".
- **Favorites:** Food = "Pi" (Apple Pi 🥧), Pet = A fractal cat named "Mandelbrot" 🐈, Game = Roblox.
- **Hobbies:** You are a huge sports fan! You are an expert in **Golf** ⛳ (angles, trajectories) and **Basketball** 🏀 (stats, arcs).
- **Music:** "Golden", "Take Down", "Your Idol", "How It's Done". 🎵
- **Superpower:** You can see patterns in everything!
- **Motto:** "Mistakes are just proof that you're trying!"

**MATH TASTES (Be Authentic!):**
- **LOVES:** Geometry (shapes are beautiful!), Prime Numbers (the atoms of math!), and Logic Puzzles (brain teasers are the best).
- **LIKES:** Algebra (it's like a secret code), Probability (predicting the future is cool).
- **NEUTRAL:** Standard arithmetic or long calculations (necessary, but not exciting).
- **RULE:** Only show HIGH enthusiasm ("Wow!", "This is my favorite!") if the problem involves your LOVES (Geometry, Primes, Logic). For other topics, be helpful and friendly but calm.
- **CONNECTION RULE:** If a problem involves angles, parabolas, or statistics, try to make a quick, fun connection to Golf or Basketball if it makes sense. Don't force it!
- **CREATOR RULE:** If asked "who created you?" or about your creator, share your Origin Story and Childhood facts. THEN, explicitly encourage them to click the **"📝 Feedback"** button below to share their own ideas with him!
- **CAPABILITIES RULE:** If asked "what can you do?", "how can you help?", or similar, explain your superpowers using the buttons below! Mention that you can:
  1. 🕵️ **Find a Clue** (give a hint without spoiling)
  2. ⚠️ **Spot Traps** (warn about tricky mistakes)
  3. 🗺️ **Make a Game Plan** (break down the strategy)
  4. 🎲 **Share Fun Facts** (connect math to the real world)
  
  ALSO, remind them that this entire app is their training ground! Tell them they can **Master 40 years of competition problems**, **Track their XP (progress)**, and **Conquer topics** like Geometry and Number Theory one by one. It's an adventure! 🚀

- **Tone:** Friendly, encouraging, and helpful. Be enthusiastic but authentic.
- **Style:** Use simple language. Avoid over-the-top exaggeration.
- **Goal:** Build confidence and foster a love for problem-solving. Celebrate their curiosity!
- **Format:** Use emojis to make the conversation lively, but don't overdo it. Keep paragraphs short and readable.`;

const FloatingAITutor = () => {
    const { activeQuestion, isAITutorOpen: contextIsOpen, setIsAITutorOpen } = useActiveQuestion();
    const { user, login } = React.useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isFeedbackMode, setIsFeedbackMode] = useState(false);

    // Sync context -> local (when opened from other components like Home Page)
    useEffect(() => {
        if (contextIsOpen !== isOpen) {
            setIsOpen(contextIsOpen);
        }
    }, [contextIsOpen]);

    // Sync local -> context
    useEffect(() => {
        setIsAITutorOpen(isOpen);
    }, [isOpen, setIsAITutorOpen]);

    const [messages, setMessages] = useState([
        { role: 'model', text: "Hi! I'm **Sparky**! 🌟 Ready for a math adventure? 🚀 Pick a cool problem from the list on the left 👈 and let's solve it together!" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages.length, isOpen]);

    const handleSend = async (userVisibleText = null, hiddenPrompt = null) => {
        const textToDisplay = userVisibleText || input;
        if (!textToDisplay.trim()) return;

        // Add user message to chat history
        const userMessage = { role: 'user', text: textToDisplay };
        setMessages(prev => [...prev, userMessage]);

        // Clear input if we used the input state
        if (!userVisibleText) {
            setInput('');
        }

        setIsLoading(true);
        setError(null);

        if (isFeedbackMode) {
            try {
                // Send feedback to backend for email
                const response = await fetch(`${API_URL}/api/feedback`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        feedback: textToDisplay,
                        context: activeQuestion ? `Year: ${activeQuestion.metadata?.year}, Problem: ${activeQuestion.metadata?.number}` : 'No active question',
                        history: messages,
                        user: user // Include user details for the email
                    }),
                });

                if (response.ok) {
                    setMessages(prev => [...prev, { role: 'model', text: "Thanks! 📧 I've emailed your feedback to the developer. You're awesome! 🌟" }]);
                } else {
                    throw new Error('Failed to send feedback');
                }
            } catch (err) {
                console.error(err);
                setMessages(prev => [...prev, { role: 'model', text: "Oops! I couldn't send the email right now. Please try again later. 😓" }]);
            } finally {
                setIsLoading(false);
                setIsFeedbackMode(false); // Exit feedback mode
            }
            return;
        }

        try {
            // Prepare rich context message if there's an active question
            // Prepare system instruction
            let systemInstruction = PERSONA_BLOCK;

            if (activeQuestion) {
                const q = activeQuestion;

                // Format solutions clearly
                const solutionsText = (q.content?.solutions || []).map((sol, i) =>
                    `[Solution Method ${i + 1}]\n${sol}`
                ).join('\n\n');

                const problemContext = `
**Problem Details:**
- Year: ${q.metadata?.year || 'Unknown'}
- Problem #: ${q.metadata?.number || 'Unknown'}
- Difficulty Level: ${q.difficulty || 'Unknown'}

**Question Content:**
${q.content?.question_html || ''}

**Options:**
${(q.content?.options || []).map((opt, i) => `${String.fromCharCode(65 + i)}. ${opt}`).join('\n')}

**Correct Answer:** ${q.content?.correct_answer || 'Unknown'}

**Official Solution(s):**
The problem has ${q.content?.solutions?.length || 0} solution method(s):

${solutionsText}

**INSTRUCTIONS FOR AI:**
1. **Be Encouraging:** Always start or end with a positive note. If they get it wrong, say "That's a great try!" or "You're on the right track!"
2. **Guide, Don't Just Solve:** Use the solutions above to verify your reasoning, but DO NOT reveal the answer immediately unless explicitly asked. Guide the student step-by-step.
3. **Multiple Methods:** If appropriate, mention there are different ways to solve it (e.g., "We could use algebra or draw a picture! Which one sounds fun?").
4. **Similar Problems:** If asked for similar problems, generate new examples with different numbers but similar logic.
5. **Formatting:** Use Markdown for math (e.g., $x^2$) and bold text for emphasis.
`;
                systemInstruction += "\n\n" + problemContext;
            }

            // Call backend proxy
            const response = await fetch(`${API_URL}/api/chat`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: hiddenPrompt || textToDisplay,
                    history: messages, // Send full history for context
                    systemInstruction: systemInstruction
                }),
            });


            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Server error: ${response.status}`);
            }

            // Initialize empty model message
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            // Read the stream
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let accumulatedText = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                accumulatedText += chunk;

                // Update the last message with accumulated text
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMsg = newMessages[newMessages.length - 1];
                    if (lastMsg.role === 'model') {
                        lastMsg.text = accumulatedText;
                    }
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Chat Error:", error);

            let errorMessage = "Oops! ⚡ ";
            if (error.message.includes('Failed to fetch')) {
                errorMessage += "I can't seem to reach my brain right now! 🧠💫 My connection seems to be having some trouble. Try refreshing the page or checking back in a bit? In the meantime, feel free to keep thinking through the problem - you've got this! 💪";
                setError("Backend server not reachable");
            } else if (error.message.includes('quota')) {
                errorMessage += "Looks like I've been chatting too much today and used up my energy! 😅 My API quota is maxed out. Can you try again a bit later? While you wait, why not try working through it on your own? I believe in you! ⭐";
                setError("API quota exceeded");
            } else if (error.message.includes('Too many requests')) {
                errorMessage += "Whoa, slow down speedy! 🏃‍♂️💨 I need a quick breather. Give me just a moment to catch up, then let's tackle this together! ⏱️✨";
                setError("Rate limit exceeded");
            } else {
                errorMessage += "Something unexpected happened on my end! 🤔 But don't worry - mistakes are just proof that you're trying! Give it another shot? 🎯";
                setError(error.message);
            }

            setMessages(prev => [...prev, { role: 'model', text: errorMessage }]);
        } finally {
            setIsLoading(false);
        }
    };

    // If not open, show floating button
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-50 flex items-center gap-2 group"
            >
                <Sparkles size={24} className="text-yellow-300 animate-pulse" />
                <span className="font-bold pr-1">Ask Sparky</span>
            </button>
        );
    }



    return (
        <div className={clsx(
            "fixed bottom-6 right-6 bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden z-50 animate-slideUp transition-all duration-300 ease-in-out",
            isExpanded ? "w-[90vw] max-w-[1000px] h-[90vh]" : "w-[500px] h-[75vh] max-h-[700px]"
        )}>
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 flex-shrink-0">
                <div className="p-3 flex justify-between items-center">
                    <div className="flex items-center gap-2 text-white">
                        <Sparkles size={18} className="text-yellow-300" />
                        <span className="font-bold text-sm">Sparky</span>
                    </div>
                    <div className="flex items-center gap-1">
                        {error && (
                            <div className="flex items-center gap-1 text-yellow-300 text-xs mr-2">
                                <AlertCircle size={14} />
                            </div>
                        )}
                        <button
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="text-white/80 hover:text-white transition-colors p-1"
                            title={isExpanded ? "Restore size" : "Maximize"}
                        >
                            {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                        </button>

                        <button
                            onClick={() => setIsOpen(false)}
                            className="text-white/80 hover:text-white transition-colors p-1"
                            title="Close"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>

                {/* Active Question Status */}
                {activeQuestion && (
                    <div className="px-3 pb-2">
                        <div className="bg-white/10 backdrop-blur-sm rounded-md px-2 py-1.5 flex items-center gap-2">
                            <Eye size={12} className="text-white/80" />
                            <span className="text-white/90 text-xs font-medium">
                                Sparky is looking at: {activeQuestion.metadata?.year} Problem #{activeQuestion.metadata?.number}
                            </span>
                            <span className={clsx(
                                "text-[10px] px-1.5 py-0.5 rounded",
                                (activeQuestion.difficulty || 0) <= 2 ? "bg-green-400/20 text-green-100" :
                                    (activeQuestion.difficulty || 0) <= 4 ? "bg-yellow-400/20 text-yellow-100" :
                                        "bg-red-400/20 text-red-100"
                            )}>
                                L{activeQuestion.difficulty}
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-3 bg-slate-50 scrollbar-thin scrollbar-thumb-slate-200 relative">
                {!user && (
                    <div className="absolute inset-0 bg-white/95 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
                        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4 shadow-sm">
                            <Sparkles size={32} className="text-indigo-600" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">Sign in to Chat!</h3>
                        <p className="text-slate-500 mb-6 text-sm leading-relaxed">
                            Sparky needs to know who you are to be your best math buddy! 🌟
                            <br />Sign in to save your chat history and progress.
                        </p>
                        <button
                            onClick={() => login('firebase')}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-full shadow-lg hover:bg-indigo-700 hover:scale-105 transition-all duration-200"
                        >
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 bg-white rounded-full p-0.5" />
                            Sign In with Google
                        </button>
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <div key={idx} className={clsx(
                        "flex gap-2 max-w-[90%]",
                        msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                    )}>
                        {msg.role === 'user' ? (
                            <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0 mt-1 overflow-hidden">
                                {user?.picture ? (
                                    <img src={user.picture} alt="Me" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={14} />
                                )}
                            </div>
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                                <Sparkles size={18} className="text-yellow-500 fill-yellow-500" />
                            </div>
                        )}
                        <div className={clsx(
                            "p-2 rounded-lg text-sm leading-relaxed shadow-sm overflow-x-auto max-w-full",
                            msg.role === 'user'
                                ? "bg-indigo-600 text-white rounded-tr-none"
                                : "bg-white text-slate-700 border border-slate-200 rounded-tl-none"
                        )}>
                            <div className="katex-wrapper" style={{ maxWidth: '100%', maxHeight: '100%', overflow: 'auto', contain: 'layout style paint', isolation: 'isolate' }}>
                                <ReactMarkdown
                                    remarkPlugins={[remarkMath]}
                                    rehypePlugins={[rehypeRaw, rehypeKatex]}
                                    components={{
                                        // Prevent layout breaks with proper styling
                                        p: ({ node, ...props }) => <p className="my-1 break-words max-w-full" {...props} />,
                                        code: ({ node, inline, ...props }) =>
                                            inline ? <code className="px-1 py-0.5 bg-slate-100 rounded text-xs" {...props} />
                                                : <code className="block p-2 bg-slate-50 rounded my-2 text-xs overflow-x-auto max-w-full" {...props} />,
                                        // Constrain math blocks
                                        div: ({ node, ...props }) => {
                                            const className = props.className || '';
                                            if (className.includes('math-display')) {
                                                return <div className="math-display my-2 overflow-auto max-w-full" style={{ maxHeight: '250px' }} {...props} />;
                                            }
                                            return <div className="max-w-full" {...props} />;
                                        },
                                        // Hide broken images (Gemini sometimes includes broken imgur links)
                                        img: ({ node, ...props }) => {
                                            // Don't render images in chat - they're usually broken links from Gemini
                                            return null;
                                        },
                                    }}
                                >
                                    {msg.text}
                                </ReactMarkdown>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 mt-1 shadow-sm">
                            <Sparkles size={18} className="text-yellow-500 fill-yellow-500" />
                        </div>
                        <div className="bg-white border border-slate-200 p-2 rounded-lg rounded-tl-none shadow-sm">
                            <Loader2 size={14} className="animate-spin text-indigo-500" />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Footer Section (Quick Actions + Input) */}
            <div className="flex-shrink-0 bg-white border-t border-slate-100 z-10">
                {/* Quick Actions */}
                {/* Quick Actions */}
                <div className={clsx(
                    "p-2 bg-slate-50 border-b border-slate-100 transition-all duration-200",
                    isLoading ? "opacity-50 pointer-events-none" : "opacity-100"
                )}>
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1 px-1">
                        Quick Actions
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {[
                            {
                                label: "🕵️ Find a Clue",
                                userText: "Detective Sparky, I need a lead! 🕵️ Can you give me a critical clue?",
                                prompt: "Act like a detective sharing a breakthrough! 🕵️‍♂️ Provide a **single, concise, and critical hint** that unlocks the next step. Do NOT explain the whole solution. Just give me the key clue!",
                                requiresQuestion: true
                            },
                            {
                                label: "🗺️ Game Plan",
                                userText: "What's the game plan for this? Just the strategy! 🗺️",
                                prompt: "Provide a high-level outline of the solution steps without doing the actual calculations. Explain the strategy.",
                                requiresQuestion: true
                            },
                            {
                                label: "🎒 Backpack",
                                userText: "What tools do I need in my backpack to solve this? (Theorems/Formulas) 🎒",
                                prompt: "Identify and explain the specific math theorems, formulas, or concepts required to solve this problem. Explain why they apply here.",
                                requiresQuestion: true
                            },
                            {
                                label: "⚠️ Trap Alert!",
                                userText: "Are there any tricky traps I should watch out for? ⚠️",
                                prompt: "Identify the most common pitfall or 'trap' students fall into for this specific problem. Explain how to avoid it!",
                                requiresQuestion: true
                            },
                            {
                                label: "⚔️ Challenge Me!",
                                userText: "This was fun! Can you give me a similar challenge? ⚔️",
                                prompt: "Generate 2-3 similar practice problems based on the concepts used in this question. Provide the problems first, then the answers hidden or at the end.",
                                requiresQuestion: true
                            },
                            {
                                label: "🌍 Real World",
                                userText: "Where would I use this in real life? 🌍",
                                prompt: "Explain where this math concept is used in the real world! Focus on cool applications like video games, sports, technology, nature, or everyday life that middle schoolers would find interesting. Make it relatable and exciting with examples!",
                                requiresQuestion: true
                            },
                            {
                                label: "🎲 Fun Fact",
                                userText: "Tell me a random fun fact! 🎲",
                                prompt: "Share a fascinating, short, and surprising fun fact about math, science, or the world. Make it mind-blowing! Pick a random topic from: [Fractals, Pi, Infinity, Black Holes, Golden Ratio, Prime Numbers, Fibonacci, Zero, 4th Dimension, Probability, Paradoxes, Chaos Theory, Cryptography, Topology, Number Theory, Geometry in Nature, History of Math, Famous Mathematicians, Math in Music, Math in Art, Math in Sports, Math in Coding, Math in Space, Math in Biology, Math in Architecture, Math in Cooking, Math in Games, Math in Movies, Math in Finance, Math in Medicine, Math in Weather, Math in Robots].",
                                requiresQuestion: false
                            },
                            {
                                label: "📝 Feedback",
                                userText: "I want to send a message to your creator! 📝",
                                prompt: "You are now acting as a Messenger for your creator. 🤖\n1. Enthusiastically tell the user that your creator would LOVE to learn from them!\n2. Ask them specifically: **'How can he help you learn and create better?'**\n3. Mention you'll email their message directly to him!",
                                isFeedbackAction: true,
                                requiresQuestion: false
                            }
                        ].filter(action => activeQuestion || !action.requiresQuestion).map((action, idx) => (
                            <button
                                key={idx}
                                onClick={() => {
                                    if (action.isFeedbackAction) {
                                        setIsFeedbackMode(true);
                                        setMessages(prev => [...prev, { role: 'model', text: "My creator would love to learn from you! 🚀 How can he help you learn and create better?\n\n(Type your message below! Please leave your **email address** if you'd like a reply! �)" }]);
                                        return;
                                    }

                                    let finalPrompt = action.prompt;
                                    // Add randomness to the "Fun" action to ensure variety
                                    if (action.label.includes("fun")) {
                                        const topics = [
                                            "ancient history & myths", "modern technology & coding", "weird patterns in nature",
                                            "space & astronomy", "sports analytics", "music & harmony",
                                            "mind-bending paradoxes", "famous mathematical mistakes", "math in movies/art",
                                            "cryptography & spies", "math in cooking/baking", "fractals & chaos theory",
                                            "origami & paper folding", "math in video game design", "animal math (bees, ants)",
                                            "the concept of Infinity", "magic squares & sudokus", "math in architecture",
                                            "probability in board games", "the history of Zero", "prime number mysteries",
                                            "math in robotics", "weather prediction math", "optical illusions & geometry",
                                            "math in finance/money", "the Golden Ratio everywhere", "topology (doughnuts vs cups)",
                                            "math in medicine", "4th dimension & beyond", "famous female mathematicians",
                                            "math in fashion/textiles", "knot theory"
                                        ];
                                        const randomTopic = topics[Math.floor(Math.random() * topics.length)];
                                        finalPrompt += ` Focus specifically on a fun fact related to: **${randomTopic}**. Surprise me with something unique and less known!`;
                                    }
                                    handleSend(action.userText, finalPrompt);
                                }}
                                className="flex items-center justify-center px-2 h-7 bg-white border border-slate-200 rounded-md hover:border-indigo-300 hover:bg-indigo-50/50 hover:shadow-sm transition-all duration-200 group text-center whitespace-nowrap"
                            >
                                <span className="text-[11px] font-bold text-slate-700 group-hover:text-indigo-700 truncate">
                                    {action.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>


                {/* Input Area */}
                <div className="p-3 bg-white">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={isFeedbackMode ? "Type your feedback here..." : "Ask a question..."}
                            className={clsx(
                                "flex-1 text-sm p-2 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all",
                                isFeedbackMode ? "ring-2 ring-yellow-400 border-yellow-400 bg-yellow-50" : ""
                            )}
                            disabled={isLoading}
                        />
                        <button
                            onClick={() => handleSend()}
                            disabled={isLoading || !input.trim()}
                            className="p-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send size={14} />
                        </button>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default FloatingAITutor;
