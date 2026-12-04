import React, { useState } from 'react';
import { useBuggyRide } from '../context/BuggyRideContext';
import { CAMPUS_CONFIG } from '../config/campusConfig';
import { 
  Search, 
  UserPlus, 
  Check, 
  Send, 
  MapPin, 
  ShieldCheck, 
  Sparkles,
  Info
} from 'lucide-react';

export const RideBuddies: React.FC = () => {
  const { 
    buddies, 
    toggleBuddyConnection, 
    sendMessageToBuddy 
  } = useBuggyRide();

  const [activeSubTab, setActiveSubTab] = useState<'circle' | 'discover'>('circle');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTooltipId, setActiveTooltipId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'list' | 'chat'>('list');

  const [selectedBuddyId, setSelectedBuddyId] = useState<string>(() => {
    return buddies.find(b => b.isConnected)?.id || buddies[0].id;
  });

  const [messageText, setMessageText] = useState<string>('');

  const selectedBuddy = buddies.find(b => b.id === selectedBuddyId) || buddies[0];

  const filteredBuddies = buddies.filter(b => {
    const matchesSearch = 
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.dept.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.dailyRoute.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeSubTab === 'circle') {
      return b.isConnected;
    } else {
      return !b.isConnected;
    }
  });

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageText.trim()) return;
    sendMessageToBuddy(selectedBuddy.id, messageText.trim());
    setMessageText('');
  };

  const handleQuickChip = (chipText: string) => {
    sendMessageToBuddy(selectedBuddy.id, chipText, true);
  };

  const handleInviteToRide = (buddy: typeof buddies[number]) => {
    setSelectedBuddyId(buddy.id);
    setActiveSubTab('circle');
    setMobilePane('chat');
    sendMessageToBuddy(
      buddy.id, 
      `Hey ${buddy.name.split(' ')[0]}! Are you heading along ${buddy.dailyRoute} today? Want to pool together with BuggyRide?`,
      true
    );
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#0F172A] dark:text-[#F8FAFC]">
          Campus Ride Buddies &amp; AI Messenger
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          Connect with trusted {CAMPUS_CONFIG.universityShortName} peers heading along your route. Powered by transparent weighted AI Commute Compatibility.
        </p>
      </div>

      {/* Main Split-View Layout (Responsive Toggle on Mobile, Side-by-Side on lg+) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* Left Column: Buddies Directory & Tabs */}
        <div className={`lg:col-span-5 space-y-4 ${mobilePane === 'chat' ? 'hidden lg:block' : 'block'}`}>
          <div className="p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 shadow-sm space-y-4">
            
            {/* Tab Switcher */}
            <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
              <button
                onClick={() => setActiveSubTab('circle')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeSubTab === 'circle'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                My Ride Circle ({buddies.filter(b => b.isConnected).length})
              </button>
              <button
                onClick={() => setActiveSubTab('discover')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeSubTab === 'discover'
                    ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                Discover Peers ({buddies.filter(b => !b.isConnected).length})
              </button>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search department, route or name..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Buddies List */}
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredBuddies.length === 0 ? (
                <div className="py-8 text-center text-xs text-gray-400">
                  No peers found in this view.
                </div>
              ) : (
                filteredBuddies.map((buddy, bIdx) => {
                  const isSelected = selectedBuddyId === buddy.id;
                  const lastMessage = buddy.messages[buddy.messages.length - 1];

                  return (
                    <div
                      key={buddy.id}
                      onClick={() => {
                        setSelectedBuddyId(buddy.id);
                        setMobilePane('chat');
                      }}
                      style={{ '--stagger-index': bIdx } as React.CSSProperties}
                      className={`stagger-item p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-xs'
                          : 'border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="relative shrink-0">
                            <img
                              src={buddy.avatar}
                              alt={buddy.name}
                              className="w-10 h-10 rounded-full object-cover border border-emerald-500"
                            />
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-gray-900 absolute bottom-0 right-0">
                              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                            </span>
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-xs text-gray-900 dark:text-white truncate">
                                {buddy.name}
                              </span>
                              <span className="text-[10px] text-gray-400">
                                ({buddy.dept})
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                              {buddy.dailyRoute}
                            </p>
                          </div>
                        </div>

                        {/* MODULE 5: AI Weighted Commute Match % Badge with Hover Breakdown */}
                        <div className="flex flex-col items-end gap-1 shrink-0 relative">
                          {buddy.matchPercentage && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveTooltipId(activeTooltipId === buddy.id ? null : buddy.id);
                              }}
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800 flex items-center gap-1 cursor-pointer"
                              title="Click for AI Match Breakdown"
                            >
                              <Sparkles className="w-3 h-3 text-purple-600" />
                              <span>{buddy.matchPercentage}% AI Match</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBuddyConnection(buddy.id);
                            }}
                            className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                              buddy.isConnected
                                ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                            }`}
                          >
                            {buddy.isConnected ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-[10px]">Connected</span>
                              </>
                            ) : (
                              <>
                                <UserPlus className="w-3.5 h-3.5" />
                                <span className="text-[10px]">Add</span>
                              </>
                            )}
                          </button>
                          {!buddy.isConnected && (
                            <button
                              type="button"
                              onClick={event => {
                                event.stopPropagation();
                                handleInviteToRide(buddy);
                              }}
                              className="rounded-lg bg-emerald-600 px-2 py-1 text-[10px] font-bold text-white transition-colors hover:bg-emerald-700 active:scale-95"
                            >
                              Invite
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Tooltip Breakdown */}
                      {activeTooltipId === buddy.id && buddy.matchBreakdown && (
                        <div className="p-2.5 rounded-lg bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900 text-[10px] space-y-1 text-purple-900 dark:text-purple-200 animate-in fade-in">
                          <div className="font-bold flex items-center gap-1">
                            <Info className="w-3 h-3 text-purple-600" /> AI Commute Compatibility Weights:
                          </div>
                          <div className="grid grid-cols-3 gap-1 pt-0.5 text-center font-mono">
                            <span className="bg-white dark:bg-gray-900 p-1 rounded">Route: {buddy.matchBreakdown.routeOverlap}/50%</span>
                            <span className="bg-white dark:bg-gray-900 p-1 rounded">Dept: {buddy.matchBreakdown.deptMatch}/30%</span>
                            <span className="bg-white dark:bg-gray-900 p-1 rounded">Gear: {buddy.matchBreakdown.scheduleAndHelmet}/20%</span>
                          </div>
                          <p className="text-gray-500 dark:text-gray-400 italic pt-0.5">
                            "{buddy.matchBreakdown.reason}"
                          </p>
                        </div>
                      )}

                      {lastMessage && (
                        <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate italic">
                          {lastMessage.sender === 'user' ? 'You: ' : ''}{lastMessage.text}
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
        <div className={`lg:col-span-7 space-y-4 ${mobilePane === 'list' ? 'hidden lg:block' : 'block'}`}>
          <div className="rounded-2xl bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-800 border-t-white/80 dark:border-t-white/10 shadow-lg flex flex-col h-[540px] sm:h-[600px] overflow-hidden">
            
            {/* Chat Header */}
            <div className="p-3.5 sm:p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/50">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobilePane('list')}
                  className="lg:hidden px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 cursor-pointer shrink-0"
                >
                  ← Peers
                </button>
                <img
                  src={selectedBuddy.avatar}
                  alt={selectedBuddy.name}
                  className="w-10 h-10 rounded-full object-cover border border-emerald-500"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-gray-900 dark:text-white">
                      {selectedBuddy.name}
                    </span>
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  </div>
                  <span className="text-[11px] text-gray-500 dark:text-gray-400">
                    {selectedBuddy.dept} &bull; Route: {selectedBuddy.dailyRoute}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {selectedBuddy.hasExtraHelmet && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                    🪖 Extra Helmet Ready
                  </span>
                )}
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8FAFC]/50 dark:bg-[#090D16]/40">
              <div className="text-center py-2">
                <span className="text-[10px] font-medium text-gray-400 bg-gray-200/60 dark:bg-gray-800 px-3 py-1 rounded-full">
                  Verified {CAMPUS_CONFIG.universityShortName} Peer Messenger &bull; Safe student network
                </span>
              </div>

              {selectedBuddy.messages.map(msg => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col animate-bubble-pop ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] p-3 rounded-2xl text-xs leading-relaxed ${
                        isUser
                          ? 'bg-emerald-600 text-white rounded-br-xs shadow-xs'
                          : 'bg-[#FFFFFF] dark:bg-[#1E293B] text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800 rounded-bl-xs shadow-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-gray-400 mt-1 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Quick Action Chips Bar */}
            <div className="p-2 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider pl-2 shrink-0">
                Quick:
              </span>
              {[
                'Need a spare helmet',
                'At Main Gate 1 now',
                'Split fuel ₹35',
                'Leaving after 4:30 PM lab',
              ].map(chip => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleQuickChip(chip)}
                  className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 text-gray-700 dark:text-gray-300 hover:text-emerald-700 dark:hover:text-emerald-300 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center gap-2">
              <input
                type="text"
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                placeholder={`Message ${selectedBuddy.name.split(' ')[0]}...`}
                className="flex-1 text-xs rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 p-2.5 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="submit"
                disabled={!messageText.trim()}
                className={`p-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                  messageText.trim()
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>

      </div>

    </div>
  );
};
