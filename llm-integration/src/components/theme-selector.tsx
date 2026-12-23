"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Check } from "lucide-react";

const themes = [
    {
        value: "light",
        label: "Light",
        description: "Clean and bright",
        icon: Sun,
    },
    {
        value: "dark",
        label: "Dark",
        description: "Easy on the eyes",
        icon: Moon,
    },
    {
        value: "system",
        label: "System",
        description: "Follow device settings",
        icon: Monitor,
    },
];

export default function ThemeSelector() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="p-5">
                <p className="text-sm font-medium text-slate-800">
                    Appearance
                </p>
                <div className="mt-4 h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
            </div>
        );
    }

    return (
        <div className="p-5">
            <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
                    <Sun size={19} />
                </div>

                <div>
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        Appearance
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Customize how DocuMind looks on your device.
                    </p>
                </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {themes.map((item) => {
                    const Icon = item.icon;
                    const selected = theme === item.value;

                    return (
                        <button
                            key={item.value}
                            type="button"
                            onClick={() => setTheme(item.value)}
                            className={`relative flex flex-col items-start gap-3 rounded-xl border p-4 text-left transition-all ${
                                selected
                                    ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-500/10 dark:ring-indigo-400"
                                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                            }`}
                        >
                            <div className="flex w-full items-center justify-between">
                                <Icon
                                    size={20}
                                    className={
                                        selected
                                            ? "text-indigo-600 dark:text-indigo-400"
                                            : "text-slate-500 dark:text-slate-400"
                                    }
                                />

                                {selected && (
                                    <Check
                                        size={17}
                                        className="text-indigo-600 dark:text-indigo-400"
                                    />
                                )}
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {item.label}
                                </p>

                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    {item.description}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}