# Math Atlas & Sparky AI Tutor 🌟

## 🚀 Mission
**To make math competition practice accessible, engaging, and personalized for every student.**

The **Math Atlas** is a modern, interactive platform for mastering math competitions. It combines a comprehensive database of competition problems with **Sparky**, an advanced AI tutor that turns problem-solving into an adventure.

---

## ✨ Key Features

### 🤖 Sparky - Your AI Math Adventure Buddy
Sparky isn't just a chatbot; he's a context-aware tutor from the "Mathverse" designed to help students learn without giving away the answers.
- **Context-Aware:** Sparky knows exactly which problem you're working on (Year, Number, Difficulty).
- **Gamified Interactions:**
  - **🕵️ Find a Clue:** Get a critical hint to unblock your thinking.
  - **⚠️ Trap Alert:** Learn to spot common pitfalls and trick answers.
  - **🎲 Fun Facts:** Discover the hidden math in space, nature, and coding.
- **Secure & Safe:** Powered by Google Gemini 2.5 Pro via a secure backend proxy, ensuring a safe environment for students.

### 📚 The Atlas - A Complete Knowledge Base
- **Years of History:** Comprehensive dataset of math competition problems.
- **Smart Tagging:** Every question is categorized by topic (Geometry, Number Theory, etc.) and difficulty.
- **Unified LaTeX:** Beautifully rendered math equations using a standardized format.

### 🎮 Interactive Learning Experience
- **Progress Tracking:** Visual mastery bars (Mastered, Resolved, Got It Wrong).
- **Daily Inspiration:** Famous math quotes and trivia to keep motivation high.
- **Responsive Design:** Works beautifully on desktops, tablets, and phones.

---

## 🏗️ Architecture & Design

This project is built on a modern, scalable tech stack designed for performance and security.

### 1. Frontend (The Experience)
- **Framework:** React + Vite
- **Styling:** Tailwind CSS for a clean, responsive UI.
- **Math Rendering:** KaTeX for fast, beautiful equation display.
- **Hosting:** Vercel (or Firebase Hosting)

### 2. Backend (The Brains)
- **Server:** Node.js + Express
- **AI Model:** Google Gemini 2.5 Pro (via Google Generative AI SDK).
- **Security:**
  - **Proxy Server:** Hides API keys from the client.
  - **Rate Limiting:** Prevents abuse.
  - **CORS Lockdown:** Restricts access to the official frontend.
- **Hosting:** Render (or other Node.js hosting)

### 3. Data Pipeline (The Foundation)
- **Language:** Python
- **Process:**
  1.  **Scraping:** Raw HTML collection.
  2.  **Parsing:** Structured data extraction.
  3.  **Tagging:** LLM-based categorization and difficulty rating.
- **Storage:** JSON-based flat file system for speed and simplicity.

### 4. Authentication & Persistence
- **Service:** Firebase (Auth & Firestore)
- **Features:** Google Sign-In, cloud sync of bookmarks and progress.

---

## 🚀 Getting Started

### For Developers
1.  **Clone the Repo:** `git clone <YOUR_NEW_REPO_URL>.git`
2.  **Install Dependencies:**
    *   Frontend: `cd math_web && npm install`
    *   Backend: `cd backend && npm install`
3.  **Setup Environment:**
    *   Create `.env` files (see `BACKEND_SETUP.md`).
4.  **Run Locally:**
    *   Backend: `npm run dev`
    *   Frontend: `npm run dev`

### For Deployment
See the **[Production Manual (DEPLOYMENT.md)](./DEPLOYMENT.md)** for step-by-step instructions on deploying to Vercel and Render.

---

## 📚 Documentation Index

We have comprehensive documentation for every part of the system:

- **[DEPLOYMENT.md](./DEPLOYMENT.md)**: **Production Manual** - Live URLs & Config.
- **[RELEASE_NOTES.md](./RELEASE_NOTES.md)**: Version history and changelog.
- **[SPARKY_REFERENCE.md](./SPARKY_REFERENCE.md)**: Deep dive into Sparky's persona and features.
- **[PROCESSING_PIPELINE.md](./PROCESSING_PIPELINE.md)**: How the data is processed.
- **[PROJECT_STRATEGY.md](./PROJECT_STRATEGY.md)**: Technical standards and design decisions.

---

**Built with ❤️ for the next generation of problem solvers.**
