/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, Battery, Signal, ArrowLeft, Circle, Square } from 'lucide-react';
import { Language, Theme } from '../types';
import { TRANSLATIONS } from '../data';

interface DeviceSimulatorProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  language: Language;
  theme: Theme;
  onBackPress?: () => void;
  onHomePress?: () => void;
}

export default function DeviceSimulator({
  children,
  language,
  theme,
  onBackPress,
  onHomePress
}: DeviceSimulatorProps) {
  const [time, setTime] = useState('');

  useEffect(() => {
    // Let's set a beautiful digital clock format matching local time
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      setTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const isRtl = language === 'ar';

  return (
    <div className="w-full max-w-[420px] mx-auto bg-neutral-900 dark:bg-black rounded-[48px] p-3.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] border-4 border-neutral-800 relative flex flex-col overflow-hidden aspect-[9/19.5]">
      {/* Speaker and Camera Notch */}
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 h-7 w-40 bg-neutral-900 rounded-b-2xl z-50 flex items-center justify-center gap-4 border-b border-neutral-800">
        <div className="w-12 h-1 bg-neutral-700 rounded-full"></div>
        <div className="w-3.5 h-3.5 bg-neutral-800 rounded-full border-2 border-neutral-700 flex items-center justify-center">
          <div className="w-1.5 h-1.5 bg-blue-900 rounded-full"></div>
        </div>
      </div>

      {/* Android Status Bar */}
      <div className="w-full h-8 bg-neutral-50 dark:bg-neutral-950 px-6 flex items-center justify-between text-xs font-semibold text-neutral-800 dark:text-neutral-200 select-none z-40 shrink-0 border-b border-neutral-100 dark:border-neutral-900/40 pt-1.5">
        <div className="flex items-center gap-1.5">
          <span>Saraya Al Alfi</span>
        </div>
        
        {/* Centered Clock */}
        <div className="absolute left-1/2 transform -translate-x-1/2 text-center text-xs tracking-tight">
          {time || "09:17 AM"}
        </div>

        <div className="flex items-center gap-1">
          <Signal size={12} className="opacity-90" />
          <Wifi size={12} className="opacity-90" />
          <div className="flex items-center gap-0.5">
            <span className="text-[10px]">98%</span>
            <Battery size={14} className="rotate-90 opacity-90" />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 w-full overflow-hidden relative flex flex-col bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white">
        {children}
      </div>

      {/* Android Soft-key Navigation Bar */}
      <div className="w-full h-11 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-100 dark:border-neutral-900/40 flex items-center justify-around text-neutral-400 select-none shrink-0 z-40 pb-1">
        {/* Triangle / Back Button */}
        <button
          onClick={onBackPress}
          className="p-2.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 active:scale-95 transition-all text-neutral-600 dark:text-neutral-400"
          id="android_back_btn"
          aria-label="Back"
        >
          <ArrowLeft size={16} className={isRtl ? "rotate-180" : ""} />
        </button>

        {/* Circle / Home Button */}
        <button
          onClick={onHomePress}
          className="p-2.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 active:scale-95 transition-all text-neutral-600 dark:text-neutral-400"
          id="android_home_btn"
          aria-label="Home"
        >
          <Circle size={15} fill="currentColor" className="opacity-80" />
        </button>

        {/* Square / App Overview Button */}
        <button
          className="p-2.5 rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 active:scale-95 transition-all text-neutral-600 dark:text-neutral-400 cursor-not-allowed opacity-50"
          id="android_overview_btn"
          disabled
          aria-label="Overview"
        >
          <Square size={14} fill="currentColor" className="opacity-80" />
        </button>
      </div>

      {/* Side physical buttons */}
      <div className="absolute right-[-3px] top-28 w-[3px] h-12 bg-neutral-800 rounded-l-md border-l border-neutral-700"></div>
      <div className="absolute right-[-3px] top-44 w-[3px] h-20 bg-neutral-800 rounded-l-md border-l border-neutral-700"></div>
    </div>
  );
}
