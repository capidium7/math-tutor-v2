import React, { useState, useEffect, useRef, useMemo, useContext } from 'react';
import { ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { UserDataContext } from '../contexts/UserDataContext';

export const CustomYearSelect = ({ value, onChange, taxonomy }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { data } = useContext(UserDataContext) || { data: { status: {} } };
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const years = useMemo(() => {
        if (!taxonomy?.tags) return [];
        return Object.keys(taxonomy.tags)
            .filter(key => /^\d{4}$/.test(key) && taxonomy.tags[key].length > 0)
            .map(Number)
            .sort((a, b) => b - a);
    }, [taxonomy]);

    const getYearProgress = (year) => {
        const questions = taxonomy?.tags?.[year] || [];
        const total = questions.length;

        if (total === 0) return { mastered: 0, resolved: 0, wrong: 0, total: 0 };

        let mastered = 0;
        let resolved = 0;
        let wrong = 0;
        questions.forEach(q => {
            const status = data.status[q.id];
            if (status === 'Mastered') mastered++;
            else if (status === 'Resolved') resolved++;
            else if (status === 'Got It Wrong') wrong++;
        });

        return { mastered, resolved, wrong, total };
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 flex justify-between items-center"
            >
                <span className={clsx("text-sm truncate", value ? "text-slate-900" : "text-slate-500")}>
                    {value || "Select Year..."}
                </span>
                <ChevronDown size={16} className="text-slate-400" />
            </button>

            {isOpen && (
                <div style={{ backgroundColor: '#ffffff', zIndex: 9999 }} className="absolute mt-1 w-full border border-slate-200 shadow-xl max-h-[500px] rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                    {years.map((year) => {
                        const { mastered, resolved, wrong, total } = getYearProgress(year);
                        const masteredPct = (mastered / total) * 100;
                        const resolvedPct = (resolved / total) * 100;
                        const wrongPct = (wrong / total) * 100;

                        return (
                            <div
                                key={year}
                                className={clsx(
                                    "cursor-pointer select-none relative py-2 pl-3 pr-3 hover:bg-indigo-50 border-b border-slate-50 last:border-0",
                                    value === year ? "bg-indigo-50 text-indigo-900" : "text-slate-900"
                                )}
                                onClick={() => {
                                    onChange(year);
                                    setIsOpen(false);
                                }}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-medium">{year}</span>
                                    <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded-full">{mastered + resolved + wrong}/{total}</span>
                                </div>
                                <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-green-600 transition-all duration-300" style={{ width: `${masteredPct}%` }}></div>
                                    <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${resolvedPct}%` }}></div>
                                    <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${wrongPct}%` }}></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export const CustomDifficultySelect = ({ taxonomy, onChange, value }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { data } = useContext(UserDataContext) || { data: { status: {} } };
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!taxonomy?.tags) return null;

    const difficulties = [1, 2, 3, 4, 5].filter(level => {
        const tagName = `Difficulty ${level}`;
        return taxonomy.tags[tagName] && taxonomy.tags[tagName].length > 0;
    });

    const getDifficultyProgress = (level) => {
        const tagName = `Difficulty ${level}`;
        const questions = taxonomy.tags[tagName] || [];
        let mastered = 0;
        let resolved = 0;
        let wrong = 0;

        questions.forEach(q => {
            const status = data.status[q.id];
            if (status === 'Mastered') mastered++;
            else if (status === 'Resolved') resolved++;
            else if (status === 'Got It Wrong') wrong++;
        });

        return { mastered, resolved, wrong, total: questions.length };
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 flex justify-between items-center"
            >
                <span className={clsx("text-sm", value ? "text-slate-900 font-medium" : "text-slate-500")}>
                    {value || "Select Difficulty..."}
                </span>
                <ChevronDown size={16} className="text-slate-400" />
            </button>

            {isOpen && (
                <div style={{ backgroundColor: '#ffffff', zIndex: 9999 }} className="absolute mt-1 w-full border border-slate-200 shadow-xl max-h-[500px] rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                    {difficulties.map((level) => {
                        const { mastered, resolved, wrong, total } = getDifficultyProgress(level);
                        const masteredPct = total > 0 ? (mastered / total) * 100 : 0;
                        const resolvedPct = total > 0 ? (resolved / total) * 100 : 0;
                        const wrongPct = total > 0 ? (wrong / total) * 100 : 0;

                        return (
                            <div
                                key={level}
                                className="cursor-pointer select-none relative py-2 pl-3 pr-3 hover:bg-indigo-50 border-b border-slate-50 last:border-0"
                                onClick={() => {
                                    onChange(`Difficulty ${level}`);
                                    setIsOpen(false);
                                }}
                            >
                                <div className="flex justify-between items-center mb-1">
                                    <span className="font-medium text-sm">Level {level}</span>
                                    <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded-full shrink-0">{mastered + resolved + wrong}/{total}</span>
                                </div>
                                <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden flex">
                                    <div className="h-full bg-green-600 transition-all duration-300" style={{ width: `${masteredPct}%` }}></div>
                                    <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${resolvedPct}%` }}></div>
                                    <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${wrongPct}%` }}></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export const CustomTagSelect = ({ taxonomy, onChange, value }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { data } = useContext(UserDataContext) || { data: { status: {} } };
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!taxonomy?.tags) return null;

    const allTags = Object.keys(taxonomy.tags);
    const filteredTags = allTags.filter(t => !/^\d{4}$/.test(t));
    const sortedTags = filteredTags.filter(t => !t.startsWith('Difficulty ') && taxonomy.tags[t] && taxonomy.tags[t].length > 0).sort();

    const getTagProgress = (tagName) => {
        const questions = taxonomy.tags[tagName] || [];
        let mastered = 0;
        let resolved = 0;
        let wrong = 0;

        questions.forEach(q => {
            const status = data.status[q.id];
            if (status === 'Mastered') mastered++;
            else if (status === 'Resolved') resolved++;
            else if (status === 'Got It Wrong') wrong++;
        });

        return { mastered, resolved, wrong, total: questions.length };
    };

    return (
        <div className="relative w-full" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-white border border-slate-300 rounded-md py-1.5 px-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 flex justify-between items-center"
            >
                <span className={clsx("text-sm truncate pr-2", value ? "text-slate-900 font-medium" : "text-slate-500")}>
                    {value || "Select a Tag..."}
                </span>
                <ChevronDown size={16} className="text-slate-400" />
            </button>

            {isOpen && (
                <div style={{ backgroundColor: '#ffffff', zIndex: 9999 }} className="absolute mt-1 w-full border border-slate-200 shadow-xl max-h-[500px] rounded-md py-1 text-base ring-1 ring-black ring-opacity-5 overflow-auto focus:outline-none sm:text-sm">
                    {sortedTags.map((tag, index) => {
                        const { mastered, resolved, wrong, total } = getTagProgress(tag);
                        const masteredPct = total > 0 ? (mastered / total) * 100 : 0;
                        const resolvedPct = total > 0 ? (resolved / total) * 100 : 0;
                        const wrongPct = total > 0 ? (wrong / total) * 100 : 0;

                        // Add separator if needed
                        const showSeparator = false;

                        return (
                            <React.Fragment key={tag}>
                                {showSeparator && <div className="border-t border-slate-100 my-1 mx-2"></div>}
                                <div
                                    className="cursor-pointer select-none relative py-2 pl-3 pr-3 hover:bg-indigo-50 border-b border-slate-50 last:border-0"
                                    onClick={() => {
                                        onChange(tag);
                                        setIsOpen(false);
                                    }}
                                >
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-medium text-sm truncate pr-2">{tag}</span>
                                        <span className="text-[10px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded-full shrink-0">{mastered + resolved + wrong}/{total}</span>
                                    </div>
                                    <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden flex">
                                        <div className="h-full bg-green-600 transition-all duration-300" style={{ width: `${masteredPct}%` }}></div>
                                        <div className="h-full bg-yellow-500 transition-all duration-300" style={{ width: `${resolvedPct}%` }}></div>
                                        <div className="h-full bg-red-500 transition-all duration-300" style={{ width: `${wrongPct}%` }}></div>
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
