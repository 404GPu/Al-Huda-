
import React, { useState, useRef, useEffect } from 'react';
import { getIslamicInsight } from '../services/geminiService';
import { Message } from '../types';

const ScholarChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Assalamu Alaikum. I am Nur AI, your Islamic companion. How can I help you understand Islam or improve your spiritual practice today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userQuery = input;
    const userMsg: Message = { role: 'user', text: userQuery, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    try {
      const response = await getIslamicInsight(userQuery, history);
      setMessages(prev => [...prev, { role: 'model', text: response || "", timestamp: new Date() }]);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : "Unable to connect to Nur AI right now.";
      setMessages(prev => [...prev, { role: 'model', text: `I'm sorry, I couldn't process that request (${errMsg}). Please try again.`, timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] md:h-[calc(100vh-14rem)] animate-fadeIn pb-4">
      <div className="mb-6 flex items-center justify-between">
         <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100">Scholar AI</h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Ask questions regarding Fiqh, Quranic Tafsir, or daily practice.</p>
         </div>
         <div className="px-3.5 py-1 bg-emerald-500/10 text-emerald-700 dark:text-amber-400 border border-emerald-500/20 dark:border-amber-400/30 rounded-full text-[10px] font-bold uppercase tracking-widest backdrop-blur-md">
           AI Scholar
         </div>
      </div>

      <div className="flex-1 nur-card shadow-lg overflow-hidden flex flex-col">
        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-br-none' 
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-100 rounded-bl-none border border-stone-200/60 dark:border-stone-700'
              }`}>
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                <div className={`text-[9px] font-bold mt-2 opacity-60 tracking-wider ${msg.role === 'user' ? 'text-right text-emerald-100' : 'text-left text-stone-400'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-stone-100 dark:bg-stone-800 p-4 rounded-2xl rounded-bl-none border border-stone-200/60 dark:border-stone-700">
                <div className="flex gap-1.5 items-center">
                  <div className="w-2 h-2 bg-emerald-600 dark:bg-amber-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-emerald-600 dark:bg-amber-400 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-emerald-600 dark:bg-amber-400 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-stone-200/80 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50">
          <div className="flex gap-2.5">
            <input
              type="text"
              className="flex-1 px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
              placeholder="Ask the Islamic Scholar..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <button
              onClick={handleSend}
              disabled={loading}
              className="w-11 h-11 bg-emerald-600 text-white rounded-xl flex items-center justify-center hover:bg-emerald-700 transition-transform active:scale-95 shadow-md disabled:opacity-50"
            >
              <i className="fa-solid fa-paper-plane text-sm"></i>
            </button>
          </div>
          <p className="text-[10px] text-stone-400 dark:text-stone-500 mt-2 text-center font-medium">Nur AI provides scholarly context based on classical Islamic texts.</p>
        </div>
      </div>
    </div>
  );
};

export default ScholarChat;
