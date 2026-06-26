"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, RefreshCw, Zap, BarChart2 } from "lucide-react";
import { apiChatbot } from "@/lib/api";

interface Message {
  id:        string;
  role:      "user" | "assistant";
  content:   string;
  timestamp: Date;
}

const SUGGESTIONS = [
  { emoji: "📊", text: "Kategori pengeluaran terbesar bulan ini?" },
  { emoji: "💡", text: "Beri saran hemat berdasarkan pola belanjaku" },
  { emoji: "📈", text: "Apakah pengeluaranku normal untuk Gen Z?" },
  { emoji: "🍱", text: "Bagaimana cara mengatur budget makan bulanan?" },
];

const WELCOME: Message = {
  id:        "welcome",
  role:      "assistant",
  content:   "Halo! 👋 Saya **NotePay AI**, asisten keuangan personalmu yang didukung oleh Gemini AI.\n\nSaya bisa membantu menganalisis pola pengeluaranmu, memberikan saran hemat, dan menjawab pertanyaan seputar literasi keuangan — semua berdasarkan data struk yang sudah kamu scan.\n\nMau tanya apa hari ini?",
  timestamp: new Date(),
};

export default function ChatbotClient() {
  const [messages,        setMessages]        = useState<Message[]>([WELCOME]);
  const [input,           setInput]           = useState("");
  const [loading,         setLoading]         = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [conversationId,  setConversationId]  = useState<string | null>(null);
  const bottomRef   = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    setShowSuggestions(false);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const userMsg: Message = {
      id:        Date.now().toString(),
      role:      "user",
      content:   text.trim(),
      timestamp: new Date(),
    };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      // Kirim history percakapan (kecuali welcome message)
      const history = messages
        .filter((m) => m.id !== "welcome")
        .map((m) => ({ role: m.role, content: m.content }));

      const result = await apiChatbot(text.trim(), history, conversationId);
      if (result.conversation_id && !conversationId) setConversationId(result.conversation_id);

      setMessages((m) => [
        ...m,
        {
          id:        (Date.now() + 1).toString(),
          role:      "assistant",
          content:   result.reply,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Gagal menghubungi AI. Coba lagi.";
      setMessages((m) => [
        ...m,
        {
          id:        (Date.now() + 1).toString(),
          role:      "assistant",
          content:   `⚠️ ${errMsg}`,
          timestamp: new Date(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  const clearChat = () => {
    setShowSuggestions(true);
    setMessages([{ ...WELCOME, id: "welcome-new", timestamp: new Date(), content: "Chat direset. Silakan mulai percakapan baru! 😊" }]);
  };

  const renderContent = (content: string) => {
    // Render **bold** markdown sederhana
    return content.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
      part.startsWith("**") && part.endsWith("**")
        ? <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>
        : <span key={i}>{part}</span>
    );
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100dvh-10rem)] sm:h-[calc(100dvh-8rem)]">

      {/* Header */}
      <div className="bg-gradient-to-br from-[#0F172B] to-emerald-600 rounded-2xl px-4 py-3.5 mb-3 shrink-0 shadow-sm shadow-slate-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-white border-2 border-emerald-500 rounded-full" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">NotePay AI</p>
              <p className="text-xs text-emerald-100">Asisten literasi keuangan · Gemini AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 bg-purple-50 text-purple-600 text-xs font-semibold px-3 py-1.5 rounded-xl">
              <Zap className="w-3.5 h-3.5" /> Powered by Gemini
            </div>
            <button onClick={clearChat} className="w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600" title="Reset chat">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-1">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
              msg.role === "user"
                ? "bg-slate-900 text-white rounded-tr-md"
                : "bg-white border border-slate-100 shadow-sm text-slate-700 rounded-tl-md"
            }`}>
              {renderContent(msg.content)}
              <p className={`text-[10px] mt-1.5 ${msg.role === "user" ? "text-slate-400" : "text-slate-300"}`}>
                {msg.timestamp.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white border border-slate-100 shadow-sm rounded-2xl rounded-tl-md px-4 py-3">
              <div className="flex gap-1.5 items-center h-5">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {showSuggestions && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-2 shrink-0 scrollbar-hide">
          {SUGGESTIONS.map((s) => (
            <button key={s.text} onClick={() => sendMessage(s.text)}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 px-3 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0">
              <span>{s.emoji}</span> {s.text}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex items-end gap-2 p-3 shrink-0">
        <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mb-0.5">
          <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
        </div>
        <textarea ref={textareaRef} value={input} onChange={handleInput} onKeyDown={handleKeyDown}
          placeholder="Tanya soal keuanganmu..." rows={1}
          className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 bg-transparent outline-none resize-none max-h-[120px] leading-relaxed" />
        <button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shrink-0 mb-0.5 ${input.trim() && !loading ? "bg-slate-900 hover:bg-slate-800 text-white shadow-sm" : "bg-slate-100 text-slate-400 cursor-not-allowed"}`}>
          {loading
            ? <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin" />
            : <Send className="w-3.5 h-3.5" />
          }
        </button>
      </div>
    </div>
  );
}
