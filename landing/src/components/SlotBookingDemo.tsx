import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Check, QrCode, AlertCircle, ArrowRight } from 'lucide-react';

interface Slot {
  time: string;
  status: 'Available' | 'Popular' | 'Almost Full' | 'Full';
  capacity: number;
}

export const SlotBookingDemo: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow' | 'week'>('today');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const slotData: Record<'today' | 'tomorrow' | 'week', Slot[]> = {
    today: [
      { time: '09:00 AM', status: 'Available', capacity: 12 },
      { time: '09:30 AM', status: 'Available', capacity: 8 },
      { time: '10:00 AM', status: 'Popular', capacity: 3 },
      { time: '10:30 AM', status: 'Available', capacity: 14 },
      { time: '11:00 AM', status: 'Almost Full', capacity: 2 },
      { time: '11:30 AM', status: 'Full', capacity: 0 },
    ],
    tomorrow: [
      { time: '09:00 AM', status: 'Available', capacity: 15 },
      { time: '09:30 AM', status: 'Available', capacity: 12 },
      { time: '10:00 AM', status: 'Available', capacity: 9 },
      { time: '10:30 AM', status: 'Popular', capacity: 4 },
      { time: '11:00 AM', status: 'Almost Full', capacity: 1 },
      { time: '11:30 AM', status: 'Available', capacity: 7 },
    ],
    week: [
      { time: '09:00 AM', status: 'Available', capacity: 20 },
      { time: '09:30 AM', status: 'Available', capacity: 18 },
      { time: '10:00 AM', status: 'Available', capacity: 16 },
      { time: '10:30 AM', status: 'Available', capacity: 14 },
      { time: '11:00 AM', status: 'Popular', capacity: 5 },
      { time: '11:30 AM', status: 'Almost Full', capacity: 3 },
    ],
  };

  const getStatusColor = (status: Slot['status']) => {
    switch (status) {
      case 'Available':
        return 'text-govGreen bg-govGreen/10 border-govGreen/20';
      case 'Popular':
        return 'text-govCyan bg-govCyan/10 border-govCyan/20';
      case 'Almost Full':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Full':
        return 'text-red-500 bg-red-500/10 border-red-500/20';
    }
  };

  const activeSlots = slotData[activeTab];

  const handleConfirm = () => {
    setBookingConfirmed(true);
  };

  const handleReset = () => {
    setSelectedSlot(null);
    setBookingConfirmed(false);
  };

  const dates = {
    today: 'Tuesday, August 25',
    tomorrow: 'Wednesday, August 26',
    week: 'Thursday, August 27',
  };

  return (
    <section className="py-24 relative overflow-hidden" id="booking">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-govCyan font-extrabold text-xs uppercase tracking-widest block mb-3">
            Interactive Portal
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">
            Book Your Distribution Slot
          </h2>
          <p className="text-slate-400 text-lg">
            Try our real-time interactive reservation widget. Select a slot, review availability, and generate your token.
          </p>
        </div>

        {/* Demo container */}
        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left panel: Slot selector */}
          <div className="glass-panel rounded-3xl p-6 md:col-span-7 shadow-xl">
            {/* Tabs */}
            <div className="flex gap-2 p-1.5 bg-black/30 rounded-full mb-6">
              {(['today', 'tomorrow', 'week'] as const).map((tab) => (
                <button
                  key={tab}
                  className={`flex-1 py-2 px-4 rounded-full font-bold text-xs uppercase tracking-wider transition-all ${
                    activeTab === tab
                      ? 'bg-govBlue text-white shadow-md shadow-govBlue/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  onClick={() => {
                    setActiveTab(tab);
                    setSelectedSlot(null);
                    setBookingConfirmed(false);
                  }}
                >
                  {tab === 'week' ? 'This Week' : tab}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 mb-6 text-sm text-slate-300">
              <Calendar className="w-4 h-4 text-govCyan" />
              <span className="font-semibold">{dates[activeTab]}</span>
            </div>

            {/* Slots Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeSlots.map((slot) => {
                const isSelected = selectedSlot === slot.time;
                const isFull = slot.status === 'Full';

                return (
                  <button
                    key={slot.time}
                    disabled={isFull || bookingConfirmed}
                    onClick={() => setSelectedSlot(slot.time)}
                    className={`text-left p-4 rounded-xl border flex flex-col justify-between transition-all ${
                      isFull
                        ? 'border-white/5 bg-white/5 opacity-55 cursor-not-allowed'
                        : isSelected
                        ? 'border-govBlue bg-govBlue/15 shadow-lg shadow-govBlue/5'
                        : 'border-white/5 bg-white/5 hover:border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-center w-full mb-3">
                      <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {slot.time}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor(slot.status)}`}>
                        {slot.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between w-full text-xs">
                      <span className="text-slate-400">
                        {isFull ? 'Sold Out' : `${slot.capacity} slots left`}
                      </span>
                      {isSelected && (
                        <span className="text-govBlue flex items-center justify-center w-4 h-4 bg-white rounded-full">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right panel: Booking status details */}
          <div className="md:col-span-5 h-full">
            <AnimatePresence mode="wait">
              {!selectedSlot ? (
                // Hint state
                <motion.div
                  key="hint"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="glass-panel rounded-3xl p-8 text-center flex flex-col items-center justify-center h-[340px] border-dashed border-white/10"
                >
                  <AlertCircle className="w-10 h-10 text-slate-500 mb-4 animate-bounce" />
                  <h4 className="text-white font-bold text-lg mb-2">Select a Time Slot</h4>
                  <p className="text-slate-400 text-sm max-w-[240px]">
                    Pick an available time window from the list to begin reservation.
                  </p>
                </motion.div>
              ) : !bookingConfirmed ? (
                // Booking Summary
                <motion.div
                  key="summary"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-panel rounded-3xl p-6 flex flex-col justify-between h-[380px] shadow-xl"
                >
                  <div>
                    <h4 className="text-white font-extrabold text-md border-b border-white/5 pb-3 mb-4 uppercase tracking-wider">
                      Selected Slot Details
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                          Date
                        </span>
                        <span className="text-white font-bold text-sm flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-govCyan" />
                          {dates[activeTab]}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                          Time Window
                        </span>
                        <span className="text-white font-bold text-sm flex items-center gap-2">
                          <Clock className="w-4 h-4 text-govCyan" />
                          {selectedSlot} – {selectedSlot.replace('AM', 'AM').replace('PM', 'PM')} (15 min)
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                          Estimated Token ID
                        </span>
                        <span className="text-govCyan font-mono font-bold text-sm tracking-wider">
                          #PDS-2048
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleConfirm}
                    className="w-full bg-gradient-to-r from-govBlue to-govCyan py-3 rounded-full text-white font-bold text-sm hover:opacity-95 shadow-lg shadow-govBlue/20 flex items-center justify-center gap-2 mt-4"
                  >
                    Confirm Booking <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : (
                // Confirmed state
                <motion.div
                  key="confirmed"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-panel border-govGreen/20 bg-govGreen/5 rounded-3xl p-6 flex flex-col justify-between h-[380px] text-center shadow-xl"
                >
                  <div className="flex flex-col items-center pt-2">
                    <div className="w-12 h-12 rounded-full bg-govGreen/15 text-govGreen flex items-center justify-center mb-4">
                      <Check className="w-6 h-6 stroke-[3]" />
                    </div>
                    <h4 className="text-white font-extrabold text-lg mb-2">Slot Confirmed!</h4>
                    <p className="text-slate-300 text-xs max-w-[220px] mb-4">
                      Your digital token is registered. Present this QR at the shop.
                    </p>

                    <div className="bg-white p-2.5 rounded-lg shadow-md mb-2">
                      <QrCode className="w-16 h-16 text-slate-900" />
                    </div>
                    <span className="text-[10px] font-mono text-govCyan font-bold tracking-widest uppercase">
                      #PDS-2048
                    </span>
                  </div>

                  <button
                    onClick={handleReset}
                    className="w-full bg-white/5 border border-white/10 hover:bg-white/10 py-2.5 rounded-full text-slate-300 hover:text-white font-bold text-xs"
                  >
                    Reset & Book Another
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

