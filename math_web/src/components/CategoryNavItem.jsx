import React, { useState, useRef, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserDataContext } from '../contexts/UserDataContext';

const CategoryNavItem = ({ category, depth }) => {
    const { data } = useContext(UserDataContext) || { data: { status: {} } };
    const [expanded, setExpanded] = useState(false);
    const rawChildren = category.children || category.tags;
    // Filter out tags/categories with <= 5 questions
    const children = rawChildren ? rawChildren.filter(c => c.count > 5) : [];
    const hasChildren = children.length > 0;
    const navigate = useNavigate();

    const total = category.count || 0;
    const allIds = category.allQuestionIds || [];
    const mastered = allIds.filter(id => data.status[id] === 'Mastered').length;
    const resolved = allIds.filter(id => data.status[id] === 'Resolved').length;
    const wrong = allIds.filter(id => data.status[id] === 'Got It Wrong').length;

    const masteredPct = total > 0 ? (mastered / total) * 100 : 0;
    const resolvedPct = total > 0 ? (resolved / total) * 100 : 0;
    const wrongPct = total > 0 ? (wrong / total) * 100 : 0;

    const handleClick = (e) => {
        if (hasChildren) {
            e.preventDefault();
            setExpanded(!expanded);
        } else {
            navigate(`/category/${category.id}`);
        }
    };

    // Distinct styles for each level
    const getLevelStyles = (d) => {
        switch (d) {
            case 0: // Root Categories (e.g. Arithmetic)
                return "font-bold text-slate-900 text-base bg-slate-100/50 hover:bg-slate-100 mb-1 mt-2";
            case 1: // Sub-categories (e.g. Fractions)
                return "font-medium text-slate-700 text-sm hover:bg-slate-50 mt-0.5";
            default: // Leaf Categories (e.g. Complex Fractions)
                return "font-normal text-slate-600 text-xs hover:text-indigo-600 hover:bg-slate-50 border-l border-slate-200 pl-3 -ml-px";
        }
    };

    const itemRef = useRef(null);

    useEffect(() => {
        if (expanded && itemRef.current) {
            setTimeout(() => {
                // Find the scrollable sidebar container to scroll ONLY that, not the whole page
                let parent = itemRef.current.parentElement;
                while (parent) {
                    const style = window.getComputedStyle(parent);
                    if (style.overflowY === 'auto' || style.overflowY === 'scroll') {
                        const containerRect = parent.getBoundingClientRect();
                        const itemRect = itemRef.current.getBoundingClientRect();

                        // Calculate offset to scroll item to top of container
                        const offset = itemRect.top - containerRect.top;

                        parent.scrollTo({
                            top: parent.scrollTop + offset - 10, // 10px padding
                            behavior: 'smooth'
                        });
                        break;
                    }
                    parent = parent.parentElement;
                }
            }, 100);
        }
    }, [expanded]);

    return (
        <div className="select-none">
            <div
                ref={itemRef}
                onClick={handleClick}
                className={`
          flex items-center justify-between px-3 py-2 rounded-md cursor-pointer transition-all duration-200
          ${getLevelStyles(depth)}
          ${expanded ? 'bg-slate-50' : ''}
        `}
            >
                <div className="flex items-center gap-2 overflow-hidden">
                    <span className="truncate">{category.name}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {/* Mini Progress Bar */}
                    <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
                        <div className="h-full bg-green-500" style={{ width: `${masteredPct}%` }}></div>
                        <div className="h-full bg-yellow-400" style={{ width: `${resolvedPct}%` }}></div>
                        <div className="h-full bg-red-400" style={{ width: `${wrongPct}%` }}></div>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono w-8 text-right">{mastered + resolved + wrong}/{total}</span>
                </div>
            </div>

            {/* Recursive Children */}
            {hasChildren && expanded && (
                <div className={`ml-2 space-y-0.5 border-l-2 border-slate-100 pl-1 animate-fadeIn`}>
                    {children.map((child) => (
                        <CategoryNavItem key={child.id} category={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CategoryNavItem;
