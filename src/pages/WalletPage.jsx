import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownLeft, ArrowUpRight, Coins, Download, RefreshCw, Wallet } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import AnimatedCounter from '../components/AnimatedCounter';

export default function WalletPage() {
  const { state, activeMember, activeStats } = useSkillSwap();

  const memberTransactions = state.transactions.filter(
    (tx) => tx.memberId === activeMember.id
  );

  const exportCsv = () => {
    const headers = ['Transaction ID', 'Type', 'Date', 'Amount', 'Session', 'Description'];
    const rows = memberTransactions.map((tx) => [
      tx.id,
      tx.type,
      new Date(tx.date).toISOString(),
      tx.amount,
      `"${(tx.sessionTitle || '').replace(/"/g, '""')}"`,
      `"${(tx.description || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillswap-wallet-${activeMember.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Credit Wallet
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ledger-backed time-credit balance for {activeMember.name}.
          </p>
        </div>

        <button
          onClick={exportCsv}
          disabled={memberTransactions.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Download className="w-4 h-4 text-[#6366F1]" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white p-6 shadow-lg shadow-indigo-500/20"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Current Balance
            </span>
            <Wallet className="w-5 h-5 text-indigo-100" />
          </div>
          <p className="font-display text-4xl font-extrabold mt-3">
            <AnimatedCounter value={activeStats.balance} />{' '}
            <span className="text-base font-medium text-indigo-100">Credits</span>
          </p>
          <p className="text-xs text-indigo-100/90 mt-2">
            Started with {activeMember.startingCredits} credits
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Earned
            </span>
            <ArrowDownLeft className="w-5 h-5 text-emerald-500" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-3">
            +<AnimatedCounter value={activeStats.totalEarned} />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            From completed mentor sessions
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Net Credits Spent
            </span>
            <ArrowUpRight className="w-5 h-5 text-rose-500" />
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-3">
            <AnimatedCounter value={activeStats.totalSpent} />
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Bookings minus refunds
          </p>
        </motion.div>
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Transaction History
          </h2>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {memberTransactions.length} entries
          </span>
        </div>

        {memberTransactions.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Coins className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">No transactions yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Book a skill in the Marketplace or complete a mentor session to see ledger entries.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Type</th>
                  <th className="px-6 py-3.5 font-semibold">Date</th>
                  <th className="px-6 py-3.5 font-semibold">Related Session</th>
                  <th className="px-6 py-3.5 font-semibold">Description</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {memberTransactions.map((tx) => {
                  const isPositive = tx.amount > 0;
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                            tx.type === 'Earning'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : tx.type === 'Refund'
                              ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                          }`}
                        >
                          {tx.type === 'Refund' && <RefreshCw className="w-3 h-3" />}
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {new Date(tx.date).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {tx.sessionTitle}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400">
                        {tx.description}
                      </td>
                      <td
                        className={`px-6 py-4 text-right font-bold whitespace-nowrap ${
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? `+${tx.amount}` : tx.amount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
