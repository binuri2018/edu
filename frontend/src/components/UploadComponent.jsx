import { UploadCloud, FileType, CheckCircle } from 'lucide-react';

export default function UploadComponent({ onUpload, isUploading, isUploaded }) {
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            onUpload(e.target.files[0]);
        }
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
            <div className={`p-4 rounded-full mb-4 ${isUploaded ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
                {isUploaded ? <CheckCircle size={32} /> : <FileType size={32} />}
            </div>

            <h2 className="text-xl font-bold mb-2">Knowledge Source</h2>
            <p className="text-sm text-gray-500 text-center mb-6">
                Upload a PDF document. The AI Tutor will base all its answers on this text.
            </p>

            {!isUploaded ? (
                <label className="cursor-pointer w-full">
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={isUploading}
                    />
                    <div className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 transition-colors text-white py-2 px-4 rounded-lg shadow-sm">
                        {isUploading ? (
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        ) : (
                            <>
                                <UploadCloud size={18} />
                                <span className="font-medium">Upload PDF</span>
                            </>
                        )}
                    </div>
                </label>
            ) : (
                <div className="w-full text-center py-2 px-4 shadow-sm bg-green-50 text-green-700 rounded-lg font-medium border border-green-200">
                    Document ingested
                </div>
            )}
        </div>
    );
}
