import React, { useState, useContext } from 'react';
import clsx from 'clsx';
import { UserDataContext } from '../contexts/UserDataContext';

const BulkStatusControl = ({ questions }) => {
    const [isVisible, setIsVisible] = useState(false);
    const context = useContext(UserDataContext);
    const { bulkUpdateStatus } = context || { bulkUpdateStatus: () => { } };

    if (!questions || questions.length === 0) return null;

    const handleBulkUpdate = (status) => {
        const ids = questions.map(q => q.id);
        bulkUpdateStatus(ids, status);
    };

    if (!isVisible) {
        return (
            <div className="mb-6">
                <button
                    onClick={() => setIsVisible(true)}
                    className="text-xs text-slate-500 hover:text-slate-700 underline"
                >
                    Show Bulk Actions
                </button>
            </div>
        );
    }

    return (
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm mb-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <span className="text-sm font-medium text-slate-600">
                    Bulk Actions ({questions.length} questions):
                </span>
                <button
                    onClick={() => setIsVisible(false)}
                    className="text-xs text-slate-400 hover:text-slate-600"
                >
                    Hide
                </button>
            </div>
            <div className="flex gap-2 mt-3">
                {['Untested', 'Got It Wrong', 'Resolved', 'Mastered'].map(status => (
                    <button
                        key={status}
                        onClick={() => handleBulkUpdate(status)}
                        className={clsx(
                            "px-3 py-1.5 rounded-md text-xs font-bold transition-colors border",
                            status === 'Mastered' ? "bg-green-50 text-green-700 border-green-200 hover:bg-green-100" :
                                status === 'Resolved' ? "bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100" :
                                    status === 'Got It Wrong' ? "bg-red-50 text-red-700 border-red-200 hover:bg-red-100" :
                                        "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                        )}
                    >
                        Mark All {status}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default BulkStatusControl;
