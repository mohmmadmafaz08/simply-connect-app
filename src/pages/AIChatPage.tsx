import React, { useState, useEffect, useRef } from 'react';
import { Bot, User, Send, Loader2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { generateAIResponse } from '../services/aiService';
import { cn } from '../utils/helpers';

interface Message {
    role: 'user' | 'model';
    text: string;
}

export const AIChatPage: React.FC = () => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const history = messages.map(m => ({
            role: m.role,
            parts: [{ text: m.text }]
        }));

        const responseText = await generateAIResponse(input, history);
        const aiMessage: Message = { role: 'model', text: responseText };

        setMessages(prev => [...prev, aiMessage]);
        setIsLoading(false);
    };

    const clearChat = () => setMessages([]);

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-emerald-500 text-white flex items-center justify-between shadow-md z-10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <Bot className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black">CampusNet AI Assistant</h1>
                        <p className="text-sm font-medium opacity-90">Always here to help you</p>
                    </div>
                </div>
                {messages.length > 0 && (
                    <button
                        onClick={clearChat}
                        className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl transition-colors font-bold text-sm flex items-center gap-2 backdrop-blur-sm"
                    >
                        <Trash2 className="w-4 h-4" /> Clear Chat
                    </button>
                )}
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50 dark:bg-zinc-950 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800"
            >
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
                        <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center">
                            <Bot className="w-12 h-12 text-emerald-500" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-zinc-900 dark:text-white mb-2">How can I help you today?</h2>
                            <p className="text-zinc-500 dark:text-zinc-400">
                                I'm your AI assistant. Ask me about finding teammates, project ideas, campus events, or resume tips!
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3 justify-center w-full mt-8">
                            {['Find a React developer', 'Project ideas for hackathon', 'Upcoming tech events', 'Resume optimization tips'].map(q => (
                                <button
                                    key={q}
                                    onClick={() => setInput(q)}
                                    className="px-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-lg hover:-translate-y-1 transition-all text-sm font-medium text-zinc-700 dark:text-zinc-300"
                                >
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {messages.map((msg, i) => (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={i}
                        className={cn("flex gap-4 max-w-4xl mx-auto", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}
                    >
                        <div className={cn(
                            "w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm",
                            msg.role === 'user' ? "bg-zinc-800 text-white" : "bg-emerald-500 text-white"
                        )}>
                            {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                        </div>
                        <div className={cn(
                            "px-6 py-4 rounded-3xl shadow-sm text-base leading-relaxed max-w-[85%]",
                            msg.role === 'user'
                                ? "bg-emerald-500 text-white rounded-tr-none"
                                : "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-tl-none"
                        )}>
                            <div className={cn(
                                "markdown-body prose prose-emerald dark:prose-invert max-w-none",
                                msg.role === 'user' && "text-white prose-p:text-white prose-headings:text-white prose-strong:text-white prose-a:text-white"
                            )}>
                                <Markdown>{msg.text}</Markdown>
                            </div>
                        </div>
                    </motion.div>
                ))}

                {isLoading && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex gap-4 max-w-4xl mx-auto"
                    >
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                            <Loader2 className="w-5 h-5 animate-spin" />
                        </div>
                        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-6 py-4 rounded-3xl rounded-tl-none shadow-sm flex items-center h-[56px]">
                            <div className="flex gap-1.5">
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce"></span>
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Input */}
            <div className="p-6 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
                <div className="max-w-4xl mx-auto relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask CampusNet AI anything..."
                        className="w-full pl-6 pr-16 py-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl text-base focus:ring-2 focus:ring-emerald-500 dark:text-white transition-all shadow-inner"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 bg-emerald-500 text-white rounded-xl flex items-center justify-center hover:bg-emerald-600 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all shadow-md"
                    >
                        <Send className="w-5 h-5 ml-1" />
                    </button>
                </div>
            </div>
        </div>
    );
};
