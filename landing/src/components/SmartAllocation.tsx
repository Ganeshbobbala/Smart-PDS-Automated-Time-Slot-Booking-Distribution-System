import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, RefreshCw, BarChart2, CheckCircle2 } from 'lucide-react';

export const SmartAllocation: React.FC = () => {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isOptimized, setIsOptimized] = useState(false);
  
  // Slot state: Demand & Capacity values
  const [slots, setSlots] = useState([
    { time: '09:00 AM', demand: 85, capacity: 85 },
    { time: '10:00 AM', demand: 95, capacity: 95 },
    { time: '11:00 AM', demand: 60, capacity: 60 },
    { time: '12:00 PM', demand: 35, capacity: 35 },
  ]);

  useEffect(() => {
    // Run optimization routine loop
    const interval = setInterval(() => {
      // Step 1: Start optimizing
      setIsOptimizing(true);
      setIsOptimized(false);
      
      // Step 2: Wait 2.5 seconds, then set optimized state
      setTimeout(() => {
        setIsOptimizing(false);
        setIsOptimized(true);
        setSlots([
          { time: '09:00 AM', demand: 68, capacity: 68 },
          { time: '10:00 AM', demand: 72, capacity: 72 },
          { time: '11:00 AM', demand: 64, capacity: 64 },
          { time: '12:00 PM', demand: 60, capacity: 60 },
        ]);
      }, 2500);

      // Step 3: Wait 7 seconds, then reset to congested state
      setTimeout(() => {
        setIsOptimized(false);
        setSlots([
          { time: '09:00 AM', demand: 85, capacity: 85 },
          { time: '10:00 AM', demand: 95, capacity: 95 },
          { time: '11:00 AM', demand: 60, capacity: 60 },
          { time: '12:00 PM', demand: 35, capacity: 35 },
        ]);
      }, 7000);

    }, 8500);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 relative overflow-hidden" id="smart-allocation">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          {/* Left Side text */}
          <div className="lg:col-span-6 text-left">
            <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
              Intelligent Load Balancing
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6 tracking-tight">
              AI-Powered Smart Slot Allocation
            </h2>
            <p className="text-slate-400 text-lg mb-8 leading-relaxed">
              Smart PDS automatically balances beneficiary demands. By monitoring live bookings and historical footfall, the system dynamically guides users towards under-utilized time slots, preventing counter congestion.
            </p>

            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-govCyan/15 flex items-center justify-center text-govCyan flex-shrink-0">
                  <BarChart2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">Demand Forecasting</h4>
                  <p className="text-slate-400 text-xs mt-1">Predicts high-traffic hours based on family size and card type.</p>
                </div>
              </div>
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-govGreen/15 flex items-center justify-center text-govGreen flex-shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-white font-bold text-sm">Congestion Alleviation</h4>
                  <p className="text-slate-400 text-xs mt-1">Redistributes peak demand from 95% capacity down to a balanced 70% level.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Animated Scheduling Dashboard */}
          <div className="lg:col-span-6">
            <div className="glass-panel rounded-3xl p-6 shadow-2xl relative overflow-hidden min-h-[360px] flex flex-col justify-between">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <Cpu className={`w-5 h-5 ${isOptimizing ? 'text-govCyan animate-spin' : 'text-slate-400'}`} />
                  <span className="font-extrabold text-xs uppercase tracking-wider text-slate-300">
                    Allocation Engine Status
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${isOptimizing ? 'bg-amber-400 animate-ping' : isOptimized ? 'bg-govGreen' : 'bg-govBlue animate-pulse'}`} />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    {isOptimizing ? 'Optimizing' : isOptimized ? 'Optimal' : 'Active'}
                  </span>
                </div>
              </div>

              {/* Slots demand list */}
              <div className="space-y-4 mb-6">
                {slots.map((slot) => {
                  // Get color based on demand level
                  const getProgressColor = (val: number) => {
                    if (val > 80) return 'bg-red-500';
                    if (val > 65) return 'bg-govCyan';
                    return 'bg-govGreen';
                  };

                  return (
                    <div key={slot.time} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-300">{slot.time}</span>
                        <span className="text-slate-400">Demand: {slot.demand}%</span>
                      </div>
                      <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden p-[2px] border border-white/5">
                        <motion.div
                          className={`h-full rounded-full ${getProgressColor(slot.demand)}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${slot.demand}%` }}
                          transition={{ type: 'spring', stiffness: 50 }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Optimization overlay status text */}
              <div className="border-t border-white/5 pt-4 bg-black/20 -mx-6 -mb-6 p-6 rounded-b-3xl min-h-[90px] flex items-center justify-between">
                <AnimatePresence mode="wait">
                  {isOptimizing ? (
                    <motion.div
                      key="optimizing"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex flex-col text-left gap-1"
                    >
                      <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Optimizing distribution...
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Analyzing demand patterns • Balancing shop capacity • Reducing congestion
                      </span>
                    </motion.div>
                  ) : isOptimized ? (
                    <motion.div
                      key="optimized"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="flex items-center gap-3 text-left"
                    >
                      <CheckCircle2 className="w-8 h-8 text-govGreen flex-shrink-0" />
                      <div>
                        <span className="text-xs text-govGreen font-bold block">
                          Optimal Schedule Generated
                        </span>
                        <span className="text-[10px] text-slate-400">
                          Congestion mitigated. Distribution spreads evenly.
                        </span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="default"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-left"
                    >
                      <span className="text-[10px] text-slate-400 block uppercase tracking-wider">
                        Next Optimization Cycle
                      </span>
                      <span className="text-xs font-semibold text-white">Running automatically in 5s...</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

