"use client"
import { useEffect, useState, useRef } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link";

import {
    ArrowLeft,
    FileText,
    MessageSquare,
    Sparkles,
    FileSearch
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
}

type Tab = "chat" | "summarize" | "extract";


export default function DocumentWorkspace() {

    const params = useParams();
    const router = useRouter();

    const documentId = params.documentId;

    const [document, setDocument] = useState<Document | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState<Tab>("chat");

    const TEST_USER_ID = 9;

    useEffect(() => {

        async function fetchDocument() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `/api/documents?userId=${TEST_USER_ID}`
                );

                if (!response.ok) {
                    throw new Error("Failed to Fetch documents")
                }

                const documents: Document[] = await response.json(); //vvimp line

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
                            <div>
                                <h2 className="text-xl font-bold">
                                    Chat with your document
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Ask questions and get answers based on this document.
                                </p>
                            </div>
                        )}

                        {activeTab === "summarize" && (
                            <div>
                                <h2 className="text-xl font-bold">
                                    Document Summary
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Generate a short, medium, or detailed summary.
                                </p>
                            </div>
                        )}

                        {activeTab === "extract" && (
                            <div>
                                <h2 className="text-xl font-bold">
                                    Extract Information
                                </h2>

                                <p className="mt-2 text-sm text-slate-500">
                                    Extract important information and key details.
                                </p>
                            </div>
                        )}

                    </CardContent>

                </Card>



            </main >

        </div >
    )

} 