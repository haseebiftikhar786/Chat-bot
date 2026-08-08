"use client";
import { useState, useEffect, FormEvent, useRef } from "react";

type Message = {
    id: number;
    sender: "user" | "bot";
    text: string;
    timestamp?: Date;
};

const ChatPage = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage: Message = {
            id: Date.now(),
            sender: "user",
            text: input.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ message: userMessage.text }),
            });

            const data = await response.json();

            if (response.ok) {
                const botMessage: Message = {
                    id: Date.now() + 1,
                    sender: "bot",
                    text: data.response,
                    timestamp: new Date(),
                };
                setMessages((prev) => [...prev, botMessage]);
            } else {
                const errorMessage: Message = {
                    id: Date.now() + 1,
                    sender: "bot",
                    text: data.error || "Error in response",
                    timestamp: new Date(),
                };
                setMessages((prev) => [...prev, errorMessage]);
            }
        } catch (error) {
            console.error("Error sending message:", error);
            const errorMessage: Message = {
                id: Date.now() + 1,
                sender: "bot",
                text: "Network error",
                timestamp: new Date(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100">
            <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xl">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 ring-1 ring-slate-700 shadow-black/20 shadow-lg">
                            <span className="text-lg font-semibold text-cyan-400">H</span>
                        </div>
                        <div>
                            <p className="text-lg font-semibold text-white">velxa.ai</p>
                            <p className="text-sm text-slate-400">Modern AI chat assistant</p>
                        </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-3 text-sm text-slate-400">
                        <span className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1">Secure</span>
                        <span className="rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1">Reliable</span>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
                <div className="flex flex-col overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-900/90 shadow-2xl shadow-slate-950/40">
                    <div className="border-b border-slate-800 bg-slate-950/95 px-6 py-5">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Live chat</p>
                                <h2 className="mt-1 text-xl font-semibold text-white">velxa.ai assistant</h2>
                            </div>
                            <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-medium text-slate-300">Online</span>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin scrollbar-thumb-slate-700/80">
                        {messages.length === 0 ? (
                            <div className="flex min-h-[320px] items-center justify-center rounded-[1.75rem] border border-slate-800 bg-slate-950/80 p-8 text-center text-slate-400">
                                <div>
                                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">No messages yet</p>
                                    <h3 className="mt-4 text-2xl font-semibold text-white">Start the conversation</h3>
                                    <p className="mt-2 text-slate-400">Type your question below and press send.</p>
                                </div>
                            </div>
                        ) : (
                            messages.map((msg) => (
                                <div
                                    key={msg.id}
                                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-xl rounded-3xl px-5 py-4 shadow-sm ${msg.sender === "user" ? "bg-cyan-600 text-slate-950" : "bg-slate-800 text-slate-100"}`}
                                    >
                                        <p className="text-sm leading-7">{msg.text}</p>
                                        <p className="mt-2 text-xs text-slate-400">
                                            {msg.timestamp?.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                        </p>
                                    </div>
                                </div>
                            ))
                        )}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="flex items-center gap-3 rounded-3xl bg-slate-800 px-5 py-4 text-slate-300 shadow-sm">
                                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400" />
                                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400 delay-100" />
                                    <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-cyan-400 delay-200" />
                                    <span className="text-sm">Thinking...</span>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-slate-950/95 px-6 py-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onFocus={() => setIsFocused(true)}
                                onBlur={() => setIsFocused(false)}
                                className={`w-full rounded-full border px-5 py-3 text-slate-100 placeholder-slate-500 outline-none transition ${
                                    isFocused ? "border-cyan-500 bg-slate-900/90 shadow-[0_0_0_3px_rgba(34,211,238,0.15)]" : "border-slate-800 bg-slate-900/80"
                                }`}
                                placeholder="Type your message..."
                                disabled={loading}
                            />
                            <button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="inline-flex shrink-0 items-center justify-center rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                Send
                            </button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
};

export default ChatPage;
