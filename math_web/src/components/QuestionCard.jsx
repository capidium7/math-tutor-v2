import React, { useState, useRef, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Sparkles, CheckCircle2, ChevronDown, ChevronRight, X } from 'lucide-react';
import { UserDataContext } from '../contexts/UserDataContext';
import { ActiveQuestionContext } from '../contexts/ActiveQuestionContext';
import RenderHTML from './RenderHTML';
import OptionButton from './OptionButton';
import ErrorBoundary from './ErrorBoundary';

const QuestionCard = ({ question }) => {
    const [showSolution, setShowSolution] = useState(false);
    const [selectedOption, setSelectedOption] = useState(null);
    const { data, toggleBookmark, updateStatus } = useContext(UserDataContext) || { data: { bookmarks: [], status: {} }, toggleBookmark: () => { }, updateStatus: () => { } };
    const { setActiveQuestion, activeQuestion, isAITutorOpen } = useContext(ActiveQuestionContext) || { setActiveQuestion: () => { }, activeQuestion: null, isAITutorOpen: false };
    const isBookmarked = data.bookmarks.includes(question.id);
    const currentStatus = data.status[question.id] || 'Untested';
    const cardRef = useRef(null);

    const isActive = isAITutorOpen && activeQuestion?.id === question.id;

    useEffect(() => {
        if (currentStatus === 'Untested') {
            setSelectedOption(null);
        }
    }, [currentStatus]);

    // Intersection Observer to track which question is most visible
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    // Update active question if this card is taking up significant viewport space
                    if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
                        setActiveQuestion(question);
                    }
                });
            },
            {
                threshold: [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1.0],
                rootMargin: '-20% 0px -20% 0px', // Focus on center of viewport
            }
        );

        if (cardRef.current) {
            observer.observe(cardRef.current);
        }

        return () => {
            if (cardRef.current) {
                observer.unobserve(cardRef.current);
            }
        };
    }, [question, setActiveQuestion]);

    return (

        <div
            ref={cardRef}
            id={question.id}
            className={clsx(
                "bg-white rounded-xl shadow-sm border overflow-hidden mb-8 transition-all duration-300 group relative",
                isActive
                    ? "border-indigo-500 ring-2 ring-indigo-500 ring-offset-2 shadow-lg scale-[1.01]"
                    : "border-slate-200 hover:shadow-xl hover:-translate-y-1"
            )}
        >
            {isActive && (
                <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg z-10 flex items-center gap-1 animate-fadeIn">
                    <Sparkles size={10} className="text-yellow-300" />
                    Sparky's Focus
                </div>
            )}
            {/* Header */}
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-100">
                {/* First row: Title and difficulty */}
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={() => toggleBookmark(question.id)}
                            className={clsx(
                                "p-1.5 rounded-full transition-colors",
                                isBookmarked ? "text-yellow-500 bg-yellow-50 hover:bg-yellow-100" : "text-slate-300 hover:text-slate-500 hover:bg-slate-100"
                            )}
                            title={isBookmarked ? "Remove Bookmark" : "Bookmark this problem"}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={isBookmarked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                            </svg>
                        </button>
                        <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full">
                            {question.metadata?.year || '????'} Problem
                        </span>
                        <span className="text-slate-500 text-sm font-medium">
                            Problem #{question.metadata?.number || '?'}
                        </span>
                    </div>

                    <div className="flex items-center space-x-2">
                        <span className={clsx(
                            "text-xs font-semibold px-2 py-1 rounded",
                            (question.difficulty || 0) <= 2 ? "bg-green-100 text-green-700" :
                                (question.difficulty || 0) <= 4 ? "bg-yellow-100 text-yellow-700" :
                                    "bg-red-100 text-red-700"
                        )}>
                            Level {question.difficulty || '?'}
                        </span>
                    </div>
                </div>

                {/* Second row: Categories and Tags */}
                <div className="flex items-start gap-4 flex-wrap">
                    {/* Tags */}
                    {question.tags && question.tags.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap">
                            {question.tags.map((tag, idx) => {
                                const isObj = typeof tag === 'object';
                                const label = isObj ? tag.tag_name : tag;
                                // If it's an object, it's a taxonomy tag -> link to category page
                                // If it's a string, it's a legacy tag -> link to tag page
                                const link = isObj ? `/category/${tag.tag_id}` : `/tag/${encodeURIComponent(tag)}`;

                                return (
                                    <Link
                                        key={idx}
                                        to={link}
                                        className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-colors border border-blue-200"
                                        title={`View all problems tagged with "${label}"`}
                                    >
                                        {label}
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-8">
                <div className="text-lg text-slate-800 leading-relaxed">
                    <RenderHTML html={question.content?.question_html || ''} question={question} />
                </div>

                {/* Images (Only those not rendered inline) */}
                {question.content.images && question.content.images.length > 0 && (
                    (() => {
                        // Filter out images that are already in the HTML
                        const inlineImages = new Set();
                        const regex = /<img[^>]+src="([^">]+)"/g;
                        let match;
                        const solutionsHtml = Array.isArray(question.content.solutions)
                            ? question.content.solutions.join('')
                            : (question.content.solution_html || '');
                        const combinedHtml = (question.content.question_html || '') + solutionsHtml;

                        while ((match = regex.exec(combinedHtml)) !== null) {
                            inlineImages.add(match[1]);
                            // Also add filename match
                            inlineImages.add(match[1].split('/').pop());
                        }

                        const galleryImages = question.content.images.filter(img => {
                            const filename = img.original.split('/').pop();
                            return !inlineImages.has(img.original) &&
                                !inlineImages.has(filename) &&
                                !inlineImages.has(img.local);
                        });

                        if (galleryImages.length === 0) return null;

                        return (
                            <div className="mt-6 flex gap-4 overflow-x-auto pb-2">
                                {galleryImages.map((img, idx) => (
                                    <img
                                        key={idx}
                                        src={img.local}
                                        alt={`Problem Diagram ${idx + 1}`}
                                        className="max-h-64 rounded-lg border border-slate-200"
                                    />
                                ))}
                            </div>
                        );
                    })()
                )}



                {/* Options */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(question.content?.options || []).map((opt, idx) => {
                        const letter = String.fromCharCode(65 + idx);
                        const isCorrect = letter === question.content?.correct_answer;

                        // Determine visual state
                        // We don't have local state for "selected option" to persist across reloads unless we add it to the data model.
                        // However, we can infer "wrong" state if the status is "Got It Wrong".
                        // But we don't know WHICH wrong option they picked.
                        // For now, let's just show feedback on click.

                        // Actually, let's add a local state for the current session interaction
                        // We can't easily persist "which wrong option" without changing schema.
                        // So we will just use local state for the visual feedback.

                        return (
                            <OptionButton
                                key={idx}
                                letter={letter}
                                content={opt}
                                question={question}
                                isCorrect={isCorrect}
                                isSelected={selectedOption === letter}
                                isDisabled={selectedOption !== null}
                                onSelect={() => {
                                    setSelectedOption(letter);
                                    if (isCorrect) {
                                        if (currentStatus !== 'Mastered') {
                                            updateStatus(question.id, 'Resolved');
                                        }
                                    } else {
                                        updateStatus(question.id, 'Got It Wrong');
                                    }
                                }}
                            />
                        );
                    })}
                </div>
            </div>



            {/* Footer / Solution Toggle */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Status Selectors */}
                <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status:</span>
                    {['Untested', 'Got It Wrong', 'Resolved', 'Mastered'].map(s => (
                        <button
                            key={s}
                            onClick={() => updateStatus(question.id, s)}
                            className={clsx(
                                "px-3 py-1 rounded-full text-xs font-bold transition-all border",
                                currentStatus === s
                                    ? (s === 'Mastered' ? "bg-green-100 text-green-700 border-green-200 ring-1 ring-green-200" :
                                        s === 'Resolved' ? "bg-yellow-100 text-yellow-700 border-yellow-200 ring-1 ring-yellow-200" :
                                            s === 'Got It Wrong' ? "bg-red-100 text-red-700 border-red-200 ring-1 ring-red-200" :
                                                "bg-slate-100 text-slate-700 border-slate-200 ring-1 ring-slate-200")
                                    : "bg-white text-slate-400 border-slate-200 hover:border-slate-300 hover:text-slate-600"
                            )}
                        >
                            {s}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => setShowSolution(!showSolution)}
                    disabled={currentStatus === 'Untested'}
                    className={clsx(
                        "flex items-center font-medium text-sm transition-colors focus:outline-none",
                        currentStatus === 'Untested'
                            ? "text-slate-300 cursor-not-allowed"
                            : "text-indigo-600 hover:text-indigo-700"
                    )}
                    title={currentStatus === 'Untested' ? "Please attempt the question first" : ""}
                >
                    {showSolution ? (
                        <>
                            <ChevronDown size={18} className="mr-1" /> Hide Solution
                        </>
                    ) : (
                        <>
                            <ChevronRight size={18} className="mr-1" /> Show Solution
                        </>
                    )}
                </button>
            </div>

            {/* Solution Section */}
            {showSolution && (
                <div className="px-6 pb-6 bg-slate-50">
                    <ErrorBoundary>
                        <div className="pt-6 border-t border-slate-100 animate-fadeIn">
                            <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider flex items-center">
                                <CheckCircle2 size={16} className="mr-2 text-green-500" />
                                Solution
                            </h4>

                            {/* Correct Answer Display */}
                            {question.content.correct_answer && (
                                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md text-green-800 font-medium flex items-center">
                                    <span className="font-bold mr-2">Correct Answer:</span>
                                    <span className="w-6 h-6 flex items-center justify-center rounded-full bg-green-200 text-green-800 text-sm font-bold">
                                        {question.content.correct_answer}
                                    </span>
                                </div>
                            )}

                            {(() => {
                                // Priority 1: New List format
                                if (question.content.solutions && Array.isArray(question.content.solutions)) {
                                    return (
                                        <div className="space-y-6">
                                            {question.content.solutions.map((part, index) => (
                                                <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">
                                                        Solution {index + 1}
                                                    </h5>
                                                    <RenderHTML html={part} question={question} />
                                                </div>
                                            ))}
                                        </div>
                                    );
                                }

                                // Priority 2: Old String format (fallback)
                                const html = question.content.solution_html;
                                if (!html) return null;

                                // Split by common "OR" separators found in the data
                                const parts = html.split(/<p>\s*(?:<strong>)?\s*OR\s*(?:<\/strong>)?\s*<\/p>/i);

                                if (parts.length > 1) {
                                    return (
                                        <div className="space-y-6">
                                            {parts.map((part, index) => (
                                                <div key={index} className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                                    <h5 className="text-xs font-bold text-slate-500 uppercase mb-2">
                                                        Method {index + 1}
                                                    </h5>
                                                    <RenderHTML html={part} question={question} />
                                                </div>
                                            ))}
                                        </div>
                                    );
                                } else {
                                    return <RenderHTML html={html} question={question} />;
                                }
                            })()}
                        </div>
                    </ErrorBoundary>
                </div>
            )}
        </div>
    );
};

export default QuestionCard;
