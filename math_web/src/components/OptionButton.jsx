import React from 'react';
import clsx from 'clsx';
import { CheckCircle, X } from 'lucide-react';
import { InlineMath } from 'react-katex';
import RenderHTML from './RenderHTML';

const OptionButton = ({ letter, content, question, isCorrect, isSelected, isDisabled, onSelect }) => {
    let status = 'idle';
    if (isSelected) {
        status = isCorrect ? 'correct' : 'wrong';
    }

    const handleClick = () => {
        if (isDisabled) return;
        onSelect();
    };

    return (
        <button
            onClick={handleClick}
            className={clsx(
                "flex items-center p-3 rounded-lg border text-left w-full transition-all duration-200 group",
                status === 'idle' && "border-slate-200 hover:bg-slate-50 hover:border-indigo-200",
                status === 'correct' && "bg-green-50 border-green-500 ring-1 ring-green-500",
                status === 'wrong' && "bg-red-50 border-red-300"
            )}
        >
            <span className={clsx(
                "w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm mr-3 shrink-0 transition-colors",
                status === 'idle' && "bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-600",
                status === 'correct' && "bg-green-500 text-white",
                status === 'wrong' && "bg-red-500 text-white"
            )}>
                {letter}
            </span>
            <span className={clsx(
                "font-medium",
                status === 'idle' && "text-slate-700",
                status === 'correct' && "text-green-900",
                status === 'wrong' && "text-red-900"
            )}>
                {content.includes('<img') ? (
                    <RenderHTML html={content} question={question} />
                ) : (
                    (() => {
                        const trimmed = content.trim();
                        if (trimmed.startsWith('$') && trimmed.endsWith('$') && trimmed.length > 2) {
                            return <InlineMath math={trimmed.slice(1, -1)} renderError={(error) => <span>{content}</span>} />;
                        }
                        return <RenderHTML html={content} question={question} />;
                    })()
                )}
            </span>
            {status === 'correct' && <CheckCircle size={20} className="ml-auto text-green-600" />}
            {status === 'wrong' && <X size={20} className="ml-auto text-red-500" />}
        </button>
    );
};

export default OptionButton;
