import React, { useEffect, useState } from 'react';
import './ChatBot.css'

const STORAGE_KEY = 'chatbot_history_v1';

const ChatBot = () => {
    const [userInput, setUserInput] = useState('');
    const [chatResponse, setChatResponse] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    // NEW: history (stores only user requests like a menu)
    const [history, setHistory] = useState([]);

    // NEW: load history from localStorage on first render
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) setHistory(JSON.parse(saved));
        } catch (e) {
            console.log('Failed to load history', e);
        }
    }, []);

    // NEW: save history to localStorage when it changes
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
        } catch (e) {
            console.log('Failed to save history', e);
        }
    }, [history]);

    const handleUserInput = (e) => {
        setUserInput(e.target.value);
    };

    // NEW: click history item => put text back into input (and optionally show last answer if you want later)
    const handleHistoryClick = (item) => {
        setUserInput(item.text);
    };

    // NEW: clear history
    const clearHistory = () => {
        setHistory([]);
        localStorage.removeItem(STORAGE_KEY);
    };

    async function handleSendMessage() {
        try {
            if (!userInput.trim()) return;

            setIsLoading(true);
            setError('');

            const response = await fetch('http://localhost:5234/api/ChatBot/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userInput
                }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();
            console.log(data);
            setChatResponse(data.answer);

            // NEW: add to history (no duplicates; newest first)
            const text = userInput.trim();
            setHistory((prev) => {
                const filtered = prev.filter((x) => x.text !== text);
                return [{ id: Date.now(), text }, ...filtered].slice(0, 30); // keep last 30
            });

        } catch (error) {
            console.log(error);
            setError(error?.message || 'Error communicating with the server.');
            setChatResponse('Error communicating with the server.');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="chat-layout">
            {/* NEW: Left side menu */}
            <aside className="history-panel">
                <div className="history-header">
                    <div className="history-title">History</div>
                    <button className="history-clear" onClick={clearHistory} disabled={isLoading}>
                        Clear
                    </button>
                </div>

                <div className="history-list">
                    {history.length === 0 ? (
                        <div className="history-empty">No history yet</div>
                    ) : (
                        history.map((item) => (
                            <button
                                key={item.id}
                                className="history-item"
                                onClick={() => handleHistoryClick(item)}
                                title={item.text}
                            >
                                {item.text}
                            </button>
                        ))
                    )}
                </div>
            </aside>

            {/* Your existing UI (kept same, just wrapped) */}
            <div className="chat-container">

                <div className="chat-title">
                    Self .NET AI ChatBot
                </div>

                <div className="chat-messages">
                    <div className="user-message">
                        <strong>Your request :</strong> {userInput}
                    </div>

                    <div className="bot-message">
                        <strong>Chat Answer:</strong>{' '}
                        {isLoading ? (
                            <span className="loading">
                                Loading<span className="dots"></span>
                            </span>
                        ) : (
                            chatResponse
                        )}
                    </div>

                    {error && <div className="error-text">{error}</div>}
                </div>

                <div className="chat-input">
                    <input
                        type="text"
                        value={userInput}
                        onChange={handleUserInput}
                        placeholder="Type your message..."
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        disabled={isLoading}
                    />

                    <button onClick={handleSendMessage} disabled={isLoading}>
                        {isLoading ? 'Sending...' : 'Send'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ChatBot;