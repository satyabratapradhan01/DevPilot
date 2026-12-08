import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import TechStrip from '../components/TechStrip';
import BuildDemo from '../components/BuildDemo';
import ProductShowcase from '../components/ProductShowcase';
import FeatureGrid from '../components/FeatureGrid';
import Pricing from '../components/Pricing';
import FAQ from '../components/FAQ';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';
import { saveDraft } from '../utils/draft';

const Home = () => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  // Accepts a plain string (templates, CTAs) or the composer's { text, attachments, model, mode }.
  const handlePromptLaunch = (input = '') => {
    const draft = typeof input === 'string' ? { text: input, attachments: [] } : input;
    if (draft.text?.trim() || draft.attachments?.length) saveDraft(draft);
    navigate(isLoggedIn ? '/dashboard' : '/signup');
  };

  // Paid plans open the Razorpay checkout on the dashboard (after sign-up if needed).
  const handleSelectPlan = (planId, yearly) => {
    if (!planId || planId === 'free') return handlePromptLaunch('');
    const target = `/dashboard?upgrade=${planId}${yearly ? '&cycle=yearly' : ''}`;
    if (isLoggedIn) navigate(target);
    else {
      sessionStorage.setItem('devpilot.afterAuth', target);
      navigate('/signup');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#16130F] overflow-x-clip">
      <Navbar
        isLoggedIn={isLoggedIn}
        onLogin={() => navigate('/login')}
        onSignUp={() => navigate('/signup')}
        onDashboard={() => navigate('/dashboard')}
      />
      <main>
        <Hero onPromptSubmit={handlePromptLaunch} />
        <TechStrip />
        <BuildDemo onPromptSubmit={handlePromptLaunch} />
        <ProductShowcase onSelectTemplate={handlePromptLaunch} />
        <FeatureGrid />
        <Pricing onSelectPlan={handleSelectPlan} />
        <FAQ />
        <FinalCTA onGetStarted={() => handlePromptLaunch('')} />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
