import React, { useState, useEffect, useContext } from 'react';
import { UserDataContext } from '../contexts/UserDataContext';
import ProgressBar from '../components/ProgressBar';
import QuestionCard from '../components/QuestionCard';
import BulkStatusControl from '../components/BulkStatusControl';

const FavoritesPage = ({ taxonomy }) => {
    const { data } = useContext(UserDataContext) || { data: { bookmarks: [], status: {} } };
    const [questions, setQuestions] = useState([]);
    const [fullQuestions, setFullQuestions] = useState([]);
    const [filterStatus, setFilterStatus] = useState('All');

    useEffect(() => {
        const bookmarkIds = data.bookmarks;
        const qObjects = bookmarkIds.map(id => ({ id }));
        setQuestions(qObjects);
    }, [data.bookmarks]);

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
        if (a.metadata.year !== b.metadata.year) return b.metadata.year - a.metadata.year;
        return a.metadata.number - b.metadata.number;
    });

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8 border-b border-slate-200 pb-6">
                <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2 font-heading">
                    My Favorites
                </h1>
                <p className="text-slate-500 text-lg">
                    You have {fullQuestions.length} favorite problems.
                </p>
            </div>

            <ProgressBar questions={fullQuestions} />
            <BulkStatusControl questions={questions} />

            <div className="mb-6 flex justify-end gap-4">
                <div>
                    <label className="text-sm font-medium text-slate-700 block mb-1">Filter by Status:</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="block w-auto min-w-[180px] rounded-md border-slate-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm bg-white shadow-sm border"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Untested">Untested</option>
                        <option value="Got It Wrong">Got It Wrong</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Mastered">Mastered</option>
                    </select>
                </div>
            </div>

            <div className="space-y-8">
                {sortedQuestions.map(q => (
                    <QuestionCard key={q.id} question={q} />
                ))}
                {sortedQuestions.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
                        <p className="text-slate-500">No favorite questions found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FavoritesPage;
