import { useContext, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  PiArrowRightBold,
  PiBriefcaseDuotone,
  PiCaretDownBold,
  PiEnvelopeSimpleDuotone,
  PiShieldCheckFill,
  PiSpinnerGapBold,
  PiUserDuotone,
} from 'react-icons/pi';
import { ApiContext } from '../context/ApiContext';
import { apiError } from '../utils/apiError';
import AuthLayout, { Alert, Divider, SocialButtons } from './auth/AuthLayout';
import OtpInput from './auth/OtpInput';
import { takeAfterAuth } from '../utils/draft';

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

const TITLES = {
  1: 'Start building free.',
  2: 'Check your inbox.',
  3: 'One last thing.',
};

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
  const location = useLocation();

  // Step 1: Send OTP to Gmail
  const handleSendOtp = async (e) => {
    e?.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/register-otp/send`, { email });
      setSuccess(res.data.message || 'Code sent to your email.');
      setOtp('');
      setStep(2);
    } catch (err) {
      setError(apiError(err, 'Failed to send OTP.'));
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otp.length < 6) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await axios.post(`${authUrl}/register-otp/verify`, { email, otp });
      setRegistrationToken(res.data.registrationToken);
      setSuccess('Email verified.');
      setStep(3);
    } catch (err) {
      setError(apiError(err, 'Invalid or expired OTP.'));
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Save basic info & complete registration
  const handleCompleteRegister = async (e) => {
    e.preventDefault();
    const finalProfession = profession === 'Other' ? customProfession.trim() : profession;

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
      navigate(takeAfterAuth(), { state: { initialPrompt: location.state?.initialPrompt || '' } });
    } catch (err) {
      setError(apiError(err, 'Registration failed.'));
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

  const subtitle = {
    1: 'Create your account in under a minute. No credit card needed.',
    2: (
      <>
        We sent a 6-digit code to <span className="font-medium text-[#16130F]">{email}</span>.
      </>
    ),
    3: 'Tell us a little about you so we can tailor DevPilot.',
  }[step];

  return (
    <AuthLayout
      title={TITLES[step]}
      subtitle={subtitle}
      onBack={goBack}
      backLabel={step === 2 ? 'Change email' : 'Back to home'}
      steps={3}
      currentStep={step}
      footer={
        <div className="space-y-4">
          <p className="text-[14.5px] text-[#16130F]/60">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('/login', { state: location.state })}
              className="font-semibold text-[#0B2E9E] hover:underline underline-offset-4 cursor-pointer"
            >
              Log in
            </button>
          </p>
          <p className="text-[12.5px] leading-relaxed text-[#16130F]/45">
            By creating an account, you agree to our{' '}
            <a href="#" className="underline underline-offset-2 hover:text-[#16130F]">Terms of Service</a> and{' '}
            <a href="#" className="underline underline-offset-2 hover:text-[#16130F]">Privacy Policy</a>.
          </p>
        </div>
      }
    >
      {error && <Alert>{error}</Alert>}
      {success && step !== 1 && <Alert tone="success">{success}</Alert>}

      {step === 1 && (
        <>
          <SocialButtons authUrl={authUrl} compact />
          <Divider>or with an email code</Divider>

          <form className="space-y-4" onSubmit={handleSendOtp}>
            <div>
              <label htmlFor="signup-email" className="block mb-2 text-[14px] font-medium text-[#16130F]/80">
                Email address
              </label>
              <div className="relative">
                <PiEnvelopeSimpleDuotone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#16130F]/40 pointer-events-none" />
                <input
                  id="signup-email"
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
                  Continue
                  <PiArrowRightBold className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </>
      )}

      {step === 2 && (
        <form className="space-y-5" onSubmit={handleVerifyOtp}>
          <div>
            <label htmlFor="signup-otp" className="block mb-2.5 text-[14px] font-medium text-[#16130F]/80">
              6-digit code
            </label>
            <OtpInput idPrefix="signup-otp" value={otp} onChange={setOtp} disabled={loading} />
          </div>

          <button type="submit" disabled={loading || otp.length < 6} className="btn-navy w-full h-12 text-[15.5px]">
            {loading ? (
              <>
                <PiSpinnerGapBold className="w-4 h-4 animate-spin" />
                Verifying…
              </>
            ) : (
              <>
                <PiShieldCheckFill className="w-4 h-4" />
                Verify email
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

      {step === 3 && (
        <form className="space-y-4" onSubmit={handleCompleteRegister}>
          <div>
            <label htmlFor="signup-name" className="block mb-2 text-[14px] font-medium text-[#16130F]/80">
              Full name
            </label>
            <div className="relative">
              <PiUserDuotone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#16130F]/40 pointer-events-none" />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                placeholder="Ada Lovelace"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
                required
                autoFocus
                className="auth-field w-full h-12 pl-12 pr-4 text-[15.5px]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-profession" className="block mb-2 text-[14px] font-medium text-[#16130F]/80">
              What do you do?
            </label>
            <div className="relative">
              <PiBriefcaseDuotone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#16130F]/40 pointer-events-none" />
              <select
                id="signup-profession"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                disabled={loading}
                className="auth-field w-full h-12 pl-12 pr-10 text-[15.5px] appearance-none cursor-pointer"
              >
                {PROFESSIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <PiCaretDownBold className="absolute right-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#16130F]/45 pointer-events-none" />
            </div>
          </div>

          {profession === 'Other' && (
            <div>
              <label htmlFor="signup-custom-profession" className="block mb-2 text-[14px] font-medium text-[#16130F]/80">
                Your role
              </label>
              <input
                id="signup-custom-profession"
                type="text"
                placeholder="e.g. Data Scientist"
                value={customProfession}
                onChange={(e) => setCustomProfession(e.target.value)}
                disabled={loading}
                required
                className="auth-field w-full h-12 px-4 text-[15.5px]"
              />
            </div>
          )}

          <button type="submit" disabled={loading || !name.trim()} className="btn-hot w-full h-12 gap-2 text-[15.5px] font-semibold">
            {loading ? (
              <>
                <PiSpinnerGapBold className="w-4 h-4 animate-spin" />
                Creating account…
              </>
            ) : (
              <>
                Start building
                <PiArrowRightBold className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
