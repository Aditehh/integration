import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

import {
    ArrowLeft,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Fingerprint,
    Mail,
    ShieldCheck,
    UserRound,
    UserCircle2,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default async function ProfilePage() {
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

    const createdAt = user.created_at
        ? new Date(user.created_at).toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
          })
        : "Unavailable";

    return (
        <div className="min-h-screen bg-[#f8f9fc]">
            <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 lg:px-10">

                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <Link
                            href="/"
                            className="mb-5 inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-indigo-600"
                        >
                            <ArrowLeft size={16} />
                            Back to Dashboard
                        </Link>

                        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                            My Profile
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage your personal information and account details.
                        </p>
                    </div>

                    <div className="hidden h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:flex">
                        <UserRound size={21} />
                    </div>
                </div>

                {/* Profile Overview */}
                <Card className="mb-7 overflow-hidden rounded-2xl border-slate-200/80 shadow-sm">
                    <div className="h-32 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />

                    <CardContent className="relative px-6 pb-7 sm:px-8">
                        <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                                <Avatar className="h-24 w-24 border-4 border-white shadow-md">
                                    <AvatarFallback className="bg-indigo-100 text-2xl font-semibold text-indigo-700">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>

                                <div className="pb-1">
                                    <h2 className="text-xl font-semibold text-slate-900">
                                        {username}
                                    </h2>

                                    <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                                        <Mail size={14} />
                                        {email}
                                    </p>
                                </div>
                            </div>

                            <Badge className="w-fit gap-1.5 border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-700 hover:bg-emerald-50">
                                <CheckCircle2 size={14} />
                                Active Account
                            </Badge>
                        </div>

                        <Separator className="my-7" />

                        <div className="grid gap-6 sm:grid-cols-3">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Account Type
                                </p>
                                <p className="mt-2 text-sm font-medium text-slate-800">
                                    Personal Account
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Member Since
                                </p>
                                <p className="mt-2 text-sm font-medium text-slate-800">
                                    {createdAt}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                    Authentication
                                </p>
                                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-800">
                                    <ShieldCheck size={16} className="text-emerald-600" />
                                    Supabase Auth
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Main Content */}
                <div className="grid gap-7 lg:grid-cols-3">

                    {/* Personal Information */}
                    <div className="space-y-7 lg:col-span-2">
                        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                            <CardHeader className="pb-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                        <UserCircle2 size={20} />
                                    </div>

                                    <div>
                                        <CardTitle className="text-base">
                                            Personal Information
                                        </CardTitle>
                                        <CardDescription className="mt-1">
                                            Your basic account information.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <div className="space-y-5">
                                    <div>
                                        <p className="mb-2 text-sm font-medium text-slate-500">
                                            Username
                                        </p>

                                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                            <UserRound size={17} className="text-slate-400" />
                                            <span className="text-sm font-medium text-slate-800">
                                                {username}
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="mb-2 text-sm font-medium text-slate-500">
                                            Email Address
                                        </p>

                                        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                                            <Mail size={17} className="text-slate-400" />
                                            <span className="break-all text-sm font-medium text-slate-800">
                                                {email}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-xs leading-relaxed text-slate-400">
                                        These details are associated with your authenticated account.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Account Information */}
                        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                                        <Fingerprint size={20} />
                                    </div>

                                    <div>
                                        <CardTitle className="text-base">
                                            Account Information
                                        </CardTitle>
                                        <CardDescription className="mt-1">
                                            Details about your DocuMind account.
                                        </CardDescription>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <CalendarDays size={17} className="text-slate-400" />
                                            <span className="text-sm text-slate-600">
                                                Account Created
                                            </span>
                                        </div>

                                        <span className="text-sm font-medium text-slate-800">
                                            {createdAt}
                                        </span>
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <ShieldCheck size={17} className="text-slate-400" />
                                            <span className="text-sm text-slate-600">
                                                Account Status
                                            </span>
                                        </div>

                                        <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
                                            Active
                                        </Badge>
                                    </div>

                                    <Separator />

                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <Clock3 size={17} className="text-slate-400" />
                                            <span className="text-sm text-slate-600">
                                                Last Sign In
                                            </span>
                                        </div>

                                        <span className="text-sm font-medium text-slate-800">
                                            {user.last_sign_in_at
                                                ? new Date(user.last_sign_in_at).toLocaleDateString(
                                                      "en-US",
                                                      {
                                                          month: "short",
                                                          day: "numeric",
                                                          year: "numeric",
                                                      }
                                                  )
                                                : "Unavailable"}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-7">

                        {/* Security */}
                        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                            <CardHeader>
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                                    <ShieldCheck size={20} />
                                </div>

                                <CardTitle className="pt-2 text-base">
                                    Account Security
                                </CardTitle>

                                <CardDescription>
                                    Your account authentication is managed securely.
                                </CardDescription>
                            </CardHeader>

                            <CardContent>
                                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 size={17} className="text-emerald-600" />
                                        <p className="text-sm font-medium text-emerald-800">
                                            Authentication Active
                                        </p>
                                    </div>

                                    <p className="mt-2 text-xs leading-relaxed text-emerald-700">
                                        Your login sessions and authentication are handled by Supabase Auth.
                                    </p>
                                </div>

                                <p className="mt-4 text-xs leading-relaxed text-slate-400">
                                    Your password is securely managed by the authentication provider and is never displayed here.
                                </p>
                            </CardContent>
                        </Card>

                        {/* Quick Navigation */}
                        <Card className="rounded-2xl border-slate-200/80 shadow-sm">
                            <CardHeader>
                                <CardTitle className="text-base">
                                    Quick Navigation
                                </CardTitle>

                                <CardDescription>
                                    Manage other parts of your workspace.
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="space-y-2">
                                <Link
                                    href="/"
                                    className="flex items-center justify-between rounded-xl px-3 py-3 transition hover:bg-slate-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                            <ArrowLeft size={17} />
                                        </div>

                                        <span className="text-sm font-medium text-slate-700">
                                            Dashboard
                                        </span>
                                    </div>

                                    <ArrowUpRight size={16} className="text-slate-400" />
                                </Link>

                                <Link
                                    href="/settings"
                                    className="flex items-center justify-between rounded-xl px-3 py-3 transition hover:bg-slate-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                                            <UserRound size={17} />
                                        </div>

                                        <span className="text-sm font-medium text-slate-700">
                                            Settings
                                        </span>
                                    </div>

                                    <ArrowUpRight size={16} className="text-slate-400" />
                                </Link>
                            </CardContent>
                        </Card>

                    </div>
                </div>

                {/* Footer */}
                <div className="mt-10 border-t border-slate-200 pt-6 text-center">
                    <p className="text-xs text-slate-400">
                        Your account information is securely managed by DocuMind.
                    </p>
                </div>
            </div>
        </div>
    );
}