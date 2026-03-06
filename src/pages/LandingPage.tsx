import React from 'react';
import { motion } from 'motion/react';
import { SignInButton, SignUpButton, useAuth } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';
import { Sparkles, Network, ArrowRight, Bot, Zap, Globe } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500/30 font-sans overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 z-0">
        <div className="absolute top-0 left-1/4 w-[40rem] h-[40rem] bg-emerald-500/10 rounded-full blur-[120px] mix-blend-screen opacity-50 animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-emerald-600/10 rounded-full blur-[100px] mix-blend-screen opacity-30" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <span className="text-black font-black text-xl">S</span>
          </div>
          <span className="text-xl font-bold tracking-tighter text-white">Simply-Connect</span>
        </div>
        <div className="flex items-center gap-6 text-sm font-medium">
          <SignInButton mode="modal">
            <button className="text-zinc-400 hover:text-white transition-colors">Sign In</button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="px-5 py-2.5 bg-white text-black rounded-full hover:bg-zinc-200 transition-all font-semibold shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Get Started
            </button>
          </SignUpButton>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-40 text-center flex flex-col items-center justify-center min-h-[80vh]">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center max-w-4xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-zinc-800 bg-zinc-900/50 backdrop-blur-md mb-8">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold tracking-wide text-zinc-300 uppercase">The New Standard for Collaboration</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] mb-8 bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">
            DEFY GRAVITY.<br />
            <span className="text-emerald-400 filter drop-shadow-[0_0_30px_rgba(52,211,153,0.3)]">BUILD TEAMS.</span>
          </h1>

          <p className="max-w-2xl text-xl text-zinc-400 mb-12 font-light leading-relaxed">
            Simply-Connect brings students, mentors, and brilliant ideas into a single orbit. Frictionless networking, AI-powered matching, and zero gravity to hold back your potential.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <SignUpButton mode="modal">
              <button className="px-8 py-4 bg-emerald-500 text-black rounded-full font-bold text-lg hover:bg-emerald-400 hover:scale-[1.02] transition-all flex items-center gap-2 shadow-[0_0_40px_rgba(16,185,129,0.3)]">
                Launch Your Profile <ArrowRight className="w-5 h-5" />
              </button>
            </SignUpButton>
          </div>
        </motion.div>

        {/* Floating Abstract UI Elements (Anti-Gravity effect) */}
        <motion.div
          className="absolute left-10 top-1/4 p-4 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl hidden lg:block shadow-2xl"
          animate={{ y: [-20, 20, -20], rotate: [0, 5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <Network className="w-8 h-8 text-emerald-400 mb-2" />
          <p className="text-xs font-bold text-zinc-300">Smart Matching</p>
        </motion.div>

        <motion.div
          className="absolute right-20 top-1/3 p-4 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl hidden lg:block shadow-2xl"
          animate={{ y: [20, -20, 20], rotate: [0, -5, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        >
          <Bot className="w-8 h-8 text-emerald-400 mb-2" />
          <p className="text-xs font-bold text-zinc-300">AI Assistant</p>
        </motion.div>

        <motion.div
          className="absolute left-1/4 bottom-[-10%] p-4 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-2xl hidden lg:block shadow-2xl"
          animate={{ y: [-15, 15, -15], x: [-10, 10, -10] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        >
          <Zap className="w-8 h-8 text-emerald-400 mb-2" />
          <p className="text-xs font-bold text-zinc-300">Micro-Collabs</p>
        </motion.div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 border-t border-zinc-900 py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between text-zinc-500 text-sm">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Globe className="w-4 h-4" />
            <span>Simply-Connect © 2026. Designed for the Future.</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">System Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
