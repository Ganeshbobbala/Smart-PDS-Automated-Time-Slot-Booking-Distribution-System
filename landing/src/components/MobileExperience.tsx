import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, QrCode, ShieldCheck, MapPin, Calendar, Clock } from 'lucide-react';

export const MobileExperience: React.FC = () => {
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Show notification after 3 seconds, hide after 8 seconds, loop forever
    const interval = setInterval(() => {
      setShowNotification(true);
      setTimeout(() => {
        setShowNotification(false);
      }, 5000);
    }, 9000);

    // Initial trigger
    const timeout = setTimeout(() => {
      setShowNotification(true);
    }, 2000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <section className="py-24 relative overflow-hidden" id="mobile-experience">
      <div className="absolute bottom-[20%] left-[-10%] w-[45%] h-[45%] rounded-full glow-spot-blue filter blur-[150px] opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left Panel: Description */}
          <div className="lg:col-span-7 text-left order-2 lg:order-1">
            <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
              Beneficiary Portal
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6 tracking-tight">
              Mobile-First Beneficiary Experience
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
              Designed as a fully responsive Progressive Web App (PWA) that installs on any Android or iOS device. Access your digital tokens, check live store queue capacity, and receive push notifications for scheduled slot arrivals — all completely offline.
            </p>

            {/* Sub points */}
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-6 h-6 rounded-full bg-govGreen/10 text-govGreen flex items-center justify-center flex-shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">Offline Storage Enabled</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Service worker caching saves your digital QR code safely inside your device storage.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-6 h-6 rounded-full bg-govGreen/10 text-govGreen flex items-center justify-center flex-shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">Real-time Push Alerts</h4>
                  <p className="text-slate-400 text-xs mt-0.5">Reminds you of your slot time, enabling zero-waiting shop dispatch.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Smartphone Mockup */}
          <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <motion.div
              className="relative w-[280px] h-[560px] rounded-[40px] border-[10px] border-slate-800 bg-slate-950 shadow-2xl p-3 select-none flex flex-col justify-between overflow-hidden"
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            >
              {/* Phone Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-800 rounded-full z-30" />

              {/* Notification Banner Slide-in */}
              <AnimatePresence>
                {showNotification && (
                  <motion.div
                    className="absolute top-9 left-2 right-2 bg-govDarker/95 backdrop-blur border border-govCyan/20 p-3 rounded-2xl shadow-xl z-40 flex gap-2.5 items-start text-left"
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    transition={{ type: 'spring', stiffness: 120 }}
                  >
                    <div className="w-8 h-8 rounded-full bg-govCyan/15 text-govCyan flex items-center justify-center flex-shrink-0">
                      <Bell className="w-4 h-4 animate-swing" />
                    </div>
                    <div>
                      <span className="block font-bold text-xs text-white">Smart PDS Notification</span>
                      <span className="block text-[10px] text-slate-300 mt-0.5">
                        Your ration time slot starts in 15 minutes. Prepare your QR code!
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Mobile Screen Contents */}
              <div className="flex-1 flex flex-col justify-between pt-6 pb-2 text-left">
                {/* Header */}
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="block text-[9px] text-slate-400">Smart PDS Mobile</span>
                    <h4 className="text-white font-extrabold text-sm">Good Morning 👋</h4>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-slate-300">
                    🔔
                  </div>
                </div>

                {/* Dashboard Widget */}
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 my-2">
                  <span className="block text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-2">
                    Your Next Active Slot
                  </span>

                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                      <Calendar className="w-3.5 h-3.5 text-govCyan" /> Today
                    </div>
                    <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                      <Clock className="w-3.5 h-3.5 text-govCyan" /> 10:00 AM
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-white/5 pt-3">
                    <div>
                      <span className="block text-[8px] text-slate-400">Token ID</span>
                      <span className="text-xs font-mono font-bold text-govCyan tracking-wider">#PDS2048</span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-[9px] font-bold text-govGreen bg-govGreen/10 border border-govGreen/20 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-govGreen animate-pulse" /> Confirmed
                    </span>
                  </div>
                </div>

                {/* View QR Code Widget */}
                <div className="bg-gradient-to-br from-govBlue to-indigo-900 rounded-2xl p-4 text-center flex flex-col items-center">
                  <span className="block text-[9px] text-white/70 uppercase tracking-widest font-bold mb-3">
                    Digital Token Pass
                  </span>

                  <div className="bg-white p-2 rounded-xl mb-3 shadow-md">
                    <QrCode className="w-20 h-20 text-slate-900" />
                  </div>

                  <button className="w-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2 rounded-full border border-white/10 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Pass Verified
                  </button>
                </div>

                {/* Location Details */}
                <div className="bg-white/5 border border-white/5 rounded-2xl p-3 flex gap-2.5 items-center">
                  <div className="w-8 h-8 rounded-xl bg-govCyan/15 flex items-center justify-center text-govCyan flex-shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="block text-[8px] text-slate-400">FPS Dealer Location</span>
                    <span className="block text-xs font-bold text-white">Vijayawada Shop #104</span>
                  </div>
                </div>

              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
