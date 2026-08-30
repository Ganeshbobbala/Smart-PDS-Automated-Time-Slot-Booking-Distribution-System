import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, QrCode, Users, Activity, Cpu, Eye } from 'lucide-react';

export const Features: React.FC = () => {
  const featureList = [
    {
      title: 'Smart Slot Booking',
      desc: 'Empower beneficiaries to select and reserve convenient 15-minute time windows, eliminating early-morning queue waits.',
      icon: Calendar,
      gradient: 'from-blue-500/20 to-indigo-500/20',
      color: 'text-blue-400',
    },
    {
      title: 'Digital Token Generation',
      desc: 'Generate secure digital tokens containing QR codes that store user quotas. Perfect for completely offline verification at shops.',
      icon: QrCode,
      gradient: 'from-cyan-500/20 to-blue-500/20',
      color: 'text-govCyan',
    },
    {
      title: 'Queue Management',
      desc: 'Automatically disperse daily attendance. Prevent shop overcrowding and streamline staff distribution capacity.',
      icon: Users,
      gradient: 'from-emerald-500/20 to-teal-500/20',
      color: 'text-govGreen',
    },
    {
      title: 'Real-Time Tracking',
      desc: 'Follow commodities dispatch, delivery, and distribution status from state warehouses down to individual cardholders.',
      icon: Activity,
      gradient: 'from-amber-500/20 to-orange-500/20',
      color: 'text-amber-400',
    },
    {
      title: 'Smart Load Allocation',
      desc: 'An AI-powered load-balancer that dynamically suggests under-utilized slots, spreading booking loads evenly.',
      icon: Cpu,
      gradient: 'from-purple-500/20 to-indigo-500/20',
      color: 'text-purple-400',
    },
    {
      title: 'Transparent Distribution',
      desc: 'Creates a verifiable, cryptographic transaction hash for every single ration collected to ensure zero supply leakage.',
      icon: Eye,
      gradient: 'from-pink-500/20 to-rose-500/20',
      color: 'text-pink-400',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 70 } },
  };

  return (
    <section className="py-24 relative overflow-hidden" id="features">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Core Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Everything Needed for Smarter PDS Distribution
          </h2>
          <p className="text-slate-400 text-lg">
            Smart PDS streamlines civil supplies logistics with intelligent, secure, and modern digital services.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {featureList.map((feat) => {
            const Icon = feat.icon;

            return (
              <motion.div
                key={feat.title}
                className="group relative rounded-3xl p-6 glass-panel overflow-hidden transition-all duration-300 hover:border-govCyan/30 shadow-lg hover:shadow-govCyan/5"
                variants={cardVariants}
                whileHover={{ y: -6, scale: 1.02 }}
              >
                {/* Background Gradient Hover glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10`} />

                {/* Icon wrapper with spin animation */}
                <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mb-6 border border-white/10 ${feat.color} transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6`}>
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-lg font-bold text-white mb-3 group-hover:text-govCyan transition-colors">
                  {feat.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
