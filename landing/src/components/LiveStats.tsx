import React, { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

interface CounterProps {
  value: number;
  suffix?: string;
  duration?: number;
}

const Counter: React.FC<CounterProps> = ({ value, suffix = '', duration = 2 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  useEffect(() => {
    if (!isInView) return;

    let start = 0;
    const end = value;
    const startTime = Date.now();
    const totalTime = duration * 1000;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < totalTime) {
        const progress = elapsed / totalTime;
        // Ease out quad
        const easeOut = 1 - Math.pow(1 - progress, 2);
        setCount(Math.round(start + (end - start) * easeOut));
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };

    animate();
  }, [isInView, value, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

export const LiveStats: React.FC = () => {
  const stats = [
    { value: 10000, suffix: '+', label: 'Beneficiaries Served' },
    { value: 250, suffix: '+', label: 'Daily Booking Slots' },
    { value: 95, suffix: '%', label: 'On-Time Distribution' },
    { value: 40, suffix: '%', label: 'Less Waiting Time' },
  ];

  return (
    <div className="relative border-y border-white/5 bg-govDarker/40 backdrop-blur-md py-10 z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat, idx) => (
          <motion.div
            key={stat.label}
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
          >
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-2 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              <Counter value={stat.value} suffix={stat.suffix} />
            </h3>
            <p className="text-xs sm:text-sm font-bold text-slate-400 tracking-wider uppercase">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

