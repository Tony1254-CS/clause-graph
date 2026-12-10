import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useCopilot } from "./CopilotContext";
import { useServerFn } from "@tanstack/react-start";
import { chatWithCopilotFn } from "@/lib/copilot.functions";
import type { CopilotChatMessage, CopilotResponse } from "@/lib/copilot.server";
import {
  Sparkles,
  Zap,
  Target,
  X,
  Send,
  Loader2,
  ChevronDown,
  ChevronUp,
  Key,
  RotateCcw,
  Bot,
  User,
  CheckCircle2,
  Brain,
  Sliders,
  Mic,
  Volume2,
  Pause,
  Minimize2,
  MessageSquarePlus,
} from "lucide-react";
import { useVoice } from "@/lib/voice.context";

export function GlobalCopilot() {
  const {
    isChatOpen,
    setIsChatOpen,
    activeContext,
    clearContext,
    toggleInspectMode,
    groqApiKey,
    setGroqApiKey,
    pendingPrompt,
    setPendingPrompt,
  } = useCopilot();

  const {
    speak,
    isSpeakingId,
    startListening,
    stopListening,
    listeningState,
    executeVoiceCommand,
  } = useVoice();

  const handleMicToggle = () => {
    if (listeningState === "listening") {
      stopListening();
    } else {
      startListening((text, isFinal) => {
        setInput(text);
        if (isFinal) {
          executeVoiceCommand(text);
        }
      });
    }
  };

  const handleSpeakMessage = (content: string, idx: number) => {
    const id = `msg-${idx}`;
    speak(content, { id });
  };

  const [messages, setMessages] = useState<CopilotChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello! I am your **ClauseGraph Legal Intelligence Copilot**, accelerated by **QUINTESSENCE MINUS INFINITY** inference.\n\nYou can ask me anything about your contract portfolio, simulate regulatory shocks, or click the **Inspect Lens (🎯)** to point at any card or contract on the screen to analyze it in depth.",
      suggested_actions: [
        "What is our maximum regulatory exposure right now?",
        "Simulate what happens if breach notice is shortened to 24h",
        "How do I use the Inspect Lens?",
      ],
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [tempApiKey, setTempApiKey] = useState(groqApiKey);
  const [expandedThoughtIdx, setExpandedThoughtIdx] = useState<number | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const chatFn = useServerFn(chatWithCopilotFn);

  // Close on Escape key
  useEffect(() => {
    if (!isChatOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsChatOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isChatOpen, setIsChatOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    setTempApiKey(groqApiKey);
  }, [groqApiKey]);

  useEffect(() => {
    if (pendingPrompt && isChatOpen) {
      setInput(pendingPrompt);
      setPendingPrompt(null);
    }
  }, [pendingPrompt, isChatOpen, setPendingPrompt]);

  // When activeContext changes, add a system notification in chat
  useEffect(() => {
    if (activeContext) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `🎯 **Context Locked on:** *${activeContext.title}* (${activeContext.type.toUpperCase()})\n\nAsk me anything about this specific component. I will ground my reasoning directly on its metadata.`,
          suggested_actions: [
            `What are the critical risks in this ${activeContext.type}?`,
            `Suggest an amendment redline for this item`,
            `Test against Bangladesh Cyber Security Ordinance 2025`,
          ],
          context_ref: activeContext,
        },
      ]);
      setExpandedThoughtIdx(null);
    }
  }, [activeContext]);

  async function handleSend(textToSend?: string) {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: CopilotChatMessage = {
      role: "user",
      content: text,
      context_ref: activeContext ?? undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res: CopilotResponse = await chatFn({
        data: {
          message: text,
          history: messages.slice(-4),
          inspectContext: activeContext,
          userApiKey: groqApiKey || undefined,
        },
      });

      const assistantMsg: CopilotChatMessage = {
        role: "assistant",
        content: res.answer,
        thought_steps: res.thought_steps,
        suggested_actions: res.suggested_actions,
        context_ref: activeContext ?? undefined,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      // Auto expand latest thought
      setExpandedThoughtIdx(messages.length + 1);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `⚠️ **Copilot Error**: ${err?.message || "Failed to process query. Please check your network or Groq API key."}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSaveKey(e: React.FormEvent) {
    e.preventDefault();
    setGroqApiKey(tempApiKey);
    setShowSettings(false);
  }

  function handleClearHistory() {
    setMessages([
      {
        role: "assistant",
        content: "Chat cleared. What would you like to investigate next?",
        suggested_actions: [
          "Check overall portfolio exposure",
          "Simulate a regulatory amendment",
        ],
      },
    ]);
    clearContext();
  }

  const content = (
    <>
      {/* ── 1. Floating Launch Trigger Pill (Bottom Right) ── */}
      {!isChatOpen && (
        <button
          type="button"
          id="copilot-floating-trigger"
          title="ClauseGraph AI Copilot (QUINTESSENCE MINUS INFINITY)"
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] group flex min-h-[48px] items-center gap-2.5 rounded-full border-2 border-[#111111] bg-[#FFF08A] px-3.5 py-2 text-[#111111] shadow-[4px_4px_0_#111111] transition-transform duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#8FE3B8] active:translate-x-0 active:translate-y-0 cursor-pointer"
        >
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white shrink-0">
            <Sparkles className="h-4 w-4" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-[#111111] bg-[#8FE3B8]" />
          </div>
          <div className="text-left hidden xs:block">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm tracking-wide uppercase text-[#111111]">Copilot</span>
              <span className="font-mono text-[9px] font-bold uppercase text-[#111111] bg-[#FFFFFF] px-1.5 py-0.5 rounded-full border border-[#111111]">
                QMI
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#4A4A4A] flex items-center gap-1">
              Click to chat or Inspect
            </span>
          </div>
        </button>
      )}

      {/* ── 2. Flat Bold Chat Panel ── */}
      {isChatOpen && (
        <>
          <div
            onClick={() => setIsChatOpen(false)}
            aria-label="Close Copilot chat"
            className="fixed inset-0 z-[9998] bg-black/35 cursor-pointer"
          />

          <div
            id="global-copilot-panel"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex h-[600px] max-h-[calc(100vh-2rem)] w-[440px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[24px] border-2 border-[#111111] bg-[#FFFFFF] shadow-[6px_6px_0_#111111]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#FFF08A] px-4 py-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#0B7A4B] text-white shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-display text-sm uppercase tracking-wide text-[#111111] truncate">
                      ClauseGraph Copilot
                    </h3>
                    <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold text-[#111111] bg-[#FFFFFF] px-1.5 py-0.5 rounded-full border border-[#111111] shrink-0">
                      <Zap className="h-2.5 w-2.5 fill-current" /> QMI
                    </span>
                  </div>
                  <p className="text-[10px] text-[#4A4A4A] font-mono truncate">
                    {groqApiKey ? "Llama 3.3 70B Versatile" : "Built-in Neural Legal Engine"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={toggleInspectMode}
                  title="Activate Inspect Lens (Click any card to analyze)"
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8] transition-colors cursor-pointer"
                >
                  <Target className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  title="Configure Groq API Key"
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] transition-colors cursor-pointer ${
                    showSettings
                      ? "bg-[#111111] text-white"
                      : "bg-[#FFFFFF] text-[#111111] hover:bg-[#FBF6E6]"
                  }`}
                >
                  <Sliders className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleClearHistory}
                  title="Reset conversation"
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#FFFFFF] text-[#111111] hover:bg-[#FBF6E6] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  title="Close Copilot (Esc)"
                  aria-label="Close Copilot"
                  className="flex h-9 items-center gap-1 rounded-full border-2 border-[#111111] bg-[#FFFFFF] hover:bg-[#FFD1E3] px-2.5 text-[#111111] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden sm:inline">Close</span>
                </button>
              </div>
            </div>

            {/* Active Context Banner */}
            {activeContext && (
              <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#8FE3B8] px-4 py-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#111111] bg-[#FFFFFF] text-[#0B7A4B] shrink-0">
                    <Target className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span className="font-mono text-[9px] uppercase tracking-wider font-bold text-[#111111] bg-[#FFFFFF] px-1.5 py-0.5 rounded border border-[#111111]">
                      {activeContext.type}
                    </span>
                    <span className="text-xs font-bold text-[#111111] truncate">
                      {activeContext.title}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearContext}
                  className="text-[10px] font-mono font-bold text-[#111111] flex items-center gap-1 shrink-0 ml-2 py-1 px-2 rounded-full border border-[#111111] bg-[#FFFFFF] hover:bg-[#FFD1E3] transition-colors cursor-pointer"
                >
                  Dismiss <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Settings Drawer */}
            {showSettings && (
              <form onSubmit={handleSaveKey} className="border-b-2 border-[#111111] bg-[#FBF6E6] p-4 space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
                    <Key className="h-4 w-4 text-[#0B7A4B]" />
                    <span>Custom Groq API Key</span>
                  </div>
                  <span className="font-mono text-[9px] font-bold text-[#111111] bg-[#8FE3B8] px-2 py-0.5 rounded-full border border-[#111111]">
                    Fast Inference
                  </span>
                </div>
                <p className="text-[11px] text-[#4A4A4A] leading-relaxed">
                  Provide your Groq API key (<code className="font-mono text-[#111111]">gsk_...</code>) from{" "}
                  <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="font-semibold text-[#0B7A4B] underline underline-offset-2">
                    console.groq.com
                  </a>{" "}
                  for ultra-low latency legal inference.
                </p>
                <input
                  type="password"
                  placeholder="gsk_..."
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  className="brio-input px-3.5 py-2 font-mono text-xs"
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="brio-btn-secondary px-3.5 py-1.5 text-xs min-h-[38px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="brio-btn-green px-4 py-1.5 text-xs min-h-[38px]"
                  >
                    Save Key
                  </button>
                </div>
              </form>
            )}

            {/* Chat Messages Scrollable Area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 bg-[#FBF6E6]">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col space-y-1.5 group ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-[#4A4A4A]">
                    {m.role === "assistant" ? (
                      <>
                        <div className="flex h-5 w-5 items-center justify-center rounded-md border border-[#111111] bg-[#8FE3B8] text-[#111111]">
                          <Bot className="h-3 w-3" />
                        </div>
                        <span className="font-bold text-[#111111]">ClauseGraph Copilot</span>
                        <button
                          type="button"
                          onClick={() => handleSpeakMessage(m.content, idx)}
                          title={isSpeakingId(`msg-${idx}`) ? "Stop reading" : "Read aloud"}
                          className="ml-1 p-1 rounded-full border border-transparent hover:border-[#111111] hover:bg-[#FFF08A] text-[#111111] transition-colors cursor-pointer"
                        >
                          {isSpeakingId(`msg-${idx}`) ? (
                            <Pause className="h-3 w-3 text-[#0B7A4B] fill-current" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="font-bold text-[#111111]">You</span>
                        <div className="flex h-5 w-5 items-center justify-center rounded-md border border-[#111111] bg-[#FFFFFF] text-[#111111]">
                          <User className="h-3 w-3" />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`relative max-w-[90%] rounded-[20px] border-2 border-[#111111] px-4 py-3 text-[13px] leading-relaxed ${
                      m.role === "user"
                        ? "bg-[#0B7A4B] text-white font-medium rounded-tr-sm shadow-[3px_3px_0_#111111]"
                        : "bg-[#FFFFFF] text-[#111111] rounded-tl-sm shadow-[3px_3px_0_#111111]"
                    }`}
                  >
                    {m.thought_steps && m.thought_steps.length > 0 && (
                      <div className="mb-3 rounded-xl border-2 border-[#111111] bg-[#FBF6E6] overflow-hidden text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThoughtIdx(expandedThoughtIdx === idx ? null : idx)
                          }
                          className="flex w-full items-center justify-between px-3 py-2 font-mono text-[11px] font-bold text-[#111111] hover:bg-[#FFF08A] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 text-[#0B7A4B]">
                            <Brain className="h-3.5 w-3.5" />
                            <span>Chain-of-Thought ({m.thought_steps.length} steps)</span>
                          </span>
                          {expandedThoughtIdx === idx ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {expandedThoughtIdx === idx && (
                          <div className="p-2.5 space-y-1.5 font-mono text-[11px] border-t-2 border-[#111111] text-[#111111] bg-[#FFFFFF]">
                            {m.thought_steps.map((step, sIdx) => (
                              <div key={sIdx} className="flex items-start gap-2 rounded-lg border border-[#111111]/20 bg-[#FBF6E6] p-1.5">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A4B] shrink-0 mt-0.5" />
                                <span className="leading-snug">{step}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className={`space-y-2 text-[13px] ${m.role === "user" ? "text-white" : "text-[#111111]"}`}>
                      {m.content.split("\n\n").map((paragraph, pIdx) => {
                        const formatted = paragraph.split(/(\*\*.*?\*\*)/g).map((chunk, cIdx) => {
                          if (chunk.startsWith("**") && chunk.endsWith("**")) {
                            return (
                              <strong
                                key={cIdx}
                                className={m.role === "user" ? "font-bold text-[#FFF08A]" : "font-bold text-[#0B7A4B]"}
                              >
                                {chunk.slice(2, -2)}
                              </strong>
                            );
                          }
                          return chunk;
                        });

                        if (paragraph.startsWith("- ") || paragraph.startsWith("• ")) {
                          return (
                            <div key={pIdx} className="flex items-start gap-2 pl-1">
                              <span className={`inline-block h-1.5 w-1.5 rounded-full mt-2 shrink-0 ${m.role === "user" ? "bg-[#FFF08A]" : "bg-[#0B7A4B]"}`} />
                              <div className="leading-relaxed">{formatted}</div>
                            </div>
                          );
                        }

                        return (
                          <p key={pIdx} className="leading-relaxed whitespace-pre-wrap">
                            {formatted}
                          </p>
                        );
                      })}
                    </div>
                  </div>

                  {m.suggested_actions && m.suggested_actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 max-w-[95%]">
                      {m.suggested_actions.map((act, aIdx) => (
                        <button
                          key={aIdx}
                          type="button"
                          onClick={() => handleSend(act)}
                          className="flex min-h-[34px] items-center gap-1.5 rounded-full border-2 border-[#111111] bg-[#FFFFFF] hover:bg-[#FFF08A] px-3 py-1 text-[11px] font-mono font-bold text-[#111111] transition-colors cursor-pointer text-left"
                        >
                          <Zap className="h-3 w-3 text-[#0B7A4B] shrink-0" />
                          <span className="leading-tight">{act}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-2.5 text-xs text-[#111111]">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#111111] bg-[#8FE3B8] text-[#111111] shrink-0">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="rounded-[18px] border-2 border-[#111111] bg-[#FFFFFF] px-4 py-2.5">
                    <span className="font-mono text-[11px] font-bold text-[#0B7A4B]">
                      Reasoning across legal graph...
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Bar */}
            <div className="border-t-2 border-[#111111] bg-[#FFFFFF] p-3 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#FBF6E6] p-1.5 focus-within:bg-[#FFFFFF]"
              >
                <input
                  type="text"
                  placeholder={
                    activeContext
                      ? `Ask about ${activeContext.title}...`
                      : "Ask Copilot or simulate regulatory shocks..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 min-w-0 bg-transparent px-3 py-1.5 text-xs text-[#111111] placeholder:text-[#4A4A4A]/70 focus:outline-none"
                />

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    title={listeningState === "listening" ? "Stop dictating" : "Voice dictation"}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] transition-colors cursor-pointer ${
                      listeningState === "listening"
                        ? "bg-[#D9391E] text-white"
                        : "bg-[#FFFFFF] text-[#111111] hover:bg-[#8FE3B8]"
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                  </button>

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111111] bg-[#0B7A4B] text-white hover:opacity-90 disabled:opacity-35 disabled:pointer-events-none transition-opacity cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </form>
              <div className="flex items-center justify-between px-2 pt-2 text-[10px] text-[#4A4A4A] font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#0B7A4B]" />
                  Groq Fast Inference
                </span>
                <span>Press Target to inspect &middot; Esc to close</span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );

  if (!isMounted) return null;
  return createPortal(content, document.body);
}

