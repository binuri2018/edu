import { User, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Optional: if you add react-markdown later. Since we didn't add it to dependencies, let's just use text formatting

export default function MessageBubble({ role, text }) {
    const isAI = role === 'ai';

    return (
        <div className={`flex w-full ${isAI ? 'justify-start' : 'justify-end'}`}>
            <div className={`flex max-w-[85%] space-x-3 ${isAI ? 'flex-row' : 'flex-row-reverse space-x-reverse'}`}>

                {/* Avatar */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${isAI ? 'bg-gradient-to-tr from-blue-600 to-indigo-500 text-white' : 'bg-gray-200 text-gray-600'}`}>
                    {isAI ? <Sparkles size={16} /> : <User size={16} />}
                </div>

                {/* Bubble */}
                <div className={`py-3 px-5 rounded-2xl shadow-sm text-[15px] leading-relaxed whitespace-pre-wrap ${isAI
                        ? 'bg-white border border-gray-100 text-gray-800 rounded-tl-none'
                        : 'bg-blue-600 text-white rounded-tr-none'
                    }`}
                >
                    {text}
                </div>

            </div>
        </div>
    );
}
