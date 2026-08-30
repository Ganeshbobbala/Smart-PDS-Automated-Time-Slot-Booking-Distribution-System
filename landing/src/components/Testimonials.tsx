import React from 'react';
import { motion } from 'framer-motion';
import { Quote, User } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const testimonials = [
    {
      quote: "I no longer need to spend hours waiting at the distribution shop. I just book my slot, walk in, and collect my monthly rations within 10 minutes.",
      author: "P. Rajesh Kumar",
      role: "Beneficiary",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=faces",
    },
    {
      quote: "Time-slot scheduling makes daily distribution much easier to manage. Crowds are controlled, commodities are verified, and stock leakages are completely eliminated.",
      author: "M. Somalingam",
      role: "Fair Price Shop Operator",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=faces",
    },
    {
      quote: "The live analytics dashboard gives us complete, uncompromised visibility into district-wide demand. We can route stock dynamically where it is needed most.",
      author: "Smt. K. Latha Devi",
      role: "Civil Supplies Administrator",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=faces",
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="testimonials">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Real Feedback
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Designed for Better Public Distribution
          </h2>
          <p className="text-slate-400 text-lg">
            Hear from cardholders, retail shop owners, and state department administrators.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test, idx) => (
            <motion.div
              key={test.author}
              className="glass-panel rounded-3xl p-8 flex flex-col justify-between shadow-xl relative hover:border-white/10 transition-colors"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
            >
              <div>
                <Quote className="w-8 h-8 text-govCyan/40 mb-6" />
                <p className="text-slate-300 italic text-sm leading-relaxed mb-8">
                  "{test.quote}"
                </p>
              </div>

              <div className="flex items-center gap-4 border-t border-white/5 pt-6 mt-auto">
                <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden flex items-center justify-center border border-white/10">
                  <img src={test.avatar} alt={test.author} className="w-full h-full object-cover" onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }} />
                  <User className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">{test.author}</h4>
                  <span className="text-govCyan font-semibold text-[10px] uppercase tracking-wider block mt-0.5">
                    {test.role}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

