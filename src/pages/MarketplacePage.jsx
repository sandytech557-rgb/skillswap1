import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react';
import { CATEGORIES, LEVELS } from '../data/seedData';
import { useSkillSwap } from '../context/SkillSwapContext';

function formatSlotDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MarketplacePage() {
  const { state, activeMember, bookSession } = useSkillSwap();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.offers
      .filter((o) => {
        const matchesSearch =
          !q ||
          o.title.toLowerCase().includes(q) ||
          o.mentorName.toLowerCase().includes(q);
        const matchesCat = category === 'All' || o.category === category;
        const matchesLvl = level === 'All' || o.level === level;
        return matchesSearch && matchesCat && matchesLvl;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
        return b.rating - a.rating;
      });
  }, [state.offers, search, category, level, sortBy]);

  // Bonus: Recommended skills based on previous bookings
  const recommendedOffers = useMemo(() => {
    const myBookings = state.bookings.filter((b) => b.learnerId === activeMember.id);
    const bookedCategories = new Set(
      myBookings
        .map((b) => state.offers.find((o) => o.id === b.offerId)?.category)
        .filter(Boolean)
    );
    return state.offers
      .filter(
        (o) =>
          o.mentorId !== activeMember.id &&
          o.slots.some((s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now()) &&
          (bookedCategories.size === 0 || bookedCategories.has(o.category))
      )
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);
  }, [state.offers, state.bookings, activeMember.id]);

  const openBookingModal = (offer) => {
    setSelectedOffer(offer);
    setConfirmedBooking(null);
    const firstAvailable = offer.slots.find(
      (s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now()
    );
    setSelectedSlotId(firstAvailable ? firstAvailable.id : '');
  };

  const handleConfirmBooking = () => {
    if (!selectedOffer || !selectedSlotId) return;
    const res = bookSession(selectedOffer.id, selectedSlotId);
    if (res.ok) {
      setConfirmedBooking(res.booking);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Skill Marketplace
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Discover peer-led sessions and book a time slot using your time-credits.
          </p>
        </div>
        <div className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl">
          Showing <span className="font-bold text-slate-900 dark:text-white">{filteredOffers.length}</span> of{' '}
          {state.offers.length} skills
        </div>
      </div>

      {/* Recommended Skills */}
      {recommendedOffers.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-indigo-50/90 to-violet-50/90 dark:from-indigo-950/40 dark:to-violet-950/30 border border-indigo-100 dark:border-indigo-900/50 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6366F1] dark:text-indigo-400 mb-3">
            <Sparkles className="w-4 h-4" />
            <span>Recommended for {activeMember.name}</span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {recommendedOffers.map((offer) => (
              <button
                key={offer.id}
                onClick={() => openBookingModal(offer)}
                className="text-left p-3.5 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-white dark:border-slate-800 hover:border-[#6366F1] transition-all shadow-sm"
              >
                <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                  {offer.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {offer.mentorName} • {offer.creditCost} Credits
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill or mentor..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          />
        </div>

        <div className="relative">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <select
          aria-label="Filter by level"
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        >
          <option value="All">All Levels</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort offers"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]"
        >
          <option value="rating-desc">Sort: Highest Rated</option>
          <option value="cost-asc">Sort: Credit Cost (Low → High)</option>
          <option value="cost-desc">Sort: Credit Cost (High → Low)</option>
        </select>
      </div>

      {/* Cards Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Search className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-slate-200">
            No matching skills found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or selecting a different category.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredOffers.map((offer, idx) => {
            const availableSlots = offer.slots.filter(
              (s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now()
            );
            const isFullyBooked = availableSlots.length === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;

            return (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
                whileHover={{ y: -4 }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800 transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#6366F1] dark:text-indigo-300 text-xs font-semibold">
                      {offer.category}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
                      {offer.level}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white leading-snug">
                      {offer.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {offer.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <User className="w-3.5 h-3.5 text-[#6366F1]" />
                      {offer.mentorName}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {offer.duration} min
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {offer.rating > 0 ? `${offer.rating} (${offer.ratingCount})` : 'New'}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1 text-base font-bold text-[#6366F1] dark:text-indigo-400">
                      <Coins className="w-4 h-4" />
                      <span>{offer.creditCost} Credits</span>
                    </div>
                    <p
                      className={`text-xs font-medium mt-0.5 ${
                        isFullyBooked
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isFullyBooked
                        ? 'Fully Booked'
                        : `${availableSlots.length} slot${availableSlots.length === 1 ? '' : 's'} available`}
                    </p>
                  </div>

                  <button
                    disabled={isFullyBooked || isOwnOffer}
                    onClick={() => openBookingModal(offer)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isFullyBooked || isOwnOffer
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/35 active:scale-95'
                    }`}
                  >
                    {isOwnOffer ? 'Your Offer' : isFullyBooked ? 'Fully Booked' : 'Book Now'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Booking Modal */}
      <AnimatePresence>
        {selectedOffer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold text-[#6366F1] uppercase tracking-wider">
                    {confirmedBooking ? 'Booking Confirmed' : 'Select Time Slot'}
                  </span>
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
                    {selectedOffer.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    with {selectedOffer.mentorName} • {selectedOffer.duration} min •{' '}
                    {selectedOffer.creditCost} Credits
                  </p>
                </div>
                <button
                  onClick={() => setSelectedOffer(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {confirmedBooking ? (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 font-bold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Session Booked Successfully!</span>
                  </div>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200">
                    Booking ID: <span className="font-mono font-bold">{confirmedBooking.id}</span>
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200">
                    When: {formatSlotDate(confirmedBooking.startTime)}
                  </p>
                  <button
                    onClick={() => setSelectedOffer(null)}
                    className="mt-3 w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {selectedOffer.slots
                      .filter((s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now())
                      .map((slot) => (
                        <label
                          key={slot.id}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                            selectedSlotId === slot.id
                              ? 'border-[#6366F1] bg-indigo-50/70 dark:bg-indigo-950/40'
                              : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-100">
                            <Calendar className="w-4 h-4 text-[#6366F1]" />
                            <span>{formatSlotDate(slot.startTime)}</span>
                          </div>
                          <input
                            type="radio"
                            name="slot"
                            value={slot.id}
                            checked={selectedSlotId === slot.id}
                            onChange={() => setSelectedSlotId(slot.id)}
                            className="accent-[#6366F1]"
                          />
                        </label>
                      ))}
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setSelectedOffer(null)}
                      className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      disabled={!selectedSlotId}
                      onClick={handleConfirmBooking}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs font-semibold shadow-md disabled:opacity-50 hover:opacity-95 active:scale-95 transition-all"
                    >
                      Confirm ({selectedOffer.creditCost} Credits)
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
