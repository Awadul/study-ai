import React from 'react'
import * as mammoth from 'mammoth'

const MainPartition = () => {
const [messages, setMessages] = React.useState([
    { from: 'bot', text: 'Hi! Upload your study document to get started.' },
    { from: 'user', text: 'Here is my biology notes.' },
    { from: 'bot', text: 'Great! Ask me anything about your document.' }
]);
const [input, setInput] = React.useState('');
const [document, setDocument] = React.useState(null);
const [error, setError] = React.useState('');
const [isProcessing, setIsProcessing] = React.useState(false);
const [documentContent, setDocumentContent] = React.useState('');
const [isExtracting, setIsExtracting] = React.useState(false);
const [selectedText, setSelectedText] = React.useState('');

const allowedTypes = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.ms-powerpoint', // .ppt
    'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
    'text/plain' // .txt files for testing
];
const maxSize = 20 * 1024 * 1024; // 20MB

const extractDocumentContent = async (file) => {
    setIsExtracting(true);
    setError('');
    
    try {
        if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
            // Handle DOCX files
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer });
            setDocumentContent(result.value);
        } else if (file.type === 'application/pdf') {
            // For PDF files, show a message that content extraction is not fully implemented
            setDocumentContent('PDF content extraction requires additional libraries. For now, you can still upload the PDF and ask questions about it.');
        } else if (file.type === 'text/plain') {
            // Handle plain text files
            const text = await file.text();
            setDocumentContent(text);
        } else if (file.type.includes('presentation') || file.type.includes('powerpoint')) {
            // For PPT/PPTX files
            setDocumentContent('PowerPoint content extraction requires additional libraries. For now, you can still upload the presentation and ask questions about it.');
        } else {
            setDocumentContent('Content preview not available for this file type, but you can still ask questions about the document.');
        }
    } catch (err) {
        console.error('Error extracting document content:', err);
        setError('Failed to extract document content, but you can still upload and ask questions.');
        setDocumentContent('Content extraction failed, but the document is uploaded and ready for questions.');
    } finally {
        setIsExtracting(false);
    }
};

const handleUpload = async (e) => {
    setError('');
    const file = e.target.files[0];
    if (file) {
        if (!allowedTypes.includes(file.type)) {
            setError('Only PDF, DOCX, PPT, PPTX, and TXT files are allowed.');
            return;
        }
        if (file.size > maxSize) {
            setError('File size must be less than 20MB.');
            return;
        }
        setDocument(file);
        setMessages((msgs) => [
            ...msgs,
            { from: 'user', text: `Uploaded: ${file.name}` },
            { from: 'bot', text: 'Document uploaded! Extracting content...' }
        ]);
        
        // Extract document content
        await extractDocumentContent(file);
        
        setMessages((msgs) => [
            ...msgs.slice(0, -1), // Remove the "Extracting content..." message
            { from: 'bot', text: 'Document processed! You can now ask questions about its content.' }
        ]);
    }
};

const handleDrop = async (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
        await handleUpload({ target: { files: [file] } });
    }
};

const handleDragOver = (e) => {
    e.preventDefault();
};

const handleSend = () => {
    if (input.trim()) {
        const userMessage = selectedText ? `${input} (Selected text: "${selectedText}")` : input;
        setMessages((msgs) => [
            ...msgs,
            { from: 'user', text: userMessage },
            { from: 'bot', text: 'Processing...' }
        ]);
        setIsProcessing(true);
        setInput('');
        setSelectedText(''); // Clear selection after sending
        setTimeout(() => {
            setMessages((msgs) => {
                const updated = [...msgs];
                const idx = updated.findIndex(
                    (msg, i) => msg.from === 'bot' && msg.text === 'Processing...' && i === updated.length - 1
                );
                if (idx !== -1) {
                    updated[idx] = { from: 'bot', text: selectedText ? `This is a sample answer based on the selected text: "${selectedText}".` : 'This is a sample answer based on your document content.' };
                }
                return updated;
            });
            setIsProcessing(false);
        }, 1200);
    }
};

const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !isProcessing && document && input.trim()) {
        handleSend();
    }
};

const handleSelectionChange = () => {
    const selection = window.getSelection();
    setSelectedText(selection.toString());
};

