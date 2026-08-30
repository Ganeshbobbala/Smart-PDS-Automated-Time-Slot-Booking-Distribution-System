import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { UserCheck, CalendarDays, QrCode, Store, CheckCircle } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const pathHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  const steps = [
    {
      num: '01',
      title: 'Register Profile',
      desc: 'Beneficiaries log in with their registered Ration Card details to fetch existing quotas.',
      icon: UserCheck,
      color: 'from-blue-500 to-indigo-500',
    },
    {
      num: '02',
      title: 'Select Convenient Slot',
      desc: 'Choose an available date and suitable time slot from the interactive scheduling calendar.',
      icon: CalendarDays,
      color: 'from-cyan-500 to-blue-500',
    },
    {
      num: '03',
      title: 'Receive Digital Token',
      desc: 'An secure digital token containing details and a QR code is generated instantly on your screen.',
      icon: QrCode,
      color: 'from-cyan-500 to-govGreen',
    },
    {
      num: '04',
      title: 'Visit PDS Shop',
      desc: 'Arrive at the Fair Price Shop during your designated 15-minute scheduled slot window.',
      icon: Store,
      color: 'from-emerald-500 to-govGreen',
    },
    {
      num: '05',
      title: 'Fast Commodity Collection',
      desc: 'Scan your QR code, verify details offline, and collect rations immediately without queue delays.',
      icon: CheckCircle,
      color: 'from-govGreen to-teal-500',
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="how-it-works">
      {/* Background radial glow */}
      <div className="absolute top-[30%] left-[50%] -translate-x-1/2 w-[50%] h-[50%] rounded-full glow-spot-blue filter blur-[150px] opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Workflow Path
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            One Simple Process. A Smarter Experience.
          </h2>
          <p className="text-slate-400 text-lg">
            Follow five simple, automated steps designed to streamline ration booking and distribution.
          </p>
        </div>

        {/* Timeline container */}
        <div ref={containerRef} className="relative max-w-4xl mx-auto">
          {/* Vertical Track Line (Background) */}
          <div className="absolute left-1/2 -translate-x-1/2 top-4 bottom-4 w-[2px] bg-white/5 hidden md:block" />

          {/* Animating Scroll Progress Line */}
          <motion.div
            className="absolute left-1/2 -translate-x-1/2 top-4 w-[2px] bg-gradient-to-b from-govBlue via-govCyan to-govGreen origin-top hidden md:block"
            style={{ height: pathHeight }}
          />

          {/* Timeline Steps */}
          <div className="space-y-16 md:space-y-24">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              const isEven = idx % 2 === 0;

              return (
                <div
                  key={step.num}
                  className={`flex flex-col md:flex-row items-center gap-8 ${
                    isEven ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Card Content Side */}
                  <motion.div
                    className="w-full md:w-[45%]"
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  >
                    <div className="glass-panel p-6 rounded-2xl relative shadow-xl hover:border-white/10 transition-colors">
                      {/* Step Number Badge */}
                      <span className="absolute top-4 right-4 font-mono font-black text-4xl text-white/5">
                        {step.num}
                      </span>
                      
                      <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${step.color} text-white mb-4 shadow-lg shadow-black/10`}>
                        <Icon className="w-6 h-6" />
                      </div>

                      <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{step.desc}</p>
                    </div>
                  </motion.div>

                  {/* Node Dot Side (Timeline track) */}
                  <div className="relative flex justify-center items-center z-20">
                    <motion.div
                      className="w-10 h-10 rounded-full bg-govDarker border-2 border-white/10 flex items-center justify-center text-xs font-bold text-slate-400 shadow-xl"
                      whileInView={{
                        borderColor: '#22d3ee',
                        color: '#22d3ee',
                        scale: 1.15,
                        boxShadow: '0 0 15px rgba(34, 211, 238, 0.4)',
                      }}
                      viewport={{ once: true, margin: '-100px' }}
                      transition={{ duration: 0.3 }}
                    >
                      {step.num}
                    </motion.div>
                  </div>

                  {/* Empty space for balance on desktop */}
                  <div className="hidden md:block w-[45%]" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

