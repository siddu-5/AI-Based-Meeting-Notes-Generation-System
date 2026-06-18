import React, { useState, useEffect, useRef } from "react";
import { Send, X } from "lucide-react";
import { useMeeting } from "../context/MeetingContext";

const ChatPanel = ({ userName }) => {
    const { messages, sendMessage, toggleChat, isChatOpen } = useMeeting();
    const [inputText, setInputText] = useState("");
    const scrollRef = useRef();

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = (e) => {
        e.preventDefault();
        if (inputText.trim()) {
            sendMessage(userName, inputText.trim());
            setInputText("");
        }
    };

    if (!isChatOpen) return null;

    return (
        <aside className="h-full w-[350px] bg-[#1f1f1f] border-l border-gray-700 shadow-2xl flex flex-col z-40 animate-slide-in shrink-0">
            {/* Header */}
            <div className="p-4 border-b border-gray-700 flex items-center justify-between bg-[#2b2b2b]">
                <h2 className="text-lg font-semibold text-white">In-meeting Chat</h2>
                <button onClick={toggleChat} className="p-1 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                    <X size={20} />
                </button>
            </div>

            {/* Messages List */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-600"
            >
                {messages.map((msg) => {
                    const isMe = msg.sender === userName;
                    return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold text-gray-400">{isMe ? "You" : msg.sender}</span>
                                <span className="text-[10px] text-gray-500">{msg.timestamp}</span>
                            </div>
                            <div className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${isMe ? "bg-blue-600 text-white rounded-tr-none" : "bg-[#2b2b2b] text-gray-200 rounded-tl-none border border-gray-700"
                                }`}>
                                {msg.text}
                            </div>
                        </div>
                    );
                })}
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2 opacity-50">
                        <div className="w-12 h-12 bg-[#2b2b2b] rounded-full flex items-center justify-center">
                            <Send size={20} />
                        </div>
                        <p className="text-sm">No messages yet</p>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-4 bg-[#1f1f1f] border-t border-gray-700">
                <div className="relative">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Send a message..."
                        className="w-full bg-[#2b2b2b] border border-gray-700 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                    />
                    <button
                        type="submit"
                        disabled={!inputText.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 text-white rounded-lg transition-all"
                    >
                        <Send size={16} />
                    </button>
                </div>
                <p className="mt-2 text-[10px] text-gray-500 text-center uppercase tracking-widest font-bold">
                    Visible to everyone
                </p>
            </form>
        </aside>
    );
};

export default ChatPanel;
