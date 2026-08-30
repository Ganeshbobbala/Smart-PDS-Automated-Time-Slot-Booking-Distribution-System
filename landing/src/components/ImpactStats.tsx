import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface CircularProgressProps {
  percentage: number;
  label: string;
  sublabel: string;
  color: string;
}

const CircularProgress: React.FC<CircularProgressProps> = ({ percentage, label, sublabel, color }) => {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = percentage;
    const duration = 2000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const progress = elapsed / duration;
        // Ease out quad
        const easeOut = 1 - Math.pow(1 - progress, 2);
        setVal(Math.round(start + (end - start) * easeOut));
        requestAnimationFrame(animate);
      } else {
        setVal(end);
      }
    };

    animate();
  }, [isInView, percentage]);

  // Radius of circle is 45, circumference is 2 * PI * r = 282.7
  const r = 45;
  const circ = 2 * Math.PI * r;
  const strokeDashoffset = circ - (circ * val) / 100;

  return (
    <div ref={ref} className="flex flex-col items-center text-center glass-panel p-6 rounded-3xl relative">
      <div className="relative w-32 h-32 flex items-center justify-center mb-4">
        {/* SVG Circle */}
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={r}
            className="stroke-current text-white/5"
            strokeWidth="8"
            fill="transparent"
          />
          <motion.circle
            cx="64"
            cy="64"
            r={r}
            className={`stroke-current ${color}`}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circ}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>

        {/* Text inside circle */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-black text-white">{val}%</span>
        </div>
      </div>

      <h4 className="text-white font-extrabold text-sm mb-1">{label}</h4>
      <p className="text-slate-400 text-xs">{sublabel}</p>
    </div>
  );
};

export const ImpactStats: React.FC = () => {
  const impacts = [
    {
      percentage: 84,
      label: 'Waiting Time Reduction',
      sublabel: 'Average wait dropped from 45m to 07m',
      color: 'text-govCyan',
    },
    {
      percentage: 95,
      label: 'On-Time Distribution',
      sublabel: 'Rations collected inside designated windows',
      color: 'text-govGreen',
    },
    {
      percentage: 92,
      label: 'Slot Utilization Rate',
      sublabel: 'High booking compliance by cardholders',
      color: 'text-govBlue',
    },
    {
      percentage: 98,
      label: 'System Availability',
      sublabel: 'Consistent cloud uptime and offline support',
      color: 'text-teal-400',
    },
  ];

  return (
    <section className="py-24 relative overflow-hidden" id="impact-stats">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Key Achievements
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Designed for Better Public Distribution
          </h2>
          <p className="text-slate-400 text-lg">
            Our data shows clear efficiency enhancements across the entire distribution network since deployment.
          </p>
        </div>

        {/* Circular charts grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {impacts.map((imp) => (
            <CircularProgress
              key={imp.label}
              percentage={imp.percentage}
              label={imp.label}
              sublabel={imp.sublabel}
              color={imp.color}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

