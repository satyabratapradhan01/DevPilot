import { useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { PiArrowRightBold, PiEnvelopeSimpleDuotone, PiShieldCheckFill, PiSpinnerGapBold } from 'react-icons/pi';
import { ApiContext } from '../context/ApiContext';
import { apiError } from '../utils/apiError';
import AuthLayout, { Alert, Divider, SocialButtons } from './auth/AuthLayout';
import OtpInput from './auth/OtpInput';
import { takeAfterAuth } from '../utils/draft';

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
    e?.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/login-otp/send`, { email });
      setSuccess(res.data.message || 'Login code sent to your email.');
      setOtp('');
      setStep(2);
    } catch (err) {
      setError(apiError(err, 'Failed to send OTP.'));
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP & sign in
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 6) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/login-otp/verify`, { email, otp });
      localStorage.setItem('token', res.data.token);
      navigate(takeAfterAuth(), { state: { initialPrompt: location.state?.initialPrompt || '' } });
    } catch (err) {
      setError(apiError(err, 'Invalid or expired OTP.'));
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    if (step === 2) {
      setStep(1);
      setSuccess('');
      setError('');
    } else {
      navigate('/');
    }
  };

  return (
    <AuthLayout
      title={step === 1 ? 'Welcome back.' : 'Check your inbox.'}
      subtitle={
        step === 1 ? (
          'Sign in to pick up where you left off.'
        ) : (
          <>
            We sent a 6-digit code to <span className="font-medium text-[#16130F]">{email}</span>.
          </>
        )
      }
      onBack={goBack}
      backLabel={step === 2 ? 'Change email' : 'Back to home'}
      footer={
        <p className="text-[14.5px] text-[#16130F]/60">
          New to DevPilot?{' '}
          <button
            type="button"
            onClick={() => navigate('/signup', { state: location.state })}
            className="font-semibold text-[#0B2E9E] hover:underline underline-offset-4 cursor-pointer"
          >
            Create a free account
          </button>
        </p>
      }
    >
      {error && <Alert>{error}</Alert>}
      {success && step === 2 && <Alert tone="success">{success}</Alert>}

      {step === 1 ? (
        <>
          <SocialButtons authUrl={authUrl} />
          <Divider>or with an email code</Divider>

          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block mb-2 text-[14px] font-medium text-[#16130F]/80">
                Email address
              </label>
              <div className="relative">
                <PiEnvelopeSimpleDuotone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#16130F]/40 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  required
                  className="auth-field w-full h-12 pl-12 pr-4 text-[15.5px]"
                />
              </div>
            </div>

            <button type="submit" disabled={loading || !email.trim()} className="btn-navy w-full h-12 text-[15.5px]">
              {loading ? (
                <>
                  <PiSpinnerGapBold className="w-4 h-4 animate-spin" />
                  Sending code…
                </>
              ) : (
                <>
                  Email me a code
                  <PiArrowRightBold className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div>
            <label htmlFor="login-otp" className="block mb-2.5 text-[14px] font-medium text-[#16130F]/80">
              6-digit code
            </label>
            <OtpInput idPrefix="login-otp" value={otp} onChange={setOtp} disabled={loading} />
          </div>

          <button type="submit" disabled={loading || otp.length < 6} className="btn-navy w-full h-12 text-[15.5px]">
            {loading ? (
              <>
                <PiSpinnerGapBold className="w-4 h-4 animate-spin" />
                Signing in…
              </>
            ) : (
              <>
                <PiShieldCheckFill className="w-4 h-4" />
                Verify and sign in
              </>
            )}
          </button>

          <p className="text-center text-[14px] text-[#16130F]/55">
            Didn&apos;t get it?{' '}
            <button
              type="button"
              onClick={handleSendOtp}
              disabled={loading}
              className="font-semibold text-[#0B2E9E] hover:underline underline-offset-4 disabled:opacity-50 cursor-pointer"
            >
              Resend code
            </button>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
