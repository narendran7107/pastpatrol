import React from 'react';
import { Link } from 'react-router-dom';
import {
  ScanSearch,
  ShieldCheck,
  CalendarCheck2,
  History,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Leaf,
  Users,
  Bug,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: ScanSearch,
    title: 'AI Pest Identification',
    description:
      'Upload a clear photo of an insect or rodent to receive instant vision-AI analysis, risk classification, and infestation signs.',
    color: 'bg-forest-100 text-forest-800',
  },
  {
    icon: ShieldCheck,
    title: 'Safe Treatment Guidance',
    description:
      'Get hygiene-first, non-toxic, and label-compliant treatment options with clear child and pet safety precautions.',
    color: 'bg-emerald-100 text-emerald-700',
  },
  {
    icon: CalendarCheck2,
    title: 'Preventive Scheduling',
    description:
      'Stay ahead with daily, weekly, and monthly home maintenance checklists, reminders, and interactive calendar views.',
    color: 'bg-teal-100 text-teal-800',
  },
  {
    icon: History,
    title: 'Complete Pest History',
    description:
      'Maintain a searchable log of past identifications, house locations, risk levels, treatments, and resolution statuses.',
    color: 'bg-green-100 text-green-800',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Upload a Clear Photo',
    desc: 'Drag and drop or pick an image from your device whenever you spot an unwanted pest.',
  },
  {
    num: '02',
    title: 'Identify & Assess Risk',
    desc: 'Gemini Vision AI identifies the pest, evaluates risk level, and flags unclear images honestly.',
  },
  {
    num: '03',
    title: 'Treat Safely & Prevent',
    desc: 'Follow safe cleaning steps, schedule recurring checks, or reach out to professionals.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#F6FBF7] text-forest-950">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-forest-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/">
            <Logo size="md" showTagline />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-forest-900/80">
            <a href="#features" className="hover:text-forest-700 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-forest-700 transition-colors">How It Works</a>
            <a href="#safety" className="hover:text-forest-700 transition-colors">Safety</a>
            <a href="#project-info" className="hover:text-forest-700 transition-colors">About</a>
          </nav>
          <div className="flex items-center gap-2.5">
            {user ? (
              <Link to="/dashboard" className="pp-btn-primary py-2 px-4">
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="pp-btn-ghost">Login</Link>
                <Link to="/register" className="pp-btn-primary py-2 px-4">
                  Get Started
                  <ArrowRight className="w-4 h-4 hidden sm:inline" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(47,152,99,0.16),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(16,185,129,0.12),_transparent_50%)] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid lg:grid-cols-12 gap-12 items-center relative">
          <div className="lg:col-span-7 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full bg-forest-100 border border-forest-200 px-3.5 py-1.5 text-xs font-bold text-forest-800">
              <Sparkles className="w-3.5 h-3.5 text-forest-600" />
              Identify. Protect. Prevent.
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-forest-950 leading-[1.08]">
              Protect Your Home From{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-forest-800 via-forest-600 to-emerald-500">
                Unwanted Pests
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              PestPatrol combines vision-based AI pest identification, safe home treatment guidance,
              preventive maintenance scheduling, and complete infestation tracking — all in one
              modern smart home management dashboard.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to={user ? '/dashboard' : '/register'} className="pp-btn-primary px-6 py-3.5 text-base shadow-glow">
                Get Started
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/login" className="pp-btn-secondary px-6 py-3.5 text-base">
                Login
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-xs sm:text-sm font-medium text-forest-900/75">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-forest-600" /> Vision AI Identification
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-forest-600" /> Child & Pet Safe Advice
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-forest-600" /> Supabase Secure History
              </span>
            </div>
          </div>

          {/* Interactive-looking Hero Card Preview */}
          <div className="lg:col-span-5">
            <div className="relative animate-float">
              <div className="rounded-3xl bg-forest-950 p-6 text-white shadow-2xl border border-forest-800 overflow-hidden">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-forest-800 flex items-center justify-center text-leaf-300">
                      <ScanSearch className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-leaf-300">AI Pest Scanner</p>
                      <p className="text-sm font-bold">Smart Analysis Preview</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    Active Guard
                  </span>
                </div>

                <div className="relative rounded-2xl bg-forest-900/90 border border-forest-700/70 p-4 mb-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-forest-600 to-emerald-500 flex items-center justify-center">
                        <Bug className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-base">Sample Pest Assessment</p>
                        <p className="text-xs text-forest-200/80">Category: Insect · Kitchen Zone</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-amber-400/20 border border-amber-300/30 px-2.5 py-1 text-[11px] font-bold text-amber-200">
                      Medium Risk
                    </span>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-forest-200 mb-1.5">
                      <span>Safe Prevention Readiness</span>
                      <span className="font-bold text-leaf-300">92%</span>
                    </div>
                    <div className="h-2 rounded-full bg-forest-950 overflow-hidden">
                      <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-forest-400 to-emerald-300" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-forest-900/70 border border-forest-800 p-3">
                    <p className="text-forest-300">Default Checklist</p>
                    <p className="mt-1 text-lg font-extrabold text-white">7 Tasks</p>
                  </div>
                  <div className="rounded-xl bg-forest-900/70 border border-forest-800 p-3">
                    <p className="text-forest-300">Safety Policy</p>
                    <p className="mt-1 text-lg font-extrabold text-leaf-300">Label-Safe</p>
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-4 rounded-2xl bg-white border border-forest-100 shadow-card-hover px-4 py-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Leaf className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-forest-950">Eco-First Prevention</p>
                  <p className="text-[11px] text-slate-500">Hygiene & sealing before chemicals</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest-600">Core Capabilities</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
            Everything Your Home Needs to Stay Pest-Free
          </h2>
          <p className="mt-3 text-slate-600 text-sm sm:text-base">
            From instant photo scanning to structured maintenance checklists and professional referrals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURES.map(({ icon: Icon, title, description, color }) => (
            <div key={title} className="pp-card-hover p-6 flex flex-col">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 ${color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-forest-950">{title}</h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-white border-y border-forest-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest-600">Simple Workflow</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-forest-950">
              How PestPatrol Protects Your Household
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map((s) => (
              <div key={s.num} className="relative rounded-2xl bg-forest-50/70 border border-forest-100 p-7">
                <span className="text-4xl font-extrabold text-forest-200">{s.num}</span>
                <h3 className="mt-3 text-lg font-extrabold text-forest-950">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Safety Strip */}
      <section id="safety" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 w-full">
        <div className="rounded-3xl bg-gradient-to-br from-forest-950 via-forest-900 to-forest-800 p-8 sm:p-10 text-white shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 border border-amber-300/30 px-3 py-1 text-xs font-semibold text-amber-200 mb-3">
              <AlertTriangle className="w-3.5 h-3.5" />
              Responsible Pest Management Commitment
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold">Safe Guidance Before Heavy Chemicals</h3>
            <p className="mt-2.5 text-sm sm:text-base text-forest-100/90 leading-relaxed">
              PestPatrol never recommends mixing chemicals or unsafe DIY pesticides. Recommendations
              focus on cleaning, exclusion sealing, child- and pet-safe precautions, following
              approved product labels, and contacting qualified professionals when infestations persist.
            </p>
          </div>
          <Link to={user ? '/professionals' : '/register'} className="pp-btn-secondary bg-white text-forest-900 border-white hover:bg-forest-50 shrink-0 px-6 py-3">
            <Users className="w-4 h-4" />
            Explore Directory
          </Link>
        </div>
      </section>

      {/* Footer with Project Info */}
      <footer id="project-info" className="mt-auto bg-forest-950 text-forest-100 border-t border-forest-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Logo size="md" dark showTagline />
            <p className="mt-3 text-sm text-forest-200/75 leading-relaxed">
              Smart Home Pest Management System built with React, Tailwind CSS, Express.js, Supabase,
              and Gemini Vision AI.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-forest-200/80">
              <li><Link to="/register" className="hover:text-white transition-colors">Create Account</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">User Login</Link></li>
              <li><Link to="/scan" className="hover:text-white transition-colors">AI Pest Scanner</Link></li>
              <li><Link to="/scheduler" className="hover:text-white transition-colors">Preventive Scheduler</Link></li>
            </ul>
          </div>

          <div className="rounded-2xl bg-forest-900/80 border border-forest-800 p-4 text-xs space-y-1.5">
            <p className="text-leaf-300 font-bold uppercase tracking-wider">Academic Project Details</p>
            <p><span className="text-forest-300">Project:</span> PestPatrol – Smart Home Pest Management</p>
            <p><span className="text-forest-300">Student Name:</span> NARENDRAN T</p>
            <p><span className="text-forest-300">Register No:</span> 2522K1747</p>
            <p><span className="text-forest-300">Department:</span> II CS B</p>
            <p><span className="text-forest-300">Domain:</span> Home Management</p>
          </div>
        </div>
        <div className="border-t border-forest-900 py-4 text-center text-xs text-forest-300/70">
          © {new Date().getFullYear()} PestPatrol · Identify. Protect. Prevent. · Academic Demonstration Project
        </div>
      </footer>
    </div>
  );
}
