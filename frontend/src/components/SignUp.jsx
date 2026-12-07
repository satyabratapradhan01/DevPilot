import { motion } from 'motion/react';
import {
  Mail,
  User,
  Briefcase,
  KeyRound,
  ArrowLeft,
  Zap,
  Sparkles,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ApiContext } from '../context/ApiContext';

const PROFESSIONS = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full-Stack Developer',
  'Student',
  'UI/UX Designer',
  'Product Manager',
  'Founder / Entrepreneur',
  'Freelancer',
  'Other',
];

export default function SignUp() {
  const [step, setStep] = useState(1); // 1: enter email, 2: verify OTP, 3: name & profession
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [registrationToken, setRegistrationToken] = useState('');
  const [name, setName] = useState('');
  const [profession, setProfession] = useState('Software Engineer');
  const [customProfession, setCustomProfession] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { authUrl } = useContext(ApiContext);
  const navigate = useNavigate();

  // Step 1: Send OTP to Gmail
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/register-otp/send`, { email });
      setSuccess(res.data.message || 'OTP sent to your email.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/register-otp/verify`, { email, otp });
      setRegistrationToken(res.data.registrationToken);
      setSuccess('Email verified! Tell us a bit about yourself.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Save basic info & complete registration
  const handleCompleteRegister = async (e) => {
    e.preventDefault();
    const finalProfession =
      profession === 'Other' ? customProfession.trim() : profession;

    if (!name.trim() || !finalProfession) {
      setError('Please enter your name and working profession.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/register-otp/complete`, {
        registrationToken,
        name: name.trim(),
        profession: finalProfession,
      });

      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <button
          onClick={() => (step === 2 ? setStep(1) : navigate('/'))}
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 2 ? 'Change email' : 'Back to home'}
        </button>

        <div className="glass p-8 md:p-12 rounded-[2.5rem] relative overflow-hidden">
          <Sparkles className="absolute -top-4 -right-4 w-32 h-32 text-brand-primary/10 rotate-12" />

          <div className="text-center mb-10 relative z-10">
            <div className="w-12 h-12 bg-linear-to-br from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="text-4xl font-bold mb-3 tracking-tighter">
              {step === 3 ? 'Complete Your Profile.' : 'Enter the Ecosystem.'}
            </h1>
            <p className="text-slate-500">
              {step === 1 && 'Sign up with Google, GitHub, or Gmail OTP.'}
              {step === 2 && `Enter the 6-digit OTP sent to ${email}`}
              {step === 3 && 'Just a couple details before you start building.'}
            </p>
          </div>

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/github`)}
                  className="flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium"
                >
                  <FaGithub className="w-5 h-5" />
                  GitHub
                </button>
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/google`)}
                  className="flex items-center justify-center gap-3 py-3 border border-white/5 rounded-2xl hover:bg-white/5 transition-all font-medium"
                >
                  <FcGoogle className="w-5 h-5" />
                  Google
                </button>
              </div>

              <div className="relative mb-8 text-center text-xs font-mono text-slate-700 uppercase tracking-widest">
                <span className="bg-bg-base px-4 relative z-10">or register with gmail otp</span>
                <div className="absolute top-1/2 left-0 right-0 h-px bg-white/5" />
              </div>
            </>
          )}

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium text-center">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-400 text-sm font-medium text-center">
              {success}
            </div>
          )}

          {step === 1 && (
            <form className="space-y-4" onSubmit={handleSendOtp}>
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">
                  Gmail / Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="email"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4 relative overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Sending OTP...
                    </>
                  ) : (
                    'Send OTP'
                  )}
                </span>
              </button>
            </form>
          )}

          {step === 2 && (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">
                  6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={loading}
                    maxLength={6}
                    required
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium tracking-[0.3em] text-center"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !otp.trim()}
                className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying OTP...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify OTP
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full text-xs text-slate-500 hover:text-white transition-colors mt-2"
              >
                Didn't receive it? Resend OTP
              </button>
            </form>
          )}

          {step === 3 && (
            <form className="space-y-4" onSubmit={handleCompleteRegister}>
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">
                  Working Profession
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <select
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    disabled={loading}
                    className="signup-input w-full bg-[#141414] border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium text-white"
                  >
                    {PROFESSIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {profession === 'Other' && (
                <div className="space-y-2">
                  <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">
                    Specify Your Role
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Data Scientist"
                    value={customProfession}
                    onChange={(e) => setCustomProfession(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  'Get Started for Free'
                )}
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-white hover:text-brand-primary transition-colors font-medium"
            >
              Log in now
            </button>
          </p>

          <div className="mt-8 pt-8 border-t border-white/5 text-[10px] text-slate-600 text-center leading-relaxed">
            By creating an account, you agree to our{' '}
            <a href="#" className="underline decoration-white/10 hover:text-white transition-colors">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="underline decoration-white/10 hover:text-white transition-colors">
              Privacy Policy
            </a>
            .
          </div>
        </div>
      </motion.div>
    </div>
  );
}
