import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  Clock,
  Tag,
  UserCircle,
  Share2,
  Check,
  Copy,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';
import type { Event } from '../data/mockData';
import { formatDate } from '../utils/helpers';
import { cn } from '../utils/helpers';

const EVENT_TYPE_COLORS: Record<string, string> = {
  hackathon: 'from-violet-500 to-purple-600',
  workshop: 'from-emerald-500 to-teal-600',
  seminar: 'from-blue-500 to-cyan-600',
  meetup: 'from-orange-500 to-amber-600',
  conference: 'from-rose-500 to-pink-600',
};

const EVENT_TYPE_BG: Record<string, string> = {
  hackathon: 'bg-violet-500/10 text-violet-500',
  workshop: 'bg-emerald-500/10 text-emerald-500',
  seminar: 'bg-blue-500/10 text-blue-500',
  meetup: 'bg-orange-500/10 text-orange-500',
  conference: 'bg-rose-500/10 text-rose-500',
};

export const EventDetailsPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!eventId) return;
    setLoading(true);
    api
      .getEventById(eventId)
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [eventId]);

  const handleShare = async () => {
    const url = `${window.location.origin}/events/${eventId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-emerald-500"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-emerald-500"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="text-center py-20">
          <Calendar className="w-12 h-12 text-zinc-300 dark:text-zinc-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-zinc-900 dark:text-white">Event not found</p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">This event may have been removed or doesn't exist.</p>
        </div>
      </div>
    );
  }

  const gradientClass = EVENT_TYPE_COLORS[event.type] || 'from-emerald-500 to-teal-600';
  const typeBg = EVENT_TYPE_BG[event.type] || 'bg-emerald-500/10 text-emerald-500';
  const spotsLeft = event.capacity ? event.capacity - (event.registeredCount || 0) : null;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </button>

      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("relative rounded-[2.5rem] overflow-hidden bg-gradient-to-r", gradientClass)}
      >
        {event.image && (
          <img
            src={event.image}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40"
          />
        )}
        <div className="relative p-10 md:p-14">
          <span className={cn("inline-block px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest mb-4 bg-white/20 text-white backdrop-blur-sm")}>
            {event.type}
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
            {event.title}
          </h1>
          <div className="flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-white text-sm font-medium">
              <Calendar className="w-4 h-4" /> {formatDate(event.date)}
            </span>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-white text-sm font-medium">
              <MapPin className="w-4 h-4" /> {event.location || 'TBA'}
            </span>
            {event.organizer && (
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/15 backdrop-blur-sm text-white text-sm font-medium">
                <UserCircle className="w-4 h-4" /> {event.organizer}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-2 space-y-8"
        >
          {/* About */}
          <section className="p-8 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">About this Event</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-line">
              {event.description || 'Join this event to connect with like-minded peers, learn from experts, and showcase your skills. Stay tuned for more details about the agenda and speakers.'}
            </p>
          </section>

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
            <section className="p-8 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5" /> Topics & Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span key={tag} className="px-4 py-2 bg-emerald-500/10 text-emerald-500 text-xs font-bold rounded-xl border border-emerald-500/20">
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          )}
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Quick Info */}
          <section className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 space-y-5">
            <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest">Event Info</h3>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Date</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatDate(event.date)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Location</p>
                <p className="text-sm font-bold text-zinc-900 dark:text-white">{event.location || 'To be announced'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                <Clock className="w-5 h-5 text-zinc-500" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Type</p>
                <p className={cn("text-sm font-bold capitalize", typeBg, "bg-transparent")}>{event.type}</p>
              </div>
            </div>

            {event.capacity && event.capacity > 0 && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  <Users className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Capacity</p>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">
                    {event.registeredCount || 0} / {event.capacity}
                    {spotsLeft !== null && spotsLeft > 0 && (
                      <span className="ml-2 text-xs text-emerald-500">({spotsLeft} spots left)</span>
                    )}
                  </p>
                </div>
              </div>
            )}

            {event.organizer && (
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  <UserCircle className="w-5 h-5 text-zinc-500" />
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Organized by</p>
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{event.organizer}</p>
                </div>
              </div>
            )}
          </section>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button className="w-full py-3.5 bg-emerald-500 text-white rounded-2xl font-bold text-sm hover:bg-emerald-600 hover:scale-[1.02] transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2">
              Register Now <ExternalLink className="w-4 h-4" />
            </button>
            <button
              onClick={handleShare}
              className="w-full py-3.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-2xl font-bold text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
            >
              {copied ? <><Check className="w-4 h-4 text-emerald-500" /> Link Copied!</> : <><Share2 className="w-4 h-4" /> Share Event</>}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
