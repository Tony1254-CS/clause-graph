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
          title="ClauseGraph AI Copilot"
          onClick={() => setIsChatOpen(true)}
          className="on-navy fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] group flex min-h-[52px] items-center gap-3 rounded-full bg-[#082738] px-4 py-2 text-[#FDF8EC] transition-opacity hover:opacity-90 cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#BDE1F5] text-[#082738] shrink-0">
            <Sparkles className="h-4 w-4" />
          </div>
          <div className="text-left hidden xs:block">
            <div className="flex items-center gap-1.5">
              <span className="font-editorial text-sm text-[#FDF8EC]">Copilot</span>
              <span className="rounded-full bg-[#FDF8EC]/15 px-2 py-0.5 font-mono text-[10px] text-[#FDF8EC]">
                QMI
              </span>
            </div>
            <span className="text-[11px] text-[#FDF8EC]/70">
              Ask or inspect
            </span>
          </div>
        </button>
      )}

      {/* ── 2. Coastal Editorial Chat Panel ── */}
      {isChatOpen && (
        <>
          <div
            onClick={() => setIsChatOpen(false)}
            aria-label="Close Copilot chat"
            className="fixed inset-0 z-[9998] bg-[#082738]/35 cursor-pointer"
          />

          <div
            id="global-copilot-panel"
            className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[9999] flex h-[600px] max-h-[calc(100vh-2rem)] w-[440px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[32px] border border-[#DEDBD1] bg-[#FDF8EC]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#DEDBD1] bg-[#BDE1F5] px-5 py-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="on-navy flex h-10 w-10 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC] shrink-0">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="font-editorial text-base text-[#082738] truncate">
                      ClauseGraph Copilot
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF8EC] px-2 py-0.5 font-mono text-[10px] font-medium text-[#082738] shrink-0">
                      <Zap className="h-2.5 w-2.5" /> QMI
                    </span>
                  </div>
                  <p className="text-xs text-[#082738]/70 truncate">
                    {groqApiKey ? "Llama 3.3 70B Versatile" : "Built-in Neural Legal Engine"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 ml-2">
                <button
                  type="button"
                  onClick={toggleInspectMode}
                  title="Activate Inspect Lens (Click any card to analyze)"
                  aria-label="Activate Inspect Lens"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <Target className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  title="Configure Groq API Key"
                  aria-label="Configure Groq API Key"
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    showSettings
                      ? "on-navy bg-[#082738] text-[#FDF8EC]"
                      : "bg-[#FDF8EC] text-[#082738] hover:opacity-85"
                  }`}
                >
                  <Sliders className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={handleClearHistory}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  title="Close Copilot (Esc)"
                  aria-label="Close Copilot"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Active Context Banner */}
            {activeContext && (
              <div className="flex items-center justify-between border-b border-[#DEDBD1] bg-[#C7E3DE] px-4 py-2.5 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FDF8EC] text-[#082738] shrink-0">
                    <Target className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex items-center gap-1.5">
                    <span className="rounded-full bg-[#FDF8EC] px-2 py-0.5 text-[10px] font-medium uppercase text-[#082738]">
                      {activeContext.type}
                    </span>
                    <span className="text-xs font-medium text-[#082738] truncate">
                      {activeContext.title}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearContext}
                  className="ml-2 flex shrink-0 items-center gap-1 rounded-full bg-[#FDF8EC] px-2.5 py-1 text-xs font-medium text-[#082738] hover:opacity-85 transition-opacity cursor-pointer"
                >
                  Dismiss <X className="h-3 w-3" />
                </button>
              </div>
            )}

            {/* Settings Drawer */}
            {showSettings && (
              <form onSubmit={handleSaveKey} className="border-b border-[#DEDBD1] bg-[#EEEBE5] p-4 space-y-3 shrink-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#082738]">
                    <Key className="h-4 w-4 text-[#082738]" />
                    <span>Custom Groq API Key</span>
                  </div>
                  <span className="rounded-full bg-[#C7E3DE] px-2.5 py-0.5 text-[10px] font-medium text-[#082738]">
                    Fast Inference
                  </span>
                </div>
                <p className="text-xs text-[#082738]/75 leading-relaxed">
                  Provide your Groq API key (<code className="font-mono text-[#082738]">gsk_...</code>) from{" "}
                  <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="font-medium text-[#082738] underline underline-offset-4">
                    console.groq.com
                  </a>{" "}
                  for low-latency inference.
                </p>
                <input
                  type="password"
                  placeholder="gsk_..."
                  value={tempApiKey}
                  onChange={(e) => setTempApiKey(e.target.value)}
                  className="coastal-input w-full font-mono text-xs bg-[#FDF8EC]"
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="coastal-pill-outline min-h-[38px] px-4 text-xs bg-[#FDF8EC]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="coastal-pill-btn min-h-[38px] px-4 text-xs"
                  >
                    Save key
                  </button>
                </div>
              </form>
            )}

            {/* Chat Messages Scrollable Area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 bg-[#FDF8EC]">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col space-y-1.5 group ${
                    m.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2 px-1 text-xs text-[#082738]/70">
                    {m.role === "assistant" ? (
                      <>
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C7E3DE] text-[#082738]">
                          <Bot className="h-3 w-3" />
                        </div>
                        <span className="font-medium text-[#082738]">ClauseGraph Copilot</span>
                        <button
                          type="button"
                          onClick={() => handleSpeakMessage(m.content, idx)}
                          title={isSpeakingId(`msg-${idx}`) ? "Stop reading" : "Read aloud"}
                          className="ml-1 p-1 rounded-full hover:bg-[#EEEBE5] text-[#082738] transition-colors cursor-pointer"
                        >
                          {isSpeakingId(`msg-${idx}`) ? (
                            <Pause className="h-3 w-3 fill-current" />
                          ) : (
                            <Volume2 className="h-3 w-3" />
                          )}
                        </button>
                      </>
                    ) : (
                      <>
                        <span className="font-medium text-[#082738]">You</span>
                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-[#EEEBE5] text-[#082738]">
                          <User className="h-3 w-3" />
                        </div>
                      </>
                    )}
                  </div>

                  {/* Message Bubble */}
                  <div
                    className={`relative max-w-[90%] rounded-[20px] px-4 py-3 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "on-navy bg-[#082738] text-[#FDF8EC] rounded-tr-sm"
                        : "border border-[#DEDBD1] bg-[#EEEBE5]/70 text-[#082738] rounded-tl-sm"
                    }`}
                  >
                    {m.thought_steps && m.thought_steps.length > 0 && (
                      <div className="mb-3 rounded-2xl border border-[#DEDBD1] bg-[#FDF8EC] overflow-hidden text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedThoughtIdx(expandedThoughtIdx === idx ? null : idx)
                          }
                          className="flex w-full items-center justify-between px-3 py-2 text-xs font-medium text-[#082738] hover:bg-[#EEEBE5] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 text-[#082738]">
                            <Brain className="h-3.5 w-3.5" />
                            <span>Chain-of-thought ({m.thought_steps.length} steps)</span>
                          </span>
                          {expandedThoughtIdx === idx ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {expandedThoughtIdx === idx && (
                          <div className="p-2.5 space-y-1.5 font-mono text-[11px] border-t border-[#DEDBD1] text-[#082738] bg-[#FDF8EC]">
                            {m.thought_steps.map((step, sIdx) => (
                              <div key={sIdx} className="flex items-start gap-2 rounded-xl bg-[#EEEBE5]/60 p-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#082738] shrink-0 mt-0.5" />
                                <span className="leading-snug">{step}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <div className={`space-y-2 text-sm ${m.role === "user" ? "text-[#FDF8EC]" : "text-[#082738]"}`}>
                      {m.content.split("\n\n").map((paragraph, pIdx) => {
                        const formatted = paragraph.split(/(\*\*.*?\*\*)/g).map((chunk, cIdx) => {
                          if (chunk.startsWith("**") && chunk.endsWith("**")) {
                            return (
                              <strong
                                key={cIdx}
                                className={m.role === "user" ? "font-semibold text-[#BDE1F5]" : "font-semibold text-[#082738]"}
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
                              <span className={`inline-block h-1.5 w-1.5 rounded-full mt-2 shrink-0 ${m.role === "user" ? "bg-[#BDE1F5]" : "bg-[#082738]"}`} />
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
                          className="flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#DEDBD1] bg-[#FDF8EC] hover:bg-[#C4E0EB] px-3 py-1 text-xs font-medium text-[#082738] transition-colors cursor-pointer text-left"
                        >
                          <Zap className="h-3 w-3 text-[#082738] shrink-0" />
                          <span className="leading-tight">{act}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-start gap-2.5 text-xs text-[#082738]">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C7E3DE] text-[#082738] shrink-0">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                  <div className="rounded-[20px] border border-[#DEDBD1] bg-[#EEEBE5] px-4 py-2.5">
                    <span className="text-xs font-medium text-[#082738]">
                      Reasoning across legal graph...
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input Bar */}
            <div className="border-t border-[#DEDBD1] bg-[#FDF8EC] p-3.5 shrink-0">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2 rounded-full bg-[#EEEBE5] p-1.5"
              >
                <input
                  type="text"
                  placeholder={
                    activeContext
                      ? `Ask about ${activeContext.title}...`
                      : "Ask Copilot or simulate shocks..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 min-w-0 bg-transparent px-3.5 py-2 text-sm text-[#082738] placeholder:text-[#082738]/55 focus:outline-none"
                />

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    title={listeningState === "listening" ? "Stop dictating" : "Voice dictation"}
                    aria-label={listeningState === "listening" ? "Stop dictating" : "Voice dictation"}
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      listeningState === "listening"
                        ? "on-navy bg-[#082738] text-[#FDF8EC]"
                        : "bg-[#FDF8EC] text-[#082738] hover:bg-[#C7E3DE]"
                    }`}
                  >
                    <Mic className="h-4 w-4" />
                  </button>

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    aria-label="Send message"
                    className="on-navy flex h-10 w-10 items-center justify-center rounded-full bg-[#082738] text-[#FDF8EC] hover:opacity-90 disabled:opacity-35 disabled:pointer-events-none transition-opacity cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </form>
              <div className="flex items-center justify-between px-2 pt-2 text-[11px] text-[#082738]/65">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#082738]" />
                  Groq Fast Inference
                </span>
                <span>Target to inspect · Esc to close</span>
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

