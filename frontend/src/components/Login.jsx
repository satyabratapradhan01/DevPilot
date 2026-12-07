import { Mail, KeyRound, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useState, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ApiContext } from '../context/ApiContext';
import DevPilotLogo from './DevPilotLogo';

export default function Login() {
  const location = useLocation();
  const [step, setStep] = useState(1); // 1: enter email, 2: enter OTP
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(location.state?.error || '');
  const [success, setSuccess] = useState('');

  const { authUrl } = useContext(ApiContext);
  const navigate = useNavigate();

  // Step 1: Send Login OTP to Gmail
  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/login-otp/send`, { email });
      setSuccess(res.data.message || 'Login OTP sent to your email.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & sign in
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/login-otp/verify`, { email, otp });
      localStorage.setItem('token', res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid or expired OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] grid-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <button
          onClick={() => (step === 2 ? setStep(1) : navigate('/'))}
          className="mb-6 flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 2 ? 'Change email' : 'Back to home'}
        </button>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] shadow-md p-8 md:p-10 rounded-2xl">
          <div className="text-center mb-8">
            <DevPilotLogo className="w-14 h-14 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2 text-[#0F172A]">Welcome back.</h1>
            <p className="text-[#64748B] text-sm">
              {step === 1
                ? 'Sign in with Google, GitHub, or Gmail OTP.'
                : `Enter the 6-digit OTP sent to ${email}`}
            </p>
          </div>

          {step === 1 && (
            <>
              <div className="space-y-3 mb-7">
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/github`)}
                  className="w-full flex items-center justify-center gap-3 py-3 bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A] rounded-xl hover:bg-[#E0F2FE]/60 hover:border-[#818CF8] transition-all font-medium text-sm cursor-pointer"
                >
                  <FaGithub className="w-5 h-5" />
                  Continue with GitHub
                </button>
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/google`)}
                  className="w-full flex items-center justify-center gap-3 py-3 bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A] rounded-xl hover:bg-[#E0F2FE]/60 hover:border-[#818CF8] transition-all font-medium text-sm cursor-pointer"
                >
                  <FcGoogle className="w-5 h-5" />
                  Continue with Google
                </button>
              </div>

              <div className="relative mb-7 text-center text-xs font-mono text-[#64748B] uppercase tracking-widest">
                <span className="bg-[#FFFFFF] px-4 relative z-10">or use gmail otp</span>
                <div className="absolute top-1/2 left-0 right-0 h-px bg-[#E2E8F0]" />
              </div>
            </>
          )}

          {error && (
            <div role="alert" className="mb-4 px-4 py-3 bg-[#DC2626]/10 border border-[#DC2626]/25 rounded-xl text-[#DC2626] text-sm font-medium text-center">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 px-4 py-3 bg-[#16A34A]/10 border border-[#16A34A]/25 rounded-xl text-[#16A34A] text-sm font-medium text-center">
              {success}
            </div>
          )}

          {step === 1 ? (
            <form className="space-y-4" onSubmit={handleSendOtp}>
              <div className="space-y-2">
                <label htmlFor="login-email" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  Gmail / Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all font-medium text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="w-full py-3.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl transition-all shadow-md shadow-[#4F46E5]/20 mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending OTP...
                  </>
                ) : (
                  'Send OTP'
                )}
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="space-y-2">
                <label htmlFor="login-otp" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="login-otp"
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    disabled={loading}
                    maxLength={6}
                    required
                    className="signup-input w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all font-medium tracking-[0.3em] text-center text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !otp.trim()}
                className="w-full py-3.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl transition-all shadow-md shadow-[#4F46E5]/20 mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify & Sign In
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSendOtp}
                disabled={loading}
                className="w-full text-xs text-[#64748B] hover:text-[#4F46E5] transition-colors mt-2 cursor-pointer"
              >
                Didn't receive it? Resend OTP
              </button>
            </form>
          )}

          <p className="mt-7 text-center text-sm text-[#64748B]">
            Don't have an account?{' '}
            <button
              onClick={() => navigate('/signup')}
              className="text-[#4F46E5] hover:text-[#4338CA] transition-colors font-semibold cursor-pointer"
            >
              Sign up free
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
