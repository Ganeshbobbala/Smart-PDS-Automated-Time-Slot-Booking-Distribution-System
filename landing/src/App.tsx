import { useEffect, useState } from 'react';
import { BackgroundParticles } from './components/BackgroundParticles';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { LiveStats } from './components/LiveStats';
import { QueueTransformation } from './components/QueueTransformation';
import { HowItWorks } from './components/HowItWorks';
import { SlotBookingDemo } from './components/SlotBookingDemo';
import { SmartAllocation } from './components/SmartAllocation';
import { DistributionFlow } from './components/DistributionFlow';
import { DashboardPreview } from './components/DashboardPreview';
import { MobileExperience } from './components/MobileExperience';
import { ImpactStats } from './components/ImpactStats';
import { Features } from './components/Features';
import { Testimonials } from './components/Testimonials';
import { CTA } from './components/CTA';
import { Footer } from './components/Footer';

function App() {
  const [mousePos, setMousePos] = useState({ x: -200, y: -200 });

  // Custom Cursor Glow tracker
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative min-h-screen bg-govDark text-slate-100 overflow-x-hidden selection:bg-govCyan/30 selection:text-white">
      {/* Background digital network canvas */}
      <BackgroundParticles />

      {/* Ticker noise texture overlay */}
      <div className="noise-overlay" />

      {/* Custom Cursor Glow element */}
      <div
        className="cursor-glow-element hidden md:block"
        style={{
          left: `${mousePos.x}px`,
          top: `${mousePos.y}px`,
        }}
      />

      {/* Global Navigation Header */}
      <Navbar />

      {/* Landing Page Content Flow */}
      <main>
        {/* 1. Hero & auto-simulation booking visual */}
        <Hero />

        {/* 2. Horizontal live stats strip */}
        <LiveStats />

        {/* 3. Before/After queue visual transformation */}
        <QueueTransformation />

        {/* 4. Timeline process */}
        <HowItWorks />

        {/* 5. Live Interactive booking simulator */}
        <SlotBookingDemo />

        {/* 6. AI allocation optimizer */}
        <SmartAllocation />

        {/* 7. Logistic supply flow pipeline */}
        <DistributionFlow />

        {/* 8. Recharts analytics overview panel */}
        <DashboardPreview />

        {/* 9. Smartphone mockup visualizer */}
        <MobileExperience />

        {/* 10. Circular performance charts */}
        <ImpactStats />

        {/* 11. Core feature grids */}
        <Features />

        {/* 12. Beneficiary review list */}
        <Testimonials />

        {/* 13. High-converting CTA conversion card */}
        <CTA />
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
}

export default App;
