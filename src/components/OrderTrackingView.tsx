/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { CheckCircle2, Circle, Clock, MapPin, Phone, MessageSquare, ShieldAlert, Navigation } from 'lucide-react';
import { Language, Order } from '../types';
import { TRANSLATIONS } from '../data';
import { motion } from 'motion/react';

interface OrderTrackingViewProps {
  language: Language;
  order: Order | null;
  onBackToHome: () => void;
}

export default function OrderTrackingView({
  language,
  order,
  onBackToHome
}: OrderTrackingViewProps) {
  const isRtl = language === 'ar';
  const t = TRANSLATIONS[language];

  // If there's no order, render a fallback screen
  if (!order) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-neutral-50/50 dark:bg-neutral-900/30">
        <div className="w-16 h-16 bg-neutral-100 dark:bg-neutral-800 rounded-full flex items-center justify-center mb-4 text-neutral-400">
          <Clock size={28} />
        </div>
        <h3 className="text-base font-bold text-neutral-800 dark:text-neutral-200 mb-1">
          {isRtl ? 'لا يوجد طلب نشط للتتبع' : 'No Active Order to Track'}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-[240px] leading-relaxed mb-6">
          {isRtl ? 'اطلب وجبتك اللذيذة من القائمة أولاً لتتبع حالة التوصيل مباشرة!' : 'Order a delicious meal first to track your delivery progress live!'}
        </p>
        <button
          onClick={onBackToHome}
          className="bg-emerald-800 dark:bg-emerald-600 text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow-sm hover:scale-105 active:scale-95 transition-all"
        >
          {isRtl ? 'اذهب للقائمة' : 'Go to Menu'}
        </button>
      </div>
    );
  }

  // Active status simulation state
  const [currentStatus, setCurrentStatus] = useState<'placed' | 'preparing' | 'delivering' | 'delivered'>('placed');
  const [eta, setEta] = useState(25); // minutes left
  const [driverProgress, setDriverProgress] = useState(0); // 0 to 100% of path traveled
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Status transitions simulator
  useEffect(() => {
    // Stage timer durations (in seconds for demo purposes)
    const timers = [
      { status: 'placed', delay: 4000, next: 'preparing', eta: 25 },
      { status: 'preparing', delay: 10000, next: 'delivering', eta: 18 },
      { status: 'delivering', delay: 15000, next: 'delivered', eta: 8 }
    ];

    let currentTimeout: NodeJS.Timeout;

    const runSimulation = (status: 'placed' | 'preparing' | 'delivering' | 'delivered') => {
      setCurrentStatus(status);
      const stage = timers.find((t) => t.status === status);
      if (stage) {
        setEta(stage.eta);
        currentTimeout = setTimeout(() => {
          runSimulation(stage.next as any);
        }, stage.delay);
      } else if (status === 'delivered') {
        setEta(0);
        setDriverProgress(100);
      }
    };

    runSimulation('placed');

    return () => clearTimeout(currentTimeout);
  }, [order.id]);

  // Handle Driver position increment when delivering
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (currentStatus === 'delivering') {
      const startTime = Date.now();
      const duration = 15000; // Match delivering delay (15s)
      interval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(100, (elapsed / duration) * 100);
        setDriverProgress(progress);
        setEta(Math.max(1, Math.round(8 - (progress / 100) * 7)));
      }, 100);
    } else if (currentStatus === 'delivered') {
      setDriverProgress(100);
    } else {
      setDriverProgress(0);
    }
    return () => clearInterval(interval);
  }, [currentStatus]);

  // Draw the customized animated Map inside the canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions
    const w = canvas.width;
    const h = canvas.height;

    // Clear background
    ctx.clearRect(0, 0, w, h);

    // Map style grid background (simulated layout)
    ctx.fillStyle = '#f8fafc'; // Neutral light slate
    ctx.fillRect(0, 0, w, h);

    // Draw grid streets lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Main streets paths layout
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Main Highway Vertical
    ctx.beginPath();
    ctx.moveTo(w * 0.25, 10);
    ctx.lineTo(w * 0.25, h - 10);
    ctx.stroke();

    // Secondary vertical
    ctx.beginPath();
    ctx.moveTo(w * 0.75, 10);
    ctx.lineTo(w * 0.75, h - 10);
    ctx.stroke();

    // Main horizontal cross roads
    ctx.beginPath();
    ctx.moveTo(10, h * 0.3);
    ctx.lineTo(w - 10, h * 0.3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(10, h * 0.7);
    ctx.lineTo(w - 10, h * 0.7);
    ctx.stroke();

    // Draw secondary dashed center lines on roads
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(w * 0.25, 15);
    ctx.lineTo(w * 0.25, h - 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.75, 15);
    ctx.lineTo(w * 0.75, h - 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15, h * 0.3);
    ctx.lineTo(w - 15, h * 0.3);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(15, h * 0.7);
    ctx.lineTo(w - 15, h * 0.7);
    ctx.stroke();

    ctx.setLineDash([]); // Reset dash

    // Coordinate positions
    // Restaurant: Top-Left area (w * 0.25, h * 0.3)
    const restX = w * 0.25;
    const restY = h * 0.3;

    // Delivery Address: Bottom-Right area (w * 0.75, h * 0.7)
    const homeX = w * 0.75;
    const homeY = h * 0.7;

    // Dashed Route path from restaurant to home
    ctx.strokeStyle = '#047857'; // Green active route
    ctx.lineWidth = 5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(restX, restY);
    ctx.lineTo(w * 0.75, h * 0.3); // Drive horizontal
    ctx.lineTo(homeX, homeY); // Drive vertical
    ctx.stroke();
    ctx.setLineDash([]); // Reset

    // Draw Restaurant Anchor Beacon (Emerald Glowing Circle)
    ctx.fillStyle = '#059669';
    ctx.beginPath();
    ctx.arc(restX, restY, 12, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Pulse wave for active beacons
    const pulseRadius = 12 + 6 * Math.sin(Date.now() / 150);
    ctx.strokeStyle = 'rgba(5, 150, 105, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(restX, restY, pulseRadius, 0, 2 * Math.PI);
    ctx.stroke();

    // Draw Home Destination Anchor (Black Glowing Pin Circle)
    ctx.fillStyle = '#171717';
    ctx.beginPath();
    ctx.arc(homeX, homeY, 11, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Calculate dynamic driver coordinates along the route
    // Path consists of 2 stages:
    // Stage 1 (horizontal from restX to homeX at restY): length = homeX - restX
    // Stage 2 (vertical from restY to homeY at homeX): length = homeY - restY
    const l1 = homeX - restX;
    const l2 = homeY - restY;
    const totalLength = l1 + l2;
    const traveled = (driverProgress / 100) * totalLength;

    let driverX = restX;
    let driverY = restY;

    if (traveled <= l1) {
      driverX = restX + traveled;
      driverY = restY;
    } else {
      driverX = homeX;
      driverY = restY + (traveled - l1);
    }

    // Draw Delivery Driver marker (only show if status is delivering or preparing/placed nearby)
    if (currentStatus === 'delivering' || currentStatus === 'delivered') {
      ctx.fillStyle = '#ea580c'; // Vibrant Orange Driver color
      ctx.beginPath();
      ctx.arc(driverX, driverY, 9, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Driver glowing pulse
      ctx.strokeStyle = 'rgba(234, 88, 12, 0.35)';
      ctx.beginPath();
      ctx.arc(driverX, driverY, 15, 0, 2 * Math.PI);
      ctx.stroke();

      // Simple mini car/cycle icon overlay symbol
      ctx.fillStyle = '#ffffff';
      ctx.font = '9px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏍️', driverX, driverY);
    }

    // Labels next to points
    ctx.fillStyle = '#065f46';
    ctx.font = 'bold 9px system-ui';
    ctx.fillText('Saraya', restX - 16, restY - 18);

    ctx.fillStyle = '#171717';
    ctx.font = 'bold 9px system-ui';
    ctx.fillText('Home', homeX - 14, homeY + 18);

  }, [driverProgress, currentStatus]);

  // Request Animation frame loop for smoother maps pulse
  useEffect(() => {
    let animId: number;
    const tick = () => {
      // Re-trigger useEffect drawing by slightly updating mock states if needed
      // but canvas already depends on driverProgress. For smooth pulse we can just request frame.
      const canvas = canvasRef.current;
      if (canvas) {
        // Redraw canvas to refresh pulse circles
        // Call it manually to prevent full re-renders
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Trigger redraw
          setDriverProgress((prev) => prev);
        }
      }
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const stages = [
    { id: 'placed', label: t.orderPlaced, desc: t.orderPlacedDesc },
    { id: 'preparing', label: t.orderPreparing, desc: t.orderPreparingDesc },
    { id: 'delivering', label: t.orderDelivering, desc: t.orderDeliveringDesc },
    { id: 'delivered', label: t.orderDelivered, desc: t.orderDeliveredDesc }
  ];

  // Helper developers tool to trigger status instantly
  const advanceStatus = () => {
    if (currentStatus === 'placed') setCurrentStatus('preparing');
    else if (currentStatus === 'preparing') setCurrentStatus('delivering');
    else if (currentStatus === 'delivering') setCurrentStatus('delivered');
    else if (currentStatus === 'delivered') setCurrentStatus('placed');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50 dark:bg-neutral-900/30 select-none">
      {/* Header index */}
      <div className="px-6 py-4 bg-white dark:bg-neutral-900 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <h2 className="text-base font-black text-neutral-900 dark:text-white">
          {t.trackingTitle}
        </h2>
        <button
          onClick={onBackToHome}
          className="text-xs font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full"
          id="tracking_back_home_btn"
        >
          {isRtl ? 'الرئيسية' : 'Home'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
        {/* ETA & Status headline Card */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider text-neutral-400">
              {t.orderTrackHeadline}
            </span>
            <h3 className="text-base font-black text-emerald-800 dark:text-emerald-400 mt-0.5 leading-tight">
              {currentStatus === 'placed' && t.orderPlaced}
              {currentStatus === 'preparing' && t.orderPreparing}
              {currentStatus === 'delivering' && t.orderDelivering}
              {currentStatus === 'delivered' && t.orderDelivered}
            </h3>
            <p className="text-[10px] text-neutral-500 mt-1">
              {t.orderId}: <span className="font-mono font-bold">#{order.id}</span>
            </p>
          </div>

          <div className="bg-neutral-50 dark:bg-neutral-900 p-2.5 rounded-xl text-center border border-neutral-100 dark:border-neutral-850">
            <span className="text-[9px] block text-neutral-500">{isRtl ? 'وقت الوصول' : 'Est. Arrival'}</span>
            <span className="text-base font-black text-neutral-900 dark:text-white block mt-0.5 leading-none">
              {eta} {t.minutes}
            </span>
          </div>
        </div>

        {/* Live Vector Map Simulator Block */}
        <div className="bg-white dark:bg-neutral-800/60 rounded-2xl border border-neutral-100 dark:border-neutral-800 overflow-hidden shadow-sm">
          <div className="px-4 py-3 bg-neutral-50 dark:bg-neutral-900/65 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 flex items-center gap-1.5">
              <Navigation size={13} className="text-emerald-800 dark:text-emerald-400 animate-spin" />
              {t.mapSimTitle}
            </span>
            <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full animate-pulse">
              {isRtl ? 'مباشر' : 'LIVE'}
            </span>
          </div>
          <div className="w-full h-40 relative bg-neutral-100">
            <canvas
              ref={canvasRef}
              width={380}
              height={160}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Steps timeline tracking list */}
        <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm space-y-4">
          <div className="relative">
            {/* Draw straight line in the background */}
            <div className={`absolute top-2.5 bottom-2.5 w-0.5 bg-neutral-200 dark:bg-neutral-700 ${isRtl ? 'right-3' : 'left-3'}`}></div>

            <div className="space-y-4 relative">
              {stages.map((stage) => {
                const statuses = ['placed', 'preparing', 'delivering', 'delivered'];
                const currentIndex = statuses.indexOf(currentStatus);
                const stageIndex = statuses.indexOf(stage.id);

                const isDone = stageIndex < currentIndex;
                const isCurrent = stageIndex === currentIndex;
                const isPending = stageIndex > currentIndex;

                return (
                  <div key={stage.id} className="flex gap-4 items-start relative">
                    {/* Circle Bullet icon */}
                    <div className={`w-6.5 h-6.5 rounded-full flex items-center justify-center z-10 shrink-0 transition-all ${
                      isDone
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : isCurrent
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/20'
                        : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400'
                    }`}>
                      {isDone ? (
                        <CheckCircle2 size={13} fill="currentColor" className="text-white" />
                      ) : (
                        <Circle size={8} fill="currentColor" className={isCurrent ? "text-white scale-125" : "text-neutral-400"} />
                      )}
                    </div>

                    {/* Stage details text */}
                    <div className="flex-1 min-w-0">
                      <h4 className={`text-xs font-bold leading-none ${isCurrent ? 'text-emerald-800 dark:text-emerald-400 font-black' : isDone ? 'text-neutral-700 dark:text-neutral-300' : 'text-neutral-400'}`}>
                        {stage.label}
                      </h4>
                      {isCurrent && (
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-1 leading-relaxed">
                          {stage.desc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Courier call card */}
        {(currentStatus === 'delivering' || currentStatus === 'delivered') && (
          <div className="bg-white dark:bg-neutral-800/60 p-4 rounded-2xl border border-neutral-100 dark:border-neutral-800 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-700 rounded-full flex items-center justify-center text-lg">
                👨‍✈️
              </div>
              <div>
                <h4 className="text-xs font-bold text-neutral-900 dark:text-white">
                  {isRtl ? 'الكابتن: ياسر الألفي' : 'Captain: Yasser Al Alfi'}
                </h4>
                <p className="text-[10px] text-neutral-500">{t.driverOnWay}</p>
              </div>
            </div>

            <div className="flex gap-1.5">
              <button className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 rounded-xl text-emerald-800 dark:text-emerald-400 transition-all active:scale-95" aria-label="Call Driver">
                <Phone size={14} />
              </button>
              <button className="p-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 rounded-xl text-emerald-800 dark:text-emerald-400 transition-all active:scale-95" aria-label="Message Driver">
                <MessageSquare size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Developer simulator controller */}
        <div className="p-3.5 bg-neutral-100 dark:bg-neutral-800/40 rounded-xl border border-neutral-200/40 dark:border-neutral-850 flex items-center justify-between gap-3 text-xs">
          <span className="font-semibold text-neutral-500">🧑‍💻 Developer Option:</span>
          <button
            onClick={advanceStatus}
            className="bg-neutral-800 dark:bg-neutral-700 hover:bg-neutral-950 text-white font-bold py-1.5 px-3 rounded-lg text-[10px] active:scale-95"
            id="tracking_advance_status_btn"
          >
            {isRtl ? 'تسريع الخطوة التالية ⏩' : 'Force Next Status ⏩'}
          </button>
        </div>
      </div>
    </div>
  );
}
