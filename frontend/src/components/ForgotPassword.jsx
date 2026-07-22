import { motion } from 'motion/react';
import { Mail, Lock, ArrowLeft, Zap, ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ApiContext } from '../context/ApiContext';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState(1); // 1 = send OTP, 2 = verify OTP & reset
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { authUrl } = useContext(ApiContext);
  const navigate = useNavigate();

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/send-otp`, { email });
      setSuccess(res.data.message || 'OTP sent to your email!');
      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Failed to send OTP.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp.trim() || !newPassword.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/forgot-password`, {
        email,
        otp,
        newPassword,
      });
      setSuccess(res.data.message || 'Password reset success! Redirecting...');

      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Password reset failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <button
          onClick={() => step === 2 ? setStep(1) : navigate('/login')}
          className="mb-8 flex items-center gap-2 text-sm text-slate-500 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 2 ? 'Back to email' : 'Back to login'}
        </button>

        <div className="glass p-8 md:p-10 rounded-[2.5rem]">
          <div className="text-center mb-10">
            <div className="w-12 h-12 bg-linear-to-br from-brand-primary to-brand-secondary rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {step === 1 ? 'Reset your password.' : 'Enter OTP & new password.'}
            </h1>
            <p className="text-slate-500">
              {step === 1
                ? "Enter your email and we'll send you an OTP."
                : `OTP sent to ${email}`}
            </p>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium text-center">
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div className="mb-4 px-4 py-3 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-400 text-sm font-medium text-center">
              {success}
            </div>
          )}

          {step === 1 ? (
            /* Step 1: Enter email to receive OTP */
            <form className="space-y-4" onSubmit={handleSendOTP}>
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="email"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Send OTP
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Step 2: Enter OTP and new password */
            <form className="space-y-4" onSubmit={handleResetPassword}>
              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">OTP Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={loading}
                    maxLength={6}
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium tracking-[0.3em] text-center"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono text-slate-500 uppercase tracking-widest pl-1">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={loading}
                    className="signup-input w-full bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-medium"
                  />
                </div>
              </div>

              <button 
                type="submit"
                disabled={loading || !otp.trim() || !newPassword.trim()}
                className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-all shadow-xl shadow-white/10 mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Resetting...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Reset Password
                  </>
                )}
              </button>

              <button 
                type="button"
                onClick={handleSendOTP}
                disabled={loading}
                className="w-full text-xs text-slate-500 hover:text-white transition-colors mt-2"
              >
                Didn't receive it? Resend OTP
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-slate-500">
            Remembered it?{' '}
            <button onClick={() => navigate('/login')} className="text-white hover:text-brand-primary transition-colors font-medium">
              Back to login
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}