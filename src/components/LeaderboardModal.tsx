import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Medal } from 'lucide-react';
import { api } from '../services/api';
import { cn } from '../utils/helpers';

interface LeaderboardEntry {
    id: string;
    name: string;
    count: number;
}

interface LeaderboardModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ isOpen, onClose }) => {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [leaderboardLoading, setLeaderboardLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setLeaderboardLoading(true);
            api.getLeaderboard()
                .then(setLeaderboard)
                .catch(() => setLeaderboard([]))
                .finally(() => setLeaderboardLoading(false));
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        onClick={e => e.stopPropagation()}
                        className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
                                <Trophy className="w-5 h-5 text-amber-500" /> Leaderboard
                            </h2>
                            <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                                <X className="w-5 h-5 text-zinc-500" />
                            </button>
                        </div>

                        {leaderboardLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : leaderboard.length === 0 ? (
                            <div className="text-center py-12">
                                <Medal className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                                <p className="text-sm font-bold text-zinc-500">No helpers yet</p>
                                <p className="text-xs text-zinc-400 mt-1">Be the first to help out on a task!</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {leaderboard.map((entry, idx) => (
                                    <motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, x: -10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className={cn(
                                            "flex items-center gap-4 p-4 rounded-2xl border transition-all",
                                            idx === 0
                                                ? "bg-gradient-to-r from-amber-500/10 to-orange-500/5 border-amber-500/20"
                                                : idx === 1
                                                    ? "bg-gradient-to-r from-zinc-300/10 to-zinc-200/5 border-zinc-300/20"
                                                    : idx === 2
                                                        ? "bg-gradient-to-r from-orange-700/10 to-orange-600/5 border-orange-700/20"
                                                        : "bg-zinc-50 dark:bg-zinc-800/50 border-zinc-200 dark:border-zinc-800"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm",
                                            idx === 0 ? "bg-amber-500 text-white" :
                                                idx === 1 ? "bg-zinc-400 text-white" :
                                                    idx === 2 ? "bg-orange-700 text-white" :
                                                        "bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400"
                                        )}>
                                            {idx + 1}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-sm text-zinc-900 dark:text-white">{entry.name}</p>
                                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{entry.count} task{entry.count !== 1 ? 's' : ''} completed</p>
                                        </div>
                                        {idx < 3 && (
                                            <Trophy className={cn(
                                                "w-5 h-5",
                                                idx === 0 ? "text-amber-500" : idx === 1 ? "text-zinc-400" : "text-orange-700"
                                            )} />
                                        )}
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
