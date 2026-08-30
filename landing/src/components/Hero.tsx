import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, QrCode, TrendingDown, Users } from 'lucide-react';

export const Hero: React.FC = () => {
  const [stage, setStage] = useState(0);
  const [waitTime, setWaitTime] = useState(45);
  const [distCount, setDistCount] = useState(0);

  // Auto-animating Booking visual loop
  useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => {
        if (prev === 5) return 0;
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(timer);
  }, []);

  // Waiting time count down (45 to 7)
  useEffect(() => {
    const duration = 2000;
    const start = 45;
    const end = 7;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const progress = elapsed / duration;
        const current = Math.round(start - (start - end) * progress);
        setWaitTime(current);
        requestAnimationFrame(animate);
      } else {
        setWaitTime(end);
      }
    };
    animate();
  }, []);

  // Today's distribution count up (0 to 2480)
  useEffect(() => {
    const duration = 2500;
    const start = 0;
    const end = 2480;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const progress = elapsed / duration;
        // Ease out quadratic
        const easeOut = 1 - Math.pow(1 - progress, 2);
        const current = Math.round(start + (end - start) * easeOut);
        setDistCount(current);
        requestAnimationFrame(animate);
      } else {
        setDistCount(end);
      }
    };
    animate();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 80 } },
  };

  return (
    <section id="home" className="relative min-h-screen pt-32 pb-20 flex flex-col justify-center overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glow-spot-blue filter blur-[120px] opacity-40 z-0 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full glow-spot-green filter blur-[120px] opacity-25 z-0 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center z-10 w-full">
        {/* Left Column Content */}
        <motion.div
          className="lg:col-span-7 text-left"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-govBlue/30 bg-govBlue/10 mb-8"
            variants={itemVariants}
          >
            <span className="w-2 h-2 rounded-full bg-govCyan animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-widest text-govCyan">
              Smart Government • Digital PDS
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white leading-[1.1] mb-6 tracking-tight"
            variants={itemVariants}
          >
            <span className="block bg-gradient-to-r from-govBlue via-govCyan to-govGreen bg-clip-text text-transparent">
              Smart Distribution.
            </span>
            Zero Unnecessary Waiting.
          </motion.h1>

          {/* Description */}
          <motion.p
            className="text-lg text-slate-300 leading-relaxed max-w-xl mb-10 font-normal"
            variants={itemVariants}
          >
            Book your PDS time slot, receive a digital token, and collect essential commodities through a smarter, faster, and more transparent public distribution system.
          </motion.p>

          {/* CTAs */}
          <motion.div className="flex flex-wrap gap-4" variants={itemVariants}>
            <motion.a
              href="../Frontend/customer-login.html"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-govBlue to-govCyan hover:opacity-95 text-white font-bold px-8 py-4 rounded-full shadow-lg shadow-govBlue/20 border border-white/10 group"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
            >
              Book a Time Slot
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.a>

            <motion.a
              href="#how-it-works"
              className="inline-flex items-center justify-center border border-white/10 bg-white/5 hover:bg-white/10 backdrop-blur text-white font-bold px-8 py-4 rounded-full transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Explore How It Works
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Right Column: Visual Simulation Dashboard */}
        <motion.div
          className="lg:col-span-5 relative"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.4 }}
        >
          {/* Main Simulated Booking Card */}
          <div className="glass-panel rounded-3xl p-6 relative shadow-2xl shadow-black/40 z-10 w-full overflow-hidden">
            {/* Gloss Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-govBlue" />
                <h4 className="font-extrabold text-sm text-white uppercase tracking-wider">Smart Slot Booking</h4>
              </div>
              <span className="text-xs font-semibold text-slate-400 bg-white/5 px-2.5 py-1 rounded-md">
                Tuesday, Aug 25
              </span>
            </div>

            {/* Stages Grid of available slots */}
            <div className="space-y-3 relative mb-6">
              {/* Slot 9:00 AM */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <span className="font-bold text-sm text-slate-300">09:00 AM</span>
                <span className="text-xs text-slate-400">12 Slots Available</span>
              </div>

              {/* Slot 10:00 AM (Target of selection animation) */}
              <motion.div
                className={`flex justify-between items-center border p-3.5 rounded-xl transition-all duration-300 ${
                  stage >= 2
                    ? 'border-govCyan/40 bg-govCyan/10 shadow-lg shadow-govCyan/5'
                    : 'border-white/5 bg-white/5'
                }`}
                animate={stage >= 2 ? { scale: [1, 1.02, 1] } : {}}
                transition={{ duration: 0.4 }}
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-white">10:00 AM</span>
                  {stage >= 2 && (
                    <motion.span
                      className="text-[10px] bg-govCyan/20 text-govCyan font-extrabold px-1.5 py-0.5 rounded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      Selected
                    </motion.span>
                  )}
                </div>
                <span className={`text-xs ${stage >= 2 ? 'text-govCyan font-bold' : 'text-slate-400'}`}>
                  08 Slots Available
                </span>
              </motion.div>

              {/* Slot 11:00 AM */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <span className="font-bold text-sm text-slate-300">11:00 AM</span>
                <span className="text-xs text-slate-400">15 Slots Available</span>
              </div>

              {/* Slot 12:00 PM */}
              <div className="flex justify-between items-center bg-white/5 border border-white/5 p-3.5 rounded-xl">
                <span className="font-bold text-sm text-slate-300">12:00 PM</span>
                <span className="text-xs text-slate-400">05 Slots Available</span>
              </div>
            </div>

            {/* Stage Overlay Confirmation & QR Token */}
            <AnimatePresence>
              {stage >= 3 && (
                <motion.div
                  className="absolute inset-0 bg-govDarker/95 backdrop-blur-md p-6 flex flex-col justify-center items-center text-center z-20"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Icon Check */}
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                  >
                    <CheckCircle2 className="w-12 h-12 text-govGreen mb-3" />
                  </motion.div>

                  <h5 className="text-white font-extrabold text-lg mb-1">Slot Reserved</h5>
                  <p className="text-govCyan font-bold text-sm tracking-wider mb-4">Token #PDS-2048</p>

                  {/* Arrival window details */}
                  <div className="w-full max-w-[200px] border border-white/5 bg-white/5 rounded-xl p-3 mb-4">
                    <span className="block text-[10px] text-slate-400 uppercase tracking-widest mb-1">
                      Arrival Window
                    </span>
                    <span className="font-bold text-white text-sm">10:00 AM – 10:15 AM</span>
                  </div>

                  {/* QR Token Visual (Stage 4+) */}
                  {stage >= 4 && (
                    <motion.div
                      className="relative p-2 bg-white rounded-lg mb-2 shadow-xl"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <QrCode className="w-20 h-20 text-slate-900" />
                      {/* Scanning Line overlay */}
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-govCyan animate-scanner shadow-md shadow-govCyan" />
                    </motion.div>
                  )}

                  {stage >= 5 && (
                    <motion.span
                      className="text-xs text-govGreen font-bold tracking-wider"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      ✓ VERIFIED FOR ACCESS
                    </motion.span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Floating Card 1: Waiting Time reduction */}
          <motion.div
            className="absolute -left-10 bottom-6 glass-panel rounded-2xl p-4 shadow-xl z-20 flex gap-4 items-center border border-govCyan/20"
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          >
            <div className="w-10 h-10 rounded-xl bg-govCyan/15 flex items-center justify-center text-govCyan">
              <TrendingDown className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                Waiting Time
              </span>
              <span className="text-lg font-bold text-white">
                {waitTime}m <span className="text-govCyan text-xs">→ 07m</span>
              </span>
              <span className="block text-xs font-bold text-govCyan">↓ 84% reduction</span>
            </div>
          </motion.div>

          {/* Floating Card 2: Beneficiary counts */}
          <motion.div
            className="absolute -right-8 top-16 glass-panel rounded-2xl p-4 shadow-xl z-20 flex gap-4 items-center border border-govBlue/20"
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          >
            <div className="w-10 h-10 rounded-xl bg-govBlue/15 flex items-center justify-center text-govBlue">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                Today's Distribution
              </span>
              <span className="text-xl font-extrabold text-white">{distCount.toLocaleString()}</span>
              <span className="block text-[10px] text-slate-400">Beneficiaries Served</span>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none z-10">
        <span className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">
          Scroll to Explore
        </span>
        <motion.div
          className="w-5 h-8 border-2 border-slate-400 rounded-full flex justify-center p-1"
          animate={{ y: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        >
          <div className="w-1.5 h-1.5 bg-govCyan rounded-full" />
        </motion.div>
      </div>
    </section>
  );
};
