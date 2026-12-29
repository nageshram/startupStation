import { FeaturedStartups } from "./FeaturedStartups";
import {
  Rocket,
  Users,
  TrendingUp,
  MessageSquare,
  FileText,
  KanbanSquare,
  BarChart3,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  Code2,
  IndianRupee,
  Quote,
  Compass,
  Handshake,
  Layers,
  Server,
  Cloud,
  Database,
  Mail,
  Terminal,
  Sparkles,
  UserPlus,
  Send,
  FileCheck2,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";
import heroIllustration from "../src/assets/6304080.jpg";

const STATS = [
  { label: "Startups Launched", value: "100+", icon: Rocket },
  { label: "Active Builders & Devs", value: "500+", icon: Users },
  { label: "Capital Connected", value: "₹1Cr+", icon: IndianRupee },
  { label: "Workflow Speed", value: "Real-Time", icon: Zap },
];

const MOTTO_PILLARS = [
  {
    icon: Compass,
    title: "Purpose First",
    desc: "Every great venture starts with solving a real problem — we remove the friction between ideas and execution.",
    color: "bg-violet-50 text-violet-700 border-violet-100",
  },
  {
    icon: Handshake,
    title: "Trust by Design",
    desc: "Built-in role verification, NDAs, and equity agreements give founders, talent, and investors peace of mind.",
    color: "bg-pink-50 text-pink-700 border-pink-100",
  },
  {
    icon: Sparkles,
    title: "Built for Momentum",
    desc: "Fast cached UI, instant messaging, and clear task boards keep early-stage teams shipping every week.",
    color: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Create Your Profile",
    desc: "Sign up as a Founder, Developer, or Investor and showcase your skills, vision, or investment focus.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "Discover & Connect",
    desc: "Search ventures, open roles, and verified talent. Send direct messages, job applications, or funding bids.",
    icon: Send,
  },
  {
    step: "03",
    title: "Collaborate & Formalize",
    desc: "Manage sprints on Kanban task boards while NDAs and Equity agreements generate automatically on confirmation.",
    icon: FileCheck2,
  },
  {
    step: "04",
    title: "Track Growth & Scale",
    desc: "Monitor task velocity, team distribution, and portfolio progress through live analytics dashboards.",
    icon: Activity,
  },
];

const ROLES = [
  {
    title: "For Founders",
    subtitle: "Turn ideas into execution",
    icon: Briefcase,
    accent: "from-pink-500 to-rose-500",
    points: [
      "Launch your startup page with logo & open roles",
      "Discover and invite skilled developers & investors",
      "Assign sprint tasks and track progress visually",
      "Generate NDA & Equity documents automatically",
    ],
  },
  {
    title: "For Developers & Talent",
    subtitle: "Build products that matter",
    icon: Code2,
    accent: "from-violet-500 to-purple-600",
    points: [
      "Showcase skills, GitHub, experience & portfolio",
      "Apply directly to early-stage startup roles",
      "Manage assigned work in a dedicated task board",
      "Collaborate directly with founders in real time",
    ],
  },
  {
    title: "For Investors",
    subtitle: "Back the next breakout team",
    icon: TrendingUp,
    accent: "from-blue-500 to-indigo-600",
    points: [
      "Browse curated startups with live status updates",
      "Send funding proposals and connect with founders",
      "Track team strength and task analytics across portfolios",
      "Securely review signed Equity & NDA agreements",
    ],
  },
];

const FEATURES = [
  {
    icon: MessageSquare,
    title: "Real-Time Messaging",
    desc: "Instant Socket.IO chat between founders, developers, and investors with live notifications.",
  },
  {
    icon: KanbanSquare,
    title: "Built-In Task Boards",
    desc: "Organize tasks by priority, deadlines, and status so your team stays aligned and ships faster.",
  },
  {
    icon: FileText,
    title: "NDA & Equity Docs",
    desc: "Automatically generated confidentiality and equity agreements when proposals are confirmed.",
  },
  {
    icon: BarChart3,
    title: "Live Analytics",
    desc: "Visual charts for task completion and team composition built for both founders and investors.",
  },
  {
    icon: Zap,
    title: "Global CDN Media",
    desc: "Fast, optimized profile and startup images delivered seamlessly through ImageKit CDN.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Workspaces",
    desc: "Focused, secure dashboards tailored specifically for Founders, Developers, Investors, and Admins.",
  },
];

const TECH_GROUPS = [
  {
    title: "Frontend Experience",
    icon: Layers,
    accent: "from-violet-600 to-indigo-500",
    pill: "bg-violet-50 text-violet-700 border-violet-200/70",
    items: [
      "React 18",
      "Vite 7",
      "Tailwind CSS v4",
      "React Router v7",
      "Recharts",
      "Lucide Icons",
      "SWR Client Cache",
    ],
  },
  {
    title: "Backend & Real-Time",
    icon: Server,
    accent: "from-pink-600 to-rose-500",
    pill: "bg-pink-50 text-pink-700 border-pink-200/70",
    items: [
      "Node.js (ESM)",
      "Express 5",
      "Socket.IO",
      "JWT Auth Cookies",
      "bcrypt Security",
      "Resend Email OTP",
    ],
  },
  {
    title: "Database & Cloud Media",
    icon: Cloud,
    accent: "from-emerald-500 to-teal-500",
    pill: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    items: [
      "MongoDB",
      "Mongoose ODM",
      "ImageKit CDN",
      "Multer Memory Driver",
      "Render Hosting",
      "Vercel Deployment",
    ],
  },
];

const ARCHITECTURE_STEPS = [
  {
    title: "Client UI",
    sub: "React + Cache + Skeletons",
    icon: Layers,
    tone: "bg-violet-100 text-violet-700",
  },
  {
    title: "API & Auth",
    sub: "Express 5 + JWT Cookies",
    icon: ShieldCheck,
    tone: "bg-pink-100 text-pink-700",
  },
  {
    title: "Live Events",
    sub: "Socket.IO Chat & Alerts",
    icon: MessageSquare,
    tone: "bg-amber-100 text-amber-700",
  },
  {
    title: "Data & Media",
    sub: "MongoDB + ImageKit CDN",
    icon: Database,
    tone: "bg-emerald-100 text-emerald-700",
  },
];

export const LandingPage = () => {
  return (
    <div id="landing" className="w-full min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-violet-50 via-white to-pink-50 px-4 sm:px-6 lg:px-8 py-14 lg:py-24"
      >
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          <div className="space-y-7 fade-in">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-violet-200 text-violet-700 text-xs sm:text-sm font-semibold shadow-sm">
              <Rocket className="w-4 h-4 text-pink-600" />
              All-in-One Startup Collaboration Ecosystem
            </span>

            <div className="space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-[1.1] tracking-tight">
                Empowering the{" "}
                <span className="bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                  Next Generation
                </span>{" "}
                of Startups
              </h1>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-xl">
                Startup Station brings founders, developers, and investors together in one unified workspace — from idea validation and hiring to task boards, NDAs, and live analytics.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-600 to-violet-600 hover:from-pink-700 hover:to-violet-700 text-white px-7 py-3.5 rounded-full font-semibold text-base transition-all duration-200 shadow-lg shadow-pink-500/25 hover:-translate-y-0.5"
              >
                Get Started Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center justify-center gap-2 bg-white border border-gray-300 hover:border-violet-500 text-gray-700 hover:text-violet-700 px-7 py-3.5 rounded-full font-semibold text-base transition-all duration-200 shadow-sm"
              >
                Learn More
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative z-10 rounded-3xl bg-white/80 backdrop-blur p-4 sm:p-6 shadow-xl border border-violet-100">
              <img
                src={heroIllustration}
                className="w-full h-auto rounded-2xl object-contain"
                alt="Founders and developers collaborating on Startup Station"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute -top-8 -right-8 w-40 h-40 bg-violet-200/60 rounded-full blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -left-8 w-40 h-40 bg-pink-200/60 rounded-full blur-2xl"
            />
          </div>
        </div>
      </section>

      {/* Platform Stats Strip */}
      <section className="py-10 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div
                key={label}
                className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-gray-100"
              >
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-gray-900">
                    {value}
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500 font-medium">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Motto & Core Philosophy */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-white border border-violet-100 shadow-sm p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-violet-100/60 blur-3xl pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-pink-100/60 blur-3xl pointer-events-none"
            />

            <div className="relative grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold uppercase tracking-wider border border-violet-100">
                  <Quote className="w-3.5 h-3.5" />
                  Our Motto
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                  &ldquo;Ideas spark the vision.{" "}
                  <span className="bg-gradient-to-r from-violet-600 to-pink-600 bg-clip-text text-transparent">
                    Teams &amp; execution
                  </span>{" "}
                  build the future.&rdquo;
                </h2>
                <p className="text-base text-gray-600 leading-relaxed">
                  Startup Station exists so no promising idea stalls for lack of teammates, funding connections, or clear execution tools. One clean hub connects visionaries, builders, and backers from day zero.
                </p>
              </div>

              <div className="lg:col-span-6 grid sm:grid-cols-1 gap-3.5">
                {MOTTO_PILLARS.map(({ icon: Icon, title, desc, color }) => (
                  <div
                    key={title}
                    className={`flex items-start gap-4 p-4 rounded-2xl border ${color}`}
                  >
                    <span className="w-10 h-10 rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">
                        {title}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-600 mt-0.5 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Working Procedure + Architecture Flow */}
      <section className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              Working Procedure
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-3">
              How Startup Station Works
            </h2>
            <p className="text-base md:text-lg text-gray-600">
              A clear four-step journey from creating your profile to shipping milestones with investors watching your growth.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {HOW_IT_WORKS.map(({ step, title, desc, icon: Icon }) => (
              <div
                key={step}
                className="bg-slate-50/80 rounded-3xl p-6 border border-slate-200/70 hover:bg-white hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 text-white shadow-sm">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-extrabold tracking-widest text-violet-400 bg-violet-50 border border-violet-100 px-2.5 py-1 rounded-full">
                    STEP {step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          {/* System Pipeline Widget */}
          <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="text-lg font-bold">Under the Hood</h3>
                <p className="text-xs sm:text-sm text-slate-400">
                  How requests, real-time events, and media flow cleanly across the stack
                </p>
              </div>
              <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Production Architecture
              </span>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ARCHITECTURE_STEPS.map(({ title, sub, icon: Icon, tone }, idx) => (
                <div
                  key={title}
                  className="relative flex items-center gap-3.5 p-4 rounded-2xl bg-white/5 border border-white/10"
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white">{title}</p>
                    <p className="text-xs text-slate-300 truncate">{sub}</p>
                  </div>
                  {idx < ARCHITECTURE_STEPS.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="hidden lg:block w-4 h-4 text-slate-500 absolute -right-3 top-1/2 -translate-y-1/2 z-10"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Built for Every Role */}
      <section className="py-20 bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-pink-400">
              Tailored Experience
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mt-2 mb-3">
              Built for Every Role in the Ecosystem
            </h2>
            <p className="text-base md:text-lg text-violet-200/80">
              Dedicated tools and smart dashboards designed around what founders, builders, and investors actually do every day.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {ROLES.map(({ title, subtitle, icon: Icon, accent, points }) => (
              <div
                key={title}
                className="rounded-3xl bg-white/10 backdrop-blur border border-white/15 p-6 sm:p-7 hover:bg-white/15 transition-all duration-300 flex flex-col"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${accent} flex items-center justify-center mb-5 shadow-lg`}
                >
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-1">{title}</h3>
                <p className="text-sm text-violet-200 mb-5">{subtitle}</p>
                <ul className="space-y-3 text-sm text-gray-200 flex-1">
                  {points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Startups */}
      <FeaturedStartups />

      {/* Platform Features Grid */}
      <section className="py-20 bg-slate-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Platform Capabilities
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2 mb-3">
              Why Teams Choose Startup Station
            </h2>
            <p className="text-base md:text-lg text-gray-600">
              Skip juggling spreadsheets, chat apps, and folders — keep your startup moving from one responsive hub.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-3xl p-6 border border-slate-200/70 shadow-xs hover:shadow-md transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-50 to-violet-100 text-violet-700 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section id="tech-stack" className="py-20 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-3 border border-indigo-100">
              <Terminal className="w-3.5 h-3.5" />
              Technology Stack
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
              Engineered With Modern Web Tech
            </h2>
            <p className="text-base md:text-lg text-gray-600">
              A clean, full-stack MERN architecture enhanced with real-time sockets, smart caching, and global CDN media delivery.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {TECH_GROUPS.map(({ title, icon: Icon, accent, pill, items }) => (
              <div
                key={title}
                className="rounded-3xl bg-slate-50/70 border border-slate-200/70 overflow-hidden flex flex-col hover:shadow-lg transition-all duration-300"
              >
                <div className={`h-1.5 w-full bg-gradient-to-r ${accent}`} />
                <div className="p-6 flex-1 space-y-5">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {items.map((tech) => (
                      <span
                        key={tech}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${pill}`}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who Built It */}
      <section className="py-20 bg-gradient-to-br from-violet-50 via-white to-pink-50 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              Meet the Builder
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">
              Who Built Startup Station
            </h2>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-violet-100/60 p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">
            {/* Crisp Monogram Badge (never fails to load) */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-pink-600 text-white flex flex-col items-center justify-center shadow-xl shadow-violet-500/25">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                  N
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-violet-100 font-semibold mt-0.5">
                  Creator
                </span>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left space-y-4">
              <div>
                <h3 className="text-2xl font-extrabold text-gray-900">
                  Nagesha
                </h3>
                <p className="text-sm font-semibold text-violet-600 mt-0.5">
                  Full-Stack Developer &amp; Creator of Startup Station
                </p>
              </div>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Designed and engineered end-to-end by <strong className="text-gray-900">Nagesha</strong> to give student entrepreneurs, early-stage founders, developers, and investors a fast, unified platform to launch ventures, form teams, manage tasks, and close agreements smoothly.
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-2">
                {["MERN Stack", "Real-Time Systems", "UI/UX Polish", "Cloud Deployment"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
              <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-3">
                <a
                  href="mailto:nagesha2r@gmail.com"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 text-white hover:bg-slate-800 text-xs sm:text-sm font-semibold transition"
                >
                  <Mail className="w-4 h-4" />
                  nagesha2r@gmail.com
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:border-violet-500 hover:text-violet-700 text-xs sm:text-sm font-semibold transition"
                >
                  Send a Message
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA Banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-pink-600 p-8 sm:p-12 text-center text-white shadow-2xl shadow-violet-500/20">
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4">
            Ready to build something remarkable?
          </h2>
          <p className="text-base sm:text-lg text-violet-100 max-w-2xl mx-auto mb-8">
            Join Startup Station today to launch your venture, find co-builders, or discover high-potential startups to back.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/signup"
              className="inline-flex items-center justify-center gap-2 bg-white text-violet-700 hover:bg-violet-50 px-7 py-3.5 rounded-full font-bold text-base transition shadow-md"
            >
              Join Startup Station
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 border border-white/50 text-white hover:bg-white/10 px-7 py-3.5 rounded-full font-semibold text-base transition"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
