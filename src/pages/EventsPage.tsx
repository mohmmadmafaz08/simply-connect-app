import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, MapPin, ArrowRight, Plus, X } from 'lucide-react';
import { api } from '../services/api';
import type { Event } from '../data/mockData';
import { cn, formatDate } from '../utils/helpers';
import { useNavigate } from 'react-router-dom';

const EVENT_TYPE_COLORS: Record<string, string> = {
  hackathon: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
  workshop: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  seminar: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  meetup: 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  conference: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
};

export const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    type: 'workshop' as Event['type'],
    organizer: '',
    capacity: 0,
    tags: '',
  });

  useEffect(() => {
    api.getEvents().then(setEvents).catch(() => setEvents([]));
  }, []);

  const handleCreateEvent = async () => {
    if (!form.title.trim() || !form.date) return;
    setSaving(true);
    try {
      const body = {
        title: form.title,
        description: form.description,
        date: form.date,
        location: form.location,
        type: form.type,
        organizer: form.organizer,
        capacity: form.capacity,
        tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
      };
      const created = await api.createEvent(body);
      setEvents(prev => [...prev, created]);
      setCreateModalOpen(false);
      setForm({ title: '', description: '', date: '', location: '', type: 'workshop', organizer: '', capacity: 0, tags: '' });
    } catch (err) {
      console.error('Create event failed:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">Campus Events</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">
            Stay updated with hackathons, workshops, and seminars around your campus.
          </p>
        </div>
        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-3 bg-emerald-500 text-white text-sm font-bold rounded-2xl hover:bg-emerald-600 hover:scale-105 transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Create Event
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event, i) => {
          const typeColor = EVENT_TYPE_COLORS[event.type] || 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
          return (
            <motion.button
              key={event.id}
              type="button"
              onClick={() => navigate(`/events/${event.id}`)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="text-left p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-zinc-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                      {event.title}
                    </h2>
                    <span className={cn("inline-block px-2 py-0.5 text-[10px] font-black rounded-md uppercase tracking-widest border mt-1", typeColor)}>
                      {event.type}
                    </span>
                  </div>
                </div>
              </div>
              {event.description && (
                <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-3 leading-relaxed">
                  {event.description}
                </p>
              )}
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <div className="space-y-1">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {formatDate(event.date)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {event.location || 'TBA'}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-emerald-500 font-semibold">
                  View details <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {events.length === 0 && (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-zinc-100 dark:bg-zinc-900 mb-4">
            <Calendar className="w-8 h-8 text-zinc-400" />
          </div>
          <p className="text-lg font-bold text-zinc-900 dark:text-white">No events yet</p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Check back soon for new campus activities.
          </p>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="mt-4 text-sm font-bold text-emerald-500 hover:underline"
          >
            Create the first event →
          </button>
        </div>
      )}

      {/* Create Event Modal */}
      <AnimatePresence>
        {createModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setCreateModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white">Create Event</h2>
                <button onClick={() => setCreateModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Event Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="Spring Hackathon 2026"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
                    placeholder="Describe the event..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Date *</label>
                    <input
                      type="date"
                      value={form.date}
                      onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Type</label>
                    <select
                      value={form.type}
                      onChange={e => setForm(f => ({ ...f, type: e.target.value as any }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    >
                      <option value="hackathon">🏆 Hackathon</option>
                      <option value="workshop">🔧 Workshop</option>
                      <option value="seminar">📚 Seminar</option>
                      <option value="meetup">🤝 Meetup</option>
                      <option value="conference">🎤 Conference</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      placeholder="Main Hall / Online"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Capacity</label>
                    <input
                      type="number"
                      value={form.capacity}
                      onChange={e => setForm(f => ({ ...f, capacity: Number(e.target.value) }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      placeholder="100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Organizer</label>
                  <input
                    type="text"
                    value={form.organizer}
                    onChange={e => setForm(f => ({ ...f, organizer: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="CS Department / Your Name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Tags <span className="text-zinc-400 normal-case">(comma separated)</span></label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="AI, Web3, Networking"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-8">
                <button
                  onClick={() => setCreateModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateEvent}
                  disabled={saving || !form.title.trim() || !form.date}
                  className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> {saving ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
