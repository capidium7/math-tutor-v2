import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { Grid3X3 } from 'lucide-react';

const TagMatrixPage = ({ taxonomy }) => {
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

    if (!matrixData) return (
        <div className="p-8 flex justify-center items-center min-h-screen">
            <div className="text-slate-400">Computing matrix...</div>
        </div>
    );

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
        <div className="p-8 max-w-[1600px] mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                    <Grid3X3 className="text-indigo-600" size={32} />
                    Tag Co-occurrence Matrix
                </h1>
                <p className="text-slate-500 mt-1">
                    Explore how different topics overlap. Click a cell to see questions that share both tags.
                </p>
            </div>

            <div className="overflow-x-auto bg-white rounded-lg border border-slate-200 shadow-sm">
                <div className="p-4 overflow-auto max-h-[calc(100vh-200px)]">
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
        </div>
    );
};

export default TagMatrixPage;
