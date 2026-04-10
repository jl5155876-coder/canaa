
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, MessageSquare } from 'lucide-react';
import { ChatMessage } from '../types';
import { getChatResponse } from '../services/geminiService';
import { motion, AnimatePresence } from 'motion/react';

const AIChat: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '1',
            role: 'model',
            text: '¡Hola! Soy tu asistente de cultivo. ¿En qué puedo ayudarte hoy? Puedo darte consejos sobre plagas, fertilización, técnicas de poda o cualquier duda que tengas.',
            timestamp: Date.now()
        }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        const response = await getChatResponse(messages, input);

        const aiMsg: ChatMessage = {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: response,
            timestamp: Date.now()
        };

        setMessages(prev => [...prev, aiMsg]);
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col h-screen bg-gray-950 pt-safe-top pb-24">
            <header className="p-4 border-b border-white/5 bg-gray-950/80 backdrop-blur-xl flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                    <Bot className="text-emerald-400" size={24} />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white flex items-center gap-2">Cultivo AI <Sparkles size={14} className="text-emerald-400" /></h1>
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Asistente Experto</p>
                </div>
            </header>

            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar"
            >
                <AnimatePresence initial={false}>
                    {messages.map((m) => (
                        <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-xl ${
                                m.role === 'user' 
                                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                                    : 'bg-gray-900 text-gray-200 border border-white/5 rounded-tl-none'
                            }`}>
                                <div className="flex items-center gap-2 mb-1 opacity-50">
                                    {m.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                                    <span className="text-[10px] font-bold uppercase">{m.role === 'user' ? 'Tú' : 'AI'}</span>
                                </div>
                                {m.text}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-900 p-4 rounded-2xl rounded-tl-none border border-white/5 flex items-center gap-3">
                            <Loader2 className="text-emerald-400 animate-spin" size={18} />
                            <span className="text-xs text-gray-400 font-medium">Pensando...</span>
                        </div>
                    </div>
                )}
            </div>

            <div className="p-4 bg-gray-950/80 backdrop-blur-xl border-t border-white/5">
                <div className="relative max-w-2xl mx-auto">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Pregunta lo que quieras..."
                        className="w-full bg-gray-900 border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-white focus:outline-none focus:border-emerald-500 transition-all shadow-2xl"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-2 w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-900/40 active:scale-90 transition-all disabled:opacity-50 disabled:grayscale"
                    >
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AIChat;
