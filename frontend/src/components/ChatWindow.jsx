import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import MessageBubble from './MessageBubble';
import ControlButtons from './ControlButtons';

export default function ChatWindow({ messages, onSendMessage, isProcessing, disabled }) {
    const [inputValue, setInputValue] = useState("");
    const messagesEndRef = useRef(null);

    // Keep track of the last query asked by the user to use with Action buttons
    const lastUserQuery = messages.length > 0
        ? [...messages].reverse().find(m => m.role === 'user')?.text.replace(/^\[.*?\] /, '')
        : "";

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    const handleSend = (e) => {
        e.preventDefault();
        if (!inputValue.trim() || disabled) return;
        onSendMessage(inputValue);
        setInputValue("");
    };

    const handleAction = (actionType) => {
        // If there's a last user query, we resubmit it with the action modifier attached
        if (lastUserQuery) {
            onSendMessage(lastUserQuery, actionType);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[600px] overflow-hidden">

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 bg-opacity-50">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-400 flex-col space-y-2">
                        <div className="text-4xl">👋</div>
                        <p>Upload a document to start learning!</p>
                    </div>
                ) : (
                    messages.map((msg, idx) => (
                        <MessageBubble key={idx} role={msg.role} text={msg.text} />
                    ))
                )}

                {isProcessing && (
                    <div className="flex justify-start">
                        <div className="bg-white border rounded-2xl py-3 px-5 shadow-sm text-gray-400 flex space-x-2 items-center">
                            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse delay-75"></div>
                            <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse delay-150"></div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Control Actions (Only show if there are messages) */}
            {messages.length > 0 && !disabled && (
                <ControlButtons onAction={handleAction} disabled={isProcessing || !lastUserQuery} />
            )}

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t flex space-x-3">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={disabled ? "Upload a document first..." : "Ask your tutor a question..."}
                    disabled={disabled || isProcessing}
                    className="flex-1 border-gray-300 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow disabled:bg-gray-100"
                />
                <button
                    type="submit"
                    disabled={disabled || isProcessing || !inputValue.trim()}
                    className="bg-blue-600 text-white rounded-lg px-4 py-2 flex items-center justify-center hover:bg-blue-700 transition duration-150 disabled:bg-blue-300 disabled:cursor-not-allowed"
                >
                    <Send size={18} />
                </button>
            </form>
        </div>
    );
}
