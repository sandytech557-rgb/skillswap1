import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Coins,
  GraduationCap,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Start with 10 Free Credits',
    desc: 'Every student begins with 10 time-credits in their wallet—no money or credit cards required.',
    icon: Coins,
  },
  {
    step: '02',
    title: 'Book Peer Sessions',
    desc: 'Browse 12+ student-led skills across coding, design, music, and academics. Pick a slot and book.',
    icon: BookOpen,
  },
  {
    step: '03',
    title: 'Teach & Earn Credits',
    desc: 'Host your own 30 or 60-minute sessions on Mentor Desk and earn credits after completion.',
    icon: GraduationCap,
  },
];

const TESTIMONIALS = [
  {
    name: 'Aman Sharma',
    role: 'Full-Stack & Algorithms Mentor',
    quote:
      'Teaching React Hooks earned me enough credits to take Figma Auto-Layout and Spanish sessions.',
  },
  {
    name: 'Priya Verma',
    role: 'UI/UX & Product Designer',
    quote:
      'SkillSwap turned my design knowledge into a currency for learning Python and public speaking.',
  },
  {
    name: 'Neha Gupta',
    role: 'Languages & Academics Tutor',
    quote:
      'The time-credit system is super fair. Every hour I tutor math gives me an hour to learn guitar!',
  },
];

export default function LandingPage() {
  const { state } = useSkillSwap();
  const featuredOffers = state.offers.slice(0, 3);

  return (
    <div className="space-y-16 pb-12">
      {/* Roll Number Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 animate-gradient-slow p-[1px] shadow-lg shadow-indigo-500/15"
      >
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold tracking-wide text-slate-800 dark:text-slate-100">
              ROLL NUMBER: [2601030064]
            </span>
          </div>
          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 rounded-full">
            SkillSwap Campus Edition
          </span>
        </div>
      </motion.div>

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 border border-indigo-100 dark:border-slate-800 p-6 sm:p-10 lg:p-14 shadow-sm">
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Zero Money. 100% Peer Learning.</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              Teach What You Know.{' '}
              <span className="bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">
                Learn What You Love.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              SkillSwap is a student-powered time-credit exchange platform. Share your strengths in
              30 or 60-minute peer sessions, earn time-credits, and spend them to master new
              skills from fellow students.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <span>Explore Skills</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/mentor"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-700 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <GraduationCap className="w-4 h-4 text-[#6366F1]" />
                <span>Become a Mentor</span>
              </Link>
            </div>
          </motion.div>

          {/* Animated Hero Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="relative rounded-2xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-bold">
                    AS
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Aman Sharma</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Teaching React Hooks</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                  +3 Credits
                </span>
              </div>

              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#6366F1]" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      60 min live peer session
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#6366F1]">Booked</span>
                </div>
                <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#8B5CF6]" />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      10 Starting Credits for Every Member
                    </span>
                  </div>
                  <span className="text-xs font-bold text-[#8B5CF6]">Verified</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Platform Statistics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Skill Offers', value: `${state.offers.length}+`, icon: BookOpen },
          { label: 'Demo Members', value: state.members.length, icon: Users },
          { label: 'Starting Credits', value: '10', icon: Coins },
          { label: 'Avg Mentor Rating', value: '4.8★', icon: Star },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#6366F1] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-slate-900 dark:text-white">
                  {stat.value}
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          );
        })}
      </section>

      {/* How It Works */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            How SkillSwap Works
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Exchange knowledge in three simple steps using time-credits.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {HOW_IT_WORKS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Featured Skills */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Featured Skills
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Popular peer-led sessions ready to book right now.
            </p>
          </div>
          <Link
            to="/marketplace"
            className="text-sm font-semibold text-[#6366F1] hover:text-[#8B5CF6] inline-flex items-center gap-1"
          >
            <span>View all</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {featuredOffers.map((offer) => (
            <div
              key={offer.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#6366F1] dark:text-indigo-300">
                    {offer.category}
                  </span>
                  <span className="flex items-center gap-1 text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    {offer.rating > 0 ? offer.rating : 'New'}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {offer.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Mentor: <span className="font-semibold text-slate-700 dark:text-slate-200">{offer.mentorName}</span>
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold text-[#6366F1]">{offer.creditCost} Credits</span>
                <Link
                  to="/marketplace"
                  className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-[#6366F1] hover:text-white transition-colors"
                >
                  Explore
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="space-y-6">
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white text-center">
          Loved by Student Mentors &amp; Learners
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm space-y-4"
            >
              <p className="text-sm text-slate-600 dark:text-slate-300 italic leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{t.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <p>© {new Date().getFullYear()} SkillSwap – Peer Skill Exchange &amp; Time-Credit Platform.</p>
        <p className="font-semibold text-slate-700 dark:text-slate-300">
          ROLL NUMBER: [ENTER YOUR ROLL NUMBER]
        </p>
      </footer>
    </div>
  );
}
