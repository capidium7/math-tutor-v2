import React, { useState, useContext } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { UserDataContext } from '../contexts/UserDataContext';

const FilterSortSidebar = ({ filterStatus, setFilterStatus, sortBy, setSortBy, sortOptions, questions }) => {
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(true);
    const context = useContext(UserDataContext);
    const { bulkUpdateStatus } = context || { bulkUpdateStatus: () => { } };

    const handleBulkUpdate = (status) => {
        if (!questions || questions.length === 0) return;
        const ids = questions.map(q => q.id);
        bulkUpdateStatus(ids, status);
    };

    if (isCollapsed) {
        return (
            <div className="w-10 flex-shrink-0 transition-all duration-300">
                <div className="sticky top-4 flex justify-center">
                    <button
                        onClick={() => setIsCollapsed(false)}
                        className="p-2 bg-white border border-slate-200 rounded-full shadow-sm hover:bg-slate-50 text-slate-500"
                        title="Show Controls"
                    >
                        <ChevronLeft size={20} />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="w-64 flex-shrink-0 transition-all duration-300">
            <div className="sticky top-4 space-y-4">
                <div className="flex justify-end">
                    <button
                        onClick={() => setIsCollapsed(true)}
                        className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-xs font-medium"
                    >
                        Hide <ChevronRight size={14} />
                    </button>
                </div>

                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                    <label className="text-sm font-bold text-slate-700 block mb-2">Filter by Status</label>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="block w-full rounded-md border-slate-300 py-2 pl-3 pr-10 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 bg-white shadow-sm border"
                    >
                        <option value="All">All Statuses</option>
                        <option value="Untested">Untested</option>
                        <option value="Got It Wrong">Got It Wrong</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Mastered">Mastered</option>
                    </select>
                </div>

                <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                    <label className="text-sm font-bold text-slate-700 block mb-2">Sort by</label>
                    <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="block w-full rounded-md border-slate-300 py-2 pl-3 pr-10 text-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 bg-white shadow-sm border"
                    >
                        {sortOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                {questions && questions.length > 0 && (
                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                        {!showBulkActions ? (
                            <button
                                onClick={() => setShowBulkActions(true)}
                                className="text-xs text-slate-500 hover:text-slate-700 underline w-full text-left"
                            >
                                Show Bulk Actions
                            </button>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-bold text-slate-700">Bulk Actions</label>
                                    <button
                                        onClick={() => setShowBulkActions(false)}
                                        className="text-xs text-slate-400 hover:text-slate-600"
                                    >
                                        Hide
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {['Untested', 'Got It Wrong', 'Resolved', 'Mastered'].map(status => (
                                        <button
                                            key={status}
                                            onClick={() => handleBulkUpdate(status)}
                                            className={clsx(
                                                "w-full px-3 py-2 rounded-md text-xs font-bold transition-colors border",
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
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterSortSidebar;
