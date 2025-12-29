import React, { useState, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Bug, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import clsx from 'clsx';
import RenderHTML from './RenderHTML';
import ConquerorsMap from './ConquerorsMap';

const TagMatrix = ({ taxonomy }) => {
    const navigate = useNavigate();
    const [matrixData, setMatrixData] = useState(null);

    useEffect(() => {
        if (!taxonomy?.tags) return;

        // 1. Filter and Sort Tags
        const allTags = Object.keys(taxonomy.tags);
        const relevantTags = allTags
            .filter(t => !/^\d{4}$/.test(t) && !t.startsWith('Difficulty '))
            .sort();

        // 2. Compute Matrix
        const matrix = [];
        let maxCount = 0;

        for (let i = 0; i < relevantTags.length; i++) {
            const row = [];
            const tagA = relevantTags[i];
            const questionsA = new Set(taxonomy.tags[tagA].map(q => q.id));

            for (let j = 0; j < relevantTags.length; j++) {
                const tagB = relevantTags[j];
                const questionsB = taxonomy.tags[tagB];

                // Count intersection
                let count = 0;
                questionsB.forEach(q => {
                    if (questionsA.has(q.id)) {
                        count++;
                    }
                });

                if (i !== j && count > maxCount) maxCount = count;
                row.push(count);
            }
            matrix.push(row);
        }

        setMatrixData({ tags: relevantTags, matrix, maxCount });
    }, [taxonomy]);

    if (!matrixData) return <div>Computing matrix...</div>;

    const { tags, matrix, maxCount } = matrixData;

    // Helper for cell color
    const getCellColor = (count, isDiagonal) => {
        if (count === 0) return 'bg-slate-50 text-slate-300';
        if (isDiagonal) return 'bg-slate-200 text-slate-900 font-bold';

        const intensity = Math.min(1, count / Math.max(1, maxCount));
        // Simple blue scale
        if (intensity < 0.2) return 'bg-blue-50 text-blue-900';
        if (intensity < 0.4) return 'bg-blue-100 text-blue-900';
        if (intensity < 0.6) return 'bg-blue-200 text-blue-900';
        if (intensity < 0.8) return 'bg-blue-300 text-blue-900';
        return 'bg-blue-400 text-white font-bold';
    };

    return (
        <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 shadow-sm">
            <div className="p-4 border-b border-slate-200 bg-slate-50">
                <h3 className="font-bold text-slate-700">Tag Co-occurrence Matrix</h3>
                <p className="text-xs text-slate-500">Shows how many questions share both tags. Diagonal is total count for that tag.</p>
            </div>
            <div className="p-4 overflow-auto max-h-[800px]">
                <table className="text-xs border-collapse">
                    <thead>
                        <tr>
                            <th className="p-2 bg-white sticky top-0 left-0 z-20 border-b border-r border-slate-200"></th>
                            {tags.map((tag, i) => (
                                <th key={i} className="bg-white sticky top-0 z-10 border-b border-slate-200 align-bottom h-48 w-10 p-1">
                                    <div className="[writing-mode:vertical-rl] rotate-180 w-full h-full flex items-center whitespace-nowrap text-xs text-slate-600 font-medium">
                                        {tag}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {tags.map((rowTag, i) => (
                            <tr key={i}>
                                <th className="p-2 bg-white sticky left-0 z-10 border-r border-slate-200 text-right font-medium whitespace-nowrap">
                                    {rowTag}
                                </th>
                                {matrix[i].map((count, j) => (
                                    <td
                                        key={j}
                                        onClick={() => {
                                            if (count > 0) {
                                                if (i === j) {
                                                    navigate(`/tag/${encodeURIComponent(tags[i])}`);
                                                } else {
                                                    navigate(`/common-tags?tag1=${encodeURIComponent(tags[i])}&tag2=${encodeURIComponent(tags[j])}`);
                                                }
                                            }
                                        }}
                                        className={clsx(
                                            "w-10 h-10 p-0 text-center border border-slate-100 transition-colors hover:ring-2 hover:ring-indigo-500 hover:z-20 relative",
                                            count > 0 ? "cursor-pointer" : "cursor-default",
                                            getCellColor(count, i === j)
                                        )}
                                        title={`${tags[i]} + ${tags[j]}: ${count} questions`}
                                    >
                                        <div className="flex items-center justify-center w-full h-full">
                                            {count > 0 ? count : '-'}
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const DebugPage = ({ taxonomy }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [issues, setIssues] = useState([]);
    const [questions, setQuestions] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(() => {
        // Initialize from URL parameter if present
        const yearParam = searchParams.get('year');
        return yearParam || 'issues';
    });
    const [yearMap, setYearMap] = useState({});

    useEffect(() => {
        if (taxonomy) {
            const map = {};
            if (taxonomy.tags) {
                Object.keys(taxonomy.tags).forEach(tag => {
                    if (/^\d{4}$/.test(tag)) {
                        map[tag] = taxonomy.tags[tag];
                    }
                });
            }
            setYearMap(map);
        }
    }, [taxonomy]);

    useEffect(() => {
        // Load issues
        fetch('/parsing_rendering_issues.json')
            .then(res => res.json())
            .then(data => {
                console.log('Loaded issues:', data.length);
                setIssues(data);

                // Load all questions for the issues
                const questionIds = data.map(issue => issue.id);
                const promises = questionIds.map(id =>
                    fetch(`/questions/${id}.json?v=${new Date().getTime()}`)
                        .then(res => res.json())
                        .catch(err => {
                            console.error(`Failed to load ${id}:`, err);
                            return null;
                        })
                );

                return Promise.all(promises).then(questionData => ({
                    issues: data,
                    questionData
                }));
            })
            .then(({ issues, questionData }) => {
                console.log('Loaded questions:', questionData.filter(q => q !== null).length);
                const questionsMap = {};
                questionData.forEach((q, i) => {
                    if (q) {
                        questionsMap[issues[i].id] = q;
                    }
                });
                // Use functional update to merge with any year-loaded questions
                setQuestions(prev => ({
                    ...prev,
                    ...questionsMap
                }));
                setLoading(false);
            })
            .catch(err => {
                console.error('Failed to load issues:', err);
                setLoading(false);
            });
    }, []);

    // Extract years and questions from taxonomy
    useEffect(() => {
        if (!taxonomy) return;

        const map = {};

        // Helper to traverse taxonomy
        const traverse = (categories) => {
            if (!categories) return;

            for (const cat of categories) {
                // Check for questions in this category
                if (cat.questions) {
                    for (const q of cat.questions) {
                        const year = q.metadata?.year;
                        if (year) {
                            if (!map[year]) map[year] = [];
                            // Avoid duplicates
                            if (!map[year].find(existing => existing.id === q.id)) {
                                map[year].push(q);
                            }
                        }
                    }
                }

                // Recurse into children or tags
                const subItems = cat.children || cat.tags;
                if (subItems) {
                    traverse(subItems);
                }
            }
        };

        // Try using pre-built tags first if available (for performance)
        if (taxonomy.tags) {
            Object.entries(taxonomy.tags).forEach(([key, questions]) => {
                if (/^\d{4}$/.test(key)) {
                    map[key] = questions;
                }
            });
        }

        // Always traverse categories to ensure we catch everything (or if tags are missing)
        if (taxonomy.categories) {
            traverse(taxonomy.categories);
        }

        setYearMap(map);
    }, [taxonomy]);

    // Load questions for a specific year when selected
    useEffect(() => {
        if (selectedYear === 'issues' || selectedYear === 'matrix' || !yearMap[selectedYear]) return;

        const yearQuestionIds = yearMap[selectedYear].map(q => q.id);

        // Load questions that aren't already loaded
        const toLoad = yearQuestionIds.filter(id => !questions[id]);

        if (toLoad.length === 0) {
            console.log(`All ${yearQuestionIds.length} questions already loaded for year ${selectedYear}`);
            return;
        }

        console.log(`Loading ${toLoad.length} questions for year ${selectedYear}`);

        const promises = toLoad.map(id =>
            fetch(`/questions/${id}.json`)
                .then(res => res.json())
                .catch(err => {
                    console.error(`Failed to load ${id}:`, err);
                    return null;
                })
        );

        Promise.all(promises).then(questionData => {
            console.log(`Loaded ${questionData.filter(q => q !== null).length} questions for year ${selectedYear}`);
            setQuestions(prevQuestions => {
                const newQuestions = { ...prevQuestions };
                questionData.forEach((q, i) => {
                    if (q) {
                        newQuestions[toLoad[i]] = q;
                    }
                });
                return newQuestions;
            });
        });
    }, [selectedYear, yearMap]);

    // Get all available years
    const allYears = Object.keys(yearMap)
        .map(y => parseInt(y))
        .sort((a, b) => b - a);

    // Get years with issues
    const yearsWithIssues = [...new Set(issues.map(issue => {
        const [year] = issue.id.split('_');
        return parseInt(year);
    }))].sort((a, b) => b - a);

    // Filter questions based on selected view
    const displayQuestions = selectedYear === 'issues'
        ? issues.map(issue => ({
            issue,
            question: questions[issue.id]
        })).filter(item => item.question)
            .sort((a, b) => {
                const yearA = a.question.metadata.year;
                const yearB = b.question.metadata.year;
                if (yearA !== yearB) return yearB - yearA;
                return parseInt(b.question.metadata.number) - parseInt(a.question.metadata.number);
            })
        : (selectedYear === 'matrix' || selectedYear === 'map')
            ? [] // Matrix and Map views handle their own rendering
            : (() => {
                const yearQs = yearMap[selectedYear];
                if (!yearQs) return [];

                return yearQs
                    .map(q => ({
                        issue: null,
                        question: questions[q.id]
                    }))
                    .filter(item => item.question)
                    .sort((a, b) => {
                        // Sort by problem number descending
                        const numA = parseInt(a.question.metadata.number);
                        const numB = parseInt(b.question.metadata.number);
                        return numB - numA;
                    });
            })();

    if (loading) {
        return (
            <div className="p-8 flex justify-center items-center min-h-screen">
                <div className="text-slate-400">Loading debug data...</div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-5xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                        <Bug className="text-orange-500" size={32} />
                        Debug: Question Viewer
                    </h1>
                    <p className="text-slate-500 mt-1">
                        Visual inspection of questions {selectedYear === 'issues' ? 'with detected issues' : selectedYear === 'matrix' ? 'tag relationships' : `from ${selectedYear}`}
                    </p>
                </div>
            </div>

            {/* Debug Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm font-mono">
                <div className="font-bold text-blue-900 mb-2">Debug Info:</div>
                <div className="space-y-1 text-blue-800">
                    <div>Issues loaded: {issues.length}</div>
                    <div>Questions loaded: {Object.keys(questions).length}</div>
                    <div>Display questions: {displayQuestions.length}</div>
                    <div>Selected year: {selectedYear}</div>
                    <div>Loading: {loading ? 'true' : 'false'}</div>
                </div>
            </div>

            {/* Year Selector */}
            <div className="bg-white border border-slate-200 rounded-lg p-4">
                <div className="mb-3 text-sm font-bold text-slate-700">View Mode:</div>
                <div className="flex flex-wrap gap-2 mb-4">
                    <button
                        onClick={() => {
                            setSelectedYear('issues');
                            setSearchParams({});
                        }}
                        className={clsx(
                            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                            selectedYear === 'issues'
                                ? "bg-orange-100 text-orange-700 border border-orange-200"
                                : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                        )}
                    >
                        Issues Only ({issues.length})
                    </button>
                    <button
                        onClick={() => {
                            setSelectedYear('matrix');
                            setSearchParams({ year: 'matrix' });
                        }}
                        className={clsx(
                            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                            selectedYear === 'matrix'
                                ? "bg-purple-100 text-purple-700 border border-purple-200"
                                : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                        )}
                    >
                        Tag Matrix
                    </button>
                    <button
                        onClick={() => {
                            setSelectedYear('map');
                            setSearchParams({ year: 'map' });
                        }}
                        className={clsx(
                            "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                            selectedYear === 'map'
                                ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                        )}
                    >
                        Conqueror's Map
                    </button>
                </div>

                <div className="mb-3 text-sm font-bold text-slate-700">Select Year:</div>
                <div className="flex flex-wrap gap-2">
                    {allYears.map(year => {
                        const hasIssues = yearsWithIssues.includes(year);
                        const count = yearMap[year]?.length || 0;

                        return (
                            <button
                                key={year}
                                onClick={() => {
                                    setSelectedYear(year);
                                    setSearchParams({ year: year.toString() });
                                }}
                                className={clsx(
                                    "px-4 py-2 rounded-md text-sm font-medium transition-colors relative",
                                    selectedYear === year
                                        ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
                                        : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                                )}
                            >
                                {year} ({count})
                                {hasIssues && (
                                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white"></span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content Area */}
            {selectedYear === 'matrix' ? (
                <TagMatrix taxonomy={taxonomy} />
            ) : selectedYear === 'map' ? (
                <ConquerorsMap taxonomy={taxonomy} />
            ) : (
                <div className="space-y-8">
                    {displayQuestions.length > 0 && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                            ✓ Found {displayQuestions.length} questions to display
                        </div>
                    )}

                    {displayQuestions.map(({ issue, question }) => {
                        const [year, exam, number] = question.id.split('_');

                        return (
                            <div
                                key={question.id}
                                className={clsx(
                                    "bg-white rounded-lg p-6 space-y-4",
                                    issue ? "border-2 border-orange-200" : "border border-slate-200"
                                )}
                            >
                                {/* Issue Header */}
                                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
                                    <div className="flex items-center gap-3">
                                        {issue && <AlertTriangle className="text-orange-500" size={24} />}
                                        <div>
                                            <h2 className="text-xl font-bold text-slate-900">
                                                {year} Problem #{number}
                                            </h2>
                                            {issue && (
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className={clsx(
                                                        "px-2 py-0.5 rounded-full text-xs font-bold uppercase",
                                                        issue.type === 'rendering'
                                                            ? "bg-orange-100 text-orange-700"
                                                            : "bg-red-100 text-red-700"
                                                    )}>
                                                        {issue.type}
                                                    </span>
                                                    <span className={clsx(
                                                        "px-2 py-0.5 rounded-full text-xs font-bold uppercase flex items-center gap-1",
                                                        issue.status === 'open'
                                                            ? "bg-yellow-100 text-yellow-700"
                                                            : "bg-green-100 text-green-700"
                                                    )}>
                                                        {issue.status === 'open' ? <XCircle size={12} /> : <CheckCircle2 size={12} />}
                                                        {issue.status}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <Link
                                        to={`/question/${question.id}`}
                                        className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-md text-sm font-medium hover:bg-indigo-100 transition-colors"
                                    >
                                        View Full Page
                                    </Link>
                                </div>

                                {/* Issue Details (only if there's an issue) */}
                                {issue && (
                                    <div className="bg-orange-50 border border-orange-200 rounded-md p-3">
                                        <div className="text-xs font-bold text-orange-700 uppercase tracking-wider mb-1">
                                            {issue.description}
                                        </div>
                                        <ul className="space-y-1">
                                            {issue.details.issues.map((detail, i) => (
                                                <li key={i} className="text-xs text-orange-800 flex items-start gap-2">
                                                    <span className="text-orange-500 mt-0.5">•</span>
                                                    <code className="bg-white px-1.5 py-0.5 rounded font-mono border border-orange-200">
                                                        {detail}
                                                    </code>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {/* Question Content */}
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Problem:</h3>
                                        <div className="prose prose-slate max-w-none bg-slate-50 p-4 rounded-md border border-slate-200">
                                            {question.content?.question_html ? (
                                                <RenderHTML html={question.content.question_html} question={question} />
                                            ) : (
                                                <div className="text-red-500">No problem content</div>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Solutions:</h3>
                                        <div className="space-y-4">
                                            {question.content?.solutions && question.content.solutions.length > 0 ? (
                                                question.content.solutions.map((sol, idx) => (
                                                    <div key={idx} className="prose prose-slate max-w-none bg-slate-50 p-4 rounded-md border border-slate-200">
                                                        {question.content.solutions.length > 1 && (
                                                            <div className="text-xs font-bold text-slate-400 uppercase mb-2">Method {idx + 1}</div>
                                                        )}
                                                        <RenderHTML html={sol} question={question} />
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-red-500 bg-slate-50 p-4 rounded-md border border-slate-200">No solution content</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {displayQuestions.length === 0 && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-12 text-center">
                            <CheckCircle2 className="mx-auto text-green-500 mb-3" size={48} />
                            <div className="text-lg font-medium text-slate-700">No questions to display</div>
                            <div className="text-sm text-slate-500 mt-1">
                                Issues loaded: {issues.length}, Questions loaded: {Object.keys(questions).length}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DebugPage;
