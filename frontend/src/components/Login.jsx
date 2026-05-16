import { motion } from 'motion/react';
import { Mail, Lock, ArrowLeft, Zap } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';

export default function Login({ onBack, onSignUp, onForgot }) {
  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <button 
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>

        <div className="glass p-8 md:p-10 rounded-[2.5rem]">
          <div className="text-center mb-10">
            <div className="w-12 h-12 bg-linear-to-br from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">Welcome back.</h1>
            <p className="text-slate-500">Sign in to your DevPilot ecosystem.</p>
          </div>

          <div className="space-y-4 mb-8">
            <button className="w-full flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium">
              <FaGithub className="w-5 h-5" />
              Continue with GitHub
            </button>
            <button className="w-full flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium">
              <FcGoogle  className="w-5 h-5" />
              Continue with Google
            </button>
          </div>

          <div className="relative mb-8 text-center text-xs font-mono text-slate-700 uppercase tracking-widest">
            <span className="bg-bg-base px-4 relative z-10">or use email</span>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5" />
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input 
                  type="email" 
                  placeholder="name@company.com"
                  className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                />
              </div>
              <button
                type="button"
                onClick={onForgot}
                className="ml-auto block text-xs text-slate-500 hover:text-white transition-colors"
              >
                Forgot password?
              </button>
            </div>

            <button className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4">
              Sign In
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <button 
              onClick={onSignUp}
              className="text-white hover:text-brand-primary transition-colors font-medium"
            >
              Sign up free
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
