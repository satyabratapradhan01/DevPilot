/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import FeatureGrid from './components/FeatureGrid';
import ProductShowcase from './components/ProductShowcase';
import Pricing from './components/Pricing';
import Footer from './components/Footer';
import Login from './components/Login';
import ForgotPassword from './components/ForgotPassword';
import SignUp from './components/SignUp';
import Stats from './components/Stats';
import Testimonials from './components/Testimonials';
import FinalCTA from './components/FinalCTA';

export default function App() {
  const [view, setView] = useState('home');

  if (view === 'login') {
    return (
      <Login
        onBack={() => setView('home')}
        onSignUp={() => setView('signup')}
        onForgot={() => setView('forgot')}
      />
    );
  }

  if (view === 'forgot') {
    return <ForgotPassword onBack={() => setView('login')} />;
  }

  if (view === 'signup') {
    return <SignUp onBack={() => setView('home')} onLogin={() => setView('login')} />;
  }

  return (
    <div className="min-h-screen bg-bg-base overflow-x-hidden selection:bg-brand-primary/30 selection:text-white">
      <Navbar onLogin={() => setView('login')} onSignUp={() => setView('signup')} />
      <main>
        <Hero onGetStarted={() => setView('signup')} />
        <Stats />
        <FeatureGrid />
        <ProductShowcase />
        <Testimonials />
        <Pricing onSelectPlan={() => setView('signup')} />
        <FinalCTA onGetStarted={() => setView('signup')} />
      </main>
      <Footer />
    </div>
  );
}

