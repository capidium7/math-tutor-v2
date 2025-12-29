# AMC 8 Atlas - Web Frontend

The interactive web interface for the AMC 8 Math Tutor application.

## 🌟 Features

-   **Interactive Problem Browser**: Browse AMC 8 problems by year, difficulty, and category.
-   **Sparky - AI Math Tutor**: A friendly, persona-driven AI tutor (powered by Gemini) that helps students solve problems step-by-step.
    -   **Persona**: Sparky is a 1010-year-old digital spark from the Mathverse!
    -   **Features**: Hints, similar problems, strategy outlines, and theorem explanations.
    -   **Custom Avatar**: Uses your Google profile picture for a personalized experience.
-   **Progress Tracking**: Track mastered, resolved, and wrong problems.
-   **Authentication**: Secure Google Sign-In via Firebase.

## 🛠️ Tech Stack

-   **Framework**: React + Vite
-   **Styling**: Tailwind CSS
-   **State Management**: React Context (AuthContext, ActiveQuestionContext)
-   **AI Integration**: Custom backend proxy to Gemini API
-   **Icons**: Lucide React

## 🚀 Getting Started

1.  Ensure the backend is running (port 3001).
2.  Install dependencies: `npm install`
3.  Start the dev server: `npm run dev`

## 📂 Project Structure

-   **`src/pages/`**: Top-level page components (e.g., `HomePage`, `CategoryPage`, `YearPage`).
-   **`src/components/`**: Reusable UI components (e.g., `QuestionCard`, `Sidebar`, `FloatingAITutor`).
-   **`src/contexts/`**: React Context providers for global state (`AuthContext`, `UserDataContext`, `ActiveQuestionContext`).
-   **`src/utils/`**: Helper functions and utilities.
-   **`src/App.jsx`**: Main application router and layout composition.
