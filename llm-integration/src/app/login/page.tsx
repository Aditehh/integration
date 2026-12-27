"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
    FileText,
    Mail,
    Lock,
    ArrowRight,
    Sparkles,
    Eye,
    EyeOff,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const REMEMBER_EMAIL_KEY = "documind-remembered-email";

export default function LoginPage() {
    const supabase = createClient();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Restore remembered email
    useEffect(() => {
        const savedEmail = localStorage.getItem(REMEMBER_EMAIL_KEY);

        if (savedEmail) {
            setEmail(savedEmail);
            setRememberMe(true);
        }
    }, []);

    async function handleLogin(
        e: React.FormEvent<HTMLFormElement>
    ) {
        e.preventDefault();

        if (loading) return;

        setLoading(true);
        setError("");

        try {
            const { data, error: loginError } =
                await supabase.auth.signInWithPassword({
                    email: email.trim(),
                    password,
                });

            if (loginError) {
                setError(loginError.message);
                return;
            }

            if (!data.user) {
                setError("Unable to authenticate your account.");
                return;
            }

            // Remember the email, never the password.
            if (rememberMe) {
                localStorage.setItem(
                    REMEMBER_EMAIL_KEY,
                    email.trim()
                );
            } else {
                localStorage.removeItem(REMEMBER_EMAIL_KEY);
            }

            // Force a fresh server request so the authenticated
            // Supabase cookies are available to Next.js.
            window.location.assign("/");

        } catch (err) {
            console.error("LOGIN ERROR:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong. Please try again."
            );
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
                        Welcome back.
                    </div>

                    <h1 className="text-5xl xl:text-6xl font-semibold leading-[1.12] tracking-tight">
                        Your documents.
                        <br />
                        Your intelligence.
                    </h1>

                    <p className="mt-6 text-lg leading-8 text-indigo-200/80 max-w-md">
                        Pick up right where you left off.
                        Your documents and AI-powered workspace
                        are waiting for you.
                    </p>

                    <div className="mt-12 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md p-6">

                        <div className="flex items-center gap-3 mb-4">
                            <div className="h-9 w-9 rounded-lg bg-indigo-400/20 flex items-center justify-center">
                                <FileText size={17} className="text-indigo-200" />
                            </div>

                            <div>
                                <p className="text-sm font-medium">
                                    Your workspace
                                </p>

                                <p className="text-xs text-indigo-200/60">
                                    Everything in one place
                                </p>
                            </div>
                        </div>

                        <p className="text-sm text-indigo-100/80 leading-6">
                            Chat with your PDFs, generate summaries,
                            and extract key information from your
                            documents with ease.
                        </p>

                    </div>
                </div>

                <div className="relative z-10 text-sm text-indigo-300/60">
                    © 2026 DocuMind. All rights reserved.
                </div>

            </section>

            {/* Right side - Login form */}
            <section className="flex-1 flex items-center justify-center px-6 py-12">

                <div className="w-full max-w-md">

                    {/* Mobile branding */}
                    <div className="lg:hidden flex items-center gap-3 mb-12">

                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                            <FileText size={21} />
                        </div>

                        <span className="text-xl font-semibold text-slate-900">
                            DocuMind
                        </span>

                    </div>

                    {/* Heading */}
                    <div className="mb-9">

                        <p className="text-sm font-medium text-indigo-600 mb-3">
                            WELCOME BACK
                        </p>

                        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">
                            Sign in to DocuMind
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Enter your credentials to access your workspace.
                        </p>

                    </div>

                    <form className="space-y-5" onSubmit={handleLogin}>

                        {/* Email */}
                        <div className="space-y-2">

                            <label
                                htmlFor="email"
                                className="text-sm font-medium text-slate-700"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={18}
                                />

                                <Input
                                    id="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    type="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    required
                                    className="h-12 pl-11 bg-white border-slate-200"
                                />

                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">

                            <div className="flex items-center justify-between">

                                <label
                                    htmlFor="password"
                                    className="text-sm font-medium text-slate-700"
                                >
                                    Password
                                </label>

                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
                                >
                                    Forgot password?
                                </Link>

                            </div>

                            <div className="relative">

                                <Lock
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                    size={18}
                                />

                                <Input
                                    id="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="h-12 pl-11 pr-12 bg-white border-slate-200"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>

                            </div>
                        </div>

                        {/* Remember email */}
                        <div className="flex items-center pt-1">

                            <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">

                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) =>
                                        setRememberMe(e.target.checked)
                                    }
                                    className="h-4 w-4 rounded border-slate-300 accent-indigo-600 cursor-pointer"
                                />

                                Remember me

                            </label>

                        </div>

                        {/* Error message */}
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium disabled:opacity-60"
                        >
                            {loading ? (
                                "Signing in..."
                            ) : (
                                <>
                                    Sign in
                                    <ArrowRight size={17} className="ml-2" />
                                </>
                            )}
                        </Button>

                    </form>

                    <div className="relative my-8">

                        <Separator />

                        <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 bg-[#f8f9fc] px-3 text-xs text-slate-400">
                            NEW TO DOCUMIND?
                        </span>

                    </div>

                    <p className="text-center text-sm text-slate-600">

                        Don't have an account?{" "}

                        <Link
                            href="/signup"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Create an account
                        </Link>

                    </p>

                    <p className="mt-12 text-center text-xs text-slate-400">
                        Your documents deserve a smarter workspace.
                    </p>

                </div>

            </section>

        </main>
    );
}