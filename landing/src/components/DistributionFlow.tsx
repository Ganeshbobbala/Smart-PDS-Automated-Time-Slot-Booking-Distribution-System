import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Truck, Home, Store, Package, Check } from 'lucide-react';

export const DistributionFlow: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev === 3 ? 0 : prev + 1));
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  const flowSteps = [
    {
      label: 'Warehouse',
      status: 'Dispatched',
      quantity: '2,500 Units',
      time: '08:10 AM',
      icon: Home,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/30',
    },
    {
      label: 'Distribution Center',
      status: 'Received & Routed',
      quantity: '2,500 Units',
      time: '08:42 AM',
      icon: Truck,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/30',
    },
    {
      label: 'Fair Price Shop',
      status: 'Stock Verified',
      quantity: 'Ready for Collection',
      time: '09:15 AM',
      icon: Store,
      color: 'text-govCyan bg-govCyan/10 border-govCyan/30',
    },
    {
      label: 'Beneficiary',
      status: 'Collected',
      quantity: 'Transacted via Token',
      time: '10:07 AM',
      icon: Package,
      color: 'text-govGreen bg-govGreen/10 border-govGreen/30',
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="flow">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Supply Chain Visibility
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Track Every Step of Distribution
          </h2>
          <p className="text-slate-400 text-lg">
            Monitor commoditiy supply chains in real time from the central warehouse down to direct collection by beneficiaries.
          </p>
        </div>

        {/* Horizontal Flow Container */}
        <div className="relative max-w-5xl mx-auto">
          {/* Connecting Line Track */}
          <div className="absolute top-[50px] left-[5%] right-[5%] h-1 bg-white/5 hidden md:block" />

          {/* Animating Progress Indicator */}
          <motion.div
            className="absolute top-[50px] left-[5%] h-1 bg-gradient-to-r from-govBlue via-govCyan to-govGreen origin-left hidden md:block"
            animate={{ width: `${activeStep * 30}%` }}
            transition={{ duration: 0.5 }}
          />

          {/* Flow Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {flowSteps.map((step, idx) => {
              const Icon = step.icon;
              const isPast = idx < activeStep;
              const isActive = idx === activeStep;

              return (
                <div key={step.label} className="flex flex-col items-center text-center relative">
                  {/* Step Bubble Icon */}
                  <motion.div
                    className={`w-24 h-24 rounded-full border-2 flex items-center justify-center mb-6 z-10 relative ${
                      isPast
                        ? 'border-govGreen bg-govDarker shadow-lg shadow-govGreen/10'
                        : isActive
                        ? 'border-govCyan bg-govCyan/15 shadow-xl shadow-govCyan/20'
                        : 'border-white/10 bg-govDarker'
                    }`}
                    animate={isActive ? { scale: [1, 1.05, 1] } : {}}
                    transition={{ repeat: Infinity, duration: 2 }}
                  >
                    <Icon className={`w-8 h-8 ${isPast ? 'text-govGreen' : isActive ? 'text-govCyan' : 'text-slate-500'}`} />
                    
                    {/* Tick icon badge if completed */}
                    {isPast && (
                      <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-govGreen text-white flex items-center justify-center border-2 border-govDarker shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </motion.div>

                  {/* Flow Details Box */}
                  <div className={`glass-panel p-5 rounded-2xl w-full min-h-[140px] flex flex-col justify-between transition-all duration-300 ${
                    isActive ? 'border-govCyan/30 shadow-lg shadow-govCyan/5 bg-govCyan/5 scale-[1.02]' : ''
                  }`}>
                    <div>
                      <h4 className="text-white font-extrabold text-sm mb-1">{step.label}</h4>
                      <span className={`inline-block text-[10px] font-bold uppercase tracking-wider mb-2 ${
                        isPast ? 'text-govGreen' : isActive ? 'text-govCyan' : 'text-slate-500'
                      }`}>
                        {step.status}
                      </span>
                    </div>

                    <div className="border-t border-white/5 pt-3 mt-3 text-left space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Load</span>
                        <span className="font-bold text-white">{step.quantity}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Time</span>
                        <span className="font-bold text-white">{step.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

