import { CATEGORIES, LEVELS } from '../data/seedData.js';

export function getMemberBalance(memberId, members, transactions) {
  const member = members.find((m) => m.id === memberId);
  if (!member) return 0;
  const ledgerSum = transactions
    .filter((tx) => tx.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return member.startingCredits + ledgerSum;
}

export function getMemberStats(memberId, members, transactions) {
  const memberTxs = transactions.filter((tx) => tx.memberId === memberId);
  const balance = getMemberBalance(memberId, members, transactions);
  const totalEarned = memberTxs
    .filter((tx) => tx.type === 'Earning')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalSpent = memberTxs
    .filter((tx) => tx.amount < 0)
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  const totalRefunded = memberTxs
    .filter((tx) => tx.type === 'Refund')
    .reduce((sum, tx) => sum + tx.amount, 0);

  return {
    balance,
    totalEarned,
    totalSpent: Math.max(0, totalSpent - totalRefunded),
  };
}

function generateId(prefix) {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${time}${rand}`;
}

export function bookSession(state, { learnerId, offerId, slotId, now = Date.now() }) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member does not exist.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }

  if (offer.mentorId === learnerId) {
    return { ok: false, error: 'You cannot book your own skill offer.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot not found.' };
  }

  if (slot.isBooked) {
    return { ok: false, error: 'This time slot is already occupied.' };
  }

  const slotStartMs = new Date(slot.startTime).getTime();
  if (Number.isNaN(slotStartMs) || slotStartMs <= now) {
    return { ok: false, error: 'Cannot book a time slot in the past.' };
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );

  if (activeBookings.length >= 3) {
    return {
      ok: false,
      error: 'You already have 3 active bookings. Complete or cancel one before booking another.',
    };
  }

  const slotEndMs = slotStartMs + offer.duration * 60 * 1000;
  const hasOverlap = activeBookings.some((b) => {
    const bStart = new Date(b.startTime).getTime();
    const bEnd = bStart + b.duration * 60 * 1000;
    return slotStartMs < bEnd && slotEndMs > bStart;
  });

  if (hasOverlap) {
    return {
      ok: false,
      error: 'You already have another booked session at an overlapping time.',
    };
  }

  const balance = getMemberBalance(learnerId, state.members, state.transactions);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits. This session costs ${offer.creditCost} credits, but you have ${balance}.`,
    };
  }

  const bookingId = generateId('BK');
  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: learner.id,
    learnerName: learner.name,
    startTime: slot.startTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    rated: false,
    rating: null,
    createdAt: new Date(now).toISOString(),
  };

  const newTx = {
    id: generateId('TX'),
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    date: new Date(now).toISOString(),
    bookingId,
    sessionTitle: offer.title,
    description: `Booked "${offer.title}" with ${offer.mentorName}`,
  };

  const updatedOffers = state.offers.map((o) =>
    o.id === offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slotId ? { ...s, isBooked: true, bookedBy: learnerId } : s
          ),
        }
      : o
  );

  return {
    ok: true,
    booking: newBooking,
    state: {
      ...state,
      offers: updatedOffers,
      bookings: [newBooking, ...state.bookings],
      transactions: [newTx, ...state.transactions],
    },
  };
}

export function cancelSession(state, { bookingId, memberId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== memberId) {
    return { ok: false, error: 'You can only cancel your own bookings.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status !== 'Booked') {
    return { ok: false, error: 'Only booked sessions can be cancelled.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  const hoursUntilStart = (startMs - now) / (1000 * 60 * 60);
  const refundAmount =
    hoursUntilStart >= 2 ? booking.credits : Math.floor(booking.credits * 0.5);

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Cancelled' } : b
  );

  const updatedOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId ? { ...s, isBooked: false, bookedBy: null } : s
          ),
        }
      : o
  );

  const newTransactions = [...state.transactions];
  if (refundAmount > 0) {
    newTransactions.unshift({
      id: generateId('TX'),
      memberId,
      type: 'Refund',
      amount: refundAmount,
      date: new Date(now).toISOString(),
      bookingId: booking.id,
      sessionTitle: booking.skillTitle,
      description:
        hoursUntilStart >= 2
          ? `100% refund for cancelling "${booking.skillTitle}" (>= 2h notice)`
          : `50% refund for cancelling "${booking.skillTitle}" (< 2h notice)`,
    });
  }

  return {
    ok: true,
    refundAmount,
    state: {
      ...state,
      offers: updatedOffers,
      bookings: updatedBookings,
      transactions: newTransactions,
    },
  };
}

