"use client"
import { useEffect, useState, useRef } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link";
import type { ExtractionFields } from "@/types/extraction";


import {
    ArrowLeft,
    FileText,
    MessageSquare,
    Sparkles,
    FileSearch,
    Send,
    Divide,
    ArrowUpRight,
    Loader2
} from "lucide-react";



import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Conversations } from "openai/resources/index.mjs";
import { matchesGlob } from "path";

type Document = {
    id: number;
    name: string;
    content: string;
    userId: number;
    createdAt: string;
}

type Conversation = {
    id: number;
    documentId: number;
    userId: number;
}



type Tab = "chat" | "summarize" | "extract";

type Message = {
    role: "user" | "assistant";
    content: string;
}

type ChatResponse = {
    answer: string | null;
}

type SummaryLength = "short" | "medium" | "detailed"

type YourSummaryType = {
    executive_summary: string;

}



export default function DocumentWorkspace() {

    const params = useParams();
    const router = useRouter();

    const documentId = params.documentId;

    const [document, setDocument] = useState<Document | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState<Tab>("chat");

    const [activeConversationId, setActiveConversationId] = useState<Number | null>(null)

    const [message, setMessage] = useState("")
    const [messages, setMessages] = useState<Message[]>([])
    const [isSending, setIsSending] = useState(false);

    const [selectedLength, setSelectedLength] = useState<SummaryLength>("short");
    const [isEmpty, setIsEmpty] = useState(true);
    const [isdocumentLoading, setIsdocumentLoading] = useState(true);
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    const [summary, setSummary] = useState<YourSummaryType | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const [extraction, setExtraction] = useState<ExtractionFields | null>(null)
    const [isExtracting, setIsExtracting] = useState(false);
    const [extractionError, setExtractionError] = useState("")

    const TEST_USER_ID = 9;

    console.log(message)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({
            behavior: "smooth",
        })
    }, [messages, isSending])


    useEffect(() => {

        async function fetchConversationId() {
            try {
                const response = await fetch(
                    "/api/conversations", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        documentId: Number(documentId),
                        userId: TEST_USER_ID
                    })
                }
                );

                if (!response.ok) {
                    throw new Error("Failed to get the conversation")
                }

                const conversations: Conversation = await response.json();

                const newConversationId = conversations.id;

                if (!newConversationId) {
                    throw new Error("Conversation cannot be created")
                }

                setActiveConversationId(newConversationId)

            } catch (error) {
                console.error(error);
                setError(
                    error instanceof Error
                        ? error.message
                        : "Something Went wrong"
                )

            }
        }

        fetchConversationId();

    }, [documentId])


    async function handleExtract() {
        try {
            setIsExtracting(true);
            setExtractionError("");
            setError("");
            if (!document) {
                throw new Error("Document unavailable")
            }
            const response = await fetch("/api/documents/extract", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    documentId: document.id
                })
            })
            if (!response.ok) {
                throw new Error("Cannot fetch Extraction")
            }
            const data: ExtractionFields = await response.json();

            setExtraction(data)

        } catch (error) {
            console.error(error);
            setExtractionError(
                error instanceof Error
                    ? error.message
                    : "Something Went wrong"
            )
        } finally {
            setIsExtracting(false)
        }
    }


    async function handleSendMessage() {
        const userMessage = message.trim();

        if (!userMessage || !activeConversationId || isSending) {
            return;
        }

        try {
            setError("")
            setIsSending(true)

            // chat ma user ko message send garni

            setMessages((prev) => [
                ...prev,
                {
                    role: "user",
                    content: userMessage
                }
            ])

            setMessage("");

            const response = await fetch(
                "/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    conversationId: Number(activeConversationId),
                    message: userMessage
                })
            }
            )
            if (!response.ok) {
                throw new Error("Cannot access the chat")
            }
            const answerMessage: ChatResponse = await response.json();

            setMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    content: answerMessage.answer ?? ""
                }
            ])

        } catch (error) {
            console.error(error);
            setError(
                error instanceof Error
                    ? error.message
                    : "Something Went wrong"
            )

        } finally {
            setIsSending(false)
        }
    }
    // handleSendMessage();

    async function handleGenerateSummary() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `/api/documents/summarize`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    documentId: document?.id,
                    summaryLength: selectedLength,
                })

            })

            if (!response.ok) {
                throw new Error("Cannot Fetch the summary")
            }

            const data = await response.json();

            setSummary(data);
        } catch (error) {
            console.error(error);
            setError(
                error instanceof Error
                    ? error.message
                    : "Something Went wrong"
            )

        } finally {
            setLoading(false)
        }
    }


    useEffect(() => {

        async function fetchDocument() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `/api/documents?userId=${TEST_USER_ID}`//here
                );
                console.log("response is ",response)
                if (!response.ok) {
                    throw new Error("Failed to Fetch documents")
                }

                const documents: Document[] = await response.json(); //vvimp line

                // if(documents.length <=0) {
                //     throw new Error("No docuements found")
                // }

                const selectedDocument = documents.find( //these also vvimp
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
                        : "something went wrong"
                );
            } finally {
                setLoading(false);
            }
        }
        fetchDocument();
    }, [documentId])


    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-slate-500">Loading document...</p>
            </div>
        );
    }

    if (error || !document) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4">
                <p className="text-red-500">
                    {error || "Document not found"}
                </p>

                <Button onClick={() => router.push("/")}>
                    Return to Dashboard
                </Button>
            </div>
        )
    }

    const tabs = [
        {
            id: "chat" as Tab,
            label: "chat",
            icon: MessageSquare,
        },
        {
            id: "summarize" as Tab,
            label: "Summarize",
            icon: Sparkles
        },
        {
            id: "extract" as Tab,
            label: "Extract Information",
            icon: FileSearch
        }
    ];




    return (
        <div className="min-h-screen bg-[#f8f9fc] text-slate-900">



            <header className="border-b border-slate-200 bg-white px-5 py-5 md:px-8">

                <div className="mx-auto max-w-7xl">

                    <Link
                        href="/"
                        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <div className="flex items-center gap-4">

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                            <FileText size={25} />
                        </div>

                        <div>
                            <h1 className="text-xl font-bold md:text-2xl">
                                {document.name}
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Uploaded on{" "}
                                {new Date(document.createdAt).toLocaleDateString()}
                            </p>
                        </div>

                    </div>

                </div>

            </header>

            <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">

                <div className="flex flex-wrap gap-2 border-b border-slate-200">

                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${activeTab === tab.id
                                    ? "border-indigo-600 text-indigo-700"
                                    : "border-transparent text-slate-500 hover:text-slate-800"
                                    }`}
                            >
                                <Icon size={17} />
                                {tab.label}


                            </button>
                        )
                    })}


                </div>

                <Card className="mt-6 min-h-125 border-slate-200 shadow-sm">

                    <CardContent className="p-6 md:p-8">

                        {activeTab === "chat" && (
                            <div className="flex h-150 flex-col">

                                {/* CHAT HEADER */}

                                <div className="flex items-center gap-3 border-b border-slate-200 pb-5">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                                        <Sparkles size={22} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-900">
                                            DocuMind AI Assistant
                                        </h2>

                                        <p className="text-sm text-slate-500">
                                            Ask anything about your document
                                        </p>
                                    </div>

                                    <div className="ml-auto">
                                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                            Document Connected
                                        </span>
                                    </div>

                                </div>


                                {/* CONVERSATION AREA */}


                                <div className="flex flex-1 flex-col overflow-y-auto px-2 py-6 sm:px-4">

                                    {messages.length === 0 ? (
                                        <div className="flex flex-1 flex-col items-center justify-center py-8">

                                            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                                                <MessageSquare size={30} />
                                            </div>

                                            <h3 className="text-xl font-semibold tracking-tight text-slate-800">
                                                Start a conversation
                                            </h3>

                                            <p className="mt-2 max-w-md text-center text-sm leading-relaxed text-slate-500">
                                                Ask questions about {document.name}. I'll help you understand
                                                its contents and find important information.
                                            </p>

                                            <div className="mt-8 grid w-full max-w-xl gap-3 sm:grid-cols-2">

                                                {[
                                                    "What is this document about?",
                                                    "What are the key points?",
                                                    "Are there any important dates?",
                                                    "Explain this document simply."
                                                ].map((question, index) => (
                                                    <button
                                                        key={index}
                                                        className="group rounded-xl border border-slate-200 bg-white p-4 text-left text-sm font-medium text-slate-600 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 hover:shadow-md"
                                                    >
                                                        <div className="flex items-center justify-between gap-3">
                                                            <span>{question}</span>
                                                            <ArrowUpRight
                                                                size={16}
                                                                className="shrink-0 text-slate-400 transition-colors group-hover:text-indigo-600"
                                                            />
                                                        </div>
                                                    </button>
                                                ))}

                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex w-full flex-col gap-6">

                                            {messages.map((msg, index) => (
                                                <div
                                                    key={index}
                                                    className={`flex w-full ${msg.role === "user"
                                                        ? "justify-end"
                                                        : "justify-start"
                                                        }`}
                                                >
                                                    {msg.role === "assistant" && (
                                                        <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                                            <Sparkles size={18} />
                                                        </div>
                                                    )}

                                                    <div
                                                        className={`max-w-[85%] whitespace-pre-wrap wrap-break-word rounded-2xl px-4 py-3 text-sm leading-7 shadow-sm sm:max-w-[75%] ${msg.role === "user"
                                                            ? "rounded-br-md bg-indigo-600 text-white"
                                                            : "rounded-bl-md border border-slate-200 bg-white text-slate-700"
                                                            }`}
                                                    >
                                                        {msg.content}
                                                    </div>
                                                </div>
                                            ))}

                                            {/* AI LOADING INDICATOR */}

                                            {isSending && (
                                                <div className="flex w-full justify-start">

                                                    <div className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                                        <Sparkles size={18} />
                                                    </div>

                                                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-5 py-4 shadow-sm">

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400"></span>

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:150ms]"></span>

                                                        <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:300ms]"></span>

                                                    </div>
                                                </div>
                                            )}

                                            <div ref={messagesEndRef} />

                                        </div>
                                    )}

                                </div>

                                {/* MESSAGE INPUT */}

                                <div className="border-t border-slate-200 pt-5">

                                    <div className="group flex items-end gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-2 shadow-sm transition-all duration-200 focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-50">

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
                                            }
                                            }
                                            className="max-h-32 min-h-12 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-slate-700 outline-none placeholder:text-slate-400"
                                        />

                                        <Button
                                            onClick={() => handleSendMessage()}
                                            className="h-11 w-11 shrink-0 rounded-xl bg-indigo-600 p-0 text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-md active:translate-y-0"
                                        >
                                            <Send size={18} />
                                        </Button>

                                    </div>

                                    <div className="mt-3 flex items-center justify-center gap-2">
                                        <Sparkles size={13} className="text-indigo-400" />

                                        <p className="text-xs text-slate-400">
                                            Powered by DocuMind AI · AI can make mistakes. Verify important information.
                                        </p>
                                    </div>



                                </div>

                            </div>
                        )}


                        {activeTab === "summarize" && (
                            <div className="space-y-6">

                                {/* HEADER */}

                                <div>
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                                            <Sparkles size={22} />
                                        </div>

                                        <div>
                                            <h2 className="text-xl font-bold">
                                                Document Summary
                                            </h2>
                                            <p className="text-sm text-slate-500">
                                                Get a clear overview of your document using AI.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* SUMMARY CONTROLS */}

                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

                                    <h3 className="mb-3 text-sm font-semibold text-slate-800">
                                        Choose summary length
                                    </h3>

                                    <div className="grid gap-3 sm:grid-cols-3">

                                        <div className="grid gap-3 sm:grid-cols-3">

                                            <Button
                                                type="button"
                                                variant="outline"
                                                aria-pressed={selectedLength === "short"}
                                                onClick={() => setSelectedLength("short")}
                                                className={`h-auto flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${selectedLength === "short"
                                                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100"
                                                    : "border-slate-200 bg-white hover:border-indigo-300"
                                                    }`}
                                            >
                                                <p className="font-semibold text-slate-800">Short</p>
                                                <p className="mt-1 whitespace-normal text-xs text-slate-500">
                                                    A quick overview of the document.
                                                </p>
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                aria-pressed={selectedLength === "medium"}
                                                onClick={() => setSelectedLength("medium")}
                                                className={`h-auto flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${selectedLength === "medium"
                                                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100"
                                                    : "border-slate-200 bg-white hover:border-indigo-300"
                                                    }`}
                                            >
                                                <p className="font-semibold text-slate-800">Medium</p>
                                                <p className="mt-1 whitespace-normal text-xs text-slate-500">
                                                    Important points with useful context.
                                                </p>
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                aria-pressed={selectedLength === "detailed"}
                                                onClick={() => setSelectedLength("detailed")}
                                                className={`h-auto flex-col items-start rounded-xl border-2 p-4 text-left transition-all ${selectedLength === "detailed"
                                                    ? "border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100"
                                                    : "border-slate-200 bg-white hover:border-indigo-300"
                                                    }`}
                                            >
                                                <p className="font-semibold text-slate-800">Detailed</p>
                                                <p className="mt-1 whitespace-normal text-xs text-slate-500">
                                                    A comprehensive document breakdown.
                                                </p>
                                            </Button>

                                        </div>

                                    </div>

                                    <Button
                                        type="button"
                                        onClick={handleGenerateSummary}
                                        disabled={isSummaryLoading}
                                        className="mt-5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60"
                                    >
                                        <Sparkles size={16} className="mr-2" />
                                        {isSummaryLoading ? "Generating..." : "Generate Summary"}
                                    </Button>

                                </div>

                                {/* SUMMARY RESULT */}

                                <div className="min-h-70 rounded-xl border border-slate-200 bg-white p-6">
                                    {/* {loading ? (
                                        <div>
                                            Loading
                                        </div>
                                    ) : summary ? (
                                        <div>
                                            <pre>{JSON.stringify(summary.executive_summary, null, 2)}</pre>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mb-5 flex items-center justify-between">
                                                <h3 className="font-semibold text-slate-800">
                                                    Generated Summary
                                                </h3>
                                            </div>

                                            <div className="flex min-h-47.5 flex-col items-center justify-center text-center">

                                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                                    <FileText size={26} />
                                                </div>

                                                <h4 className="font-medium text-slate-700">
                                                    No summary generated yet
                                                </h4>

                                                <p className="mt-2 max-w-sm text-sm text-slate-500">
                                                    Choose your preferred summary length and click
                                                    Generate Summary to get started.
                                                </p>

                                            </div>
                                        </>
                                    )} */}

                                    <div className="mb-6 flex items-center justify-between">
                                        <div>
                                            <h3 className="text-lg font-semibold text-slate-800">
                                                Generated Summary
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                AI-generated insights from your document.
                                            </p>
                                        </div>

                                        {summary && !loading && (
                                            <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                Completed
                                            </span>
                                        )}
                                    </div>

                                    {/* LOADING STATE */}
                                    {loading ? (
                                        <div className="flex min-h-52 flex-col items-center justify-center text-center">

                                            <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                                                <div className="absolute h-14 w-14 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                                                <Sparkles size={22} className="text-indigo-600" />
                                            </div>

                                            <h4 className="font-semibold text-slate-800">
                                                Generating your summary...
                                            </h4>

                                            <p className="mt-2 max-w-sm text-sm text-slate-500">
                                                DocuMind AI is analyzing your document and extracting its important information.
                                            </p>

                                            <div className="mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-slate-100">
                                                <div className="h-full w-1/2 animate-pulse rounded-full bg-indigo-600" />
                                            </div>

                                            <p className="mt-3 text-xs text-slate-400">
                                                This may take a few moments.
                                            </p>

                                        </div>

                                    ) : summary ? (

                                        /* GENERATED SUMMARY */
                                        <div className="rounded-xl bg-slate-50 p-5">

                                            <div className="mb-4 flex items-center gap-2">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                                                    <Sparkles size={17} />
                                                </div>

                                                <h4 className="font-semibold text-slate-800">
                                                    Executive Summary
                                                </h4>
                                            </div>

                                            <div className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                                                {summary.executive_summary}
                                            </div>

                                        </div>

                                    ) : (

                                        /* EMPTY STATE */
                                        <div className="flex min-h-52 flex-col items-center justify-center text-center">

                                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                                                <FileText size={28} />
                                            </div>

                                            <h4 className="font-semibold text-slate-800">
                                                No summary generated yet
                                            </h4>

                                            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                                                Choose your preferred summary length and click
                                                Generate Summary to get an AI-powered overview of your document.
                                            </p>

                                        </div>
                                    )}
                                </div>

                            </div>
                        )}




                        {activeTab === "extract" && (
                            <div className="space-y-6">

                                {/* HEADER */}

                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                                        <FileSearch size={22} />
                                    </div>

                                    <div>
                                        <h2 className="text-xl font-bold">
                                            Extract Information
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            Identify important details and information from your document.
                                        </p>
                                    </div>
                                </div>

                                {/* ACTION */}

                                <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            Document Analysis
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Let AI identify and organize the important information.
                                        </p>
                                    </div>

                                    <Button
                                        onClick={handleExtract}
                                        disabled={isExtracting}
                                        className="bg-indigo-600 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {/* <Sparkles size={16} className="mr-2" /> */}
                                        {isExtracting ? (
                                            <Loader2 size={16} className="mr-2 animate-spin" />
                                        ) : (
                                            <Sparkles size={16} className="mr-2" />
                                        )}
                                    </Button>
                                </div>

                                {/* EXTRACTION RESULTS */}
                                <div className="space-y-5">

                                    {/* EXTRACTION ERROR */}

                                    {extractionError && (
                                        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                            {extractionError}
                                        </div>
                                    )}

                                    {/* DOCUMENT OVERVIEW */}

                                    <Card>
                                        <CardContent className="p-5">
                                            <h3 className="mb-3 font-semibold text-slate-800">
                                                Document Overview
                                            </h3>

                                            {isExtracting ? (
                                                <p className="text-sm text-slate-500">
                                                    Analyzing document...
                                                </p>
                                            ) : extraction ? (
                                                <>
                                                    <div className="mb-3">
                                                        <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700">
                                                            {extraction.document_type || "Unknown document type"}
                                                        </span>
                                                    </div>

                                                    <p className="text-sm leading-relaxed text-slate-600">
                                                        {extraction.document_description.en || "No description available."}
                                                        {extraction.document_description.ne || "No description available."}
                                                    </p>
                                                </>
                                            ) : (
                                                <p className="text-sm text-slate-500">
                                                    Your extracted document description will appear here.
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>


                                    {/* PEOPLE AND ORGANIZATIONS */}

                                    <div className="grid gap-5 md:grid-cols-2">

                                        {/* PEOPLE */}

                                        <Card>
                                            <CardContent className="p-5">
                                                <h3 className="mb-3 font-semibold text-slate-800">
                                                    People
                                                </h3>

                                                {isExtracting ? (
                                                    <p className="text-sm text-slate-500">
                                                        Extracting people...
                                                    </p>
                                                ) : extraction && extraction.people.length > 0 ? (
                                                    <div className="space-y-4">
                                                        {extraction.people.map((person, index) => (
                                                            <div
                                                                key={index}
                                                                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                                                            >
                                                                <h4 className="font-semibold text-slate-800">
                                                                    {person.name}
                                                                </h4>

                                                                <p className="text-sm text-indigo-600">
                                                                    {person.name}
                                                                </p>

                                                                <p className="mt-2 text-sm text-slate-500">
                                                                    <div>
                                                                        <h3>{person.details.en}</h3>
                                                                        <h3>{person.details.ne}</h3>
                                                                    </div>
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-slate-500">
                                                        {extraction
                                                            ? "No people found in this document."
                                                            : "Extracted people and their roles will appear here."}
                                                    </p>
                                                )}
                                            </CardContent>
                                        </Card>


                                        {/* ORGANIZATIONS */}

                                        <Card>
                                            <CardContent className="p-5">
                                                <h3 className="mb-3 font-semibold text-slate-800">
                                                    Organizations
                                                </h3>

                                                {isExtracting ? (
                                                    <p className="text-sm text-slate-500">
                                                        Extracting organizations...
                                                    </p>
                                                ) : extraction && extraction.organizations.length > 0 ? (
                                                    <div className="space-y-4">
                                                        {extraction.organizations.map((organization, index) => (
                                                            <div
                                                                key={index}
                                                                className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                                                            >
                                                                <h4 className="font-semibold text-slate-800">
                                                                    {organization.name}
                                                                </h4>

                                                                <p className="text-sm text-indigo-600">
                                                                    <h3>{organization.details.en}</h3>
                                                                    <h3>{organization.details.ne}</h3>

                                                                </p>

                                                                <p className="mt-2 text-sm text-slate-500">
                                                                    <h3>{organization.type.en}</h3>
                                                                    <h3>{organization.type.ne}</h3>
                                                                </p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-sm text-slate-500">
                                                        {extraction
                                                            ? "No organizations found in this document."
                                                            : "Identified organizations will appear here."}
                                                    </p>
                                                )}
                                            </CardContent>
                                        </Card>

                                    </div>


                                    {/* IMPORTANT DATES */}

                                    <Card>
                                        <CardContent className="p-5">
                                            <h3 className="mb-3 font-semibold text-slate-800">
                                                Important Dates
                                            </h3>

                                            {isExtracting ? (
                                                <p className="text-sm text-slate-500">
                                                    Extracting important dates...
                                                </p>
                                            ) : extraction && extraction.important_dates.length > 0 ? (
                                                <div className="space-y-4">
                                                    {extraction.important_dates.map((time, index) => (
                                                        <div
                                                            key={index}
                                                            className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                                                        >
                                                            <h4 className="font-semibold text-slate-800">
                                                                {time.date}
                                                            </h4>

                                                            <p className="text-sm text-indigo-600">
                                                                {time.event.en}
                                                                {time.event.ne}
                                                            </p>

                                                            <p className="mt-2 text-sm text-slate-500">
                                                                {time.description.en}
                                                                {time.description.ne}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-500">
                                                    {extraction
                                                        ? "No important dates found in this document."
                                                        : "Important dates found in the document will appear here."}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>


                                    {/* FINANCIAL INFORMATION */}

                                    <Card>
                                        <CardContent className="p-5">
                                            <h3 className="mb-3 font-semibold text-slate-800">
                                                Financial Information
                                            </h3>

                                            {isExtracting ? (
                                                <p className="text-sm text-slate-500">
                                                    Extracting financial information...
                                                </p>
                                            ) : extraction && extraction.financial_information.length > 0 ? (
                                                <div className="grid gap-4 sm:grid-cols-2">
                                                    {extraction.financial_information.map((financial, index) => (
                                                        <div
                                                            key={index}
                                                            className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                                                        >
                                                            <h4 className="font-semibold text-slate-800">
                                                                {financial.type.en}, {financial.type.ne}
                                                            </h4>

                                                            <p className="mt-2 text-xl font-bold text-indigo-700">
                                                                {financial.currency
                                                                    ? `${financial.currency} ${financial.amount}`
                                                                    : financial.amount}
                                                            </p>

                                                            <p className="mt-2 text-sm text-slate-500">
                                                                {financial.description.en}
                                                                {financial.description.ne}

                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-500">
                                                    {extraction
                                                        ? "No financial information found in this document."
                                                        : "Extracted amounts and financial details will appear here."}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>


                                    {/* KEY FACTS */}

                                    <Card>
                                        <CardContent className="p-5">
                                            <h3 className="mb-3 font-semibold text-slate-800">
                                                Key Facts
                                            </h3>

                                            {isExtracting ? (
                                                <p className="text-sm text-slate-500">
                                                    Extracting key facts...
                                                </p>
                                            ) : extraction && extraction.key_facts.length > 0 ? (
                                                <div className="space-y-3">
                                                    {extraction.key_facts.map((item, index) => (
                                                        <div
                                                            key={index}
                                                            className="rounded-lg border border-slate-100 bg-slate-50 p-4"
                                                        >
                                                            <span className="mb-2 inline-block rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium text-indigo-700">
                                                                {item.category.en}
                                                                {item.category.ne}
                                                            </span>

                                                            <p className="text-sm leading-relaxed text-slate-700">
                                                            </p>
                                                            {item.fact.en}
                                                            {item.fact.ne}
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-sm text-slate-500">
                                                    {extraction
                                                        ? "No key facts found in this document."
                                                        : "Important facts and findings will appear here."}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>


                                    {/* DOCUMENT SPECIFIC INFORMATION */}

                                    <Card>
                                        <CardContent className="p-5">
                                            <h3 className="mb-3 font-semibold text-slate-800">
                                                Document-Specific Information
                                            </h3>

                                            {isExtracting ? (
                                                <p className="text-sm text-slate-500">
                                                    Extracting document-specific information...
                                                </p>
                                            ) : extraction &&
                                                Object.keys(extraction.document_specific_information).length > 0 ? (
                                                <pre className="overflow-x-auto whitespace-pre-wrap wrap-break-word rounded-lg border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                                                    {JSON.stringify(
                                                        extraction.document_specific_information,
                                                        null,
                                                        2
                                                    )}
                                                </pre>
                                            ) : (
                                                <p className="text-sm text-slate-500">
                                                    {extraction
                                                        ? "No additional document-specific information found."
                                                        : "Additional information relevant to this document type will appear here."}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>

                                </div>

                            </div>
                        )}

                    </CardContent>

                </Card>



            </main >

        </div >
    )

} 