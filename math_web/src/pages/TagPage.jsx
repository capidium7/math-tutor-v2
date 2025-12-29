import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { UserDataContext } from '../contexts/UserDataContext';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import FilterSortSidebar from '../components/FilterSortSidebar';

const TagPage = ({ taxonomy }) => {
    const { tagName } = useParams();
    const [questions, setQuestions] = useState([]);
    const [sortBy, setSortBy] = useState('year_desc');
    const [filterStatus, setFilterStatus] = useState('All');
    const { data } = useContext(UserDataContext) || { data: { status: {} } };

    useEffect(() => {
        console.log(`TagPage: tagName=${tagName}, taxonomy loaded=${!!taxonomy}, tags available=${!!taxonomy?.tags}`);
        if (taxonomy && taxonomy.tags && taxonomy.tags[tagName]) {
            console.log(`TagPage: Found ${taxonomy.tags[tagName].length} questions for tag ${tagName}`);
            setQuestions(taxonomy.tags[tagName]);
        } else {
            console.log(`TagPage: Tag ${tagName} not found in taxonomy`);
            setQuestions([]);
        }
    }, [tagName, taxonomy]);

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
            case 'year_desc':
                if (a.metadata.year !== b.metadata.year) return b.metadata.year - a.metadata.year;
                return a.metadata.number - b.metadata.number;
            case 'year_asc':
                if (a.metadata.year !== b.metadata.year) return a.metadata.year - b.metadata.year;
                return a.metadata.number - b.metadata.number;
            case 'difficulty':
                if (a.difficulty !== b.difficulty) return a.difficulty - b.difficulty;
                return b.metadata.year - a.metadata.year;
            case 'difficulty_desc':
                if (a.difficulty !== b.difficulty) return b.difficulty - a.difficulty;
                return b.metadata.year - a.metadata.year;
            default:
                return 0;
        }
    });

    return (
        <div>
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    Tag: <span className="text-indigo-600">#{tagName}</span>
                </h2>
                <p className="text-slate-500">
                    Found {sortedQuestions.length} problems with this tag.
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
                                <p className="text-slate-500">No questions found for this tag.</p>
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
                        { value: 'year_desc', label: 'Year (Newest First)' },
                        { value: 'year_asc', label: 'Year (Oldest First)' },
                        { value: 'difficulty', label: 'Difficulty (Easy to Hard)' },
                        { value: 'difficulty_desc', label: 'Difficulty (Hard to Easy)' }
                    ]}
                />
            </div>
        </div>
    );
};

export default TagPage;
