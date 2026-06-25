"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  FileText,
  Upload,
  Pill,
  Search,
  CheckCircle2,
  Database,
  FileUp,
  Activity,
  ArrowRight,
  Sparkles,
  X,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { checkDrugRisks } from "@/lib/api";

// Types
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  isStreaming?: boolean;
}

interface Citation {
  id: string;
  source: string;
  title: string;
}

interface Source {
  name: string;
  icon: React.ReactNode;
  status: "connected" | "checking";
  description: string;
}

// Floating Background Elements Component
function FloatingElements() {
  const elements = [
    { id: 1, type: "citation", delay: 0, x: "10%", y: "20%" },
    { id: 2, type: "paper", delay: 0.5, x: "80%", y: "15%" },
    { id: 3, type: "check", delay: 1, x: "15%", y: "70%" },
    { id: 4, type: "pill", delay: 1.5, x: "85%", y: "65%" },
    { id: 5, type: "citation", delay: 2, x: "50%", y: "10%" },
    { id: 6, type: "paper", delay: 2.5, x: "25%", y: "45%" },
    { id: 7, type: "check", delay: 3, x: "70%", y: "40%" },
  ];

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {elements.map((el) => (
        <motion.div
          key={el.id}
          className="absolute"
          style={{ left: el.x, top: el.y }}
          initial={{ opacity: 0, y: 20 }}
          animate={{
            opacity: [0.1, 0.3, 0.1],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 8,
            delay: el.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {el.type === "citation" && (
            <div className="px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm">
              <span className="text-xs text-violet-300/60 font-mono">PMID:12345</span>
            </div>
          )}
          {el.type === "paper" && (
            <div className="w-16 h-20 rounded-lg bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20 backdrop-blur-sm" />
          )}
          {el.type === "check" && (
            <CheckCircle2 className="w-6 h-6 text-violet-400/30" />
          )}
          {el.type === "pill" && (
            <div className="w-12 h-6 rounded-full bg-violet-500/10 border border-violet-500/20 backdrop-blur-sm" />
          )}
        </motion.div>
      ))}
    </div>
  );
}

// Streaming Response Component
const StreamingResponse = ({ text, isStreaming }: { text: string; isStreaming?: boolean }) => {
  const [displayedText, setDisplayedText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedText("");
    setCurrentIndex(0);
  }, [text]);

  useEffect(() => {
    if (isStreaming && currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(text.slice(0, currentIndex + 5)); // type faster
        setCurrentIndex(currentIndex + 5);
      }, 20);
      return () => clearTimeout(timeout);
    } else if (!isStreaming || currentIndex >= text.length) {
      setDisplayedText(text);
    }
  }, [isStreaming, currentIndex, text]);

  return (
    <div className="relative">
      <p className="text-sm whitespace-pre-wrap leading-relaxed">{displayedText}</p>
      {isStreaming && currentIndex < text.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="inline-block w-1.5 h-3 bg-current ml-1 translate-y-0.5"
        />
      )}
    </div>
  );
};