return (
    <div className="main-partition-container" style={{ display: 'flex', gap: '1.5rem', fontFamily: 'Arial, sans-serif' }}>
        {/* Chat Partition */}
        <div className="chat-partition" style={{ 
            flex: 1, 
            border: '1px solid #ddd', 
            padding: '1.5rem', 
            borderRadius: '12px', 
            display: 'flex', 
            flexDirection: 'column', 
            height: '80vh',
            backgroundColor: '#ffffff',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
            <h3 style={{ margin: '0 0 1rem 0', color: '#333', borderBottom: '2px solid #eee', paddingBottom: '0.5rem' }}>
                AI Study Assistant
            </h3>
            <div className="chat-history" style={{ 
                flex: 1, 
                overflowY: 'auto', 
                marginBottom: '1rem',
                padding: '0.5rem',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px'
            }}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={{ 
                        textAlign: msg.from === 'bot' ? 'left' : 'right', 
                        margin: '0.75rem 0' 
                    }}>
                        <span style={{
                            background: msg.from === 'bot' ? '#e9ecef' : '#007bff',
                            color: msg.from === 'bot' ? '#333' : 'white',
                            padding: '0.75rem 1rem',
                            borderRadius: '18px',
                            display: 'inline-block',
                            maxWidth: '80%',
                            wordWrap: 'break-word',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                        }}>
                            {msg.text}
                        </span>
                    </div>
                ))}
            </div>
            <div className="chat-input" style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ask a question about the document..."
                    style={{ 
                        flex: 1, 
                        padding: '0.75rem', 
                        borderRadius: '8px', 
                        border: '1px solid #ddd',
                        outline: 'none',
                        fontSize: '14px'
                    }}
                    disabled={!document || isProcessing}
                />
                <button 
                    onClick={handleSend} 
                    disabled={!input.trim() || !document || isProcessing}
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: (!input.trim() || !document || isProcessing) ? '#ccc' : '#007bff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: (!input.trim() || !document || isProcessing) ? 'not-allowed' : 'pointer',
                        fontSize: '14px',
                        fontWeight: '500'
                    }}
                >
                    Send
                </button>
            </div>
        </div>

        {/* Document Display Partition */}
        <div className="document-display" style={{ 
            flex: 1, 
            border: '2px dashed #ddd', 
            padding: '1.5rem', 
            borderRadius: '12px', 
            display: 'flex', 
            flexDirection: 'column', 
            height: '80vh', 
            backgroundColor: '#f9f9f9'
        }}>
            {!document ? (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    style={{ 
                        textAlign: 'center', 
                        cursor: 'pointer', 
                        width: '100%', 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        transition: 'border-color 0.3s ease'
                    }}
                    onDragEnter={(e) => e.currentTarget.style.borderColor = '#007bff'}
                    onDragLeave={(e) => e.currentTarget.style.borderColor = '#ddd'}
                >
                    <div style={{ fontSize: '4rem', marginBottom: '1rem', color: '#6c757d' }}>📄</div>
                    <input
                        type="file"
                        accept=".pdf,.docx,.ppt,.pptx,.txt"
                        onChange={handleUpload}
                        style={{ display: 'none' }}
                        id="file-upload"
                    />
                    <label htmlFor="file-upload" style={{ 
                        cursor: 'pointer', 
                        padding: '0.75rem 2rem', 
                        backgroundColor: '#007bff', 
                        color: 'white', 
                        borderRadius: '8px', 
                        marginBottom: '1rem',
                        fontSize: '16px',
                        fontWeight: '500',
                        transition: 'background-color 0.3s ease'
                    }}>
                        Choose File
                    </label>
                    <p style={{ margin: '0.5rem 0', color: '#6c757d', fontSize: '16px' }}>
                        Or drag and drop your study document here
                    </p>
                    <p style={{ fontSize: '14px', color: '#888', margin: '0' }}>
                        Supported: PDF, DOCX, PPT, PPTX, TXT (Max 20MB)
                    </p>
                    {error && <p style={{ color: '#dc3545', marginTop: '1rem', fontSize: '14px' }}>{error}</p>}
                </div>
            ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        marginBottom: '1rem',
                        paddingBottom: '0.5rem',
                        borderBottom: '1px solid #ddd'
                    }}>
                        <h4 style={{ margin: '0', color: '#333' }}>📄 {document.name}</h4>
                        <button 
                            onClick={() => {
                                setDocument(null);
                                setDocumentContent('');
                                setSelectedText('');
                            }} 
                            style={{ 
                                padding: '0.5rem 1rem', 
                                backgroundColor: '#dc3545', 
                                color: 'white', 
                                border: 'none', 
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '14px'
                            }}
                        >
                            Remove
                        </button>
                    </div>
                    
                    {isExtracting ? (
                        <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            height: '100%',
                            color: '#6c757d'
                        }}>
                            <div>Extracting document content...</div>
                        </div>
                    ) : (
                        <div style={{ 
                            flex: 1, 
                            overflowY: 'auto', 
                            padding: '1rem',
                            backgroundColor: 'white',
                            borderRadius: '8px',
                            border: '1px solid #eee'
                        }}>
                            <h5 style={{ margin: '0 0 1rem 0', color: '#495057' }}>Document Content:</h5>
                            <div 
                                style={{ 
                                    fontSize: '14px', 
                                    lineHeight: '1.6', 
                                    color: '#333',
                                    whiteSpace: 'pre-wrap'
                                }}
                                onMouseUp={handleSelectionChange}
                            >
                                {documentContent || 'No content available to display.'}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    </div>
)
}

export default MainPartition