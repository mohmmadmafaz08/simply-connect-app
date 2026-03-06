import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquareShare,
  Plus,
  X,
  Clock,
  Zap,
  User,
  Search,
  CheckCircle2,
  ArrowRight,
  Trophy,
  HandHeart
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { MicroTask } from '../data/mockData';
import { cn, formatDate } from '../utils/helpers';
import { LeaderboardModal } from '../components/LeaderboardModal';

export const MicroCollaborationPage: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<MicroTask[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [helpingTaskId, setHelpingTaskId] = useState<string | null>(null);
  const [helpSuccess, setHelpSuccess] = useState<string | null>(null);
  const [helpError, setHelpError] = useState<string | null>(null);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    reward: '',
    skills: ''
  });

  useEffect(() => {
    api.getTasks().then(setTasks).catch(() => setTasks([]));
  }, []);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.createTask({
        title: newTask.title,
        description: newTask.description,
        author: user?.name || 'You',
        skillsRequired: newTask.skills.split(',').map(s => s.trim()).filter(Boolean),
        reward: newTask.reward,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      setTasks([created, ...tasks]);
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', reward: '', skills: '' });
    } catch {
      const task: MicroTask = {
        id: `t${Date.now()}`,
        title: newTask.title,
        description: newTask.description,
        author: user?.name || 'You',
        skillsRequired: newTask.skills.split(',').map(s => s.trim()),
        reward: newTask.reward,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setTasks([task, ...tasks]);
      setIsModalOpen(false);
      setNewTask({ title: '', description: '', reward: '', skills: '' });
    }
  };

  // Help Out handler
  const handleHelpOut = async (taskId: string) => {
    if (!user) return;
    setHelpingTaskId(taskId);
    setHelpError(null);
    try {
      const updated = await api.acceptTask(taskId, {
        helperId: user.id,
        helperName: user.name,
      });
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updated } : t));
      setHelpSuccess(taskId);
      setTimeout(() => setHelpSuccess(null), 2000);
    } catch (err: any) {
      setHelpError(err.message || 'Failed to accept task');
      setTimeout(() => setHelpError(null), 3000);
    } finally {
      setHelpingTaskId(null);
    }
  };

  // Leaderboard handler
  const handleOpenLeaderboard = () => {
    setLeaderboardOpen(true);
  };

  const completedCount = tasks.filter(t => (t as any).status === 'accepted' || (t as any).status === 'completed').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-3">
            <MessageSquareShare className="w-8 h-8 text-emerald-500" /> Micro Collaborations
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Get quick help or offer your skills for small tasks.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-3 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:bg-emerald-600 hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <Plus className="w-5 h-5" /> Create Request
        </button>
      </div>

      {/* Help error toast */}
      <AnimatePresence>
        {helpError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 rounded-2xl text-sm font-bold"
          >
            {helpError}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Task List */}
        <div className="lg:col-span-2 space-y-4">
          {tasks.map((task, i) => {
            const taskStatus = (task as any).status || 'open';
            const isAccepted = taskStatus === 'accepted' || taskStatus === 'completed';
            const helperName = (task as any).helperName || '';
            const isHelpingThis = helpingTaskId === task.id;
            const justHelped = helpSuccess === task.id;

            return (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className={cn(
                  "p-6 bg-white dark:bg-zinc-900 rounded-3xl border transition-all group",
                  isAccepted
                    ? "border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/10"
                    : "border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50"
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center",
                      isAccepted ? "bg-emerald-500/10" : "bg-zinc-100 dark:bg-zinc-800"
                    )}>
                      {isAccepted
                        ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        : <User className="w-5 h-5 text-zinc-400" />
                      }
                    </div>
                    <div>
                      <h3 className={cn(
                        "font-bold transition-colors",
                        isAccepted ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-900 dark:text-white group-hover:text-emerald-500"
                      )}>{task.title}</h3>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Requested by {task.author}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isAccepted && (
                      <span className="px-3 py-1.5 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-lg uppercase tracking-widest">
                        ✓ Accepted
                      </span>
                    )}
                    <div className="px-3 py-1.5 bg-amber-500/10 text-amber-500 text-[10px] font-black rounded-lg uppercase tracking-widest">
                      {task.reward}
                    </div>
                  </div>
                </div>

                <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
                  {task.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex flex-wrap gap-1.5">
                    {task.skillsRequired.map(s => (
                      <span key={s} className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold rounded-md">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      <Clock className="w-3 h-3" /> {formatDate(task.createdAt)}
                    </span>
                    {isAccepted ? (
                      <span className="px-4 py-2 text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-1.5">
                        <HandHeart className="w-3.5 h-3.5" /> Helped by {helperName}
                      </span>
                    ) : (
                      <button
                        onClick={() => handleHelpOut(task.id)}
                        disabled={isHelpingThis}
                        className={cn(
                          "px-4 py-2 text-white text-[10px] font-black rounded-xl transition-all uppercase tracking-widest flex items-center gap-1.5",
                          justHelped
                            ? "bg-emerald-500"
                            : "bg-emerald-500 hover:bg-emerald-600 hover:scale-105",
                          isHelpingThis && "opacity-50 cursor-wait"
                        )}
                      >
                        {isHelpingThis ? (
                          <>
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Accepting...
                          </>
                        ) : justHelped ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Accepted!
                          </>
                        ) : (
                          'Help Out'
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {tasks.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
              <MessageSquareShare className="w-10 h-10 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
              <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">No collaboration requests yet</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-3 text-xs font-bold text-emerald-500 hover:underline"
              >
                Create the first request →
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Stats */}
        <div className="space-y-6">
          <div className="p-8 bg-zinc-900 rounded-[2.5rem] text-white overflow-hidden relative">
            <div className="relative z-10">
              <h2 className="text-xl font-black mb-6">Your Impact</h2>
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                      <Zap className="w-5 h-5 text-amber-500" />
                    </div>
                    <span className="text-sm font-bold opacity-80">Tasks Completed</span>
                  </div>
                  <span className="text-2xl font-black">{completedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    </div>
                    <span className="text-sm font-bold opacity-80">Total Tasks</span>
                  </div>
                  <span className="text-2xl font-black">{tasks.length}</span>
                </div>
              </div>
              <button
                onClick={handleOpenLeaderboard}
                className="w-full mt-8 py-4 bg-white text-zinc-900 rounded-2xl font-black text-xs hover:scale-105 transition-all flex items-center justify-center gap-2"
              >
                View Leaderboard <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl"></div>
          </div>

          <div className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Trending Skills</h3>
            <div className="flex flex-wrap gap-2">
              {['React', 'Python', 'UI Design', 'Debugging', 'SQL', 'Figma'].map(s => (
                <span key={s} className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-bold rounded-lg hover:bg-emerald-500 hover:text-white transition-all cursor-pointer">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Create Request Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 p-8 lg:p-10"
            >
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-black text-zinc-900 dark:text-white">Create Request</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-6 h-6 text-zinc-400" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-6">
                <div>
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Title</label>
                  <input
                    type="text"
                    required
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="e.g. Need help with React Hooks"
                    className="w-full mt-2 p-4 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Description</label>
                  <textarea
                    required
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Explain what you need help with..."
                    className="w-full mt-2 p-4 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white h-32 resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Reward</label>
                    <input
                      type="text"
                      required
                      value={newTask.reward}
                      onChange={(e) => setNewTask({ ...newTask, reward: e.target.value })}
                      placeholder="e.g. Coffee, Shoutout"
                      className="w-full mt-2 p-4 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300 ml-1">Skills (comma separated)</label>
                    <input
                      type="text"
                      required
                      value={newTask.skills}
                      onChange={(e) => setNewTask({ ...newTask, skills: e.target.value })}
                      placeholder="React, CSS"
                      className="w-full mt-2 p-4 bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 transition-all dark:text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black hover:bg-emerald-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-emerald-500/20"
                >
                  Post Request
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LeaderboardModal
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
      />
    </div>
  );
};
