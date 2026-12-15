import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import { CATEGORIES, LEVELS } from '../data/seedData';
import { useSkillSwap } from '../context/SkillSwapContext';

function defaultFutureDatetime(hoursAhead = 24) {
  const d = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  d.setMinutes(0, 0, 0);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function MentorDeskPage() {
  const { state, activeMember, createOffer, completeSession } = useSkillSwap();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [level, setLevel] = useState(LEVELS[0]);
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState(defaultFutureDatetime(24));
  const [slots, setSlots] = useState([defaultFutureDatetime(24)]);

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id]
  );

  const mentorBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === activeMember.id)
        .sort((a, b) => new Date(a.startTime) - new Date(b.startTime)),
    [state.bookings, activeMember.id]
  );

  // Bonus: Top Mentors Leaderboard
  const leaderboard = useMemo(() => {
    return state.members
      .map((m) => {
        const offers = state.offers.filter((o) => o.mentorId === m.id);
        const avgRating =
          offers.length > 0
            ? Number(
                (offers.reduce((s, o) => s + o.rating, 0) / offers.length).toFixed(1)
              )
            : 0;
        const completedCount = state.bookings.filter(
          (b) => b.mentorId === m.id && b.status === 'Completed'
        ).length;
        return { ...m, avgRating, completedCount, offerCount: offers.length };
      })
      .sort((a, b) => b.completedCount - a.completedCount || b.avgRating - a.avgRating);
  }, [state.members, state.offers, state.bookings]);

  const handleAddSlot = () => {
    if (!slotInput) return;
    if (!slots.includes(slotInput)) {
      setSlots((prev) => [...prev, slotInput]);
    }
  };

  const handleRemoveSlot = (idx) => {
    setSlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleCreateOffer = (e) => {
    e.preventDefault();
    const res = createOffer({
      title,
      description,
      category,
      level,
      duration: Number(duration),
      creditCost: Number(creditCost),
      slots,
    });
    if (res.ok) {
      setTitle('');
      setDescription('');
      setSlots([defaultFutureDatetime(24)]);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Mentor Desk
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Publish skill offers, manage bookings, and earn credits by completing sessions.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Create Skill Offer Form */}
        <motion.form
          onSubmit={handleCreateOffer}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
            <GraduationCap className="w-5 h-5 text-[#6366F1]" />
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Create New Skill Offer
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Skill Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Next.js App Router Deep Dive"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What will students learn in this session?"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Skill Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Credit Cost (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          {/* Time Slots */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Available Time Slots *
            </label>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#6366F1] dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 transition-colors inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>

            {slots.length > 0 && (
              <div className="space-y-1.5 max-h-32 overflow-y-auto pt-1">
                {slots.map((s, idx) => (
                  <div
                    key={`${s}-${idx}`}
                    className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                      <Calendar className="w-3.5 h-3.5 text-[#6366F1]" />
                      {new Date(s).toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(idx)}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-sm shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.99] transition-all"
          >
            Publish Skill Offer
          </button>
        </motion.form>

        {/* Right Column: Mentor Bookings & Leaderboard */}
        <div className="lg:col-span-7 space-y-6">
          {/* Bookings on Mentor's Offers */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Bookings on Your Offers ({mentorBookings.length})
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Sorted by start time
              </span>
            </div>

            {mentorBookings.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No learners have booked your offers yet.
              </div>
            ) : (
              <div className="space-y-3">
                {mentorBookings.map((b) => {
                  const canComplete =
                    b.status === 'Booked' && Date.now() >= new Date(b.startTime).getTime();
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                            {b.id}
                          </span>
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              b.status === 'Completed'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : b.status === 'Cancelled'
                                ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                                : 'bg-indigo-100 dark:bg-indigo-950/60 text-[#6366F1] dark:text-indigo-300'
                            }`}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">
                          {b.skillTitle}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <User className="w-3.5 h-3.5" />
                            Learner: {b.learnerName}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(b.startTime).toLocaleString()}
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[#6366F1]">
                            <Coins className="w-3.5 h-3.5" />
                            {b.credits} cr
                          </span>
                        </div>
                      </div>

                      {b.status === 'Booked' && (
                        <button
                          onClick={() => completeSession(b.id)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                            canComplete
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark Completed</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* My Published Offers */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-3">
            <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
              Your Published Offers ({myOffers.length})
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {myOffers.map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60"
                >
                  <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                    {o.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {o.category} • {o.creditCost} Credits • {o.slots.filter((s) => !s.isBooked).length} open slots
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Top Mentors Leaderboard */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Top Mentors Leaderboard
              </h2>
            </div>
            <div className="space-y-2">
              {leaderboard.map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-[#6366F1] font-bold text-xs flex items-center justify-center">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{m.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {m.offerCount} offers • {m.completedCount} completed
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-amber-500">★ {m.avgRating}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
