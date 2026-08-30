import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Shield } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', href: '#home' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Features', href: '#features' },
    { name: 'Smart Allocation', href: '#smart-allocation' },
    { name: 'Impact', href: '#impact' },
  ];

  return (
    <motion.header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-govDark/70 backdrop-blur-md border-b border-white/5 py-4 shadow-lg shadow-black/20'
          : 'bg-transparent py-6 border-b border-transparent'
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo and Icon */}
        <a href="#home" className="flex items-center gap-3 group">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-full border border-govCyan/30 bg-govBlue/10 overflow-hidden">
            <motion.div
              className="absolute w-6 h-6 rounded-full border border-dashed border-govCyan/60"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
            />
            <Shield className="w-5 h-5 text-govCyan z-10" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-white group-hover:text-govCyan transition-colors">
            Smart <span className="text-govBlue">PDS</span>
          </span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className="relative text-slate-300 hover:text-white font-medium text-sm transition-colors py-2 group"
            >
              {item.name}
              <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-govCyan transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <a
            href="../Frontend/customer-login.html"
            className="text-slate-300 hover:text-white font-semibold text-sm transition-colors px-4 py-2"
          >
            Login
          </a>
          <motion.a
            href="../Frontend/customer-login.html"
            className="relative px-6 py-2.5 rounded-full font-bold text-sm bg-govBlue text-white hover:bg-govBlue/90 transition-all border border-govCyan/20 shadow-md shadow-govBlue/30 overflow-hidden group"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-govBlue to-govCyan opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative z-10">Book a Slot</span>
          </motion.a>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          className="md:hidden text-slate-300 hover:text-white"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            className="md:hidden fixed top-[73px] left-0 w-full bg-govDarker/95 backdrop-blur-lg border-b border-white/10 shadow-2xl py-8 px-6 flex flex-col gap-6"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="text-slate-200 hover:text-govCyan text-lg font-semibold border-b border-white/5 pb-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {item.name}
              </a>
            ))}
            <div className="flex flex-col gap-4 mt-2">
              <a
                href="../Frontend/customer-login.html"
                className="text-center font-bold text-slate-300 hover:text-white py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Login
              </a>
              <a
                href="../Frontend/customer-login.html"
                className="text-center font-bold bg-govBlue text-white py-3 rounded-full shadow-lg shadow-govBlue/20"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Book a Slot
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
