import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import ProductShowcase from '../components/ProductShowcase';
import FeatureGrid from '../components/FeatureGrid';
import Pricing from '../components/Pricing';
import FinalCTA from '../components/FinalCTA';
import Footer from '../components/Footer';

const Home = () => {
  const navigate = useNavigate();
  const isLoggedIn = Boolean(localStorage.getItem('token'));

  const handlePromptLaunch = (initialPrompt = '') => {
    if (isLoggedIn) {
      navigate('/dashboard', { state: { initialPrompt } });
    } else {
      navigate('/signup', { state: { initialPrompt } });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] overflow-x-hidden">
      <Navbar
        isLoggedIn={isLoggedIn}
        onLogin={() => navigate('/login')}
        onSignUp={() => navigate('/signup')}
        onDashboard={() => navigate('/dashboard')}
      />
      <main>
        <Hero onPromptSubmit={handlePromptLaunch} />
        <ProductShowcase onSelectTemplate={handlePromptLaunch} />
        <FeatureGrid />
        <Pricing onSelectPlan={() => handlePromptLaunch('')} />
        <FinalCTA onGetStarted={() => handlePromptLaunch('')} />
      </main>
      <Footer />
    </div>
  );
};

export default Home;
