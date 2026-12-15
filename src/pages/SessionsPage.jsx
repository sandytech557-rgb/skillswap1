import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Clock, Coins, Star, User, XCircle } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

export default function SessionsPage() {
  const { state, activeMember, cancelSession, rateSession } = useSkillSwap();
  const [filter, setFilter] = useState('All');
  const [hoverStars, setHoverStars] = useState({});

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === activeMember.id)
      .filter((b) => filter === 'All' || b.status === filter)
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  }, [state.bookings, activeMember.id, filter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            My Sessions
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage your booked, completed, and cancelled learning sessions.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {['All', 'Booked', 'Completed', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                filter === tab
                  ? 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {myBookings.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-2">
          <CalendarCheck className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="font-semibold text-slate-700 dark:text-slate-300">
            No {filter === 'All' ? '' : filter.toLowerCase()} sessions found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Head over to the Skill Marketplace to book your next peer session.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {myBookings.map((b, idx) => {
            const hoursUntil =
              (new Date(b.startTime).getTime() - Date.now()) / (1000 * 60 * 60);
            const refundPreview =
              hoursUntil >= 2 ? b.credits : Math.floor(b.credits * 0.5);

            return (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {b.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        b.status === 'Booked'
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 text-[#6366F1] dark:text-indigo-300'
                          : b.status === 'Completed'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                    {b.skillTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#6366F1]" />
                      Mentor: <strong className="text-slate-800 dark:text-slate-200">{b.mentorName}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(b.startTime).toLocaleString()} ({b.duration} min)
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#6366F1] dark:text-indigo-400">
                      <Coins className="w-3.5 h-3.5" />
                      {b.credits} Credits
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {b.status === 'Booked' && (
                    <button
                      onClick={() => cancelSession(b.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-900/60 transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Cancel ({refundPreview} cr refund)</span>
                    </button>
                  )}

                  {b.status === 'Completed' && (
                    <div className="flex items-center gap-2">
                      {b.rated ? (
                        <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>Rated {b.rating}/5</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 mr-1">
                            Rate:
                          </span>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onMouseEnter={() =>
                                setHoverStars((prev) => ({ ...prev, [b.id]: star }))
                              }
                              onMouseLeave={() =>
                                setHoverStars((prev) => ({ ...prev, [b.id]: 0 }))
                              }
                              onClick={() => rateSession(b.id, star)}
                              className="p-0.5 hover:scale-110 transition-transform"
                              aria-label={`Rate ${star} stars`}
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  (hoverStars[b.id] || 0) >= star
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
