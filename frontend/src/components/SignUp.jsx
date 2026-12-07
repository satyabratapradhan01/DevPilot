import {
  Mail,
  User,
  Briefcase,
  KeyRound,
  ArrowLeft,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ApiContext } from '../context/ApiContext';
import DevPilotLogo from './DevPilotLogo';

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
    <div className="min-h-screen bg-[#F8FAFC] grid-bg flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <button
          onClick={() => (step === 2 ? setStep(1) : navigate('/'))}
          className="mb-6 flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          {step === 2 ? 'Change email' : 'Back to home'}
        </button>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] shadow-md p-8 md:p-10 rounded-2xl relative">
          <div className="text-center mb-8">
            <DevPilotLogo className="w-14 h-14 mx-auto mb-4" />
            <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-tight text-[#0F172A]">
              {step === 3 ? 'Complete Your Profile.' : 'Start building free.'}
            </h1>
            <p className="text-[#64748B] text-sm">
              {step === 1 && 'Sign up with Google, GitHub, or Gmail OTP.'}
              {step === 2 && `Enter the 6-digit OTP sent to ${email}`}
              {step === 3 && 'Just a couple details before you start building.'}
            </p>
          </div>

          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-7">
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/github`)}
                  className="flex items-center justify-center gap-3 py-3 bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A] rounded-xl hover:bg-[#E0F2FE]/60 hover:border-[#818CF8] transition-all font-medium text-sm cursor-pointer"
                >
                  <FaGithub className="w-5 h-5" />
                  GitHub
                </button>
                <button
                  type="button"
                  onClick={() => (window.location.href = `${authUrl}/google`)}
                  className="flex items-center justify-center gap-3 py-3 bg-[#FFFFFF] border border-[#E2E8F0] text-[#0F172A] rounded-xl hover:bg-[#E0F2FE]/60 hover:border-[#818CF8] transition-all font-medium text-sm cursor-pointer"
                >
                  <FcGoogle className="w-5 h-5" />
                  Google
                </button>
              </div>

              <div className="relative mb-7 text-center text-xs font-mono text-[#64748B] uppercase tracking-widest">
                <span className="bg-[#FFFFFF] px-4 relative z-10">or register with gmail otp</span>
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

          {step === 1 && (
            <form className="space-y-4" onSubmit={handleSendOtp}>
              <div className="space-y-2">
                <label htmlFor="signup-email" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  Gmail / Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="signup-email"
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
          )}

          {step === 2 && (
            <form className="space-y-4" onSubmit={handleVerifyOtp}>
              <div className="space-y-2">
                <label htmlFor="signup-otp" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  6-Digit OTP
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="signup-otp"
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
                className="w-full text-xs text-[#64748B] hover:text-[#4F46E5] transition-colors mt-2 cursor-pointer"
              >
                Didn't receive it? Resend OTP
              </button>
            </form>
          )}

          {step === 3 && (
            <form className="space-y-4" onSubmit={handleCompleteRegister}>
              <div className="space-y-2">
                <label htmlFor="signup-name" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <input
                    id="signup-name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all font-medium text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="signup-profession" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                  Working Profession
                </label>
                <div className="relative">
                  <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
                  <select
                    id="signup-profession"
                    value={profession}
                    onChange={(e) => setProfession(e.target.value)}
                    disabled={loading}
                    className="signup-input w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl py-3 pl-11 pr-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all font-medium text-sm text-[#0F172A]"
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
                  <label htmlFor="signup-custom-profession" className="block text-xs font-mono text-[#64748B] uppercase tracking-widest pl-1">
                    Specify Your Role
                  </label>
                  <input
                    id="signup-custom-profession"
                    type="text"
                    placeholder="e.g. Data Scientist"
                    value={customProfession}
                    onChange={(e) => setCustomProfession(e.target.value)}
                    disabled={loading}
                    required
                    className="signup-input w-full bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/30 focus:border-[#4F46E5] transition-all font-medium text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !name.trim()}
                className="w-full py-3.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold rounded-xl transition-all shadow-md shadow-[#4F46E5]/20 mt-2 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer text-sm"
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

          <p className="mt-7 text-center text-sm text-[#64748B]">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-[#4F46E5] hover:text-[#4338CA] transition-colors font-semibold cursor-pointer"
            >
              Log in now
            </button>
          </p>

          <div className="mt-6 pt-6 border-t border-[#E2E8F0] text-[11px] text-[#64748B] text-center leading-relaxed">
            By creating an account, you agree to our{' '}
            <a href="#" className="underline decoration-[#E2E8F0] hover:text-[#0F172A] transition-colors">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="underline decoration-[#E2E8F0] hover:text-[#0F172A] transition-colors">
              Privacy Policy
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
