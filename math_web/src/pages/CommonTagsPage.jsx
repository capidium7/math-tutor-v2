import React, { useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserDataContext } from '../contexts/UserDataContext';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import FilterSortSidebar from '../components/FilterSortSidebar';

const CommonTagsPage = ({ taxonomy }) => {
    const [searchParams] = useSearchParams();
    const tag1 = searchParams.get('tag1');
    const tag2 = searchParams.get('tag2');
    const [questions, setQuestions] = useState([]);
    const [sortBy, setSortBy] = useState('year_desc');
    const [filterStatus, setFilterStatus] = useState('All');
    const { data } = useContext(UserDataContext) || { data: { status: {} } };

    useEffect(() => {
        if (taxonomy && taxonomy.tags && tag1 && tag2) {
            const q1 = taxonomy.tags[tag1] || [];
            const q2 = taxonomy.tags[tag2] || [];
            const set1 = new Set(q1.map(q => q.id));
            const common = q2.filter(q => set1.has(q.id));
            setQuestions(common);
        } else {
            setQuestions([]);
        }
    }, [tag1, tag2, taxonomy]);

    // Load full question data
    const [fullQuestions, setFullQuestions] = useState([]);

    useEffect(() => {
        const loadQuestions = async () => {
            const loaded = await Promise.all(
                questions.map(async (q) => {
                    try {
                        const res = await fetch(`/questions/${q.id}.json?v=${new Date().getTime()}`);
                        const data = await res.json();
                        if (!data || !data.metadata || !data.content) {
                            console.warn(`Invalid question data for ${q.id}`, data);
                            return null;
                        }
                        return data;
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
        const yearA = a.metadata?.year || 0;
        const yearB = b.metadata?.year || 0;
        const numA = a.metadata?.number || 0;
        const numB = b.metadata?.number || 0;
        const diffA = a.difficulty || 0;
        const diffB = b.difficulty || 0;

        switch (sortBy) {
            case 'year_desc':
                if (yearA !== yearB) return yearB - yearA;
                return numA - numB;
            case 'year_asc':
                if (yearA !== yearB) return yearA - yearB;
                return numA - numB;
            case 'difficulty':
                if (diffA !== diffB) return diffA - diffB;
                return yearB - yearA;
            case 'difficulty_desc':
                if (diffA !== diffB) return diffB - diffA;
                return yearB - yearA;
            default:
                return 0;
        }
    });

    return (
        <div>
            <div className="mb-8">
                <h2 className="text-3xl font-bold text-slate-900 mb-2">
                    Common Problems
                </h2>
                <p className="text-slate-500">
                    Viewing problems with both <span className="font-bold text-indigo-600">#{tag1}</span> and <span className="font-bold text-indigo-600">#{tag2}</span>.
                </p>
            </div>

            <ProgressBar questions={fullQuestions} />

            <div className="flex gap-6">
                <div className="flex-1 min-w-0">
                    <div className="space-y-8">
                        {sortedQuestions.map(q => (
                            <QuestionCard key={q.id} question={q} />
                        ))}
                        {sortedQuestions.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                                <p className="text-slate-500">No questions found with both tags.</p>
                            </div>
                        )}
                    </div>
                </div>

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

export default CommonTagsPage;
