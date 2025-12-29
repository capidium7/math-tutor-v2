# Architecture & Design Decisions 🏛️

This document records the key architectural and design decisions made for the Math Atlas project, explaining the "Why" behind the "What".

---

## 1. System Architecture

### 1.1 Backend Proxy Pattern
*   **Decision:** Implement a Node.js/Express proxy server (`backend/`) between the React frontend and Google's Gemini API.
*   **Alternatives:** Direct client-side API calls to Gemini.
*   **Rationale:**
    *   **Security:** API keys are stored server-side (`.env`) and never exposed to the browser.
    *   **Control:** Enables server-side rate limiting (30 requests/15 min) to prevent abuse and cost overruns.
    *   **Flexibility:** Allows for future features like logging, analytics, and custom middleware without changing the client.

### 1.2 Static Data Strategy
*   **Decision:** Serve questions as static JSON files (`amc8_web/public/questions/`) loaded by the client, rather than using a dynamic database (SQL/NoSQL) for content delivery.
*   **Alternatives:** Firestore, MongoDB, PostgreSQL.
*   **Rationale:**
    *   **Performance:** Static JSON is instant to load and can be cached aggressively by the CDN (Vercel).
    *   **Cost:** Zero database read costs for question content.
    *   **Simplicity:** The dataset is relatively small (~1000 questions) and immutable (history doesn't change).
    *   **Search:** Client-side search is fast enough for this dataset size.

---

## 2. AI & Personalization

### 2.1 Floating Context-Aware Window
*   **Decision:** The AI Tutor ("Sparky") is a persistent floating window that tracks the user's viewport using `IntersectionObserver`.
*   **Alternatives:** Dedicated chat page, fixed sidebar.
*   **Rationale:**
    *   **Context:** Users need help *while* looking at the problem. A separate page breaks flow.
    *   **Space:** A fixed sidebar consumes too much width on smaller screens. Floating allows the user to toggle it.
    *   **Intelligence:** Automatically detecting the "active question" removes the need for the user to copy-paste or describe the problem.

### 2.2 Login Gate for AI
*   **Decision:** Require Google Sign-In to access the AI Tutor features, while keeping the Atlas (questions) open to all.
*   **Alternatives:** Open access, Email/Password.
*   **Rationale:**
    *   **Security:** Prevents anonymous bot abuse of the expensive LLM API.
    *   **Personalization:** Enables persistent chat history and user-specific progress tracking.
    *   **Friction Balance:** Low friction for content (open), high value for login (AI).

---

## 3. Frontend & UX

### 3.1 Split Screen Layout
*   **Decision:** On large screens, the main content is left-aligned with a reserved 540px empty column on the right.
*   **Alternatives:** Centered content with overlay.
*   **Rationale:**
    *   **Readability:** Prevents the floating AI window from covering the problem text.
    *   **Focus:** Creates a dedicated "workspace" for the AI interaction without visual clutter.

### 3.2 Unified LaTeX Standard
*   **Decision:** Convert all math content to a strict LaTeX subset (using `$` and `$$` delimiters) during the parsing phase.
*   **Alternatives:** MathML, MathJax, mixed formats.
*   **Rationale:**
    *   **Performance:** KaTeX (our renderer) is significantly faster than MathJax.
    *   **Consistency:** Eliminates rendering glitches caused by mixed HTML/MathML/LaTeX from different source years.
    *   **Simplicity:** A single renderer (`<RenderHTML />`) handles everything.

### 3.3 Gamified Persona ("Sparky")
*   **Decision:** The AI adopts a specific persona (1010-year-old math sprite) with "Quick Actions" (Clue, Trap, Fun Fact).
*   **Alternatives:** Generic "Helpful Assistant".
*   **Rationale:**
    *   **Engagement:** Reduces math anxiety by making the tutor feel like a peer/buddy.
    *   **Guidance:** "Quick Actions" teach students *how* to ask for help (e.g., asking for a "Clue" instead of the "Answer").

---

## 4. DevOps & Process

### 4.1 Manual Deployment Strategy
*   **Decision:** Disable auto-deployment on Vercel and Render. Releases must be triggered manually.
*   **Alternatives:** Continuous Deployment (CD) on every push.
*   **Rationale:**
    *   **Safety:** Prevents accidental pushes or work-in-progress code from breaking the live production site.
    *   **Cost:** Prevents wasted build minutes on minor commits.
    *   **Control:** Allows for final verification on GitHub before going live.

### 4.2 LLM-Assisted Data Pipeline
*   **Decision:** Use Gemini 2.5 Pro to parse, tag, and categorize raw HTML content.
*   **Alternatives:** Manual tagging, Regex parsing.
*   **Rationale:**
    *   **Scalability:** Manually tagging 1000+ questions is infeasible.
    *   **Quality:** LLMs can understand semantic context (e.g., identifying "Number Theory" vs "Algebra") better than keywords.
    *   **Resilience:** LLMs handle messy, inconsistent HTML from 40 years of archives better than strict parsers.
