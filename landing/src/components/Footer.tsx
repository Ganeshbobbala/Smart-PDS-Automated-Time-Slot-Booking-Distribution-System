import React from 'react';
import { Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="relative border-t border-white/5 bg-govDarker/80 backdrop-blur-md pt-16 pb-8 z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
        
        {/* Brand */}
        <div className="md:col-span-5 text-left">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-8 h-8 rounded-full border border-govCyan/30 bg-govBlue/10">
              <Shield className="w-4 h-4 text-govCyan" />
            </div>
            <span className="font-extrabold text-lg text-white">
              Smart <span className="text-govBlue">PDS</span>
            </span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
            Automated Time-Slot Booking & Distribution System. Advancing public logistics through digital scheduling and AI-driven allocation.
          </p>
        </div>

        {/* Column 1: Platform */}
        <div className="md:col-span-2 text-left">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Platform</h4>
          <ul className="space-y-2.5 text-slate-400 text-sm">
            <li>
              <a href="../Frontend/customer-login.html" className="hover:text-govCyan transition-colors">
                Book a Slot
              </a>
            </li>
            <li>
              <a href="#booking" className="hover:text-govCyan transition-colors">
                Digital Token
              </a>
            </li>
            <li>
              <a href="#flow" className="hover:text-govCyan transition-colors">
                Track Distribution
              </a>
            </li>
            <li>
              <a href="#smart-allocation" className="hover:text-govCyan transition-colors">
                Smart Allocation
              </a>
            </li>
          </ul>
        </div>

        {/* Column 2: Resources */}
        <div className="md:col-span-2 text-left">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Resources</h4>
          <ul className="space-y-2.5 text-slate-400 text-sm">
            <li>
              <a href="#how-it-works" className="hover:text-govCyan transition-colors">
                How It Works
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-govCyan transition-colors">
                Features
              </a>
            </li>
            <li>
              <a href="#impact" className="hover:text-govCyan transition-colors">
                Impact
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-govCyan transition-colors">
                Help Center
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: Contact */}
        <div className="md:col-span-3 text-left">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-4">Contact & Support</h4>
          <ul className="space-y-2.5 text-slate-400 text-sm">
            <li>
              <span className="block">📞 Emergency Support:</span>
              <span className="text-white font-semibold">+91 99887 76655</span>
            </li>
            <li>
              <span className="block">📧 Official Email:</span>
              <span className="text-white font-semibold">support@digitalration.gov.in</span>
            </li>
            <li>
              <span className="block">📍 Office HQ:</span>
              <span className="text-white font-semibold">Food & Civil Supplies Dept, Hyderabad</span>
            </li>
          </ul>
        </div>

      </div>

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-6 border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-xs gap-4">
        <span>
          © 2026 Smart PDS. Built for smarter public distribution. All rights reserved.
        </span>
        <div className="flex gap-6">
          <a href="#" className="hover:text-slate-400 transition-colors">
            Privacy Policy
          </a>
          <a href="#" className="hover:text-slate-400 transition-colors">
            Terms of Service
          </a>
          <a href="#" className="hover:text-slate-400 transition-colors">
            GovTech Compliance
          </a>
        </div>
      </div>
    </footer>
  );
};