export function completeSession(state, { bookingId, mentorId, now = Date.now() }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Only the mentor of this session can mark it completed.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: 'Session is already completed or cancelled. Duplicate earnings are blocked.',
    };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (now < startMs) {
    return {
      ok: false,
      error: 'You can only mark a session Completed after its scheduled start time.',
    };
  }

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Completed' } : b
  );

  const earningTx = {
    id: generateId('TX'),
    memberId: mentorId,
    type: 'Earning',
    amount: booking.credits,
    date: new Date(now).toISOString(),
    bookingId: booking.id,
    sessionTitle: booking.skillTitle,
    description: `Earned credits for teaching "${booking.skillTitle}" to ${booking.learnerName}`,
  };

  return {
    ok: true,
    state: {
      ...state,
      bookings: updatedBookings,
      transactions: [earningTx, ...state.transactions],
    },
  };
}

export function rateSession(state, { bookingId, learnerId, stars }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'You can only rate your own sessions.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate completed sessions.' };
  }

  if (booking.rated) {
    return { ok: false, error: 'You have already submitted a rating for this session.' };
  }

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return { ok: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const updatedBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, rated: true, rating: stars } : b
  );

  const updatedOffers = state.offers.map((o) => {
    if (o.id !== booking.offerId) return o;
    const prevTotal = o.rating * o.ratingCount;
    const newCount = o.ratingCount + 1;
    const newAvg = Number(((prevTotal + stars) / newCount).toFixed(1));
    return { ...o, rating: newAvg, ratingCount: newCount };
  });

  return {
    ok: true,
    state: {
      ...state,
      offers: updatedOffers,
      bookings: updatedBookings,
    },
  };
}

export function createOffer(
  state,
  { mentorId, title, description, category, level, duration, creditCost, slots, now = Date.now() }
) {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, error: 'Mentor not found.' };
  }

  const cleanTitle = (title || '').trim();
  if (!cleanTitle) {
    return { ok: false, error: 'Skill title cannot be empty.' };
  }

  if (!CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please select a valid category.' };
  }

  if (!LEVELS.includes(level)) {
    return { ok: false, error: 'Please select a valid skill level.' };
  }

  const numDuration = Number(duration);
  if (numDuration !== 30 && numDuration !== 60) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }

  const numCost = Number(creditCost);
  if (!Number.isInteger(numCost) || numCost < 1 || numCost > 5) {
    return { ok: false, error: 'Credit cost must be a whole number between 1 and 5.' };
  }

  if (!Array.isArray(slots) || slots.length === 0) {
    return { ok: false, error: 'Please add at least one available time slot.' };
  }

  const validSlots = [];
  for (const s of slots) {
    const ms = new Date(s).getTime();
    if (Number.isNaN(ms) || ms <= now) {
      return { ok: false, error: 'All time slots must be valid future dates.' };
    }
    validSlots.push({
      id: generateId('SL'),
      startTime: new Date(ms).toISOString(),
      isBooked: false,
      bookedBy: null,
    });
  }

  const newOffer = {
    id: generateId('OFF'),
    title: cleanTitle,
    description: (description || '').trim() || `Learn ${cleanTitle} with ${mentor.name}.`,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category,
    level,
    duration: numDuration,
    creditCost: numCost,
    rating: 0,
    ratingCount: 0,
    slots: validSlots,
  };

  return {
    ok: true,
    offer: newOffer,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}
