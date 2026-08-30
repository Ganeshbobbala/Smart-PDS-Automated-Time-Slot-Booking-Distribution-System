import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, Radio, CheckSquare, Clock, Users, ArrowUpRight } from 'lucide-react';

const chartData = [
  { time: '09:00 AM', booked: 240, completed: 210 },
  { time: '10:00 AM', booked: 380, completed: 340 },
  { time: '11:00 AM', booked: 410, completed: 390 },
  { time: '12:00 PM', booked: 180, completed: 170 },
  { time: '01:00 PM', booked: 90, completed: 85 },
  { time: '02:00 PM', booked: 150, completed: 130 },
  { time: '03:00 PM', booked: 280, completed: 240 },
  { time: '04:00 PM', booked: 320, completed: 290 },
];

export const DashboardPreview: React.FC = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-govDarker/20" id="live-dashboard">
      <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] rounded-full glow-spot-green filter blur-[150px] opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Real-Time Control Panel
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Live Distribution Overview
          </h2>
          <p className="text-slate-400 text-lg">
            An transparent, real-time analytics window monitoring state-wide public distribution metrics.
          </p>
        </div>

        {/* Live System Operational Bar */}
        <div className="flex items-center justify-between bg-black/40 border border-white/5 rounded-2xl p-4 mb-8 max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-govGreen opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-govGreen"></span>
            </span>
            <span className="text-sm font-bold text-slate-200">System Fully Operational</span>
          </div>
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 animate-pulse text-govCyan" /> Last updated: just now
          </span>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-6xl mx-auto">
          
          {/* Left Panel: Statistics cards */}
          <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
            
            {/* Today's Beneficiaries */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between shadow-lg">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Today's Beneficiaries
                </span>
                <Users className="w-4 h-4 text-govCyan" />
              </div>
              <div className="mt-4">
                <h3 className="text-3xl font-black text-white">2,480</h3>
                <span className="text-[10px] text-govGreen font-bold flex items-center gap-1 mt-1">
                  +12.4% vs yesterday
                </span>
              </div>
            </div>

            {/* Slots Booked */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between shadow-lg">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Slots Booked
                </span>
                <Clock className="w-4 h-4 text-govBlue" />
              </div>
              <div className="mt-4">
                <h3 className="text-3xl font-black text-white">1,924</h3>
                <span className="text-[10px] text-slate-400 block mt-1">
                  77% of total daily capacity
                </span>
              </div>
            </div>

            {/* Completed */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between shadow-lg">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Completed
                </span>
                <CheckSquare className="w-4 h-4 text-govGreen" />
              </div>
              <div className="mt-4">
                <h3 className="text-3xl font-black text-white">1,702</h3>
                <span className="text-[10px] text-govGreen font-bold flex items-center gap-1 mt-1">
                  88.5% completion rate
                </span>
              </div>
            </div>

            {/* Pending */}
            <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between shadow-lg">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Pending
                </span>
                <Shield className="w-4 h-4 text-amber-500" />
              </div>
              <div className="mt-4">
                <h3 className="text-3xl font-black text-white">222</h3>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Scheduled for next 2 hours
                </span>
              </div>
            </div>

          </div>

          {/* Right Panel: Recharts distribution trends */}
          <div className="lg:col-span-8 glass-panel rounded-3xl p-6 shadow-xl flex flex-col justify-between min-h-[400px]">
            <div>
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Distribution Activity</h3>
                  <p className="text-xs text-slate-400">Hourly breakdown of booked slots vs actual collections.</p>
                </div>
                <div className="flex gap-4 text-xs font-bold">
                  <span className="flex items-center gap-1 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded bg-govBlue" /> Booked
                  </span>
                  <span className="flex items-center gap-1 text-slate-300">
                    <span className="w-2.5 h-2.5 rounded bg-govGreen" /> Completed
                  </span>
                </div>
              </div>

              {/* Chart container */}
              <div className="w-full h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorBooked" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="time" stroke="rgba(255,255,255,0.3)" style={{ fontSize: '10px' }} />
                    <YAxis stroke="rgba(255,255,255,0.3)" style={{ fontSize: '10px' }} />
                    <Tooltip
                      contentStyle={{ background: '#081827', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                      labelStyle={{ fontSize: '12px', fontWeight: 'bold' }}
                    />
                    <Area type="monotone" dataKey="booked" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorBooked)" />
                    <Area type="monotone" dataKey="completed" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-white/5 pt-4 mt-4">
              <span className="text-[10px] text-slate-400">
                PDS Distribution Analytics System v2.6.4
              </span>
              <a
                href="../Frontend/gov-login.html"
                className="text-xs font-bold text-govCyan flex items-center gap-1 hover:underline"
              >
                Access Administration Panel <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

