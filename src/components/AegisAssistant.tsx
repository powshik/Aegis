import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  HelpCircle, 
  Loader, 
  MessageCircle,
  BrainCircuit,
  Volume2
} from "lucide-react";
import { ChatMessage } from "../types";

interface AegisAssistantProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export const AegisAssistant: React.FC<AegisAssistantProps> = ({
  chatHistory,
  setChatHistory
}) => {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const smartSuggestions = [
    "What should I do if my SpO2 drops below 95%?",
    "Give me diet advice to manage high blood pressure",
    "How does stress level affect heart rate variability?",
    "Explain standard dosage and guidelines for Metformin"
  ];

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, loading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory.map(h => ({ sender: h.sender, text: h.text }))
        })
      });

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        text: data.text || "I apologize, my neural link is experiencing a brief disruption. Please repeat your query.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setChatHistory((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error("Assistant connection error:", err);
      const errMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        sender: "assistant",
        text: "Notice: I'm currently running in local deterministic mode. Keep hydrated, manage stress with breathing exercises, and consult a physician for prescription details.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory((prev) => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] rounded-3xl border border-white/5 bg-neutral-900/40 overflow-hidden relative">
      {/* Glow Backdrop */}
      <div className="absolute top-0 right-0 h-32 w-32 bg-gradient-to-br from-rose-500/5 to-transparent blur-2xl pointer-events-none"></div>

      {/* Assistant Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-black/20">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
            <Bot className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
              <span>Aegis Health Assistant</span>
              <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[8px] font-mono text-rose-400 border border-rose-500/10 uppercase">
                Gemini 2.5
              </span>
            </h3>
            <p className="text-[10px] text-neutral-400 font-mono">Cognitive patient coaching & medication advice</p>
          </div>
        </div>

        <button 
          onClick={() => {
            // Voice announcement of status
            if ("speechSynthesis" in window) {
              const text = `Aegis A.I. online and ready to assist you with biometrics.`;
              window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
            }
          }}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 border border-white/5 text-neutral-400 hover:text-white hover:bg-white/10 transition-all"
          title="Voice Assistant Feedback"
        >
          <Volume2 className="h-4 w-4" />
        </button>
      </div>

      {/* Messages Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-4 py-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 border border-white/5 text-rose-400">
              <Sparkles className="h-6 w-6 text-rose-400 animate-pulse" />
            </div>
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wider">Aegis AI Active Cognitive Link</p>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                Consult Aegis on biological telemetry readings, clinical goals, stress protocols, or pharmacologic listings.
              </p>
            </div>
          </div>
        ) : (
          chatHistory.map((msg) => (
            <div 
              key={msg.id}
              className={`flex items-start space-x-3 max-w-[85%] ${
                msg.sender === "user" ? "ml-auto flex-row-reverse space-x-reverse" : ""
              }`}
            >
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs ${
                msg.sender === "user" 
                  ? "bg-white text-black border-white/10" 
                  : "bg-rose-500/10 text-rose-400 border-rose-500/20"
              }`}>
                {msg.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              <div>
                <div className={`rounded-2xl px-4 py-2.5 text-xs ${
                  msg.sender === "user"
                    ? "bg-white text-black font-medium rounded-tr-none shadow-md"
                    : "bg-white/5 border border-white/5 text-neutral-200 rounded-tl-none leading-relaxed"
                }`}>
                  <p className="whitespace-pre-line">{msg.text}</p>
                </div>
                <span className="block text-[8px] font-mono text-neutral-500 mt-1 px-1">
                  {msg.timestamp}
                </span>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-start space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Bot className="h-4 w-4 animate-bounce" />
            </div>
            <div className="rounded-2xl px-4 py-2.5 bg-white/5 border border-white/5 text-xs text-neutral-400 flex items-center space-x-2">
              <Loader className="h-3.5 w-3.5 animate-spin" />
              <span className="font-mono text-[10px] uppercase tracking-widest animate-pulse">Consulting medical AI...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggestion Chips */}
      {chatHistory.length === 0 && (
        <div className="px-5 py-3 border-t border-white/5 bg-black/10 overflow-x-auto whitespace-nowrap flex gap-2">
          {smartSuggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-[10px] font-mono text-neutral-300 transition-all cursor-pointer"
            >
              <HelpCircle className="h-3 w-3 text-rose-400" />
              <span>{sug}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="p-4 border-t border-white/5 bg-black/30 flex gap-2"
      >
        <input
          type="text"
          placeholder="Inquire about tachycardia, hydration indices, or drug guidelines..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 h-11 bg-white/5 hover:bg-white/10 focus:bg-neutral-950 border border-white/10 focus:border-rose-500/40 rounded-xl px-4 text-xs text-white outline-none transition-all"
        />
        <button
          type="submit"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-white hover:bg-neutral-200 text-black transition-all cursor-pointer shadow-md"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
