import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    ArrowUpRight,
    UserRound,
    ShieldCheck,
    Mail,
    Settings2,
    FileText,
    FolderOpen,
    Sun,
    LockKeyhole,
    ChevronRight,
    Info,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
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
        <div className="min-h-screen bg-[#f8f9fc]">
            <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 lg:px-10">

                {/* Header */}
                <div className="mb-8">
                    <Link
                        href="/"
                        className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-indigo-600"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                                Settings
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage your account and workspace preferences.
                            </p>
                        </div>

                        <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:flex">
                            <Settings2 size={21} />
                        </div>
                    </div>
                </div>

                {/* Account Overview */}
                <Card className="mb-7 rounded-2xl border-slate-200/80 shadow-sm">
                    <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                            <Avatar className="h-14 w-14">
                                <AvatarFallback className="bg-indigo-100 text-lg font-semibold text-indigo-700">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>

                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    {username}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    {email}
                                </p>

                                <Badge className="mt-2 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                                    Active Account
                                </Badge>
                            </div>
                        </div>

                        <Link
                            href="/profile"
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            View Profile
                            <ArrowUpRight size={15} />
                        </Link>
                    </CardContent>
                </Card>

                <div className="space-y-7">

                    {/* Account Settings */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Account
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Manage your personal account information.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
                            <Link
                                href="/profile"
                                className="flex items-center justify-between gap-4 p-5 transition hover:bg-slate-50"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                        <UserRound size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Personal Information
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            View your username and account details.
                                        </p>
                                    </div>
                                </div>

                                <ChevronRight size={18} className="shrink-0 text-slate-400" />
                            </Link>

                            <Separator />

                            <div className="flex items-center justify-between gap-4 p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                        <Mail size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Email Address
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {email}
                                        </p>
                                    </div>
                                </div>

                                <Badge variant="secondary">
                                    Registered
                                </Badge>
                            </div>
                        </Card>
                    </section>

                    {/* Security */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Security
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Information about your account security.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
                            <div className="flex items-center justify-between gap-4 p-5">
                                <div className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                        <ShieldCheck size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-medium text-slate-800">
                                            Authentication Provider
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Your account is managed through Supabase Auth.
                                        </p>
                                    </div>
                                </div>

                                <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                                    Active
                                </Badge>
                            </div>

                            <Separator />

                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                    <LockKeyhole size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        Password Security
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Your password is securely managed by Supabase.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </section>

                    {/* Workspace */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold text-slate-900">
                                Workspace
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Your document workspace and application preferences.
                            </p>
                        </div>

                        <Card className="overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                    <FolderOpen size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        My Documents
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Access and manage your uploaded documents.
                                    </p>
                                </div>

                                <Link
                                    href="/"
                                    className="ml-auto text-slate-400 transition hover:text-indigo-600"
                                >
                                    <ArrowUpRight size={18} />
                                </Link>
                            </div>

                            <Separator />

                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                    <Sun size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        Appearance
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Current interface appearance.
                                    </p>
                                </div>

                                <Badge variant="secondary" className="ml-auto">
                                    Light
                                </Badge>
                            </div>

                            <Separator />

                            <div className="flex items-center gap-4 p-5">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                                    <FileText size={19} />
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        Document Management
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Manage your uploaded documents and their storage.
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </section>

                    {/* About */}
                    <Card className="rounded-2xl border-indigo-100 bg-indigo-50/50 shadow-none">
                        <CardContent className="flex gap-3 p-5">
                            <Info size={19} className="mt-0.5 shrink-0 text-indigo-600" />

                            <div>
                                <h3 className="text-sm font-semibold text-slate-800">
                                    About DocuMind
                                </h3>

                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    DocuMind helps you understand, summarize, and extract
                                    information from your documents using AI.
                                    Your workspace is associated with your authenticated account.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                </div>

                {/* Footer */}
                <div className="mt-10 border-t border-slate-200 pt-6 text-center">
                    <p className="text-xs text-slate-400">
                        DocuMind · Account Settings
                    </p>
                </div>
            </div>
        </div>
    );
}