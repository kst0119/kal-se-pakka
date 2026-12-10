/**
 * LandingPage.jsx
 * 
 * Playful Premium Public Landing Page for KAL SE PAKKA.
 * Features:
 *  - Warm cream & charcoal visual system with coral and subtle lime accents
 *  - Benefit-led hero & marketing copy preserving Gen-Z humor
 *  - Staggered entrance animations, scroll-triggered reveals, and floating accents
 *  - Optional expandable "How It Works" technical note
 *  - "The Wall of Excuses" (Humorous procrastination hall of fame)
 *  - Full access to Signup, Login, Instant Demo (Guest), and Light/Dark theme toggle
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Zap,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Flame,
  CheckCircle2,
  Sun,
  Moon,
  Rocket,
  ChevronDown,
  Target,
  BarChart3,
  ListChecks,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../common/Button';

/**
 * Lightweight IntersectionObserver wrapper for scroll-triggered section reveals.
 * Falls back immediately to visible when reduced motion is preferred.
 */
const RevealOnScroll = ({ children, delay = 0, className = '' }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return prefersReduced || typeof IntersectionObserver === 'undefined';
  });

  useEffect(() => {
    if (isVisible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <div
      ref={ref}
      style={{ '--reveal-delay': `${delay}ms` }}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
};

const EXCUSES = [
  {
    emoji: '🌅',
    quote: '"Bhai kal subah 5 baje uth ke sab nipta dunga."',
    outcome: 'Outcome: Woke up at 11:30 AM',
  },
  {
    emoji: '🍿',
    quote: '"Bas ek episode dekh ke pakka assignment start karunga."',
    outcome: 'Outcome: Season 3 completed',
  },
  {
    emoji: '📅',
    quote: '"Syllabus toh 2 din ka hai, weekend pe aaram se ho jayega."',
    outcome: 'Outcome: Exam tomorrow morning',
  },
  {
    emoji: '🧠',
    quote: '"Abhi vibe nahi aa rahi, raat ko dimaag zyada tez chalta hai."',
    outcome: 'Outcome: Asleep at 10 PM',
  },
];

const LandingPage = ({ onOpenAuth }) => {
  const { toggleTheme, isDark } = useTheme();
  const { loginAsGuest } = useAuth();
  const [showUnderHood, setShowUnderHood] = useState(false);

  return (
    <div className="min-h-screen bg-cream-100 dark:bg-charcoal-900 text-charcoal-900 dark:text-cream-50 transition-colors duration-200 overflow-x-hidden">
      {/* 1. Sticky Header Navigation Bar */}
      <header className="sticky top-0 z-40 bg-cream-100/90 dark:bg-charcoal-900/90 backdrop-blur-md border-b border-cream-300/80 dark:border-charcoal-800 px-4 sm:px-8 py-3.5 transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <a
            href="#top"
            className="flex items-center gap-3 group focus:outline-none focus-visible:ring-2 focus-visible:ring-coral-500 rounded-xl"
          >
            <div className="w-10 h-10 rounded-xl bg-coral-500 flex items-center justify-center text-white font-black text-xl shadow-coral-glow transition-transform duration-200 group-hover:scale-105">
              <span aria-hidden="true">⏳</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-charcoal-950 dark:text-white">
                  KAL SE PAKKA
                </span>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-lime-400 text-charcoal-950 shadow-sm">
                  Aaj Hi
                </span>
              </div>
              <p className="text-[11px] text-charcoal-500 dark:text-charcoal-400 font-medium hidden sm:block">
                Anti-Procrastination Study Sidekick
              </p>
            </div>
          </a>

          {/* Center Anchor Links (Desktop) */}
          <nav
            aria-label="Landing page sections"
            className="hidden md:flex items-center gap-6 text-xs font-bold text-charcoal-600 dark:text-charcoal-300"
          >
            <a
              href="#features"
              className="link-underline hover:text-coral-500 dark:hover:text-coral-400 transition-colors"
            >
              Benefits
            </a>
            <a
              href="#how-it-works"
              className="link-underline hover:text-coral-500 dark:hover:text-coral-400 transition-colors"
            >
              How It Works
            </a>
            <a
              href="#excuses"
              className="link-underline hover:text-coral-500 dark:hover:text-coral-400 transition-colors"
            >
              Wall of Excuses
            </a>
          </nav>

          {/* Right Nav Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-cream-300 dark:border-charcoal-700 bg-white dark:bg-charcoal-800 text-charcoal-700 dark:text-cream-100 hover:border-coral-500 transition-all cursor-pointer shadow-sm"
              title={isDark ? 'Switch to Warm Cream Light Mode' : 'Switch to Dark Charcoal Mode'}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-charcoal-700" />
              )}
            </button>

            {/* Instant Demo CTA (sm+) */}
            <button
              type="button"
              onClick={() => loginAsGuest('College Scholar')}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-coral-600 dark:text-coral-400 hover:bg-coral-500/10 px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Instant Demo</span>
            </button>

            {/* Login CTA */}
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="text-xs sm:text-sm font-bold text-charcoal-700 dark:text-cream-200 hover:text-coral-500 dark:hover:text-coral-400 px-2.5 sm:px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              Sign In
            </button>

            {/* Get Started Coral Button */}
            <Button
              variant="primary"
              size="sm"
              onClick={() => onOpenAuth('signup')}
              icon={ArrowRight}
              iconPosition="right"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 2. Hero Section */}
        <section className="relative px-4 sm:px-8 pt-14 sm:pt-24 pb-20 sm:pb-28 max-w-6xl mx-auto">
          {/* Subtle Ambient Warm Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-[540px] h-[280px] rounded-full bg-coral-500/10 dark:bg-coral-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-44 -right-12 w-64 h-64 rounded-full bg-lime-400/15 dark:bg-lime-400/10 blur-3xl"
          />

          <div className="relative text-center">
            {/* Playful Eyebrow Pill */}
            <div
              style={{ '--reveal-delay': '0ms' }}
              className="hero-reveal inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 dark:bg-charcoal-850 border border-coral-500/25 text-coral-600 dark:text-coral-400 text-xs font-extrabold mb-7 shadow-card-light dark:shadow-card-dark"
            >
              <Flame className="w-4 h-4 text-coral-500" />
              <span>FOR STUDENTS DONE SAYING "KAL SE PAKKA"</span>
            </div>

            {/* Hero Headline */}
            <h1
              style={{ '--reveal-delay': '90ms' }}
              className="hero-reveal text-4xl sm:text-6xl lg:text-[4.5rem] font-black tracking-tight leading-[1.06] text-charcoal-950 dark:text-white max-w-4xl mx-auto"
            >
              Your deadlines aren&apos;t going to{' '}
              <span className="text-coral-500 underline decoration-lime-400 decoration-wavy decoration-4 underline-offset-8">
                chase themselves
              </span>
              .
            </h1>

            {/* Subtitle — Benefit-led */}
            <p
              style={{ '--reveal-delay': '180ms' }}
              className="hero-reveal text-base sm:text-xl text-charcoal-600 dark:text-charcoal-300 font-medium max-w-2xl mx-auto mt-7 leading-relaxed"
            >
              Stop romanticizing tomorrow. Start getting things done today. Automatically surfaces
              what deserves your focus right now, tracks your delay excuses, and turns 2 AM panic
              into steady daily wins.
            </p>

            {/* Hero CTAs (Fade & Slide) */}
            <div
              style={{ '--reveal-delay': '260ms' }}
              className="hero-reveal flex flex-col sm:flex-row items-center justify-center gap-3.5 mt-9"
            >
              <Button
                variant="primary"
                size="lg"
                onClick={() => onOpenAuth('signup')}
                icon={ArrowRight}
                iconPosition="right"
                className="w-full sm:w-auto shadow-coral-glow"
              >
                Start Conquering Tasks • Free
              </Button>

              <Button
                variant="lime"
                size="lg"
                onClick={() => loginAsGuest('College Scholar')}
                icon={Rocket}
                iconPosition="left"
                className="w-full sm:w-auto shadow-lime-glow"
              >
                Try Instant Demo
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={() => onOpenAuth('login')}
                className="w-full sm:w-auto"
              >
                Sign In
              </Button>
            </div>

            {/* Micro Credibility Strip */}
            <div
              style={{ '--reveal-delay': '340ms' }}
              className="hero-reveal flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-charcoal-600 dark:text-charcoal-400 font-semibold mt-8"
            >
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
                One clear next task, zero guesswork
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-coral-500" />
                Instant demo without sign-up
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400" />
                Private cloud sync when ready
              </span>
            </div>
          </div>

          {/* 3. Product Dashboard Preview Frame + Subtle Floating Accents */}
          <div
            style={{ '--reveal-delay': '420ms' }}
            className="hero-reveal relative mt-14 sm:mt-16"
          >
            {/* Subtle Floating Accent Pill — Top Left (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex animate-float-slow items-center gap-2 px-3.5 py-2 rounded-2xl bg-white dark:bg-charcoal-850 border border-cream-300 dark:border-charcoal-700 shadow-elevated text-xs font-extrabold text-charcoal-900 dark:text-cream-100 absolute -top-5 -left-4 z-10"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-lime-400" />
              <span>🔥 3 assignments knocked out</span>
            </div>

            {/* Subtle Floating Accent Pill — Bottom Right (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden lg:flex animate-float-alt items-center gap-2 px-3.5 py-2 rounded-2xl bg-charcoal-950 dark:bg-cream-100 text-cream-50 dark:text-charcoal-950 shadow-elevated text-xs font-extrabold absolute -bottom-4 -right-3 z-10"
            >
              <span>⏰ Zero midnight panic today</span>
            </div>

            <div className="p-3 sm:p-4 rounded-3xl bg-cream-200/80 dark:bg-charcoal-800/70 border border-cream-300 dark:border-charcoal-700 shadow-elevated">
              <div className="rounded-2xl bg-white dark:bg-charcoal-900 border border-cream-300 dark:border-charcoal-750 p-5 sm:p-7 text-left overflow-hidden">
                {/* Browser Frame Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-cream-200 dark:border-charcoal-800">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-coral-400" />
                    <span className="w-3 h-3 rounded-full bg-amber-400" />
                    <span className="w-3 h-3 rounded-full bg-lime-400" />
                    <span className="text-xs font-mono font-bold text-charcoal-500 dark:text-charcoal-400 ml-2">
                      kalsepakka.app/today
                    </span>
                  </div>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-lime-400/90 text-charcoal-950 shadow-sm">
                    Smart Focus • Active
                  </span>
                </div>

                {/* Dashboard Preview Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
                  {/* Primary Spotlight Card */}
                  <div className="md:col-span-2 p-5 sm:p-6 rounded-2xl bg-cream-50 dark:bg-charcoal-850 border-2 border-coral-500/35 shadow-card-light dark:shadow-card-dark flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full bg-coral-500 text-white">
                          🎯 Best Task Right Now
                        </span>
                        <span className="text-xs sm:text-sm font-black text-coral-600 dark:text-coral-400 font-mono">
                          Focus Score: 96 / 100
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-black text-charcoal-950 dark:text-white tracking-tight">
                        Operating Systems CPU Scheduler Simulation
                      </h2>
                      <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-1.5 leading-relaxed">
                        Partner completed FCFS; finish Round Robin and SJF Gantt chart before
                        midnight submission.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-cream-200 dark:border-charcoal-800 text-xs font-semibold">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1.5 text-coral-600 dark:text-coral-400 font-mono font-bold">
                          <Clock className="w-3.5 h-3.5" /> Due in 3 hours
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-coral-500/10 text-coral-700 dark:text-coral-300 text-[11px] font-bold">
                          Project • High Impact
                        </span>
                      </div>
                      <span className="text-[11px] font-extrabold text-lime-700 dark:text-lime-400">
                        4h effort • Worth tackling first
                      </span>
                    </div>
                  </div>

                  {/* Procrastination Index & Reaction Card */}
                  <div className="p-5 sm:p-6 rounded-2xl bg-cream-50 dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold text-charcoal-700 dark:text-charcoal-300">
                        <span className="flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-coral-500" />
                          Procrastination Index
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-lime-400/25 text-lime-800 dark:text-lime-300 text-[10px]">
                          Live
                        </span>
                      </div>
                      <div className="text-4xl font-black text-charcoal-950 dark:text-white mt-3 font-mono tracking-tight">
                        38
                        <span className="text-sm font-semibold text-charcoal-400">/100</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-cream-200 dark:bg-charcoal-750 mt-3 overflow-hidden">
                        <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-coral-500 to-lime-400" />
                      </div>
                      <div className="text-[11px] font-bold text-lime-700 dark:text-lime-400 mt-2">
                        Mild Procrastination • Totally Manageable
                      </div>
                    </div>
                    <div className="text-[11px] text-charcoal-600 dark:text-charcoal-300 font-medium italic mt-4 pt-3 border-t border-cream-200 dark:border-charcoal-800">
                      &quot;ATE AND LEFT NO CRUMBS. 🔥 3 tasks completed today.&quot;
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. User Benefits & Feature Presentation */}
        <section
          id="features"
          className="px-4 sm:px-8 py-20 sm:py-24 bg-white dark:bg-charcoal-850 border-y border-cream-300/80 dark:border-charcoal-800 transition-colors"
        >
          <div className="max-w-6xl mx-auto">
            <RevealOnScroll className="text-center max-w-2xl mx-auto mb-14">
              <span className="inline-block text-xs font-black uppercase tracking-widest text-coral-500">
                Why Students Switch
              </span>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-charcoal-950 dark:text-white mt-2.5 leading-tight">
                Less decision fatigue. Fewer 2 AM panic sessions.
              </h2>
              <p className="text-sm sm:text-base text-charcoal-600 dark:text-charcoal-300 mt-4 leading-relaxed">
                Normal to-do apps just collect unchecked boxes and make you feel guilty. KAL SE
                PAKKA tells you what matters right now and keeps you honest when you stall.
              </p>
            </RevealOnScroll>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {/* Benefit 1 */}
              <RevealOnScroll delay={0}>
                <div className="h-full p-7 rounded-3xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark hover:border-coral-500/40 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-coral-500/15 text-coral-600 dark:text-coral-400 flex items-center justify-center mb-5">
                    <Target className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-charcoal-950 dark:text-white tracking-tight">
                    Always know what to do next
                  </h3>
                  <p className="text-sm text-charcoal-600 dark:text-charcoal-300 mt-2.5 leading-relaxed">
                    Stop staring at 12 pending deadlines wondering where to start. Your dashboard
                    automatically spotlights the single task that needs your focus first.
                  </p>
                  <div className="mt-5 pt-4 border-t border-cream-200 dark:border-charcoal-800 text-xs font-bold text-coral-600 dark:text-coral-400">
                    Balances due time, importance &amp; effort
                  </div>
                </div>
              </RevealOnScroll>

              {/* Benefit 2 */}
              <RevealOnScroll delay={100}>
                <div className="h-full p-7 rounded-3xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark hover:border-lime-500/40 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-lime-400/25 text-lime-800 dark:text-lime-300 flex items-center justify-center mb-5">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-charcoal-950 dark:text-white tracking-tight">
                    Guilt-aware rescheduling
                  </h3>
                  <p className="text-sm text-charcoal-600 dark:text-charcoal-300 mt-2.5 leading-relaxed">
                    Need to push a task to tomorrow? Log your excuse, shift the deadline, and watch
                    your delay pattern so &quot;Kal Se Pakka&quot; doesn&apos;t become a week-long
                    habit.
                  </p>
                  <div className="mt-5 pt-4 border-t border-cream-200 dark:border-charcoal-800 text-xs font-bold text-lime-700 dark:text-lime-400">
                    Turns delay habits into real self-awareness
                  </div>
                </div>
              </RevealOnScroll>

              {/* Benefit 3 */}
              <RevealOnScroll delay={200}>
                <div className="h-full p-7 rounded-3xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark hover:border-coral-500/40 transition-all">
                  <div className="w-12 h-12 rounded-2xl bg-coral-500/10 text-coral-600 dark:text-coral-400 flex items-center justify-center mb-5">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-charcoal-950 dark:text-white tracking-tight">
                    Progress you can actually see
                  </h3>
                  <p className="text-sm text-charcoal-600 dark:text-charcoal-300 mt-2.5 leading-relaxed">
                    Track completion rates, overdue pressure, weekly output, and full task history
                    with zero setup—synced privately to your account or tested instantly in Demo
                    mode.
                  </p>
                  <div className="mt-5 pt-4 border-t border-cream-200 dark:border-charcoal-800 text-xs font-bold text-charcoal-700 dark:text-cream-200 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-lime-600 dark:text-lime-400" />
                    <span>Private &amp; persistent across devices</span>
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* 5. Separate How It Works Section (with optional CS details toggle) */}
        <section id="how-it-works" className="px-4 sm:px-8 py-20 sm:py-24 max-w-6xl mx-auto">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block text-xs font-black uppercase tracking-widest text-coral-500">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-charcoal-950 dark:text-white mt-2">
              Three steps from overwhelmed to locked in.
            </h2>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RevealOnScroll delay={0}>
              <div className="p-6 rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark h-full">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-coral-500/10 text-coral-600 dark:text-coral-400">
                    STEP 01
                  </span>
                  <ListChecks className="w-5 h-5 text-charcoal-400" />
                </div>
                <h3 className="text-base font-extrabold text-charcoal-950 dark:text-white">
                  Add your coursework &amp; goals
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-2 leading-relaxed">
                  Drop in your assignment, lab, exam prep, or personal task with its deadline,
                  importance, and estimated hours.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={100}>
              <div className="p-6 rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark h-full">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-lime-400/30 text-lime-900 dark:text-lime-300">
                    STEP 02
                  </span>
                  <Zap className="w-5 h-5 text-coral-500" />
                </div>
                <h3 className="text-base font-extrabold text-charcoal-950 dark:text-white">
                  Follow your #1 recommendation
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-2 leading-relaxed">
                  Every task gets a live Focus Score so high-stakes, urgent work rises straight to
                  the top of your dashboard automatically.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={200}>
              <div className="p-6 rounded-3xl bg-white dark:bg-charcoal-850 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark h-full">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black font-mono px-2.5 py-1 rounded-lg bg-coral-500/10 text-coral-600 dark:text-coral-400">
                    STEP 03
                  </span>
                  <Sparkles className="w-5 h-5 text-lime-600 dark:text-lime-400" />
                </div>
                <h3 className="text-base font-extrabold text-charcoal-950 dark:text-white">
                  Check off wins or own delays
                </h3>
                <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-2 leading-relaxed">
                  Complete tasks for celebratory reactions, or postpone with a tracked reason so
                  your productivity charts always reflect reality.
                </p>
              </div>
            </RevealOnScroll>
          </div>

          {/* Optional Technical Explanation Accordion */}
          <RevealOnScroll delay={150} className="mt-8">
            <div className="rounded-2xl border border-cream-300 dark:border-charcoal-750 bg-cream-50 dark:bg-charcoal-850/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowUnderHood((prev) => !prev)}
                aria-expanded={showUnderHood}
                aria-controls="under-the-hood-panel"
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left text-xs sm:text-sm font-bold text-charcoal-800 dark:text-cream-100 hover:bg-cream-200/40 dark:hover:bg-charcoal-800/50 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-coral-500/15 text-coral-600 dark:text-coral-400 text-[10px] font-black uppercase tracking-wider">
                    Optional • Under the Hood
                  </span>
                  <span>Curious how the smart prioritization engine scores tasks?</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-charcoal-500 shrink-0 transition-transform duration-200 ${
                    showUnderHood ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showUnderHood && (
                <div
                  id="under-the-hood-panel"
                  className="px-5 pb-5 pt-2 border-t border-cream-200 dark:border-charcoal-800 text-xs text-charcoal-600 dark:text-charcoal-300 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in"
                >
                  <div className="p-3.5 rounded-xl bg-white dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800">
                    <div className="font-extrabold text-charcoal-950 dark:text-white mb-1">
                      Weighted Priority Formula
                    </div>
                    <code className="text-[11px] text-coral-600 dark:text-coral-400 font-mono font-bold block">
                      0.5×Urgency + 0.3×Importance + 0.2×Effort
                    </code>
                    <p className="mt-1.5 leading-relaxed">
                      Normalizes remaining deadline hours, task weightage, and effort hours into a
                      0–100 score.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800">
                    <div className="font-extrabold text-charcoal-950 dark:text-white mb-1">
                      Custom Binary Max Heap
                    </div>
                    <p className="leading-relaxed">
                      Maintains active tasks in <code className="font-mono text-lime-700 dark:text-lime-400">O(log N)</code>{' '}
                      insert/update time and peeks the top recommendation in{' '}
                      <code className="font-mono text-lime-700 dark:text-lime-400">O(1)</code>.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-800">
                    <div className="font-extrabold text-charcoal-950 dark:text-white mb-1">
                      Hash Map &amp; Cloud Sync
                    </div>
                    <p className="leading-relaxed">
                      Pairs an in-memory <code className="font-mono text-coral-500">Map</code> for{' '}
                      <code className="font-mono text-coral-500">O(1)</code> task lookups with
                      Supabase Auth &amp; Row-Level Security persistence.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </RevealOnScroll>
        </section>

        {/* 6. Humorous Procrastination Section: "The Wall of Excuses" */}
        <section
          id="excuses"
          className="px-4 sm:px-8 py-20 sm:py-24 bg-white dark:bg-charcoal-850 border-t border-cream-300/80 dark:border-charcoal-800"
        >
          <div className="max-w-6xl mx-auto">
            <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-black uppercase tracking-widest text-coral-500">
                Student Reality Check
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-charcoal-950 dark:text-white mt-2">
                The &quot;Kal Se Pakka&quot; Hall of Fame 💀
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-600 dark:text-charcoal-300 mt-2.5">
                Recognize any of these legendary excuses? It&apos;s time to retire them.
              </p>
            </RevealOnScroll>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {EXCUSES.map((item, idx) => (
                <RevealOnScroll key={item.outcome} delay={idx * 80}>
                  <div className="h-full p-6 rounded-3xl bg-cream-50 dark:bg-charcoal-900 border border-cream-200 dark:border-charcoal-750 shadow-card-light dark:shadow-card-dark hover:-translate-y-1 hover:border-coral-500/40 transition-all flex flex-col justify-between">
                    <div>
                      <span className="text-3xl inline-block" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <p className="text-sm font-bold text-charcoal-900 dark:text-cream-100 mt-3 italic leading-snug">
                        {item.quote}
                      </p>
                    </div>
                    <div className="text-[11px] text-coral-600 dark:text-coral-400 font-extrabold mt-4 pt-3 border-t border-cream-200 dark:border-charcoal-800 uppercase tracking-wider">
                      {item.outcome}
                    </div>
                  </div>
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Bottom Conversion Banner */}
        <section className="px-4 sm:px-8 py-20 sm:py-24 bg-cream-200/80 dark:bg-charcoal-950 border-t border-cream-300 dark:border-charcoal-800">
          <RevealOnScroll className="max-w-4xl mx-auto text-center space-y-6">
            <div className="inline-flex p-3.5 rounded-2xl bg-coral-500 text-white font-black text-2xl shadow-coral-glow">
              <span aria-hidden="true">⏳</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black text-charcoal-950 dark:text-white tracking-tight leading-tight">
              Ready to turn &quot;Kal Se&quot; into{' '}
              <span className="text-coral-500">&quot;Aaj Hi&quot;</span>?
            </h2>
            <p className="text-sm sm:text-base text-charcoal-600 dark:text-charcoal-300 max-w-xl mx-auto leading-relaxed">
              Join students who have stopped postponing and started executing. Create a free
              account in seconds or jump right into Instant Demo.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onOpenAuth('signup')}
                icon={ArrowRight}
                iconPosition="right"
                className="shadow-coral-glow w-full sm:w-auto"
              >
                Create Your Free Account Now
              </Button>
              <Button
                variant="lime"
                size="lg"
                onClick={() => loginAsGuest('College Scholar')}
                icon={Rocket}
                iconPosition="left"
                className="w-full sm:w-auto shadow-lime-glow"
              >
                Try Instant Demo
              </Button>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* 8. Polished Footer */}
      <footer className="bg-cream-100 dark:bg-charcoal-900 border-t border-cream-300 dark:border-charcoal-800 px-6 py-12 text-xs text-charcoal-600 dark:text-charcoal-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-cream-300/80 dark:border-charcoal-800">
          <div className="sm:col-span-2 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-coral-500 flex items-center justify-center text-white text-base shadow-sm">
                <span aria-hidden="true">⏳</span>
              </div>
              <span className="font-black text-sm tracking-tight text-charcoal-950 dark:text-white">
                KAL SE PAKKA
              </span>
            </div>
            <p className="max-w-sm leading-relaxed text-charcoal-600 dark:text-charcoal-400">
              Your deadlines aren&apos;t going to chase themselves. Smart student task
              prioritization and procrastination tracking, built to turn tomorrow into today.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold uppercase tracking-wider text-[11px] text-charcoal-900 dark:text-cream-100">
              Explore
            </div>
            <ul className="space-y-2 font-semibold">
              <li>
                <a href="#features" className="link-underline hover:text-coral-500 transition-colors">
                  Benefits
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="link-underline hover:text-coral-500 transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#excuses" className="link-underline hover:text-coral-500 transition-colors">
                  Wall of Excuses
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-extrabold uppercase tracking-wider text-[11px] text-charcoal-900 dark:text-cream-100">
              Get Started
            </div>
            <ul className="space-y-2 font-semibold">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup')}
                  className="link-underline hover:text-coral-500 transition-colors cursor-pointer"
                >
                  Create Free Account
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAuth('login')}
                  className="link-underline hover:text-coral-500 transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => loginAsGuest('College Scholar')}
                  className="link-underline hover:text-coral-500 transition-colors cursor-pointer"
                >
                  Try Instant Demo
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-charcoal-500 dark:text-charcoal-400">
          <span>KAL SE PAKKA • Smart Procrastination &amp; Task Management</span>
          <span>Built with React 18, Vite, Tailwind CSS &amp; Supabase</span>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
