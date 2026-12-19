"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
    FileText,
    Mail,
    Lock,
    User,
    ArrowRight,
    Sparkles,
    ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
    const router = useRouter();
    const supabase = createClient();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault(); //no reload when form is submitted type shi

        setError("");
        setMessage("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        username,
                    },
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (error) {
                setError(error.message);
                return;
            }

            if (data.session) {
                router.push("/");
                router.refresh();
            } else {
                setMessage(
                    "Account created! Please check your email to confirm your account."
                );
            }

        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-[#f8f9fc] flex">

            {/* Left side - Branding */}
            <section className="hidden lg:flex lg:w-1/2 bg-indigo-950 relative overflow-hidden flex-col justify-between p-12 text-white">

                <div className="absolute inset-0 opacity-20">
                    <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-500 blur-[100px]" />
                    <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-violet-500 blur-[120px]" />
                </div>

                <div className="relative z-10">
                    <Link href="/" className="flex items-center gap-3 w-fit">
                        <div className="h-10 w-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                            <FileText size={21} />
                        </div>
                        <span className="text-xl font-semibold tracking-tight">
                            DocuMind
                        </span>
                    </Link>
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-indigo-100 mb-8">
                        <Sparkles size={15} />
                        Your documents, understood.
                    </div>

                    <h1 className="text-5xl xl:text-6xl font-semibold leading-[1.12] tracking-tight">
                        Make sense of
                        <br />
                        every document.
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-indigo-200/80 max-w-md">
                        Upload, understand, summarize, and explore your
                        documents with the help of AI.
                    </p>

                    <div className="mt-12 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-9 w-9 rounded-lg bg-indigo-400/20 flex items-center justify-center">
                                <Sparkles size={17} className="text-indigo-200" />
                            </div>
                            <div>
                                <p className="text-sm font-medium">AI Document Assistant</p>
                                <p className="text-xs text-indigo-200/60">Your intelligent workspace</p>
                            </div>
                        </div>

                        <p className="text-sm text-indigo-100/80 leading-6">
                            Ask questions about your documents, extract
                            important information, and get meaningful
                            summaries without going through every page.
                        </p>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-indigo-300/60">
                    © 2026 DocuMind. All rights reserved.
                </div>
            </section>

            {/* Right side - Signup form */}
            <section className="flex-1 flex items-center justify-center px-6 py-12">
                <div className="w-full max-w-md">

                    <div className="lg:hidden flex items-center gap-3 mb-12">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                            <FileText size={21} />
                        </div>
                        <span className="text-xl font-semibold text-slate-900">
                            DocuMind
                        </span>
                    </div>

                    <div className="mb-8">
                        <p className="text-sm font-medium text-indigo-600 mb-3">
                            GET STARTED
                        </p>

                        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                            Create your account
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Start exploring your documents with AI.
                        </p>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-5">

                        {/* Username */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">
                                Username
                            </label>

                            <div className="relative">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <Input
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Choose a username"
                                    className="h-12 pl-11 bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">
                                Email address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <Input
                                    required
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="h-12 pl-11 bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">
                                Password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <Input
                                    required
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Create a password"
                                    className="h-12 pl-11 bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        {/* Confirm password */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">
                                Confirm password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <Input
                                    required
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Enter your password again"
                                    className="h-12 pl-11 bg-white border-slate-200"
                                />
                            </div>
                        </div>

                        <div className="flex items-start gap-2 pt-1">
                            <ShieldCheck size={17} className="text-indigo-600 mt-0.5 shrink-0" />
                            <p className="text-xs leading-5 text-slate-500">
                                Your account and documents are protected.
                                Your information stays private.
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">
                                {error}
                            </p>
                        )}

                        {/* Success */}
                        {message && (
                            <p className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg p-3">
                                {message}
                            </p>
                        )}

                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                        >
                            {loading ? "Creating account..." : "Create account"}
                            {!loading && <ArrowRight size={17} className="ml-2" />}
                        </Button>
                    </form>

                    <div className="relative my-7">
                        <Separator />
                        <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-[#f8f9fc] px-3 text-xs text-slate-400">
                            ALREADY HAVE AN ACCOUNT?
                        </span>
                    </div>

                    <p className="text-center text-sm text-slate-600">
                        Already registered?{" "}
                        <Link
                            href="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Sign in
                        </Link>
                    </p>

                    <p className="mt-10 text-center text-xs text-slate-400">
                        By creating an account, you agree to our Terms of Service
                        and Privacy Policy.
                    </p>

                </div>
            </section>
        </main>
    );
}