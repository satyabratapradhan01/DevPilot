import { motion } from 'motion/react';
import { Mail, User, Lock, ArrowLeft, Zap, Sparkles } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';

export default function SignUp({ onBack, onLogin }) {
  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <button 
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </button>

        <div className="glass p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden">
          {/* Decorative Sparkle */}
          <Sparkles className="absolute -top-4 -right-4 w-32 h-32 text-brand-primary/10 rotate-12" />
          
          <div className="text-center mb-10 relative z-10">
            <div className="w-12 h-12 bg-linear-to-br from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="text-4xl font-bold mb-3 tracking-tighter">Enter the Ecosystem.</h1>
            <p className="text-slate-500">Free forever for personal projects. Scale as you grow.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button className="flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium">
              <FaGithub className="w-5 h-5" />
              GitHub
            </button>
            <button className="flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium">
              <FcGoogle className="w-5 h-5" />
              Google
            </button>
          </div>

          <div className="relative mb-8 text-center text-xs font-mono text-slate-700 uppercase tracking-widest">
            <span className="bg-bg-base px-4 relative z-10">or create account</span>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5" />
          </div>

          <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div className="space-y-2">
              <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                <input 
                  type="text" 
                  placeholder="John Doe"
                  className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                />
              </div>
            </div>

            
            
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
            </div>

            <button className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-6 relative overflow-hidden group">
              <span className="relative z-10">Get Started for Free</span>
              <div className="absolute inset-0 bg-linear-to-r from-brand-primary/20 to-brand-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <button 
              onClick={onLogin}
              className="text-white hover:text-brand-primary transition-colors font-medium"
            >
              Log in now
            </button>
          </p>

          <div className="mt-8 pt-8 border-t border-white/5 text-[10px] text-slate-600 text-center leading-relaxed">
            By creating an account, you agree to our{' '}
            <a href="#" className="underline decoration-white/10 hover:text-white transition-colors">Terms of Service</a> and{' '}
            <a href="#" className="underline decoration-white/10 hover:text-white transition-colors">Privacy Policy</a>.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
