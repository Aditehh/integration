"use client";

import { useEffect, useState, useRef } from "react";
import {
    FileText,
    LayoutDashboard,
    FolderOpen,
    Settings,
    Search,
    UploadCloud,
    Plus,
    MoreHorizontal,
    File,
    Clock3,
    MessageSquare,
    Sparkles,
    ArrowUpRight,
    FileSearch,
    PanelLeftClose,
    UserRound,
    LogOut,
    ExternalLink,
    Copy,
    Trash2,
    Bell,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Document = {
    id: number;
    name: string;
    createdAt: string;
    userId: string;
};

const stats = [
    {
        title: "Total Documents",
        value: "24",
        description: "Documents uploaded",
        icon: FileText,
        color: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
        title: "AI Conversations",
        value: "86",
        description: "Questions answered",
        icon: MessageSquare,
        color: "bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400",
    },
    {
        title: "Documents Analyzed",
        value: "18",
        description: "Processed with AI",
        icon: Sparkles,
        color: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
];

export default function DashboardClient({
    userId,
    username,
    email,
}: {
    userId: string;
    username: string;
    email: string;
}) {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [uploading, setUploading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState("");

    const fileInputRef = useRef<HTMLInputElement>(null);

    const router = useRouter();
    const supabase = createClient();

    const handleLogout = async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error("Logout failed:", error);
            return;
        }

        router.replace("/login");
        router.refresh();
    };

    const initials = username
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    useEffect(() => {
        fetchDocuments();
    }, []);

    async function fetchDocuments() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `api/documents?userId=${userId}`
            );

            if (!response.ok) {
                throw new Error("Failed to fetch documents");
            }

            const data = await response.json();
            setDocuments(data);
        } catch (error) {
            console.error(error);
            setError("Unable to load documents.");
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(documentId: number) {
        const confirmed = window.confirm(
            "Move this document to the recycle bin? You can manage deleted documents in Settings."
        );

        if (!confirmed) return;

        try {
            setDeletingId(documentId);

            const response = await fetch(`/api/documents/${documentId}`, {
                method: "DELETE",
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to delete document");
            }

            setDocuments((previous) =>
                previous.filter((document) => document.id !== documentId)
            );

            setUploadMessage("Document moved to the recycle bin.");
        } catch (error) {
            console.error(error);
            setUploadMessage(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setDeletingId(null);
        }
    }

    async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];

        if (!file) return;

        if (file.type !== "application/pdf") {
            setUploadMessage("Please select a PDF file");
            event.target.value = "";
            return;
        }

        try {
            setUploading(true);
            setUploadMessage("");

            const formdata = new FormData();

            formdata.append("file", file);
            formdata.append("userId", String(userId));

            const response = await fetch("api/documents", {
                method: "POST",
                body: formdata,
            });

            const data = await response.json();

            console.log("fetched documents ", data);

            if (!response.ok) {
                throw new Error(data.error || "Upload failed");
            }

            setUploadMessage("File uploaded successfully");

            await fetchDocuments();
        } catch (error) {
            console.error(error);

            setUploadMessage(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setUploading(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    }

    const filteredDocuments = documents.filter((document) =>
        document.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#f8f9fc] text-slate-900 transition-colors dark:bg-[#0b0d12] dark:text-slate-100">

            {/* SIDEBAR */}

            <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-[#10131a]">

                {/* BRAND */}

                <div className="flex h-20 items-center gap-3 px-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
                        <FileSearch size={22} />
                    </div>

                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                            DocuMind
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            AI Document Assistant
                        </p>
                    </div>
                </div>

                <Separator className="bg-slate-200 dark:bg-slate-800" />

                {/* NAVIGATION */}

                <div className="flex-1 px-4 py-6">
                    <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        <Button
                            variant="secondary"
                            className="h-10 w-full justify-start gap-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:hover:bg-indigo-500/15"
                        >
                            <LayoutDashboard size={18} />
                            Dashboard
                        </Button>

                        <Button
                            variant="ghost"
                            onClick={() =>
                                document.getElementById("documents")?.scrollIntoView({
                                    behavior: "smooth",
                                })
                            }
                            className="h-10 w-full justify-start gap-3 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            <FolderOpen size={18} />
                            My Documents
                        </Button>
                    </nav>

                    <p className="mb-4 mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                        Preferences
                    </p>

                    <nav className="space-y-1.5">
                        <Link
                            href="/settings"
                            className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        >
                            <Settings size={18} />
                            Settings
                        </Link>
                    </nav>
                </div>

                {/* SIDEBAR BOTTOM */}

                <div className="p-4">
                    <Card className="overflow-hidden border-indigo-100 bg-gradient-to-br from-indigo-50 to-violet-50/70 shadow-none dark:border-indigo-500/15 dark:from-indigo-500/10 dark:to-violet-500/5">
                        <CardContent className="p-4">
                            <div className="mb-3 flex items-center gap-2 text-indigo-700 dark:text-indigo-400">
                                <Sparkles size={17} />
                                <span className="text-sm font-semibold">
                                    AI Powered
                                </span>
                            </div>

                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                Understand your documents faster with intelligent AI assistance.
                            </p>
                        </CardContent>
                    </Card>

                    <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                        <DropdownMenu>
                            <DropdownMenuTrigger className="flex h-auto w-full items-center justify-start gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800/70">
                                <Avatar>
                                    <AvatarFallback className="bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        {username}
                                    </p>
                                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                                        {email}
                                    </p>
                                </div>

                                <MoreHorizontal
                                    size={19}
                                    className="text-slate-400 dark:text-slate-500"
                                />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                className="w-60 border-slate-200 bg-white dark:border-slate-700 dark:bg-[#171b24]"
                            >
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>
                                        <p className="text-slate-900 dark:text-white">
                                            {username}
                                        </p>
                                        <p className="text-xs font-normal text-muted-foreground">
                                            {email}
                                        </p>
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem>
                                    <Link
                                        href="/profile"
                                        className="flex w-full cursor-pointer items-center py-1"
                                    >
                                        <UserRound className="mr-2 h-4 w-4" />
                                        View Profile
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuItem>
                                    <Link
                                        href="/settings"
                                        className="flex w-full cursor-pointer items-center py-1"
                                    >
                                        <Settings className="mr-2 h-4 w-4" />
                                        Settings
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                    onSelect={handleLogout}
                                    className="flex cursor-pointer items-center gap-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-500/10 dark:focus:text-red-300"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT */}

            <main className="lg:pl-64">

                {/* HEADER */}

                <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-xl md:px-8 dark:border-slate-800 dark:bg-[#10131a]/90">

                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400 lg:hidden">
                            <PanelLeftClose size={19} />
                        </div>

                        <div>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Workspace
                            </p>
                            <h2 className="font-semibold text-slate-900 dark:text-white">
                                Dashboard
                            </h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="relative hidden md:block">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <Input
                                placeholder="Search documents..."
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                className="w-64 border-slate-200 bg-slate-50 pl-10 text-slate-900 placeholder:text-slate-400 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-[#171b24] dark:text-slate-100 dark:placeholder:text-slate-500"
                            />
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                            <Bell size={19} />
                            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-600 ring-2 ring-white dark:ring-[#10131a]" />
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger className="rounded-full outline-none ring-offset-2 ring-offset-white focus-visible:ring-2 focus-visible:ring-indigo-500 dark:ring-offset-[#10131a]">
                                <Avatar className="h-9 w-9">
                                    <AvatarFallback className="bg-indigo-100 font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                className="w-60 border-slate-200 bg-white dark:border-slate-700 dark:bg-[#171b24]"
                            >
                                <DropdownMenuGroup>
                                    <DropdownMenuLabel>
                                        <p className="text-slate-900 dark:text-white">
                                            {username}
                                        </p>
                                        <p className="text-xs font-normal text-muted-foreground">
                                            {email}
                                        </p>
                                    </DropdownMenuLabel>
                                </DropdownMenuGroup>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem>
                                    <Link
                                        href="/profile"
                                        className="flex w-full cursor-pointer items-center py-1"
                                    >
                                        <UserRound className="mr-2 h-4 w-4" />
                                        View Profile
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuItem>
                                    <Link
                                        href="/settings"
                                        className="flex w-full cursor-pointer items-center py-1"
                                    >
                                        <Settings className="mr-2 h-4 w-4" />
                                        Settings
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuSeparator />

                                <DropdownMenuItem
                                    onSelect={handleLogout}
                                    className="flex cursor-pointer items-center gap-2 text-red-600 focus:bg-red-50 focus:text-red-700 dark:text-red-400 dark:focus:bg-red-500/10 dark:focus:text-red-300"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                {/* DASHBOARD BODY */}

                <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-8">

                    {/* WELCOME SECTION */}

                    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-white">
                                Welcome back, {username}
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 md:text-base dark:text-slate-400">
                                Manage your documents and unlock insights with AI.
                            </p>
                        </div>

                        <Button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="gap-2 bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700"
                        >
                            <Plus size={18} />
                            {uploading ? "Uploading" : "Upload Document"}
                        </Button>
                    </section>

                    {/* UPLOAD AREA */}

                    <section>
                        <Card className="overflow-hidden border-2 border-dashed border-indigo-200 bg-indigo-50/30 shadow-none dark:border-indigo-500/30 dark:bg-indigo-500/[0.04]">
                            <CardContent className="flex flex-col items-center justify-center px-5 py-10 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                                    <UploadCloud size={28} />
                                </div>

                                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                                    Upload your documents
                                </h2>

                                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                    Upload your PDF documents and let AI help you summarize,
                                    extract information, and answer your questions.
                                </p>

                                <Button
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className="mt-5 gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
                                >
                                    <Plus size={17} />
                                    {uploading ? "Uploading..." : "Choose Files"}
                                </Button>

                                <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
                                    PDF documents only
                                </p>
                            </CardContent>
                        </Card>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf,.pdf"
                            className="hidden"
                            onChange={handleUpload}
                        />

                        {uploadMessage && (
                            <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-400">
                                {uploadMessage}
                            </p>
                        )}
                    </section>

                    {/* STATISTICS */}

                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <Card
                                    key={stat.title}
                                    className="rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]"
                                >
                                    <CardContent className="flex items-center justify-between p-5">
                                        <div>
                                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                                                {stat.title}
                                            </p>

                                            <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                                {documents.length}
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                {stat.description}
                                            </p>
                                        </div>

                                        <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.color}`}>
                                            <Icon size={23} />
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </section>

                    {/* RECENT DOCUMENTS */}

                    <section id="documents">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Recent Documents
                                </h2>

                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Your recently uploaded documents.
                                </p>
                            </div>

                            <Button
                                variant="ghost"
                                onClick={() =>
                                    document.getElementById("documents")?.scrollIntoView({
                                        behavior: "smooth",
                                    })
                                }
                                className="gap-2 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700 dark:text-indigo-400 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
                            >
                                View all
                                <ArrowUpRight size={16} />
                            </Button>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {loading ? (
                                    <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                        Loading documents...
                                    </p>
                                ) : error ? (
                                    <p className="p-8 text-center text-sm text-red-500">
                                        {error}
                                    </p>
                                ) : documents.length === 0 ? (
                                    <div className="p-10 text-center">
                                        <FileText
                                            className="mx-auto mb-3 text-slate-400 dark:text-slate-500"
                                            size={32}
                                        />

                                        <h3 className="font-semibold text-slate-700 dark:text-slate-200">
                                            No documents yet
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Upload your first PDF to get started.
                                        </p>
                                    </div>
                                ) : filteredDocuments.length === 0 ? (
                                    <div className="p-10 text-center">
                                        <Search
                                            className="mx-auto mb-3 text-slate-400 dark:text-slate-500"
                                            size={32}
                                        />

                                        <h3 className="font-semibold text-slate-700 dark:text-slate-200">
                                            No matching documents
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Try searching with a different filename.
                                        </p>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="mt-4 border-slate-200 dark:border-slate-700 dark:bg-transparent dark:hover:bg-slate-800"
                                            onClick={() => setSearchQuery("")}
                                        >
                                            Clear Search
                                        </Button>
                                    </div>
                                ) : (
                                    filteredDocuments.map((document) => (
                                        <div
                                            key={document.id}
                                            className="flex flex-col gap-4 p-4 transition-colors hover:bg-slate-50 sm:flex-row sm:justify-between md:px-6 dark:hover:bg-slate-800/40"
                                        >
                                            <div className="flex min-w-0 items-center gap-4">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                    <File size={22} />
                                                </div>

                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/documents/${document.id}`}
                                                        className="truncate text-sm font-semibold text-slate-800 transition hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
                                                    >
                                                        {document.name}
                                                    </Link>

                                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
                                                        <span className="flex items-center gap-1">
                                                            <Clock3 size={12} />
                                                            {new Date(document.createdAt).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                <Badge
                                                    variant="secondary"
                                                    className="border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-50 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/10"
                                                >
                                                    PDF
                                                </Badge>

                                                <DropdownMenu>
                                                    <DropdownMenuTrigger
                                                        disabled={deletingId === document.id}
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                    >
                                                        <MoreHorizontal className="h-4 w-4" />
                                                    </DropdownMenuTrigger>

                                                    <DropdownMenuContent
                                                        align="end"
                                                        className="border-slate-200 bg-white dark:border-slate-700 dark:bg-[#171b24]"
                                                    >
                                                        <DropdownMenuItem
                                                            onSelect={() =>
                                                                router.push(`/documents/${document.id}`)
                                                            }
                                                        >
                                                            <ExternalLink className="mr-2 h-4 w-4" />
                                                            Open Document
                                                        </DropdownMenuItem>

                                                        <DropdownMenuItem
                                                            onSelect={() => {
                                                                navigator.clipboard.writeText(document.name);
                                                            }}
                                                        >
                                                            <Copy className="mr-2 h-4 w-4" />
                                                            Copy Filename
                                                        </DropdownMenuItem>

                                                        <DropdownMenuSeparator />

                                                        <DropdownMenuItem
                                                            onSelect={() => handleDelete(document.id)}
                                                            className="text-red-600 focus:bg-red-50 focus:text-red-600 dark:text-red-400 dark:focus:bg-red-500/10 dark:focus:text-red-300"
                                                        >
                                                            <Trash2 className="mr-2 h-4 w-4" />
                                                            Move to Recycle Bin
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </Card>
                    </section>

                    {/* BOTTOM INFORMATION */}

                    <section className="grid gap-4 md:grid-cols-2">
                        <Card className="rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">
                            <CardContent className="flex items-start gap-4 p-5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                                    <Sparkles size={22} />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        Intelligent Summarization
                                    </h3>

                                    <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                        Generate short, medium, and detailed summaries of your
                                        uploaded documents.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">
                            <CardContent className="flex items-start gap-4 p-5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <FileSearch size={22} />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white">
                                        Smart Information Extraction
                                    </h3>

                                    <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                                        Extract important dates, financial information,
                                        organizations, and other key details.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </section>

                    {/* FOOTER */}

                    <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400 dark:border-slate-800 dark:text-slate-500">
                        DocuMind · AI-powered document understanding
                    </footer>
                </div>
            </main>
        </div>
    );
}