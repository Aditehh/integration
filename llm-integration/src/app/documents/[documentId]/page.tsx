"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type { ExtractionFields, BilingualText } from "@/types/extraction";

import {
    ArrowLeft,
    FileText,
    MessageSquare,
    Sparkles,
    FileSearch,
    Send,
    ArrowUpRight,
    Loader2,
    CalendarDays,
    Users,
    Building2,
    Wallet,
    Lightbulb,
    FileJson,
    CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

type Document = {
    id: number;
    name: string;
    content: string;
    userId: number;
    createdAt: string;
};

type Conversation = {
    id: number;
    documentId: number;
    userId: number;
};

type Tab = "chat" | "summarize" | "extract";

type Message = {
    role: "user" | "assistant";
    content: string;
};

type ChatResponse = {
    answer: string | null;
};

type SummaryLength = "short" | "medium" | "detailed";

type YourSummaryType = {
    executive_summary: string;
};

const renderBilingual = (value: BilingualText | null | undefined) => (
    <div className="space-y-1">
        {value?.en && <p>{value.en}</p>}
        {value?.ne && (
            <p className="text-sm leading-relaxed">{value.ne}</p>
        )}
    </div>
);

export default function DocumentWorkspace() {
    const params = useParams();
    const router = useRouter();

    const documentId = params.documentId;

    const [document, setDocument] = useState<Document | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState<Tab>("chat");

    const [activeConversationId, setActiveConversationId] =
        useState<number | null>(null);

    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [isSending, setIsSending] = useState(false);

    const [selectedLength, setSelectedLength] =
        useState<SummaryLength>("short");

    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [summary, setSummary] = useState<YourSummaryType | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [extraction, setExtraction] =
        useState<ExtractionFields | null>(null);

    const [isExtracting, setIsExtracting] = useState(false);
    const [extractionError, setExtractionError] = useState("");

    const TEST_USER_ID = 9;

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        });
    }, [messages, isSending]);

    // CREATE CONVERSATION

    useEffect(() => {
        async function fetchConversationId() {
            try {
                const response = await fetch("/api/conversations", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        documentId: Number(documentId),
                        userId: TEST_USER_ID,
                    }),
                });

                if (!response.ok) {
                    throw new Error("Failed to get the conversation");
                }

                const conversations: Conversation = await response.json();

                if (!conversations.id) {
                    throw new Error("Conversation cannot be created");
                }

                setActiveConversationId(conversations.id);
            } catch (error) {
                console.error(error);

                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong"
                );
            }
        }

        fetchConversationId();
    }, [documentId]);

    // EXTRACT INFORMATION

    async function handleExtract() {
        try {
            setIsExtracting(true);
            setExtractionError("");
            setError("");

            if (!document) {
                throw new Error("Document unavailable");
            }

            const response = await fetch("/api/documents/extract", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    documentId: document.id,
                }),
            });

            if (!response.ok) {
                throw new Error("Cannot fetch extraction");
            }

            const data: ExtractionFields = await response.json();

            setExtraction(data);
        } catch (error) {
            console.error(error);

            setExtractionError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setIsExtracting(false);
        }
    }

    // SEND CHAT MESSAGE

    async function handleSendMessage() {
        const userMessage = message.trim();

        if (!userMessage || !activeConversationId || isSending) {
            return;
        }

        try {
            setError("");
            setIsSending(true);

            setMessages((prev) => [
                ...prev,
                {
                    role: "user",
                    content: userMessage,
                },
            ]);

            setMessage("");

            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    conversationId: Number(activeConversationId),
                    message: userMessage,
                }),
            });

            if (!response.ok) {
                throw new Error("Cannot access the chat");
            }

            const answerMessage: ChatResponse = await response.json();

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: answerMessage.answer ?? "",
                },
            ]);
        } catch (error) {
            console.error(error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setIsSending(false);
        }
    }

    // GENERATE SUMMARY

    async function handleGenerateSummary() {
        try {
            setIsSummaryLoading(true);
            setError("");

            const response = await fetch("/api/documents/summarize", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    documentId: document?.id,
                    summaryLength: selectedLength,
                }),
            });

            if (!response.ok) {
                throw new Error("Cannot fetch the summary");
            }

            const data = await response.json();

            setSummary(data);
        } catch (error) {
            console.error(error);

            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong"
            );
        } finally {
            setIsSummaryLoading(false);
        }
    }

    // FETCH DOCUMENT

    useEffect(() => {
        async function fetchDocument() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `/api/documents?userId=${TEST_USER_ID}`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch documents");
                }

                const documents: Document[] = await response.json();

                const selectedDocument = documents.find(
                    (doc) => doc.id === Number(documentId)
                );

                if (!selectedDocument) {
                    throw new Error("Document not found");
                }

                setDocument(selectedDocument);
            } catch (error) {
                console.error(error);

                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong"
                );
            } finally {
                setLoading(false);
            }
        }

        fetchDocument();
    }, [documentId]);

    // INITIAL LOADING SCREEN

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f8f9fc] dark:bg-[#0b0d12]">
                <div className="flex flex-col items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                        <Loader2 size={26} className="animate-spin" />
                    </div>

                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Loading your document...
                    </p>
                </div>
            </div>
        );
    }

    // ERROR SCREEN

    if (error || !document) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#f8f9fc] px-5 dark:bg-[#0b0d12]">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10">
                    <FileText size={28} />
                </div>

                <div className="text-center">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        Unable to open document
                    </h2>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {error || "Document not found"}
                    </p>
                </div>

                <Button
                    onClick={() => router.push("/")}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700"
                >
                    Return to Dashboard
                </Button>
            </div>
        );
    }

    const tabs = [
        {
            id: "chat" as Tab,
            label: "Chat",
            description: "Ask questions",
            icon: MessageSquare,
        },
        {
            id: "summarize" as Tab,
            label: "Summarize",
            description: "Understand faster",
            icon: Sparkles,
        },
        {
            id: "extract" as Tab,
            label: "Extract Information",
            description: "Find key details",
            icon: FileSearch,
        },
    ];

    return (
        <div className="min-h-screen bg-[#f8f9fc] text-slate-900 transition-colors dark:bg-[#0b0d12] dark:text-slate-100">

            {/* DOCUMENT HEADER */}

            <header className="border-b border-slate-200/80 bg-white/90 px-5 py-6 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#10131a]/90 md:px-8">

                <div className="mx-auto max-w-7xl">

                    <Link
                        href="/"
                        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 ring-1 ring-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-400 dark:ring-indigo-400/20">
                            <FileText size={27} />
                        </div>

                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="max-w-full truncate text-xl font-bold tracking-tight text-slate-900 dark:text-white md:text-2xl">
                                    {document.name}
                                </h1>

                                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    Connected
                                </span>
                            </div>

                            <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                                Uploaded on{" "}
                                {new Date(document.createdAt).toLocaleDateString()}
                            </p>
                        </div>

                    </div>

                </div>

            </header>

            <main className="mx-auto max-w-7xl px-4 py-7 md:px-8 md:py-9">

                {/* WORKSPACE INTRO */}

                <div className="mb-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                        Document Workspace
                    </p>

                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white md:text-3xl">
                        What would you like to do?
                    </h2>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Explore your document with AI-powered tools.
                    </p>
                </div>

                {/* TABS */}

                <div className="mb-6 grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-white/[0.07] dark:bg-[#10131a] sm:grid-cols-3">

                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-left transition-all duration-200 ${
                                    isActive
                                        ? "bg-indigo-50 shadow-sm ring-1 ring-indigo-200/70 dark:bg-indigo-500/10 dark:ring-indigo-400/20"
                                        : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                                }`}
                            >
                                <div
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                                            : "bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-400"
                                    }`}
                                >
                                    <Icon size={19} />
                                </div>

                                <div className="min-w-0">
                                    <p
                                        className={`text-sm font-semibold ${
                                            isActive
                                                ? "text-indigo-700 dark:text-indigo-300"
                                                : "text-slate-700 dark:text-slate-200"
                                        }`}
                                    >
                                        {tab.label}
                                    </p>

                                    <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                                        {tab.description}
                                    </p>
                                </div>

                                {isActive && (
                                    <ArrowUpRight
                                        size={16}
                                        className="ml-auto shrink-0 text-indigo-500"
                                    />
                                )}
                            </button>
                        );
                    })}

                </div>

                {/* WORKSPACE CONTENT */}

                <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-white/[0.07] dark:bg-[#10131a]">

                    <CardContent className="p-4 md:p-7">

                        {/* ================================= */}
                        {/* CHAT TAB */}
                        {/* ================================= */}

                        {activeTab === "chat" && (

                            <div className="flex h-[680px] flex-col">

                                {/* CHAT HEADER */}

                                <div className="flex items-center gap-3 border-b border-slate-200 pb-5 dark:border-white/[0.07]">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400">
                                        <Sparkles size={22} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900 dark:text-white">
                                            DocuMind AI Assistant
                                        </h2>

                                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            Ask anything about your document
                                        </p>
                                    </div>

                                    <div className="ml-auto hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 dark:border-emerald-500/20 dark:bg-emerald-500/10 sm:flex">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                            Document Connected
                                        </span>
                                    </div>

                                </div>

                                {/* CHAT AREA */}

                                <div className="flex flex-1 flex-col overflow-y-auto px-1 py-6 sm:px-3">

                                    {messages.length === 0 ? (

                                        <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">

                                            <div className="relative mb-6">
                                                <div className="absolute inset-0 rounded-3xl bg-indigo-500/20 blur-2xl" />

                                                <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-indigo-200/70 bg-indigo-50 text-indigo-600 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-400">
                                                    <MessageSquare size={34} />
                                                </div>
                                            </div>

                                            <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                                                Start a conversation
                                            </h3>

                                            <p className="mt-3 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">
                                                Your document is ready. Ask a question, explore its contents, or get help understanding important information.
                                            </p>

                                            <div className="mt-7 flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 dark:border-white/[0.07] dark:bg-white/[0.03]">
                                                <Sparkles size={14} className="text-indigo-500" />
                                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                                    Powered by DocuMind AI
                                                </span>
                                            </div>

                                        </div>

                                    ) : (

                                        <div className="flex w-full flex-col gap-6">

                                            {messages.map((msg, index) => (

                                                <div
                                                    key={index}
                                                    className={`flex w-full ${
                                                        msg.role === "user"
                                                            ? "justify-end"
                                                            : "justify-start"
                                                    }`}
                                                >

                                                    {msg.role === "assistant" && (
                                                        <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                                            <Sparkles size={18} />
                                                        </div>
                                                    )}

                                                    <div
                                                        className={`max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[75%] ${
                                                            msg.role === "user"
                                                                ? "rounded-br-md bg-indigo-600 text-white"
                                                                : "rounded-bl-md border border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.07] dark:bg-[#171b25] dark:text-slate-200"
                                                        }`}
                                                    >
                                                        {msg.content}
                                                    </div>

                                                </div>

                                            ))}

                                            {/* AI LOADING */}

                                            {isSending && (
                                                <div className="flex w-full justify-start">

                                                    <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                                        <Sparkles size={18} />
                                                    </div>

                                                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-slate-50 px-5 py-4 dark:border-white/[0.07] dark:bg-[#171b25]">

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:150ms]" />

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:300ms]" />

                                                    </div>

                                                </div>
                                            )}

                                            <div ref={messagesEndRef} />

                                        </div>

                                    )}

                                </div>

                                {/* CHAT ERROR */}

                                {error && (
                                    <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
                                        {error}
                                    </div>
                                )}

                                {/* MESSAGE INPUT */}

                                <div className="border-t border-slate-200 pt-5 dark:border-white/[0.07]">

                                    <div className="group flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm transition-all duration-200 focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-white/[0.08] dark:bg-[#171b25] dark:focus-within:border-indigo-400/50 dark:focus-within:bg-[#1a1f2b]">

                                        <textarea
                                            placeholder="Ask anything about your document..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            rows={2}
                                            onKeyDown={(e) => {
                                                if (e.key === "Enter" && e.shiftKey) {
                                                    return;
                                                }

                                                if (e.key === "Enter") {
                                                    e.preventDefault();
                                                    handleSendMessage();
                                                }
                                            }}
                                            className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200 dark:placeholder:text-slate-500"
                                        />

                                        <Button
                                            onClick={handleSendMessage}
                                            disabled={!message.trim() || isSending || !activeConversationId}
                                            className="h-11 w-11 shrink-0 rounded-xl bg-indigo-600 p-0 text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {isSending ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                <Send size={18} />
                                            )}
                                        </Button>

                                    </div>

                                    <div className="mt-3 flex items-center justify-center gap-2">
                                        <Sparkles size={13} className="text-indigo-400" />

                                        <p className="text-center text-[11px] text-slate-400 dark:text-slate-500">
                                            AI can make mistakes. Verify important information.
                                        </p>
                                    </div>

                                </div>

                            </div>

                        )}

                        {/* ================================= */}
                        {/* SUMMARIZE TAB */}
                        {/* ================================= */}

                        {activeTab === "summarize" && (

                            <div className="space-y-7">

                                {/* HEADER */}

                                <div className="flex items-center gap-3">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400">
                                        <Sparkles size={23} />
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                            Document Summary
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Get a clear overview of your document using AI.
                                        </p>
                                    </div>

                                </div>

                                {/* SUMMARY CONTROLS */}

                                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/[0.07] dark:bg-[#171b25]">

                                    <div className="mb-5">
                                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                                            Choose summary length
                                        </h3>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Select how much detail you want in your summary.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-3">

                                        {[
                                            {
                                                id: "short" as SummaryLength,
                                                title: "Short",
                                                description: "A quick overview of the document.",
                                            },
                                            {
                                                id: "medium" as SummaryLength,
                                                title: "Medium",
                                                description: "Important points with useful context.",
                                            },
                                            {
                                                id: "detailed" as SummaryLength,
                                                title: "Detailed",
                                                description: "A comprehensive document breakdown.",
                                            },
                                        ].map((option) => (

                                            <button
                                                key={option.id}
                                                type="button"
                                                aria-pressed={selectedLength === option.id}
                                                onClick={() => setSelectedLength(option.id)}
                                                className={`rounded-xl border-2 p-4 text-left transition-all ${
                                                    selectedLength === option.id
                                                        ? "border-indigo-500 bg-indigo-50 shadow-sm ring-2 ring-indigo-500/10 dark:border-indigo-400 dark:bg-indigo-500/10"
                                                        : "border-slate-200 bg-white hover:border-indigo-300 dark:border-white/[0.07] dark:bg-[#10131a] dark:hover:border-indigo-400/40"
                                                }`}
                                            >

                                                <div className="flex items-center justify-between">

                                                    <p className={`font-semibold ${
                                                        selectedLength === option.id
                                                            ? "text-indigo-700 dark:text-indigo-300"
                                                            : "text-slate-800 dark:text-slate-200"
                                                    }`}>
                                                        {option.title}
                                                    </p>

                                                    <div className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                                        selectedLength === option.id
                                                            ? "border-indigo-600 bg-indigo-600 dark:border-indigo-400 dark:bg-indigo-400"
                                                            : "border-slate-300 dark:border-slate-600"
                                                    }`}>
                                                        {selectedLength === option.id && (
                                                            <span className="h-1.5 w-1.5 rounded-full bg-white dark:bg-[#10131a]" />
                                                        )}
                                                    </div>

                                                </div>

                                                <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                                    {option.description}
                                                </p>

                                            </button>

                                        ))}

                                    </div>

                                    <Button
                                        type="button"
                                        onClick={handleGenerateSummary}
                                        disabled={isSummaryLoading}
                                        className="mt-5 h-11 rounded-xl bg-indigo-600 px-5 text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        {isSummaryLoading ? (
                                            <Loader2 size={16} className="mr-2 animate-spin" />
                                        ) : (
                                            <Sparkles size={16} className="mr-2" />
                                        )}

                                        {isSummaryLoading ? "Generating..." : "Generate Summary"}
                                    </Button>

                                </div>

                                {/* SUMMARY RESULT */}

                                <div className="min-h-72 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/[0.07] dark:bg-[#10131a] md:p-6">

                                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

                                        <div>
                                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                                Generated Summary
                                            </h3>

                                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                                AI-generated insights from your document.
                                            </p>
                                        </div>

                                        {summary && !isSummaryLoading && (
                                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                <CheckCircle2 size={13} />
                                                Completed
                                            </span>
                                        )}

                                    </div>

                                    {/* LOADING */}

                                    {isSummaryLoading ? (

                                        <div className="flex min-h-52 flex-col items-center justify-center text-center">

                                            <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                                                <div className="absolute h-14 w-14 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600 dark:border-indigo-500/20 dark:border-t-indigo-400" />
                                                <Sparkles size={22} className="text-indigo-600 dark:text-indigo-400" />
                                            </div>

                                            <h4 className="font-semibold text-slate-900 dark:text-white">
                                                Generating your summary...
                                            </h4>

                                            <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
                                                DocuMind AI is analyzing your document and extracting important information.
                                            </p>

                                            <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
                                                This may take a few moments.
                                            </p>

                                        </div>

                                    ) : summary ? (

                                        /* GENERATED SUMMARY */

                                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-5 dark:border-indigo-400/15 dark:bg-indigo-500/[0.06]">

                                            <div className="mb-4 flex items-center gap-3">

                                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                                    <Sparkles size={18} />
                                                </div>

                                                <h4 className="font-semibold text-slate-900 dark:text-white">
                                                    Executive Summary
                                                </h4>

                                            </div>

                                            <div className="whitespace-pre-wrap text-sm leading-8 text-slate-700 dark:text-slate-300">
                                                {summary.executive_summary}
                                            </div>

                                        </div>

                                    ) : (

                                        /* EMPTY STATE */

                                        <div className="flex min-h-52 flex-col items-center justify-center text-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                                <FileText size={28} />
                                            </div>

                                            <h4 className="font-semibold text-slate-800 dark:text-white">
                                                No summary generated yet
                                            </h4>

                                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                Choose your preferred summary length and generate an AI-powered overview of your document.
                                            </p>

                                        </div>

                                    )}

                                </div>

                            </div>

                        )}

                        {/* ================================= */}
                        {/* EXTRACT TAB */}
                        {/* ================================= */}

                        {activeTab === "extract" && (

                            <div className="space-y-7">

                                {/* HEADER */}

                                <div className="flex items-center gap-3">

                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400">
                                        <FileSearch size={23} />
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                            Extract Information
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Identify important details and information from your document.
                                        </p>
                                    </div>

                                </div>

                                {/* ACTION */}

                                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-white/[0.07] dark:bg-[#171b25] sm:flex-row sm:items-center">

                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Sparkles size={16} className="text-indigo-500" />

                                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                                Document Analysis
                                            </h3>
                                        </div>

                                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                            Let AI identify and organize the important information.
                                        </p>
                                    </div>

                                    <Button
                                        onClick={handleExtract}
                                        disabled={isExtracting}
                                        className="h-11 rounded-xl bg-indigo-600 px-5 text-white shadow-sm hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isExtracting ? (
                                            <Loader2 size={16} className="mr-2 animate-spin" />
                                        ) : (
                                            <Sparkles size={16} className="mr-2" />
                                        )}

                                        {isExtracting ? "Analyzing..." : "Extract Information"}
                                    </Button>

                                </div>

                                {/* EXTRACTION ERROR */}

                                {extractionError && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
                                        {extractionError}
                                    </div>
                                )}

                                {/* DOCUMENT OVERVIEW */}

                                <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                    <CardContent className="p-5 md:p-6">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                                <FileText size={18} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                                    Document Overview
                                                </h3>

                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    General information about your document
                                                </p>
                                            </div>
                                        </div>

                                        {isExtracting ? (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Analyzing document...
                                            </p>

                                        ) : extraction ? (

                                            <div className="space-y-4">

                                                <span className="inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                                                    {extraction.document_type || "Unknown document type"}
                                                </span>

                                                <div className="space-y-2 text-sm leading-7 text-slate-600 dark:text-slate-300">
                                                    {renderBilingual(extraction.document_description)}
                                                </div>

                                            </div>

                                        ) : (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Your extracted document description will appear here.
                                            </p>

                                        )}

                                    </CardContent>
                                </Card>

                                {/* PEOPLE AND ORGANIZATIONS */}

                                <div className="grid gap-5 md:grid-cols-2">

                                    {/* PEOPLE */}

                                    <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                        <CardContent className="p-5 md:p-6">

                                            <div className="mb-5 flex items-center gap-3">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                                                    <Users size={18} />
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                                        People
                                                    </h3>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        Identified individuals
                                                    </p>
                                                </div>
                                            </div>

                                            {isExtracting ? (

                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    Extracting people...
                                                </p>

                                            ) : extraction && extraction.people.length > 0 ? (

                                                <div className="space-y-3">
                                                    {extraction.people.map((person, index) => (

                                                        <div
                                                            key={index}
                                                            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#171b25]"
                                                        >
                                                            <h4 className="font-semibold text-slate-900 dark:text-white">
                                                                {person.name}
                                                            </h4>

                                                            <div className="mt-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                                                {renderBilingual(person.role)}
                                                            </div>

                                                            <Separator className="my-3 bg-slate-200 dark:bg-white/[0.07]" />

                                                            <div className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                                                                {renderBilingual(person.details)}
                                                            </div>
                                                        </div>

                                                    ))}
                                                </div>

                                            ) : (

                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    {extraction
                                                        ? "No people found in this document."
                                                        : "Extracted people and their roles will appear here."}
                                                </p>

                                            )}

                                        </CardContent>
                                    </Card>

                                    {/* ORGANIZATIONS */}

                                    <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                        <CardContent className="p-5 md:p-6">

                                            <div className="mb-5 flex items-center gap-3">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                                                    <Building2 size={18} />
                                                </div>

                                                <div>
                                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                                        Organizations
                                                    </h3>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                                        Identified organizations
                                                    </p>
                                                </div>
                                            </div>

                                            {isExtracting ? (

                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    Extracting organizations...
                                                </p>

                                            ) : extraction && extraction.organizations.length > 0 ? (

                                                <div className="space-y-3">
                                                    {extraction.organizations.map((organization, index) => (

                                                        <div
                                                            key={index}
                                                            className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#171b25]"
                                                        >
                                                            <h4 className="font-semibold text-slate-900 dark:text-white">
                                                                {organization.name}
                                                            </h4>

                                                            <div className="mt-2 text-sm font-medium text-violet-600 dark:text-violet-400">
                                                                {renderBilingual(organization.type)}
                                                            </div>

                                                            <Separator className="my-3 bg-slate-200 dark:bg-white/[0.07]" />

                                                            <div className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                                                                {renderBilingual(organization.details)}
                                                            </div>
                                                        </div>

                                                    ))}
                                                </div>

                                            ) : (

                                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                                    {extraction
                                                        ? "No organizations found in this document."
                                                        : "Identified organizations will appear here."}
                                                </p>

                                            )}

                                        </CardContent>
                                    </Card>

                                </div>

                                {/* IMPORTANT DATES */}

                                <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                    <CardContent className="p-5 md:p-6">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                                                <CalendarDays size={18} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                                    Important Dates
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    Dates and related events
                                                </p>
                                            </div>
                                        </div>

                                        {isExtracting ? (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Extracting important dates...
                                            </p>

                                        ) : extraction && extraction.important_dates.length > 0 ? (

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {extraction.important_dates.map((time, index) => (

                                                    <div
                                                        key={index}
                                                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#171b25]"
                                                    >
                                                        <h4 className="font-semibold text-slate-900 dark:text-white">
                                                            {time.date}
                                                        </h4>

                                                        <div className="mt-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                                            {renderBilingual(time.event)}
                                                        </div>

                                                        <div className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                            {renderBilingual(time.description)}
                                                        </div>
                                                    </div>

                                                ))}
                                            </div>

                                        ) : (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {extraction
                                                    ? "No important dates found in this document."
                                                    : "Important dates found in the document will appear here."}
                                            </p>

                                        )}

                                    </CardContent>
                                </Card>

                                {/* FINANCIAL INFORMATION */}

                                <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                    <CardContent className="p-5 md:p-6">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                                <Wallet size={18} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                                    Financial Information
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    Extracted amounts and financial details
                                                </p>
                                            </div>
                                        </div>

                                        {isExtracting ? (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Extracting financial information...
                                            </p>

                                        ) : extraction && extraction.financial_information.length > 0 ? (

                                            <div className="grid gap-3 sm:grid-cols-2">
                                                {extraction.financial_information.map((financial, index) => (

                                                    <div
                                                        key={index}
                                                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#171b25]"
                                                    >
                                                        <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                                            {renderBilingual(financial.type)}
                                                        </div>

                                                        <p className="mt-3 text-xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                                                            {financial.currency
                                                                ? `${financial.currency} ${financial.amount}`
                                                                : financial.amount}
                                                        </p>

                                                        <div className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                            {renderBilingual(financial.description)}
                                                        </div>
                                                    </div>

                                                ))}
                                            </div>

                                        ) : (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {extraction
                                                    ? "No financial information found in this document."
                                                    : "Extracted amounts and financial details will appear here."}
                                            </p>

                                        )}

                                    </CardContent>
                                </Card>

                                {/* KEY FACTS */}

                                <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                    <CardContent className="p-5 md:p-6">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                                                <Lightbulb size={18} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                                    Key Facts
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    Important findings from your document
                                                </p>
                                            </div>
                                        </div>

                                        {isExtracting ? (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Extracting key facts...
                                            </p>

                                        ) : extraction && extraction.key_facts.length > 0 ? (

                                            <div className="space-y-3">
                                                {extraction.key_facts.map((item, index) => (

                                                    <div
                                                        key={index}
                                                        className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#171b25]"
                                                    >
                                                        <div className="mb-3 inline-flex rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-400/20 dark:bg-indigo-500/10 dark:text-indigo-300">
                                                            {renderBilingual(item.category)}
                                                        </div>

                                                        <div className="text-sm leading-7 text-slate-700 dark:text-slate-300">
                                                            {renderBilingual(item.fact)}
                                                        </div>
                                                    </div>

                                                ))}
                                            </div>

                                        ) : (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {extraction
                                                    ? "No key facts found in this document."
                                                    : "Important facts and findings will appear here."}
                                            </p>

                                        )}

                                    </CardContent>
                                </Card>

                                {/* DOCUMENT SPECIFIC INFORMATION */}

                                <Card className="rounded-2xl border-slate-200 shadow-none dark:border-white/[0.07] dark:bg-[#10131a]">
                                    <CardContent className="p-5 md:p-6">

                                        <div className="mb-5 flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                                                <FileJson size={18} />
                                            </div>

                                            <div>
                                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                                    Document-Specific Information
                                                </h3>
                                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                                    Additional information based on document type
                                                </p>
                                            </div>
                                        </div>

                                        {isExtracting ? (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                Extracting document-specific information...
                                            </p>

                                        ) : extraction &&
                                            Object.keys(extraction.document_specific_information).length > 0 ? (

                                            <pre className="overflow-x-auto whitespace-pre-wrap wrap-break-word rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700 dark:border-white/[0.06] dark:bg-[#171b25] dark:text-slate-300">
                                                {JSON.stringify(
                                                    extraction.document_specific_information,
                                                    null,
                                                    2
                                                )}
                                            </pre>

                                        ) : (

                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                {extraction
                                                    ? "No additional document-specific information found."
                                                    : "Additional information relevant to this document type will appear here."}
                                            </p>

                                        )}

                                    </CardContent>
                                </Card>

                            </div>

                        )}

                    </CardContent>

                </Card>

                {/* FOOTER */}

                <div className="mt-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

                    <p className="text-xs text-slate-400 dark:text-slate-500">
                        DocuMind AI · Your documents, understood.
                    </p>

                    <p className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                        <Sparkles size={12} className="text-indigo-400" />
                        AI-powered document intelligence
                    </p>

                </div>

            </main>

        </div>
    );
}