import { useState } from 'react';
import axios from 'axios';
import UploadComponent from './components/UploadComponent';
import ChatWindow from './components/ChatWindow';

// Adjust this URL to point to your FastAPI backend
const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

function App() {
    const [messages, setMessages] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [fileUploaded, setFileUploaded] = useState(false);

    // Default UserProfile to pass for the Adaptive Response Engine
    const defaultProfile = {
        learning_style: 'visual',
        difficulty_preference: 'advanced',
        confidence_level: 2,
        average_quiz_score: 45
    };

    const handleUpload = async (file) => {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setFileUploaded(true);
            setMessages([{ role: 'ai', text: `Document processed! Embedded ${response.data.chunks_processed} chunks. What would you like to know?` }]);
        } catch (error) {
            console.error('Error uploading file', error);
            alert('Upload failed.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSendMessage = async (queryText, action = null) => {
        if (!queryText.trim()) return;

        // Add user message if it's a new query (not just an action modifier on an old query, though for simplicity we just echo it)
        const newMsg = { role: 'user', text: action ? `[${action}] ${queryText}` : queryText };
        setMessages(prev => [...prev, newMsg]);
        setIsProcessing(true);

        try {
            const response = await axios.post(`${API_BASE_URL}/ask`, {
                question: queryText,
                user_profile: defaultProfile,
                action: action
            });

            setMessages(prev => [...prev, { role: 'ai', text: response.data.answer }]);
        } catch (error) {
            console.error('Error asking question', error);
            setMessages(prev => [...prev, { role: 'ai', text: 'Sorry, there was an error processing your query.' }]);
        } finally {
            setIsProcessing(true);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 md:p-10 text-gray-800">
            <header className="mb-8 text-center">
                <h1 className="text-4xl font-extrabold text-blue-800 tracking-tight">AI Academic Tutor</h1>
                <p className="text-sm text-gray-500 mt-2">Document-Aware Adaptive Learning</p>
            </header>

            <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 space-y-6">
                    <UploadComponent onUpload={handleUpload} isUploading={isUploading} isUploaded={fileUploaded} />

                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <h3 className="font-bold border-b pb-2 mb-4">Current Profile Context</h3>
                        <ul className="text-sm space-y-2 text-gray-600">
                            <li><span className="font-medium text-gray-800">Style:</span> {defaultProfile.learning_style}</li>
                            <li><span className="font-medium text-gray-800">Quiz Avg:</span> {defaultProfile.average_quiz_score}%</li>
                            <li><span className="font-medium text-gray-800">Confidence:</span> {defaultProfile.confidence_level}/5</li>
                        </ul>
                    </div>
                </div>

                <div className="md:col-span-2">
                    <ChatWindow
                        messages={messages}
                        onSendMessage={handleSendMessage}
                        isProcessing={isProcessing}
                        disabled={!fileUploaded}
                    />
                </div>
            </div>
        </div>
    );
}

export default App;
