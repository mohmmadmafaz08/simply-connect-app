import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, 
  Calendar, 
  Zap, 
  Trophy, 
  ArrowUpRight,
  Plus,
  Lightbulb,
  Loader2,
  X,
  CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { User, Event, Project, MicroTask } from '../data/mockData';
import { cn, formatDate } from '../utils/helpers';
import { generateProjectIdea } from '../services/aiService';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<MicroTask[]>([]);
  const [connectedUser, setConnectedUser] = useState<User | null>(null);
  const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);
  const [generatedIdea, setGeneratedIdea] = useState<{ title: string; description: string; features: string[] } | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    tags: '',
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([api.getUsers(), api.getEvents(), api.getProjects(), api.getTasks()])
      .then(([u, e, p, t]) => {
        setUsers(u);
        setEvents(e);
        setProjects(p);
        setTasks(t);
      })
      .catch(() => {});
  }, []);

  const handleGenerateIdea = async () => {
    setIsGeneratingIdea(true);
    const idea = await generateProjectIdea(user?.skills || [], user?.interests || []);
    if (idea) {
      setGeneratedIdea(idea);
    }
    setIsGeneratingIdea(false);
  };

  const stats = [
    {
      label: 'Active Projects',
      value: String(projects.filter(p => p.status === 'ongoing').length || 0),
      icon: Zap,
      color: 'text-amber-500',
      bg: 'bg-amber-500/10',
    },
    {
      label: 'Team Requests',
      value: String(tasks.length || 0),
      icon: Users,
      color: 'text-emerald-500',
      bg: 'bg-emerald-500/10',
    },
    {
      label: 'Upcoming Events',
      value: String(events.length || 0),
      icon: Calendar,
      color: 'text-blue-500',
      bg: 'bg-blue-500/10',
    },
    {
      icon: Trophy,
      label: 'Skill Points',
      value: String((user?.skills.length || 0) * 50 || 0),
      color: 'text-purple-500',
      bg: 'bg-purple-500/10',
    },
  ];

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = {
        title: newProject.title,
        description: newProject.description,
        tags: newProject.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        members: user?.id ? [user.id] : [],
        status: 'ongoing',
      };
      const created = await api.createProject(body);
      setProjects((prev) => [created, ...prev]);
      setIsProjectModalOpen(false);
      setNewProject({ title: '', description: '', tags: '' });
    } catch {
      // keep modal open; in a real app you would show an error
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Welcome back, {user?.name.split(' ')[0]}! 👋
          </h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Here's what's happening in your network today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-sm font-bold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Calendar
          </button>
          <button
            onClick={() => setIsProjectModalOpen(true)}
            className="px-5 py-2.5 bg-emerald-500 text-white rounded-xl text-sm font-bold hover:bg-emerald-600 hover:scale-105 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-4 h-4" /> New Project
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800"
          >
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4", stat.bg)}>
              <stat.icon className={cn("w-5 h-5", stat.color)} />
            </div>
            <p className="text-2xl font-black text-zinc-900 dark:text-white">{stat.value}</p>
            <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          {/* AI Suggestions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Suggested Teammates
              </h2>
              <button
                onClick={() => navigate('/find')}
                className="text-sm font-bold text-emerald-500 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {users.filter(u => u.id !== user?.id).slice(0, 2).map((u, i) => (
                <div key={i} className="p-5 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar} alt={u.name} className="w-12 h-12 rounded-2xl object-cover" />
                      <div>
                        <h3 className="font-bold text-zinc-900 dark:text-white group-hover:text-emerald-500 transition-colors">{u.name}</h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">{u.branch}</p>
                      </div>
                    </div>
                    <div className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] font-black rounded-lg uppercase">
                      {u.compatibility}% Match
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {u.skills.slice(0, 3).map(s => (
                      <span key={s} className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-[10px] font-bold rounded-md">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/profile/${u.id}`)}
                      className="w-1/2 py-2 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                    >
                      Profile
                    </button>
                    <button
                      onClick={async () => {
                        if (!user?.id) return;
                        try {
                          await api.createConnection({ fromUserId: user.id, toUserId: u.id });
                          setConnectedUser(u);
                        } catch {
                          setConnectedUser(u);
                        }
                      }}
                      className="w-1/2 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                    >
                      Connect <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* AI Project Idea Generator */}
          <section className="p-8 bg-emerald-500 rounded-[2rem] text-white relative overflow-hidden shadow-xl shadow-emerald-500/20">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                  <Lightbulb className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-black tracking-tight">Stuck for an idea?</h2>
              </div>
              <p className="text-emerald-50 mb-8 max-w-md">
                Our AI can analyze your skills and interests to generate unique project ideas tailored just for you.
              </p>
              <button 
                onClick={handleGenerateIdea}
                disabled={isGeneratingIdea}
                className="px-8 py-4 bg-white text-emerald-600 rounded-2xl font-black text-sm hover:scale-105 transition-all shadow-lg flex items-center gap-2 disabled:opacity-70"
              >
                {isGeneratingIdea ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                {isGeneratingIdea ? 'Generating...' : 'Generate Project Idea'}
              </button>
            </div>
            <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          </section>

          {/* Activity Feed */}
          <section>
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {[
                { user: 'Sarah Chen', action: 'posted a new micro task', time: '2h ago', icon: Zap },
                { user: 'Alex Johnson', action: 'joined "EcoTrack App"', time: '5h ago', icon: Users },
                { user: 'Dr. Miller', action: 'verified your skill: React', time: '1d ago', icon: Trophy },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
                  <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-zinc-500" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-zinc-900 dark:text-white">
                      <span className="font-bold">{item.user}</span> {item.action}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium uppercase tracking-wider">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar Area */}
        <div className="space-y-8">
          {/* Upcoming Events */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Upcoming Events</h2>
              <button
                onClick={() => navigate('/events')}
                className="text-xs font-bold text-emerald-500 hover:underline"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {events.map((event, i) => (
                <button
                  key={i}
                  onClick={() => navigate(`/events/${event.id}`)}
                  className="w-full text-left p-4 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 transition-all"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center text-[10px] font-black uppercase">
                      {event.type.slice(0, 4)}
                    </div>
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white truncate">{event.title}</h3>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
                    <span>{formatDate(event.date)}</span>
                    <span>{event.location}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Mini Calendar Preview */}
          <section className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white mb-4">February 2026</h2>
            <div className="grid grid-cols-7 gap-1 text-center">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={`${d}-${i}`} className="text-[10px] font-bold text-zinc-400 mb-2">{d}</span>
              ))}
              {Array.from({ length: 28 }).map((_, i) => (
                <div 
                  key={i} 
                  className={cn(
                    "aspect-square flex items-center justify-center text-[10px] font-bold rounded-lg transition-all",
                    selectedDay === i + 1
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                      : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  )}
                  onClick={() => setSelectedDay(i + 1)}
                >
                  {i + 1}
                </div>
              ))}
            </div>
          </section>

          {/* Quick Stats */}
          <section className="p-6 bg-zinc-900 dark:bg-zinc-800 rounded-3xl text-white">
            <h2 className="text-sm font-bold mb-4 uppercase tracking-widest opacity-50">Network Strength</h2>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>Connections</span>
                  <span className="font-bold">128</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[65%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span>Endorsements</span>
                  <span className="font-bold">42</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[40%]"></div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Idea Modal */}
      <AnimatePresence>
        {generatedIdea && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGeneratedIdea(null)}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 p-8 lg:p-10"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">
                    <Lightbulb className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-black text-zinc-900 dark:text-white">AI Project Idea</h2>
                </div>
                <button onClick={() => setGeneratedIdea(null)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-6 h-6 text-zinc-400" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-emerald-500">{generatedIdea.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {generatedIdea.description}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest">Key Features</h4>
                  <ul className="space-y-2">
                    {generatedIdea.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => setGeneratedIdea(null)}
                    className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-2xl font-black text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                  >
                    Close
                  </button>
                  <button className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20">
                    Save to Projects
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isProjectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProjectModalOpen(false)}
              className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
            />
            <motion.form
              onSubmit={handleCreateProject}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl border border-zinc-200 dark:border-zinc-800 p-8 lg:p-10 space-y-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white">Create New Project</h2>
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-1.5">
                    Title
                  </label>
                  <input
                    required
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="EcoTrack App"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-1.5">
                    Description
                  </label>
                  <textarea
                    required
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[90px]"
                    placeholder="Describe what this project is about..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest mb-1.5">
                    Tags (comma separated)
                  </label>
                  <input
                    value={newProject.tags}
                    onChange={(e) => setNewProject({ ...newProject, tags: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Web, React, Hackathon"
                  />
                </div>
              </div>
              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsProjectModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-2xl font-black text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                >
                  Save Project
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {connectedUser && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-40 max-w-sm w-full p-4 bg-zinc-900 text-white rounded-2xl shadow-2xl border border-emerald-500/40"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">
                  Connection request sent to {connectedUser.name}
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  They’ll see your profile and can accept from their dashboard.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
