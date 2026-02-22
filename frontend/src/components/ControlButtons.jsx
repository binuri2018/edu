import { MessageCircle, List, Info } from 'lucide-react';

export default function ControlButtons({ onAction, disabled }) {
    const buttons = [
        { label: 'Explain Simpler', icon: <MessageCircle size={14} className="mr-1.5" />, action: 'Explain Simpler' },
        { label: 'Give Example', icon: <List size={14} className="mr-1.5" />, action: 'Give Example' },
        { label: 'Summarize', icon: <Info size={14} className="mr-1.5" />, action: 'Summarize Topic' },
    ];

    return (
        <div className="px-4 py-2 border-t bg-gray-50 flex flex-wrap gap-2 justify-center shadow-inner">
            {buttons.map((btn, i) => (
                <button
                    key={i}
                    onClick={() => onAction(btn.action)}
                    disabled={disabled}
                    className="flex items-center text-xs font-semibold px-3 py-1.5 bg-white border border-gray-200 rounded-full text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                    {btn.icon}
                    {btn.label}
                </button>
            ))}
        </div>
    );
}
