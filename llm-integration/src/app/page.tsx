import {
  FileText,
  LayoutDashboard,
  FolderOpen,
  Settings,
  Search,
  Bell,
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

const documents = [
  {
    name: "Financial Agreement.pdf",
    type: "Financial",
    date: "Nov 25, 2026",
    size: "2.4 MB",
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Academic Transcript.pdf",
    type: "Academic",
    date: "Nov 24, 2026",
    size: "1.8 MB",
    color: "bg-purple-100 text-purple-700",
  },
  {
    name: "Research Paper.pdf",
    type: "Research",
    date: "Nov 22, 2026",
    size: "3.2 MB",
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "Business Proposal.pdf",
    type: "Business",
    date: "Nov 20, 2026",
    size: "1.2 MB",
    color: "bg-orange-100 text-orange-700",
  },
];

const stats = [
  {
    title: "Total Documents",
    value: "24",
    description: "Documents uploaded",
    icon: FileText,
    color: "bg-blue-100 text-blue-700",
  },
  {
    title: "AI Conversations",
    value: "86",
    description: "Questions answered",
    icon: MessageSquare,
    color: "bg-purple-100 text-purple-700",
  },
  {
    title: "Documents Analyzed",
    value: "18",
    description: "Processed with AI",
    icon: Sparkles,
    color: "bg-emerald-100 text-emerald-700",
  },
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#f8f9fc] text-slate-900">

      {/* SIDEBAR */}

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-slate-200 bg-white lg:flex lg:flex-col">

        <div className="flex h-20 items-center gap-3 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <FileSearch size={22} />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">
              DocuMind
            </h1>
            <p className="text-xs text-slate-500">
              AI Document Assistant
            </p>
          </div>
        </div>

        <Separator />

        <div className="flex-1 px-4 py-6">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-2">

            <Button
              variant="secondary"
              className="w-full justify-start gap-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            >
              <LayoutDashboard size={18} />
              Dashboard
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-slate-600"
            >
              <FolderOpen size={18} />
              My Documents
            </Button>

          </nav>

          <p className="mb-4 mt-10 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Preferences
          </p>

          <nav className="space-y-2">

            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-slate-600"
            >
              <Settings size={18} />
              Settings
            </Button>

          </nav>

        </div>

        {/* SIDEBAR BOTTOM */}

        <div className="p-4">

          <Card className="border-indigo-100 bg-indigo-50/70 shadow-none">
            <CardContent className="p-4">

              <div className="mb-3 flex items-center gap-2 text-indigo-700">
                <Sparkles size={17} />
                <span className="text-sm font-semibold">
                  AI Powered
                </span>
              </div>

              <p className="text-xs leading-relaxed text-slate-600">
                Understand your documents faster with intelligent AI assistance.
              </p>

            </CardContent>
          </Card>

          <div className="mt-5 flex items-center gap-3 border-t border-slate-200 pt-4">

            <Avatar>
              <AvatarFallback className="bg-indigo-100 text-indigo-700">
                AA
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                Aditya Aryal
              </p>
              <p className="text-xs text-slate-500">
                Personal Workspace
              </p>
            </div>

            <MoreHorizontal size={20} className="text-slate-400" />

          </div>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <main className="lg:pl-64">

        {/* HEADER */}

        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md md:px-8">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 lg:hidden">
              <PanelLeftClose size={19} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Workspace
              </p>
              <h2 className="font-semibold">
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
                className="w-64 border-slate-200 bg-slate-50 pl-10"
              />
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="relative text-slate-600"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-600" />
            </Button>

            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-indigo-100 font-semibold text-indigo-700">
                AA
              </AvatarFallback>
            </Avatar>

          </div>

        </header>


        {/* DASHBOARD BODY */}

        <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 md:px-8">

          {/* WELCOME SECTION */}

          <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

            <div>
              <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
                Welcome back, Aditya 👋
              </h1>

              <p className="mt-2 text-sm text-slate-500 md:text-base">
                Manage your documents and unlock insights with AI.
              </p>
            </div>

            <Button className="gap-2 bg-indigo-600 hover:bg-indigo-700">
              <Plus size={18} />
              Upload Document
            </Button>

          </section>


          {/* UPLOAD AREA */}

          <section>

            <Card className="border-2 border-dashed border-indigo-200 bg-indigo-50/30 shadow-none">

              <CardContent className="flex flex-col items-center justify-center px-5 py-10 text-center">

                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <UploadCloud size={28} />
                </div>

                <h2 className="text-lg font-semibold">
                  Upload your documents
                </h2>

                <p className="mt-2 max-w-md text-sm text-slate-500">
                  Upload your PDF documents and let AI help you summarize,
                  extract information, and answer your questions.
                </p>

                <Button className="mt-5 gap-2 bg-indigo-600 hover:bg-indigo-700">
                  <Plus size={17} />
                  Choose Files
                </Button>

                <p className="mt-3 text-xs text-slate-400">
                  PDF documents only
                </p>

              </CardContent>

            </Card>

          </section>


          {/* STATISTICS */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <Card key={stat.title} className="border-slate-200 shadow-sm">

                  <CardContent className="flex items-center justify-between p-5">

                    <div>

                      <p className="text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-2 text-3xl font-bold">
                        {stat.value}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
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

          <section>

            <div className="mb-5 flex items-center justify-between">

              <div>
                <h2 className="text-lg font-bold">
                  Recent Documents
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your recently uploaded documents.
                </p>
              </div>

              <Button
                variant="ghost"
                className="gap-2 text-indigo-600 hover:text-indigo-700"
              >
                View all
                <ArrowUpRight size={16} />
              </Button>

            </div>


            <Card className="overflow-hidden border-slate-200 shadow-sm">

              <div className="divide-y divide-slate-100">

                {documents.map((document) => (

                  <div
                    key={document.name}
                    className="flex flex-col gap-4 p-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between md:px-6"
                  >

                    <div className="flex min-w-0 items-center gap-4">

                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                        <File size={22} />
                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-semibold text-slate-800">
                          {document.name}
                        </p>

                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">

                          <span className="flex items-center gap-1">
                            <Clock3 size={12} />
                            {document.date}
                          </span>

                          <span>•</span>

                          <span>{document.size}</span>

                        </div>

                      </div>

                    </div>


                    <div className="flex items-center justify-between gap-4 sm:justify-end">

                      <Badge
                        variant="secondary"
                        className={document.color}
                      >
                        {document.type}
                      </Badge>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-slate-400"
                      >
                        <MoreHorizontal size={19} />
                      </Button>

                    </div>

                  </div>

                ))}

              </div>

            </Card>

          </section>


          {/* BOTTOM INFORMATION */}

          <section className="grid gap-4 md:grid-cols-2">

            <Card className="border-slate-200 shadow-sm">

              <CardContent className="flex items-start gap-4 p-5">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                  <Sparkles size={22} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Intelligent Summarization
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Generate short, medium, and detailed summaries of your
                    uploaded documents.
                  </p>
                </div>

              </CardContent>

            </Card>


            <Card className="border-slate-200 shadow-sm">

              <CardContent className="flex items-start gap-4 p-5">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <FileSearch size={22} />
                </div>

                <div>
                  <h3 className="font-semibold">
                    Smart Information Extraction
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Extract important dates, financial information,
                    organizations, and other key details.
                  </p>
                </div>

              </CardContent>

            </Card>

          </section>


          {/* FOOTER */}

          <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
            DocuMind · AI-powered document understanding
          </footer>

        </div>

      </main>

    </div>
  );
}