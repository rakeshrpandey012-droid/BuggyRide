import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useBuggyRide } from '../context/useBuggyRide';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import {
  Search,
  UserPlus,
  Check,
  Send,
  MapPin,
  ShieldCheck,
  Sparkles,
  Info,
  HardHat,
  Users,
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const DEFAULT_AVATAR =
  '/photos/woman-using-taxi-app-smartphone-vector-illustration-holding-open-interface-shows-map-car-location-icons-445318165.webp';

export const RideBuddies: React.FC = () => {
  const { buddies, toggleBuddyConnection, sendMessageToBuddy } = useBuggyRide();
  const pageRef = useRef<HTMLDivElement | null>(null);

  const [activeSubTab, setActiveSubTab] = useState<'circle' | 'discover'>('circle');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'chat'>('list');
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});

  const [selectedBuddyId, setSelectedBuddyId] = useState<string>(() => {
    return buddies.find((b) => b.isConnected)?.id || buddies[0]?.id || '';
  });

  const [messageText, setMessageText] = useState<string>('');

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !pageRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.buddies-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.buddies-panel-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: pageRef.current,
          start: 'top 88%',
          once: true,
        },
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const selectedBuddy =
    buddies.find((b) => b.id === selectedBuddyId) || buddies[0] || null;

  const connectedCount = buddies.filter((b) => b.isConnected).length;
  const discoverCount = buddies.filter((b) => !b.isConnected).length;

  const filteredBuddies = buddies.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      b.name.toLowerCase().includes(q) ||
      b.dept.toLowerCase().includes(q) ||
      b.dailyRoute.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (activeSubTab === 'circle') {
      return b.isConnected;
    }
    return !b.isConnected;
  });

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedBuddy || !messageText.trim()) return;
    sendMessageToBuddy(selectedBuddy.id, messageText.trim());
    setMessageText('');
  };

  const handleQuickChip = (chipText: string) => {
    if (!selectedBuddy) return;
    sendMessageToBuddy(selectedBuddy.id, chipText, true);
  };

  const handleInviteToRide = (buddy: (typeof buddies)[number]) => {
    setSelectedBuddyId(buddy.id);
    setActiveSubTab('circle');
    setMobilePane('chat');
    sendMessageToBuddy(
      buddy.id,
      `Hey ${buddy.name.split(' ')[0]}! Are you heading along ${buddy.dailyRoute} today? Want to pool together with BuggyRide?`,
      true
    );
  };

  const getAvatarSrc = (id: string, avatar?: string) =>
    brokenAvatars[id] ? DEFAULT_AVATAR : avatar || DEFAULT_AVATAR;

  return (
    <div ref={pageRef} className="space-y-6 pb-16">
      {/* Editorial Story Header */}
      <div className="story-panel relative overflow-hidden rounded-[2rem] border border-purple-500/25 bg-[#0A0F1E] p-6 text-white shadow-[0_20px_55px_rgba(0,0,0,0.28)] sm:p-8">
        <div className="bg-hero-dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-purple-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="space-y-2.5">
            <div className="buddies-hero-stagger inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-500/15 px-3.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-purple-300">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              <span>02 // AI COMMUTE CIRCLE &amp; PEER MESSENGER</span>
            </div>
            <h1 className="buddies-hero-stagger font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Campus Ride Buddies &amp; AI Messenger
            </h1>
            <p className="buddies-hero-stagger max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Connect with trusted {CAMPUS_CONFIG.universityShortName} peers heading along
              your route. Powered by transparent weighted AI Commute Compatibility.
            </p>
          </div>

          <div className="buddies-hero-stagger flex shrink-0 flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 backdrop-blur-md">
              <Users className="h-4 w-4 text-emerald-400" />
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-wider text-emerald-300/80">
                  Trusted Circle
                </span>
                <span className="font-mono text-sm font-extrabold text-white">
                  {connectedCount} Connected · {discoverCount} Nearby
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Split-View Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left Column: Buddies Directory & Tabs */}
        <div
          className={`buddies-panel-reveal space-y-4 lg:col-span-5 ${
            mobilePane === 'chat' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="scene-card space-y-4 rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 p-4 shadow-sm backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 sm:p-5">
            {/* Tab Switcher */}
            <div className="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
              <button
                type="button"
                onClick={() => setActiveSubTab('circle')}
                className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-bold transition-all ${
                  activeSubTab === 'circle'
                    ? 'bg-white text-gray-900 shadow-xs dark:bg-gray-900 dark:text-white'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                My Ride Circle ({connectedCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('discover')}
                className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-bold transition-all ${
                  activeSubTab === 'discover'
                    ? 'bg-white text-gray-900 shadow-xs dark:bg-gray-900 dark:text-white'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Discover Peers ({discoverCount})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search department, route or name..."
                className="w-full rounded-xl border border-gray-300 bg-gray-50 py-2 pl-9 pr-3 text-xs text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Buddies List */}
            <div className="max-h-[500px] space-y-2.5 overflow-y-auto pr-1">
              {filteredBuddies.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  No peers found in this view.
                </div>
              ) : (
                filteredBuddies.map((buddy, bIdx) => {
                  const isSelected = selectedBuddy?.id === buddy.id;
                  const lastMessage = buddy.messages[buddy.messages.length - 1];

                  return (
                    <div
                      key={buddy.id}
                      onClick={() => {
                        setSelectedBuddyId(buddy.id);
                        setMobilePane('chat');
                      }}
                      style={{ '--stagger-index': bIdx } as React.CSSProperties}
                      className={`stagger-item flex cursor-pointer flex-col gap-2 rounded-xl border p-3.5 transition-all hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-xs dark:bg-emerald-950/30'
                          : 'border-gray-100 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="relative shrink-0">
                            <img
                              src={getAvatarSrc(buddy.id, buddy.avatar)}
                              alt={buddy.name}
                              onError={() =>
                                setBrokenAvatars((prev) => ({
                                  ...prev,
                                  [buddy.id]: true,
                                }))
                              }
                              className="h-10 w-10 rounded-full border border-emerald-500 object-cover"
                            />
                            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-gray-900">
                              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-75" />
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-xs font-bold text-gray-900 dark:text-white">
                                {buddy.name}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                ({buddy.dept})
                              </span>
                            </div>
                            <p className="flex items-center gap-1 truncate text-[11px] text-gray-500 dark:text-gray-400">
                              <MapPin className="h-3 w-3 shrink-0 text-emerald-600" />
                              {buddy.dailyRoute}
                            </p>
                          </div>
                        </div>

                        <div className="relative flex shrink-0 flex-col items-end gap-1">
                          {buddy.matchPercentage && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveTooltipId(
                                  activeTooltipId === buddy.id ? null : buddy.id
                                );
                              }}
                              className="flex cursor-pointer items-center gap-1 rounded-full border border-purple-300 bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-800 dark:border-purple-800 dark:bg-purple-950/70 dark:text-purple-300"
                              title="Click for AI Match Breakdown"
                            >
                              <Sparkles className="h-3 w-3 text-purple-600" />
                              <span>{buddy.matchPercentage}% AI Match</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBuddyConnection(buddy.id);
                            }}
                            className={`flex cursor-pointer items-center gap-1 rounded-lg p-1.5 text-xs font-semibold transition-colors ${
                              buddy.isConnected
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300'
                            }`}
                          >
                            {buddy.isConnected ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span className="text-[10px]">Connected</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="h-3.5 w-3.5" />
                                <span className="text-[10px]">Add</span>
                              </>
                            )}
                          </button>

                          {!buddy.isConnected && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                handleInviteToRide(buddy);
                              }}
                              className="cursor-pointer rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white transition-colors hover:bg-emerald-700 active:scale-95"
                            >
                              Invite
                            </button>
                          )}
                        </div>
                      </div>

                      {activeTooltipId === buddy.id && buddy.matchBreakdown && (
                        <div className="animate-in fade-in space-y-1 rounded-lg border border-purple-200 bg-purple-50 p-2.5 text-[10px] text-purple-900 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-200">
                          <div className="flex items-center gap-1 font-bold">
                            <Info className="h-3 w-3 text-purple-600" /> AI Commute
                            Compatibility Weights:
                          </div>
                          <div className="grid grid-cols-3 gap-1 pt-0.5 text-center font-mono">
                            <span className="rounded bg-white p-1 dark:bg-gray-900">
                              Route: {buddy.matchBreakdown.routeOverlap}/50%
                            </span>
                            <span className="rounded bg-white p-1 dark:bg-gray-900">
                              Dept: {buddy.matchBreakdown.deptMatch}/30%
                            </span>
                            <span className="rounded bg-white p-1 dark:bg-gray-900">
                              Gear: {buddy.matchBreakdown.scheduleAndHelmet}/20%
                            </span>
                          </div>
                          <p className="pt-0.5 italic text-gray-500 dark:text-gray-400">
                            &ldquo;{buddy.matchBreakdown.reason}&rdquo;
                          </p>
                        </div>
                      )}

                      {lastMessage && (
                        <p className="truncate text-[10px] italic text-gray-400 dark:text-gray-500">
                          {lastMessage.sender === 'user' ? 'You: ' : ''}
                          {lastMessage.text}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Split-View Campus Messenger */}
        <div
          className={`buddies-panel-reveal space-y-4 lg:col-span-7 ${
            mobilePane === 'list' ? 'hidden lg:block' : 'block'
          }`}
        >
          <div className="scene-card flex h-[540px] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] border-t-white/80 bg-white/90 shadow-lg backdrop-blur-md dark:border-slate-800 dark:border-t-white/10 dark:bg-[#111827]/90 sm:h-[600px]">
            {selectedBuddy ? (
              <>
                {/* Chat Header */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-3.5 dark:border-gray-800 dark:bg-gray-900/50 sm:p-4">
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setMobilePane('list')}
                      className="shrink-0 cursor-pointer rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-bold text-gray-700 dark:bg-gray-800 dark:text-gray-200 lg:hidden"
                    >
                      ← Peers
                    </button>
                    <img
                      src={getAvatarSrc(selectedBuddy.id, selectedBuddy.avatar)}
                      alt={selectedBuddy.name}
                      onError={() =>
                        setBrokenAvatars((prev) => ({
                          ...prev,
                          [selectedBuddy.id]: true,
                        }))
                      }
                      className="h-10 w-10 rounded-full border border-emerald-500 object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          {selectedBuddy.name}
                        </span>
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      </div>
                      <span className="text-[11px] text-gray-500 dark:text-gray-400">
                        {selectedBuddy.dept} &bull; Route: {selectedBuddy.dailyRoute}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedBuddy.hasExtraHelmet && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        <HardHat className="h-3 w-3" /> Extra Helmet Ready
                      </span>
                    )}
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC]/50 p-4 dark:bg-[#090D16]/40">
                  <div className="py-2 text-center">
                    <span className="rounded-full bg-gray-200/60 px-3 py-1 text-[10px] font-medium text-gray-400 dark:bg-gray-800">
                      Verified {CAMPUS_CONFIG.universityShortName} Peer Messenger
                      &bull; Safe student network
                    </span>
                  </div>

                  {selectedBuddy.messages.map((msg) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`animate-bubble-pop flex flex-col ${
                          isUser ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl p-3 text-xs leading-relaxed ${
                            isUser
                              ? 'rounded-br-xs bg-emerald-600 text-white shadow-xs'
                              : 'rounded-bl-xs border border-gray-200 bg-[#FFFFFF] text-gray-900 shadow-xs dark:border-gray-800 dark:bg-[#1E293B] dark:text-white'
                          }`}
                        >
                          {msg.text}
                        </div>
                        <span className="mt-1 px-1 text-[9px] text-gray-400">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Quick Action Chips Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto border-t border-gray-100 bg-white p-2 text-xs dark:border-gray-800 dark:bg-gray-900">
                  <span className="shrink-0 pl-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                    Quick:
                  </span>
                  {[
                    'Need a spare helmet',
                    'At Main Gate 1 now',
                    'Split fuel ₹35',
                    'Leaving after 4:30 PM lab',
                  ].map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleQuickChip(chip)}
                      className="cursor-pointer whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-300"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>

                {/* Message Input */}
                <form
                  onSubmit={handleSendMessage}
                  className="flex items-center gap-2 border-t border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-900"
                >
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Message ${selectedBuddy.name.split(' ')[0]}...`}
                    className="flex-1 rounded-xl border border-gray-300 bg-gray-50 p-2.5 text-xs text-gray-900 focus:ring-2 focus:ring-emerald-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!messageText.trim()}
                    className={`cursor-pointer rounded-xl p-2.5 font-bold transition-all ${
                      messageText.trim()
                        ? 'bg-emerald-600 text-white shadow-xs hover:bg-emerald-700'
                        : 'cursor-not-allowed bg-gray-200 text-gray-400 dark:bg-gray-800'
                    }`}
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex flex-1 items-center justify-center p-6 text-xs text-gray-400">
                Select a peer from the list to open campus chat.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};