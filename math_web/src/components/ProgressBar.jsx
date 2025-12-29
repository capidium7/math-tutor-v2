import React, { useContext } from 'react';
import { UserDataContext } from '../contexts/UserDataContext';

const ProgressBar = ({ questions }) => {
    const { data } = useContext(UserDataContext) || { data: { status: {} } };

    if (!questions || questions.length === 0) return null;

    const total = questions.length;
    const masteredCount = questions.filter(q => data.status[q.id] === 'Mastered').length;
    const resolvedCount = questions.filter(q => data.status[q.id] === 'Resolved').length;
    const wrongCount = questions.filter(q => data.status[q.id] === 'Got It Wrong').length;

    const masteredPct = (masteredCount / total) * 100;
    const resolvedPct = (resolvedCount / total) * 100;
    const wrongPct = (wrongCount / total) * 100;
    const totalProgressPct = Math.round(((masteredCount + resolvedCount) / total) * 100);

    return (
        <div className="mb-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-end mb-2">
                <div>
                    <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Progress</h3>
                    <div className="flex gap-3 mt-1 text-xs">
                        <span className="flex items-center text-green-700 font-medium">
                            <span className="w-2 h-2 rounded-full bg-green-600 mr-1.5"></span>
                            Mastered: {masteredCount}
                        </span>
                        <span className="flex items-center text-yellow-700 font-medium">
                            <span className="w-2 h-2 rounded-full bg-yellow-500 mr-1.5"></span>
                            Resolved: {resolvedCount}
                        </span>
                        <span className="flex items-center text-red-700 font-medium">
                            <span className="w-2 h-2 rounded-full bg-red-500 mr-1.5"></span>
                            Wrong: {wrongCount}
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-bold text-slate-800">{totalProgressPct}%</span>
                    <span className="text-xs text-slate-400 font-medium ml-1">({masteredCount + resolvedCount}/{total})</span>
                </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
                {/* Mastered Segment */}
                <div
                    className="bg-green-600 h-full transition-all duration-1000 ease-out"
                    style={{ width: `${masteredPct}%` }}
                ></div>
                {/* Resolved Segment */}
                <div
                    className="bg-yellow-500 h-full transition-all duration-1000 ease-out"
                    style={{ width: `${resolvedPct}%` }}
                ></div>
                {/* Wrong Segment */}
                <div
                    className="bg-red-500 h-full transition-all duration-1000 ease-out"
                    style={{ width: `${wrongPct}%` }}
                ></div>
            </div>
        </div>
    );
};

export default ProgressBar;
