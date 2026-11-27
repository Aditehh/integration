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
                        href={"/"}
                        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
                    >
                        <ArrowLeft size={16}>
                            Back to Dashboard
                        </ArrowLeft>
                    </Link>
                </div>
            </header>

        </div>
    )



} 