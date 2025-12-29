import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { CustomYearSelect, CustomDifficultySelect, CustomTagSelect } from './Selects';

const ProblemFinder = ({ taxonomy }) => {
    const [number, setNumber] = useState(1);
    const navigate = useNavigate();
    const location = useLocation();

    const year = location.pathname.startsWith('/year/')
        ? parseInt(location.pathname.split('/year/')[1])
        : null;

    const currentTag = location.pathname.startsWith('/tag/')
        ? decodeURIComponent(location.pathname.split('/tag/')[1])
        : null;

    const isDifficulty = currentTag && currentTag.startsWith('Difficulty ');
    const selectedDifficulty = isDifficulty ? currentTag : null;
    const selectedTag = !isDifficulty ? currentTag : null;

    const handleGo = () => {
        // 1. Find the question ID
        const targetId = `${year}_amc8_${String(number).padStart(2, '0')}`;

        // 2. Search taxonomy for this question
        let foundCategory = null;

        const search = (categories) => {
            for (const cat of categories) {
                // Check if this category contains the question
                if (cat.questions && cat.questions.find(q => q.id === targetId)) {
                    foundCategory = cat;
                    return true;
                }
                // Recurse
                const subItems = cat.children || cat.tags;
                if (subItems && search(subItems)) {
                    return true;
                }
            }
            return false;
        };

        if (taxonomy && taxonomy.categories) {
            search(taxonomy.categories);
        }

        if (foundCategory) {
            navigate(`/category/${foundCategory.id}#${targetId}`);
        } else {
            alert(`Problem ${year} #${number} not found in the atlas!`);
        }
    };

    return (
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <div className="text-xs font-semibold text-slate-500 mb-2 uppercase tracking-wider">
                Quick Jump
            </div>
            <div className="space-y-2">
                <div className="flex gap-2">
                    <div className="flex-1 min-w-0">
                        <CustomYearSelect
                            value={year}
                            taxonomy={taxonomy}
                            onChange={(newYear) => {
                                navigate(`/year/${newYear}`);
                            }}
                        />
                    </div>
                    <div className="w-16 shrink-0">
                        <select
                            value={number}
                            onChange={e => setNumber(Number(e.target.value))}
                            className="block w-full rounded-md border-slate-300 text-sm focus:border-indigo-500 focus:ring-indigo-500 py-1.5"
                        >
                            {Array.from({ length: 25 }, (_, i) => i + 1).map(n => (
                                <option key={n} value={n}>{n}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={handleGo}
                        disabled={!year}
                        className={clsx(
                            "bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 transition-colors flex items-center justify-center shrink-0",
                            !year && "opacity-50 cursor-not-allowed bg-slate-400 hover:bg-slate-400"
                        )}
                        title="Go to Problem"
                    >
                        <ArrowRight size={16} />
                    </button>
                </div>

                <CustomTagSelect
                    taxonomy={taxonomy}
                    value={selectedTag}
                    onChange={(tag) => {
                        if (tag) {
                            navigate(`/tag/${tag}`);
                        }
                    }}
                />

                <CustomDifficultySelect
                    taxonomy={taxonomy}
                    value={selectedDifficulty}
                    onChange={(tag) => {
                        if (tag) {
                            navigate(`/tag/${tag}`);
                        }
                    }}
                />
            </div>
        </div>
    );
};

export default ProblemFinder;
