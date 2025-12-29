import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { UserDataContext } from '../contexts/UserDataContext';
import SEO from '../components/SEO';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import FilterSortSidebar from '../components/FilterSortSidebar';

const YearPage = ({ taxonomy }) => {
    const { year } = useParams();
    const [questions, setQuestions] = useState([]);
    const [sortBy, setSortBy] = useState('number');
    const [filterStatus, setFilterStatus] = useState('All');
    const { data } = useContext(UserDataContext) || { data: { status: {} } };

    useEffect(() => {
        console.log(`YearPage: year=${year}, taxonomy loaded=${!!taxonomy}, tags available=${!!taxonomy?.tags}`);

        // Use the pre-built flat index for years if available
        if (taxonomy?.tags && taxonomy.tags[year]) {
            console.log(`YearPage: Found ${taxonomy.tags[year].length} questions in flat index for ${year}`);
            setQuestions(taxonomy.tags[year]);
        } else {
            console.log(`YearPage: Flat index not found for ${year}, falling back to manual traversal`);
            // Fallback to manual traversal (legacy support)
            const yearQuestions = [];
            const collectQuestions = (categories) => {
                for (const cat of categories) {
                    if (cat.questions) {
                        const yearQs = cat.questions.filter(q => q.metadata?.year === Number(year));
                        yearQuestions.push(...yearQs);
                    }
                    const subItems = cat.children || cat.tags;
                    if (subItems) {
                        collectQuestions(subItems);
                    }
                }
            };

            if (taxonomy?.categories) {
                collectQuestions(taxonomy.categories);
            }

            // Remove duplicates by question ID
            const uniqueQuestions = Array.from(
                new Map(yearQuestions.map(q => [q.id, q])).values()
            );
            console.log(`YearPage: Found ${uniqueQuestions.length} questions via manual traversal`);
            setQuestions(uniqueQuestions);
        }
    }, [year, taxonomy]);

    // Load full question data
    const [fullQuestions, setFullQuestions] = useState([]);

    useEffect(() => {
        const loadQuestions = async () => {
            const loaded = await Promise.all(
                questions.map(async (q) => {
                    try {
                        const res = await fetch(`/questions/${q.id}.json?v=${new Date().getTime()}`);
                        return await res.json();
                    } catch (err) {
                        console.error(`Failed to load ${q.id}`, err);
                        return null;
                    }
                })
            );
            setFullQuestions(loaded.filter(q => q !== null));
        };

        if (questions.length > 0) {
            loadQuestions();
        } else {
            setFullQuestions([]);
        }
    }, [questions]);

    // Filter Logic
    const filteredQuestions = fullQuestions.filter(q => {
        if (filterStatus === 'All') return true;
        const status = data.status[q.id] || 'Untested';
        return status === filterStatus;
    });

    // Sort questions
    const sortedQuestions = [...filteredQuestions].sort((a, b) => {
        switch (sortBy) {
            case 'number':
                return a.metadata.number - b.metadata.number;
            case 'number_desc':
                return b.metadata.number - a.metadata.number;
            case 'difficulty':
                return a.difficulty - b.difficulty;
            case 'difficulty_desc':
                return b.difficulty - a.difficulty;
            default:
                return 0;
        }
    });

    return (
        <div>
            <SEO
                title={`${year} Competition`}
                description={`Full competition exam paper from ${year}. Practice all 25 problems with solutions and hints.`}
                url={`/year/${year}`}
            />
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    {year} Competition
                </h2>
                <p className="text-slate-500">
                    Full exam paper from {year}.
                </p>
            </div>

            <ProgressBar questions={fullQuestions} />

            {/* Two-column layout: Questions on left, Controls on right */}
            <div className="flex gap-6">
                {/* Main content - Questions */}
                <div className="flex-1 min-w-0">
                    <div className="space-y-8">
                        {sortedQuestions.map(q => (
                            <QuestionCard key={q.id} question={q} />
                        ))}
                        {sortedQuestions.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                <p className="text-slate-500">No questions found for {year} yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar - Filter and Sort Controls */}
                <FilterSortSidebar
                    filterStatus={filterStatus}
                    setFilterStatus={setFilterStatus}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    questions={sortedQuestions}
                    sortOptions={[
                        { value: 'number', label: 'Problem Number (1-25)' },
                        { value: 'number_desc', label: 'Problem Number (25-1)' },
                        { value: 'difficulty', label: 'Difficulty (Easy to Hard)' },
                        { value: 'difficulty_desc', label: 'Difficulty (Hard to Easy)' }
                    ]}
                />
            </div>
        </div>
    );
};

export default YearPage;
