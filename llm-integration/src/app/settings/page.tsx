import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import ThemeSelector from "@/components/theme-selector";

import {
    ArrowLeft,
    ArrowUpRight,
    UserRound,
    ShieldCheck,
    Mail,
    Settings2,
    FileText,
    FolderOpen,
    LockKeyhole,
    ChevronRight,
    Info,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default async function SettingsPage() {
    const supabase = await createClient();

    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/login");
    }

    const username = user.user_metadata?.username || "User";
    const email = user.email || "No email available";

    const initials = username
        .split(" ")
        .map((part: string) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    return (
        <div className="min-h-screen bg-[#f8f9fc] text-slate-900 transition-colors duration-300 dark:bg-[#0b0d12] dark:text-slate-100">

            <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-10">

                {/* Header */}
                <div className="mb-9">

                    <Link
                        href="/"
                        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <div className="flex items-center justify-between">

                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-400">
                                    Preferences
                                </span>
                            </div>

                            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                                Settings
                            </h1>

                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                Manage your account and customize your workspace.
                            </p>
                        </div>

                        <div className="hidden h-12 w-12 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600 shadow-sm dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400 sm:flex">
                            <Settings2 size={22} />
                        </div>

                    </div>
                </div>


                {/* Account Overview */}
                <Card className="mb-9 overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm transition-colors duration-300 dark:border-slate-800 dark:bg-[#12151d]">

                    <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-400" />

                    <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">

                        <div className="flex items-center gap-4">

                            <Avatar className="h-16 w-16 border-2 border-indigo-100 shadow-sm dark:border-indigo-500/30">
                                <AvatarFallback className="bg-indigo-100 text-xl font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>

                            <div>
                                <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                                    {username}
                                </h2>

                                <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                                    <Mail size={14} />
                                    {email}
                                </p>

                                <Badge className="mt-3 gap-1.5 border border-emerald-200 bg-emerald-50 px-2.5 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/10">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Active Account
                                </Badge>
                            </div>

                        </div>

                        <Link
                            href="/profile"
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10 dark:hover:text-indigo-300"
                        >
                            View Profile
                            <ArrowUpRight size={15} />
                        </Link>

                    </CardContent>
                </Card>


                <div className="space-y-9">


                    {/* Account */}
                    <section>

                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                Account
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Your personal information and account details.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">

                            <Link
                                href="/profile"
                                className="group flex items-center justify-between gap-4 p-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                            >

                                <div className="flex items-center gap-4">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-100 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400 dark:group-hover:bg-indigo-500/20">
                                        <UserRound size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                            Personal Information
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            View your username and account details.
                                        </p>
                                    </div>

                                </div>

                                <ChevronRight size={18} className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-500" />

                            </Link>

                            <Separator className="bg-slate-100 dark:bg-slate-800" />

                            <div className="flex items-center justify-between gap-4 p-5">

                                <div className="flex items-center gap-4">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400">
                                        <Mail size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                            Email Address
                                        </p>

                                        <p className="mt-1 break-all text-xs text-slate-500 dark:text-slate-400">
                                            {email}
                                        </p>
                                    </div>

                                </div>

                                <Badge variant="secondary" className="shrink-0 border border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    Registered
                                </Badge>

                            </div>

                        </Card>

                    </section>


                    {/* Security */}
                    <section>

                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                Security
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Information about your account security.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">

                            <div className="flex items-center justify-between gap-4 p-5">

                                <div className="flex items-center gap-4">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50 text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
                                        <ShieldCheck size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                            Authentication Provider
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                            Your account is managed through Supabase Auth.
                                        </p>
                                    </div>

                                </div>

                                <Badge className="shrink-0 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/10">
                                    Active
                                </Badge>

                            </div>

                            <Separator className="bg-slate-100 dark:bg-slate-800" />

                            <div className="flex items-center gap-4 p-5">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-100 bg-amber-50 text-amber-600 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400">
                                    <LockKeyhole size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        Password Security
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Your password is securely managed by Supabase.
                                    </p>
                                </div>

                            </div>

                        </Card>

                    </section>


                    {/* Workspace */}
                    <section>

                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                Workspace
                            </h2>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Customize your document workspace and application preferences.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#12151d]">

                            {/* My Documents */}
                            <Link
                                href="/"
                                className="group flex items-center gap-4 p-5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                            >

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400">
                                    <FolderOpen size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        My Documents
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Access and manage your uploaded documents.
                                    </p>
                                </div>

                                <ArrowUpRight size={17} className="ml-auto text-slate-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-500" />

                            </Link>

                            <Separator className="bg-slate-100 dark:bg-slate-800" />

                            {/* Appearance */}
                            <ThemeSelector />

                            <Separator className="bg-slate-100 dark:bg-slate-800" />

                            {/* Document Management */}
                            <div className="flex items-center gap-4 p-5">

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-400">
                                    <FileText size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                        Document Management
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                        Manage your uploaded documents and their storage.
                                    </p>
                                </div>

                            </div>

                        </Card>

                    </section>


                    {/* About */}
                    <Card className="overflow-hidden rounded-2xl border-indigo-200/70 bg-gradient-to-br from-indigo-50/80 to-violet-50/50 shadow-none dark:border-indigo-500/20 dark:from-indigo-500/[0.08] dark:to-violet-500/[0.04]">

                        <CardContent className="flex gap-4 p-5">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-200/70 bg-white text-indigo-600 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-400">
                                <Info size={19} />
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    About DocuMind
                                </h3>

                                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                                    DocuMind helps you understand, summarize, and extract information from your documents using AI. Your workspace is associated with your authenticated account.
                                </p>
                            </div>

                        </CardContent>

                    </Card>

                </div>


                {/* Footer */}
                <div className="mt-12 border-t border-slate-200/80 pt-6 text-center dark:border-slate-800">
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                        DocuMind · Account Settings
                    </p>
                </div>

            </div>
        </div>
    );
}