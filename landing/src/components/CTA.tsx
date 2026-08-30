import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const CTA: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden" id="cta">
      {/* Background Radial Glow */}
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[70%] h-[70%] rounded-full glow-spot-blue filter blur-[150px] opacity-20 pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <motion.div
          className="relative bg-gradient-to-br from-govDeep/80 to-govDarker border border-white/10 rounded-3xl p-8 md:p-16 text-center shadow-2xl overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          {/* Animated decorative element */}
          <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full border border-dashed border-govCyan/20 animate-spin-slow" />
          <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full border border-dashed border-govBlue/20 animate-spin-slow" />

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight max-w-2xl mx-auto leading-[1.1]">
            Ready to Make Public Distribution Smarter?
          </h2>
          
          <p className="text-slate-300 text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Book your convenient time slot, skip unnecessary waiting, and experience a technology-driven way to collect essential commodities.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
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
              Explore Smart PDS
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

