import React from 'react'
import { Route, Routes } from 'react-router-dom'

import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import FeatureGrid from "../components/FeatureGrid";
import ProductShowcase from "../components/ProductShowcase";
import Pricing from "../components/Pricing";
import Footer from "../components/Footer";
import Stats from "../components/Stats";
import Testimonials from "../components/Testimonials";
import FinalCTA from "../components/FinalCTA";
import { useNavigate } from 'react-router-dom';


const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-bg-base overflow-x-hidden">
            <Navbar
                onLogin={() => navigate("/login")}
                onSignUp={() => navigate("/signup")}
            />
            <main>
                <Hero onGetStarted={() => navigate("/signup")} />
                <Stats />
                <FeatureGrid />
                <ProductShowcase />
                <Testimonials />
                <Pricing onSelectPlan={() => navigate("/signup")} />
                <FinalCTA onGetStarted={() => navigate("/signup")} />
            </main>
            <Footer />
        </div>
    )
}

export default Home