import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, AlertCircle, CheckCircle } from 'lucide-react';

export const QueueTransformation: React.FC = () => {
  const [traditionalQueue, setTraditionalQueue] = useState<number[]>([]);
  const [smartQueue, setSmartQueue] = useState<number[]>([1, 2, 3]);

  // Handle Traditional queue growth
  useEffect(() => {
    const queueInterval = setInterval(() => {
      setTraditionalQueue((prev) => {
        if (prev.length >= 10) return [1];
        return [...prev, prev.length + 1];
      });
    }, 1200);

    return () => clearInterval(queueInterval);
  }, []);

  // Handle Smart queue processing (slots fill and clear)
  useEffect(() => {
    const smartInterval = setInterval(() => {
      setSmartQueue((prev) => {
        const nextId = prev.length > 0 ? prev[prev.length - 1] + 1 : 1;
        if (prev.length >= 4) {
          // Remove the first item, append a new one
          return [...prev.slice(1), nextId];
        }
        return [...prev, nextId];
      });
    }, 1800);

    return () => clearInterval(smartInterval);
  }, []);

  return (
    <section className="py-24 relative overflow-hidden" id="impact">
      <div className="max-w-7xl mx-auto px-6 z-10 relative">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            From Long Queues to Smart Distribution
          </h2>
          <p className="text-slate-400 text-lg">
            Smart PDS replaces chaotic, manual queues with structured time slots, lowering waiting times and congestion.
          </p>
        </div>

        {/* Traditional vs Smart grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Traditional PDS */}
          <div className="glass-panel border-red-500/20 bg-red-950/5 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-red-500 font-bold text-xs uppercase tracking-widest block mb-1">
                    Traditional System
                  </span>
                  <h3 className="text-2xl font-bold text-white">Manual Crowd Queue</h3>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-bold">
                  <AlertCircle className="w-3.5 h-3.5" /> High Congestion
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <p className="text-slate-400 text-sm leading-relaxed">
                  Beneficiaries show up at random times, leading to massive overcrowding, manual bookkeeping checkouts, and highly uncertain wait times.
                </p>

                {/* Queue simulation area */}
                <div className="border border-white/5 bg-black/25 rounded-2xl p-6 min-h-[140px] flex items-center justify-center overflow-hidden">
                  <div className="flex flex-wrap gap-3 justify-center max-w-md">
                    {traditionalQueue.map((id) => (
                      <motion.div
                        key={id}
                        initial={{ opacity: 0, scale: 0.3 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-10 h-10 rounded-full border border-red-500/30 bg-red-500/15 flex items-center justify-center text-red-400 shadow-md"
                      >
                        <User className="w-5 h-5" />
                      </motion.div>
                    ))}
                    {traditionalQueue.length === 0 && (
                      <span className="text-xs text-slate-500">Simulating crowd growth...</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-6 flex justify-between items-center bg-white/5 -mx-8 -mb-8 p-8 rounded-b-3xl">
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Average Wait Time
                </span>
                <span className="text-3xl font-extrabold text-red-400">45 Minutes</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Process Type
                </span>
                <span className="text-sm font-semibold text-slate-300">Paper-Based Token</span>
              </div>
            </div>
          </div>

          {/* Smart PDS */}
          <div className="glass-panel border-govGreen/20 bg-govGreen/5 rounded-3xl p-8 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <span className="text-govGreen font-bold text-xs uppercase tracking-widest block mb-1">
                    Smart PDS System
                  </span>
                  <h3 className="text-2xl font-bold text-white">Scheduled Time Slots</h3>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-govGreen/10 border border-govGreen/20 text-govGreen text-xs font-bold">
                  <CheckCircle className="w-3.5 h-3.5" /> Balanced Demand
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <p className="text-slate-400 text-sm leading-relaxed">
                  Beneficiaries book digital time slots in advance. The queue is distributed throughout the day, guaranteeing immediate collection.
                </p>

                {/* Queue simulation area */}
                <div className="border border-white/5 bg-black/25 rounded-2xl p-6 min-h-[140px] flex flex-col justify-center">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {smartQueue.map((id, index) => {
                      const timeSlots = ['09:00', '10:00', '11:00', '12:00'];
                      return (
                        <motion.div
                          key={id}
                          layout
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="border border-govGreen/30 bg-govGreen/10 rounded-xl p-3 flex flex-col items-center gap-2"
                        >
                          <span className="text-[10px] font-bold text-govGreen uppercase tracking-widest">
                            Slot {timeSlots[index % 4]}
                          </span>
                          <div className="w-8 h-8 rounded-full bg-govGreen/25 flex items-center justify-center text-govGreen">
                            <User className="w-4 h-4" />
                          </div>
                          <span className="text-[9px] text-slate-400 font-mono">Token #{2040 + id}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-white/5 pt-6 flex justify-between items-center bg-white/5 -mx-8 -mb-8 p-8 rounded-b-3xl">
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Average Wait Time
                </span>
                <span className="text-3xl font-extrabold text-govGreen">07 Minutes</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                  Process Type
                </span>
                <span className="text-sm font-semibold text-slate-300">Digital Token Verified</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
