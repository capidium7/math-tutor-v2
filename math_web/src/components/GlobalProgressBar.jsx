import React, { useState, useMemo, useContext } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { UserDataContext } from '../contexts/UserDataContext';

const GlobalProgressBar = ({ taxonomy }) => {
    const [isVisible, setIsVisible] = useState(true);
    const { data } = useContext(UserDataContext) || { data: { status: {} } };

    const stats = useMemo(() => {
        if (!taxonomy?.tags) return { total: 0, mastered: 0, resolved: 0, wrong: 0 };

        const uniqueIds = new Set();
        Object.values(taxonomy.tags).forEach(list => {
            list.forEach(q => uniqueIds.add(q.id));
        });

        const total = uniqueIds.size;
        let mastered = 0;
        let resolved = 0;
        let wrong = 0;

        uniqueIds.forEach(id => {
            const s = data.status[id];
            if (s === 'Mastered') mastered++;
            else if (s === 'Resolved') resolved++;
            else if (s === 'Got It Wrong') wrong++;
        });

        return { total, mastered, resolved, wrong };
    }, [taxonomy, data.status]);

    if (stats.total === 0) return null;

    if (!isVisible) {
        return (
            <div
                className="bg-white border-b border-slate-200 px-6 py-1 flex justify-center group cursor-pointer hover:bg-slate-50 transition-colors"
                onClick={() => setIsVisible(true)}
                title="Show Progress"
            >
                <ChevronDown size={16} className="text-slate-300 group-hover:text-slate-500" />
            </div>
        );
    }

    const masteredPct = (stats.mastered / stats.total) * 100;
    const resolvedPct = (stats.resolved / stats.total) * 100;
    const wrongPct = (stats.wrong / stats.total) * 100;

    return (
        <div className="bg-white border-b border-slate-200 px-6 py-3 relative group">
            <button
                onClick={() => setIsVisible(false)}
                className="absolute top-2 right-2 p-1 text-slate-300 hover:text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Hide Progress Bar"
            >
                <X size={14} />
            </button>
            <div className="flex justify-between items-center mb-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider pr-4">
                <div className="flex gap-4">
                    <span>Overall Progress</span>
                    <span className="text-green-600">Mastered: {Math.round(masteredPct)}%</span>
                    <span className="text-yellow-600">Resolved: {Math.round(resolvedPct)}%</span>
                    <span className="text-red-600">Wrong: {Math.round(wrongPct)}%</span>
                </div>
                <span>{stats.mastered + stats.resolved + stats.wrong} / {stats.total}</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div className="h-full bg-green-600 transition-all duration-500" style={{ width: `${masteredPct}%` }} title={`Mastered: ${stats.mastered}`}></div>
                <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${resolvedPct}%` }} title={`Resolved: ${stats.resolved}`}></div>
                <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${wrongPct}%` }} title={`Got It Wrong: ${stats.wrong}`}></div>
            </div>
        </div>
    );
};

export default GlobalProgressBar;
