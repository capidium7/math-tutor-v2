/**
 * ActiveQuestionContext - Tracks which question is currently most visible on screen
 * 
 * Design Pattern: React Context API for shared state
 * 
 * Purpose:
 * - Enables QuestionCard components to report their visibility
 * - Allows FloatingAITutor to know which problem the user is viewing
 * - Decouples visibility tracking from AI tutor component
 * 
 * How It Works:
 * 1. QuestionCard uses Intersection Observer to detect visibility
 * 2. When a question becomes >30% visible in center viewport, it updates context
 * 3. FloatingAITutor consumes context to display active question
 * 4. AI messages include question context automatically
 * 
 * Active Question Object:
 * {
 *   id: string,        // Question ID (e.g., "2018_amc8_02")
 *   year: number,      // Year (e.g., 2018)
 *   number: number,    // Problem number (e.g., 2)
 *   difficulty: number // Difficulty level 1-6
 * }
 */

import React, { createContext, useContext, useState, useCallback } from 'react';

export const ActiveQuestionContext = createContext({
    activeQuestion: null,
    setActiveQuestion: () => { },
});

/**
 * Hook to access active question state
 * @returns {{ activeQuestion: object|null, setActiveQuestion: function }}
 */
export const useActiveQuestion = () => useContext(ActiveQuestionContext);

/**
 * Provider component - wrap your app with this to enable active question tracking
 */
export const ActiveQuestionProvider = ({ children }) => {
    const [activeQuestion, setActiveQuestion] = useState(null);
    const [isAITutorOpen, setIsAITutorOpen] = useState(false);

    const updateActiveQuestion = useCallback((question) => {
        setActiveQuestion(question);
    }, []);

    return (
        <ActiveQuestionContext.Provider value={{
            activeQuestion,
            setActiveQuestion: updateActiveQuestion,
            isAITutorOpen,
            setIsAITutorOpen
        }}>
            {children}
        </ActiveQuestionContext.Provider>
    );
};

export default ActiveQuestionContext;