// Main Component
export default function MediEvidenceAI() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Hello! I can help you find medical evidence, analyze research papers, or check drug safety. What would you like to know?",
      citations: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"research" | "paper" | "drug">("research");
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sources: Source[] = [
    {
      name: "PubMed / NCBI",
      icon: <Database className="w-4 h-4" />,
      status: "connected",
      description: "Medical research database",
    },
    {
      name: "Uploaded PDFs",
      icon: <FileUp className="w-4 h-4" />,
      status: "connected",
      description: "Your research papers",
    },
    {
      name: "openFDA",
      icon: <Activity className="w-4 h-4" />,
      status: "connected",
      description: "FDA adverse events",
    },
    {
      name: "DailyMed",
      icon: <FileText className="w-4 h-4" />,
      status: "connected",
      description: "Drug labels",
    },
    {
      name: "RxNorm",
      icon: <Pill className="w-4 h-4" />,
      status: "connected",
      description: "Drug terminology",
    },
    {
      name: "ChromaDB",
      icon: <Database className="w-4 h-4" />,
      status: "connected",
      description: "Vector storage",
    },
  ];

  const starterPrompts = [
    "Summarize recent PubMed evidence on Alzheimer's treatment",
    "Explain this uploaded paper in simple language",
    "Check warnings for metformin",
    "Compare aspirin and warfarin safety evidence",
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() && !uploadedFile) return;

    const userInput = uploadedFile ? `Uploaded: ${uploadedFile.name}` : input;
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: userInput,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setUploadedFile(null);
    setIsLoading(true);

    // Make API calls based on mode
    try {
      if (mode === "research") {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt: userInput }),
        });
        const data = await res.json();
        
        setMessages((prev) => [
          ...prev, 
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.answer || data.error || "No response.",
            isStreaming: true
          }
        ]);
      } else if (mode === "drug") {
        try {
          const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: `Check the medical safety and potential interactions for the following drugs: ${userInput}. Provide clear, evidence-based warnings and recommendations.` }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Backend not connected");

          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: data.answer || "No response.",
              isStreaming: true
            }
          ]);
        } catch (err: any) {
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: err.message || `Failed to analyze drugs.`,
              isStreaming: true
            }
          ]);
        }
      } else if (mode === "paper") {
        try {
          let res;
          if (uploadedFile) {
            const formData = new FormData();
            formData.append("file", uploadedFile);
            res = await fetch("/api/upload", {
              method: "POST",
              body: formData,
            });
          } else {
            res = await fetch("/api/chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: userInput }),
            });
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Backend not connected");
          
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: data.answer || "Document processed successfully.",
              isStreaming: true
            }
          ]);
        } catch (err: any) {
          setMessages((prev) => [
            ...prev,
            {
              id: (Date.now() + 1).toString(),
              role: "assistant",
              content: `Error processing document: ${err.message}. (Make sure the Groq API key is valid.)`,
              isStreaming: true
            }
          ]);
        }
      }
    } catch (error) {
       setMessages((prev) => [
          ...prev, 
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "An unexpected error occurred connecting to the server.",
            isStreaming: true
          }
        ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setMode("paper");
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [input]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F6F4] via-[#F5F3F1] to-[#EDE9E6] dark:from-[#1A1A1A] dark:via-[#0F0F0F] dark:to-[#050505] text-foreground relative overflow-hidden">
      <FloatingElements />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#4A3F5C] dark:text-[#D4C5E8] mb-2">
            MediEvidence AI
          </h1>
          <p className="text-sm text-[#6B5F7A] dark:text-[#9B8FAE] max-w-2xl mx-auto">
            Ask medical questions, analyze papers, and check drug safety with answers grounded in trusted evidence.
          </p>
        </motion.div>

        {/* Main Chat Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <div className="rounded-3xl border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 bg-white/40 dark:bg-black/20 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col h-[600px]">
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-[#D4C5E8]/20 dark:border-[#4A3F5C]/20 bg-gradient-to-r from-[#F5F3F1]/50 to-[#EDE9E6]/50 dark:from-[#1A1A1A]/50 dark:to-[#0F0F0F]/50 shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#8B7AA8] animate-pulse" />
                  <div>
                    <h2 className="text-sm font-medium text-[#4A3F5C] dark:text-[#D4C5E8]">
                      Medical Evidence Assistant
                    </h2>
                    <p className="text-xs text-[#6B5F7A] dark:text-[#9B8FAE]">
                      Connected to trusted evidence sources
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Mode Chips */}
            <div className="px-6 py-3 flex gap-2 border-b border-[#D4C5E8]/20 dark:border-[#4A3F5C]/20 shrink-0">
              {[
                { id: "research", label: "Research", icon: <Search className="w-3 h-3" /> },
                { id: "paper", label: "Paper", icon: <FileText className="w-3 h-3" /> },
                { id: "drug", label: "Drug Safety", icon: <Pill className="w-3 h-3" /> },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as typeof mode)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5",
                    mode === m.id
                      ? "bg-[#8B7AA8] text-white shadow-lg"
                      : "bg-[#F5F3F1] dark:bg-[#1A1A1A] text-[#6B5F7A] dark:text-[#9B8FAE] hover:bg-[#EDE9E6] dark:hover:bg-[#2A2A2A]"
                  )}
                >
                  {m.icon}
                  {m.label}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3",
                      msg.role === "user"
                        ? "bg-[#8B7AA8] text-white"
                        : "bg-[#F5F3F1] dark:bg-[#1A1A1A] text-[#4A3F5C] dark:text-[#D4C5E8]"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <StreamingResponse text={msg.content} isStreaming={msg.isStreaming} />
                    ) : (
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    )}
                    {msg.citations && msg.citations.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {msg.citations.map((cite) => (
                          <span
                            key={cite.id}
                            className="text-xs px-2 py-0.5 rounded-full bg-[#D4C5E8]/30 dark:bg-[#4A3F5C]/30"
                          >
                            {cite.source}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-[#6B5F7A] dark:text-[#9B8FAE]"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Searching evidence...</span>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="px-6 py-4 border-t border-[#D4C5E8]/20 dark:border-[#4A3F5C]/20 shrink-0">
              {uploadedFile && (
                <div className="mb-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-[#F5F3F1] dark:bg-[#1A1A1A]">
                  <FileText className="w-4 h-4 text-[#8B7AA8]" />
                  <span className="text-sm text-[#4A3F5C] dark:text-[#D4C5E8] flex-1">
                    {uploadedFile.name}
                  </span>
                  <button
                    onClick={() => setUploadedFile(null)}
                    className="text-[#6B5F7A] hover:text-[#4A3F5C]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={
                    mode === "research" ? "Ask a medical question..." :
                    mode === "paper" ? "Upload a paper or ask a question about one..." :
                    "Check interactions for aspirin, metformin..."
                  }
                  className="flex-1 resize-none bg-[#F5F3F1] dark:bg-[#1A1A1A] border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B7AA8]/50 min-h-[48px] max-h-32"
                  rows={1}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-3 rounded-xl bg-[#F5F3F1] dark:bg-[#1A1A1A] border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 hover:bg-[#EDE9E6] dark:hover:bg-[#2A2A2A] transition-colors flex items-center justify-center shrink-0"
                >
                  <Upload className="w-5 h-5 text-[#6B5F7A] dark:text-[#9B8FAE]" />
                </button>
                <button
                  onClick={handleSend}
                  disabled={!input.trim() && !uploadedFile || isLoading}
                  className="px-4 py-3 rounded-xl bg-[#8B7AA8] text-white hover:bg-[#7A6997] disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center shrink-0"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Starter Prompts */}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            {starterPrompts.map((prompt, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                onClick={() => setInput(prompt)}
                className="px-3 py-1.5 rounded-full text-xs bg-white/60 dark:bg-black/20 border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 text-[#6B5F7A] dark:text-[#9B8FAE] hover:bg-white dark:hover:bg-black/40 transition-colors backdrop-blur-sm"
              >
                {prompt}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Trusted Evidence Network */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <h3 className="text-lg font-medium text-[#4A3F5C] dark:text-[#D4C5E8] mb-2 text-center">
            Trusted Evidence Network
          </h3>
          <p className="text-xs text-[#6B5F7A] dark:text-[#9B8FAE] mb-4 text-center">
            Real sources connected to support citation-backed answers.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sources.map((source, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                className="p-4 rounded-xl bg-white/60 dark:bg-black/20 border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 backdrop-blur-sm"
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-[#8B7AA8]">{source.icon}</div>
                  <div
                    className={cn(
                      "w-2 h-2 rounded-full",
                      source.status === "connected" ? "bg-green-500" : "bg-yellow-500"
                    )}
                  />
                </div>
                <h4 className="text-sm font-medium text-[#4A3F5C] dark:text-[#D4C5E8] mb-1">
                  {source.name}
                </h4>
                <p className="text-xs text-[#6B5F7A] dark:text-[#9B8FAE]">
                  {source.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Evidence Pipeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-4xl mx-auto mb-8"
        >
          <h3 className="text-lg font-medium text-[#4A3F5C] dark:text-[#D4C5E8] mb-4 text-center">
            Evidence Pipeline
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { step: "Ask", desc: "User asks a medical research question", icon: <Search className="w-5 h-5" /> },
              { step: "Retrieve", desc: "System searches PubMed, PDFs, and official sources", icon: <Database className="w-5 h-5" /> },
              { step: "Verify", desc: "Evidence chunks are ranked and checked", icon: <CheckCircle2 className="w-5 h-5" /> },
              { step: "Answer", desc: "AI generates a citation-backed response", icon: <Sparkles className="w-5 h-5" /> },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="relative"
              >
                <div className="p-4 rounded-xl bg-white/60 dark:bg-black/20 border border-[#D4C5E8]/30 dark:border-[#4A3F5C]/30 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="text-[#8B7AA8]">{item.icon}</div>
                    <h4 className="text-sm font-semibold text-[#4A3F5C] dark:text-[#D4C5E8]">
                      {item.step}
                    </h4>
                  </div>
                  <p className="text-xs text-[#6B5F7A] dark:text-[#9B8FAE]">
                    {item.desc}
                  </p>
                </div>
                {i < 3 && (
                  <div className="hidden sm:block absolute top-1/2 -right-2 transform -translate-y-1/2 z-10">
                    <ArrowRight className="w-4 h-4 text-[#8B7AA8]" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Safety Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-xs text-[#6B5F7A] dark:text-[#9B8FAE]"
        >
          For education and research only. Not a substitute for professional medical advice.
        </motion.div>
      </div>
    </div>
  );
}
