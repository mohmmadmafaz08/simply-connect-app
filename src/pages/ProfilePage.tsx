import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  MapPin,
  Link as LinkIcon,
  Twitter,
  Github,
  Linkedin,
  Edit3,
  Plus,
  Trophy,
  Zap,
  CheckCircle2,
  ExternalLink,
  X,
  Copy,
  Check,
  Camera,
  Save,
  Palette,
  Star,
  MessageSquare,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Project, User as UserType, Feedback, FeedbackSummary, Event } from '../data/mockData';
import { useParams } from 'react-router-dom';
import { cn } from '../utils/helpers';

const BANNER_PRESETS = [
  'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
  'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
  'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
  'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #84cc16 0%, #10b981 100%)',
  'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)',
  'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
];

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { userId } = useParams<{ userId?: string }>();
  const [profileUser, setProfileUser] = useState<UserType | null>(user);
  const [projects, setProjects] = useState<Project[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<FeedbackSummary>({ averageRating: 0, totalReviews: 0, skillAverages: {} });
  const [allEvents, setAllEvents] = useState<Event[]>([]);

  // Modal states
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [sharePopupOpen, setSharePopupOpen] = useState(false);
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editForm, setEditForm] = useState({
    name: '',
    bio: '',
    branch: '',
    year: 0,
    skills: '',
    interests: '',
    avatar: '',
  });

  // Project form state
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    tags: '',
    status: 'idea' as 'ongoing' | 'completed' | 'idea',
  });

  // Feedback form state
  const [feedbackForm, setFeedbackForm] = useState({
    eventId: '',
    rating: 0,
    skillRatings: {} as Record<string, number>,
    comment: '',
  });
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  const isOwnProfile = !userId || userId === user?.id;

  useEffect(() => {
    api.getProjects()
      .then((all) => {
        setProjects(all);
      })
      .catch(() => setProjects([]));
  }, [profileUser?.id]);

  useEffect(() => {
    if (!userId) {
      setProfileUser(user || null);
      return;
    }
    api.getUserById(userId)
      .then((u) => setProfileUser(u))
      .catch(() => setProfileUser(user || null));
  }, [userId, user]);

  // Fetch feedback data for the profile user
  useEffect(() => {
    if (!profileUser?.id) return;
    api.getFeedbackForUser(profileUser.id)
      .then(setFeedbacks)
      .catch(() => setFeedbacks([]));
    api.getFeedbackSummary(profileUser.id)
      .then(setFeedbackSummary)
      .catch(() => setFeedbackSummary({ averageRating: 0, totalReviews: 0, skillAverages: {} }));
  }, [profileUser?.id]);

  // Fetch events for the feedback modal
  useEffect(() => {
    api.getEvents()
      .then(setAllEvents)
      .catch(() => setAllEvents([]));
  }, []);

  // Open edit modal with current data
  const openEditModal = () => {
    if (!profileUser) return;
    setEditForm({
      name: profileUser.name || '',
      bio: profileUser.bio || '',
      branch: profileUser.branch || '',
      year: profileUser.year || 0,
      skills: profileUser.skills?.join(', ') || '',
      interests: profileUser.interests?.join(', ') || '',
      avatar: profileUser.avatar || '',
    });
    setEditModalOpen(true);
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    if (!profileUser) return;
    setSaving(true);
    try {
      const data = {
        name: editForm.name,
        bio: editForm.bio,
        branch: editForm.branch,
        year: editForm.year,
        skills: editForm.skills.split(',').map(s => s.trim()).filter(Boolean),
        interests: editForm.interests.split(',').map(s => s.trim()).filter(Boolean),
        avatar: editForm.avatar,
      };
      if (isOwnProfile) {
        await updateUser(data);
        setProfileUser(prev => prev ? { ...prev, ...data } : prev);
      } else {
        const updated = await api.updateUser(profileUser.id, data);
        setProfileUser(prev => prev ? { ...prev, ...updated } : prev);
      }
      setEditModalOpen(false);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
    }
  };

  // Save banner
  const handleSaveBanner = async (banner: string) => {
    if (!profileUser) return;
    try {
      if (isOwnProfile) {
        await updateUser({ banner });
        setProfileUser(prev => prev ? { ...prev, banner } : prev);
      } else {
        await api.updateUser(profileUser.id, { banner });
        setProfileUser(prev => prev ? { ...prev, banner } : prev);
      }
      setBannerModalOpen(false);
    } catch (err) {
      console.error('Banner save failed:', err);
    }
  };

  // Create project
  const handleCreateProject = async () => {
    if (!profileUser) return;
    setSaving(true);
    try {
      const body = {
        title: projectForm.title,
        description: projectForm.description,
        tags: projectForm.tags.split(',').map(s => s.trim()).filter(Boolean),
        status: projectForm.status,
        owner: profileUser.id,
        members: [profileUser.id],
      };
      const created = await api.createProject(body);
      setProjects(prev => [...prev, created]);
      setProjectModalOpen(false);
      setProjectForm({ title: '', description: '', tags: '', status: 'idea' });
    } catch (err) {
      console.error('Create project failed:', err);
    } finally {
      setSaving(false);
    }
  };

  // Copy share link
  const handleCopyLink = async () => {
    const url = `${window.location.origin}/profile/${profileUser?.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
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

  // Submit feedback handler
  const handleSubmitFeedback = async () => {
    if (!user || !profileUser || !feedbackForm.eventId || feedbackForm.rating === 0) return;
    setFeedbackSubmitting(true);
    setFeedbackError('');
    try {
      await api.submitFeedback({
        fromUserId: user.id,
        toUserId: profileUser.id,
        eventId: feedbackForm.eventId,
        rating: feedbackForm.rating,
        skillRatings: feedbackForm.skillRatings,
        comment: feedbackForm.comment,
      });
      setFeedbackSuccess(true);
      // Refresh feedback data
      const [newFeedbacks, newSummary] = await Promise.all([
        api.getFeedbackForUser(profileUser.id),
        api.getFeedbackSummary(profileUser.id),
      ]);
      setFeedbacks(newFeedbacks);
      setFeedbackSummary(newSummary);
      setTimeout(() => {
        setFeedbackModalOpen(false);
        setFeedbackSuccess(false);
        setFeedbackForm({ eventId: '', rating: 0, skillRatings: {}, comment: '' });
      }, 1500);
    } catch (err: any) {
      setFeedbackError(err.message || 'Failed to submit feedback');
    } finally {
      setFeedbackSubmitting(false);
    }
  };

  // Star rating helper
  const StarRating = ({ value, onChange, size = 'md' }: { value: number; onChange?: (v: number) => void; size?: 'sm' | 'md' }) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          disabled={!onChange}
          className={cn(
            "transition-all",
            onChange ? "cursor-pointer hover:scale-110" : "cursor-default",
            size === 'sm' ? 'p-0' : 'p-0.5'
          )}
        >
          <Star
            className={cn(
              size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5',
              star <= value ? 'fill-amber-400 text-amber-400' : 'text-zinc-300 dark:text-zinc-600'
            )}
          />
        </button>
      ))}
    </div>
  );

  const bannerStyle = profileUser?.banner
    ? (profileUser.banner.startsWith('linear-gradient') || profileUser.banner.startsWith('#')
      ? { background: profileUser.banner }
      : { backgroundImage: `url(${profileUser.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' })
    : {};

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="relative">
        <div
          className={cn(
            "h-48 md:h-64 rounded-[2.5rem] overflow-hidden relative",
            !profileUser?.banner && "bg-gradient-to-r from-emerald-400 to-emerald-600"
          )}
          style={bannerStyle}
        >
          <div className="absolute inset-0 bg-black/10"></div>
          {isOwnProfile && (
            <button
              onClick={() => setBannerModalOpen(true)}
              className="absolute top-6 right-6 p-2 bg-white/20 backdrop-blur-md rounded-xl text-white hover:bg-white/30 transition-all"
            >
              <Camera className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="px-8 -mt-16 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6">
            <div className="relative">
              <img
                src={profileUser?.avatar}
                alt={profileUser?.name}
                className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] object-cover border-8 border-zinc-50 dark:border-zinc-950 shadow-xl"
              />
              <div className="absolute bottom-2 right-2 w-8 h-8 bg-emerald-500 text-white rounded-xl flex items-center justify-center shadow-lg border-2 border-white dark:border-zinc-950">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-center md:text-left pb-2">
              <h1 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">{profileUser?.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mt-2 text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {profileUser?.branch}</span>
                <span className="flex items-center gap-1.5"><Zap className="w-4 h-4" /> Year {profileUser?.year}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 pb-2">
            {isOwnProfile && (
              <button
                onClick={openEditModal}
                className="px-6 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl font-bold text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-all flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </button>
            )}
            <button
              onClick={() => setSharePopupOpen(true)}
              className="px-6 py-3 bg-emerald-500 text-white rounded-2xl font-bold text-sm hover:bg-emerald-600 hover:scale-105 transition-all shadow-lg shadow-emerald-500/20 relative"
            >
              Share Profile
            </button>
          </div>
        </div>
      </div>

      {/* Share Profile Popup */}
      <AnimatePresence>
        {sharePopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSharePopupOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-md w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white">Share Profile</h2>
                <button onClick={() => setSharePopupOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">Copy this link to share your profile with others:</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-4 py-3 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-sm text-zinc-600 dark:text-zinc-300 truncate font-mono">
                  {`${window.location.origin}/profile/${profileUser?.id}`}
                </div>
                <button
                  onClick={handleCopyLink}
                  className={cn(
                    "px-5 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2",
                    copied
                      ? "bg-emerald-500 text-white"
                      : "bg-emerald-500 text-white hover:bg-emerald-600"
                  )}
                >
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy</>}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {editModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setEditModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white">Edit Profile</h2>
                <button onClick={() => setEditModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Name</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Bio</label>
                  <textarea
                    rows={3}
                    value={editForm.bio}
                    onChange={e => setEditForm(f => ({ ...f, bio: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Branch</label>
                    <input
                      type="text"
                      value={editForm.branch}
                      onChange={e => setEditForm(f => ({ ...f, branch: e.target.value }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Year</label>
                    <input
                      type="number"
                      value={editForm.year}
                      onChange={e => setEditForm(f => ({ ...f, year: Number(e.target.value) }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Avatar URL</label>
                  <input
                    type="text"
                    value={editForm.avatar}
                    onChange={e => setEditForm(f => ({ ...f, avatar: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Skills <span className="text-zinc-400 normal-case">(comma separated)</span></label>
                  <input
                    type="text"
                    value={editForm.skills}
                    onChange={e => setEditForm(f => ({ ...f, skills: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="React, Node.js, Python"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Interests <span className="text-zinc-400 normal-case">(comma separated)</span></label>
                  <input
                    type="text"
                    value={editForm.interests}
                    onChange={e => setEditForm(f => ({ ...f, interests: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="AI, Web3, Open Source"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-8">
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Banner Edit Modal */}
      <AnimatePresence>
        {bannerModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setBannerModalOpen(false)}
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
                  <Palette className="w-5 h-5" /> Change Banner
                </h2>
                <button onClick={() => setBannerModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-5">Pick a gradient for your profile banner:</p>
              <div className="grid grid-cols-4 gap-3 mb-6">
                {BANNER_PRESETS.map((preset, i) => (
                  <button
                    key={i}
                    onClick={() => handleSaveBanner(preset)}
                    className="h-16 rounded-2xl border-2 border-transparent hover:border-white hover:scale-105 transition-all shadow-md"
                    style={{ background: preset }}
                  />
                ))}
              </div>
              <div className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Or enter a custom image URL:</div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="https://example.com/banner.jpg"
                  className="flex-1 px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      handleSaveBanner((e.target as HTMLInputElement).value);
                    }
                  }}
                  id="banner-url-input"
                />
                <button
                  onClick={() => {
                    const input = document.getElementById('banner-url-input') as HTMLInputElement;
                    if (input?.value) handleSaveBanner(input.value);
                  }}
                  className="px-5 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Project Modal */}
      <AnimatePresence>
        {projectModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setProjectModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white">New Project</h2>
                <button onClick={() => setProjectModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Project Title</label>
                  <input
                    type="text"
                    value={projectForm.title}
                    onChange={e => setProjectForm(f => ({ ...f, title: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="My Awesome Project"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                  <textarea
                    rows={3}
                    value={projectForm.description}
                    onChange={e => setProjectForm(f => ({ ...f, description: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
                    placeholder="What's this project about?"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Tags <span className="text-zinc-400 normal-case">(comma separated)</span></label>
                  <input
                    type="text"
                    value={projectForm.tags}
                    onChange={e => setProjectForm(f => ({ ...f, tags: e.target.value }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    placeholder="React, Firebase, AI"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Status</label>
                  <select
                    value={projectForm.status}
                    onChange={e => setProjectForm(f => ({ ...f, status: e.target.value as any }))}
                    className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  >
                    <option value="idea">💡 Idea</option>
                    <option value="ongoing">🚀 Ongoing</option>
                    <option value="completed">✅ Completed</option>
                  </select>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-8">
                <button
                  onClick={() => setProjectModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateProject}
                  disabled={saving || !projectForm.title.trim()}
                  className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> {saving ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          {/* About */}
          <section className="p-8 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">About</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {profileUser?.bio || "No bio added yet. Tell the community about yourself!"}
            </p>
            <div className="mt-6 flex gap-4">
              <a href="#" className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-500 hover:text-emerald-500 transition-all"><Github className="w-5 h-5" /></a>
              <a href="#" className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-500 hover:text-emerald-500 transition-all"><Linkedin className="w-5 h-5" /></a>
              <a href="#" className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-500 hover:text-emerald-500 transition-all"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-zinc-500 hover:text-emerald-500 transition-all"><LinkIcon className="w-5 h-5" /></a>
            </div>
          </section>

          {/* Stats Summary */}
          <section className="p-8 bg-zinc-900 rounded-[2.5rem] text-white">
            <h2 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-6">Stats Summary</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-2xl font-black">{projects.length}</p>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Projects</p>
              </div>
              <div>
                <p className="text-2xl font-black">48</p>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Collabs</p>
              </div>
              <div>
                <p className="text-2xl font-black">850</p>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Skill Pts</p>
              </div>
              <div>
                <p className="text-2xl font-black">{profileUser?.badges?.length || 0}</p>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">Badges</p>
              </div>
            </div>
          </section>

          {/* Badges */}
          <section className="p-8 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Badges</h2>
              <button className="text-xs font-bold text-emerald-500 hover:underline">View all</button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {profileUser?.badges.map((badge, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center group hover:bg-emerald-500 transition-all cursor-pointer">
                    <Trophy className="w-6 h-6 text-emerald-500 group-hover:text-white" />
                  </div>
                  <span className="text-[8px] font-black text-zinc-500 uppercase text-center leading-tight">{badge}</span>
                </div>
              ))}
              {isOwnProfile && (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center border-2 border-dashed border-zinc-200 dark:border-zinc-700">
                    <Plus className="w-5 h-5 text-zinc-400" />
                  </div>
                  <span className="text-[8px] font-black text-zinc-400 uppercase text-center leading-tight">New Badge</span>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Skills & Interests */}
          <section className="p-8 bg-white dark:bg-zinc-900 rounded-[2.5rem] border border-zinc-200 dark:border-zinc-800">
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {profileUser?.skills.map(skill => (
                    <span key={skill} className="px-4 py-2 bg-emerald-500/10 text-emerald-500 text-xs font-bold rounded-xl border border-emerald-500/20">
                      {skill}
                    </span>
                  ))}
                  {isOwnProfile && (
                    <button
                      onClick={openEditModal}
                      className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-xs font-bold rounded-xl border border-dashed border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 hover:text-emerald-500 transition-all"
                    >
                      Add Skill +
                    </button>
                  )}
                </div>
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Interests</h2>
                <div className="flex flex-wrap gap-2">
                  {profileUser?.interests.map(interest => (
                    <span key={interest} className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-bold rounded-xl">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Projects */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Projects</h2>
              {isOwnProfile && (
                <button
                  onClick={() => setProjectModalOpen(true)}
                  className="px-4 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" /> New Project
                </button>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {projects.map((project) => (
                <motion.div
                  key={project.id}
                  whileHover={{ y: -5 }}
                  className="p-6 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center group-hover:bg-emerald-500 transition-all">
                      <Zap className="w-5 h-5 text-zinc-500 group-hover:text-white" />
                    </div>
                    <span className={cn(
                      "px-2 py-1 text-[8px] font-black rounded-lg uppercase tracking-widest",
                      project.status === 'ongoing' ? "bg-emerald-500/10 text-emerald-500" : project.status === 'completed' ? "bg-blue-500/10 text-blue-500" : "bg-amber-500/10 text-amber-500"
                    )}>
                      {project.status}
                    </span>
                  </div>
                  <h3 className="font-bold text-zinc-900 dark:text-white mb-2 group-hover:text-emerald-500 transition-colors">{project.title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 mb-4 leading-relaxed">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mb-6">
                    {project.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 text-[10px] font-bold rounded-md">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button className="w-full py-2.5 bg-zinc-50 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] font-black rounded-xl hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center gap-2 uppercase tracking-widest">
                    View Details <ExternalLink className="w-3 h-3" />
                  </button>
                </motion.div>
              ))}
            </div>
            {projects.length === 0 && (
              <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                <Zap className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">No projects yet</p>
                {isOwnProfile && (
                  <button
                    onClick={() => setProjectModalOpen(true)}
                    className="mt-3 text-xs font-bold text-emerald-500 hover:underline"
                  >
                    Create your first project →
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Teammate Reviews Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5" /> Teammate Reviews
              </h2>
              {!isOwnProfile && user && (
                <button
                  onClick={() => {
                    setFeedbackForm({ eventId: '', rating: 0, skillRatings: {}, comment: '' });
                    setFeedbackError('');
                    setFeedbackSuccess(false);
                    setFeedbackModalOpen(true);
                  }}
                  className="px-4 py-2 bg-emerald-500 text-white text-xs font-bold rounded-xl hover:bg-emerald-600 transition-all flex items-center gap-2"
                >
                  <Star className="w-4 h-4" /> Give Feedback
                </button>
              )}
            </div>

            {/* Feedback Summary Card */}
            {feedbackSummary.totalReviews > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent dark:from-amber-500/10 dark:via-orange-500/5 rounded-[2rem] border border-amber-500/20"
              >
                <div className="flex items-center gap-6 mb-5">
                  <div className="text-center">
                    <p className="text-4xl font-black text-amber-500">{feedbackSummary.averageRating}</p>
                    <StarRating value={Math.round(feedbackSummary.averageRating)} size="sm" />
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mt-1">{feedbackSummary.totalReviews} review{feedbackSummary.totalReviews !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {Object.entries(feedbackSummary.skillAverages).map(([skill, avg]) => (
                      <div key={skill} className="flex items-center gap-3">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest w-24 truncate">{skill}</span>
                        <div className="flex-1 h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(avg / 5) * 100}%` }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                          />
                        </div>
                        <span className="text-xs font-bold text-zinc-600 dark:text-zinc-400 w-8 text-right">{avg}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Individual Reviews */}
            <div className="space-y-3">
              {feedbacks.map((fb, idx) => (
                <motion.div
                  key={fb.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-5 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={fb.fromUser?.avatar || 'https://picsum.photos/seed/unknown/200'}
                      alt={fb.fromUser?.name || 'Unknown'}
                      className="w-10 h-10 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-sm text-zinc-900 dark:text-white">{fb.fromUser?.name || 'Anonymous'}</span>
                          {fb.event && (
                            <span className="ml-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">@ {fb.event.title}</span>
                          )}
                        </div>
                        <StarRating value={fb.rating} size="sm" />
                      </div>
                      {Object.keys(fb.skillRatings).length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {Object.entries(fb.skillRatings).map(([skill, val]) => (
                            <span key={skill} className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded-lg">
                              {skill} <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />{val}
                            </span>
                          ))}
                        </div>
                      )}
                      {fb.comment && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 leading-relaxed">{fb.comment}</p>
                      )}
                      <p className="text-[10px] text-zinc-400 mt-2">{new Date(fb.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {feedbacks.length === 0 && (
              <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                <MessageSquare className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-3" />
                <p className="text-sm font-bold text-zinc-500 dark:text-zinc-400">No reviews yet</p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Participate in events to receive teammate feedback</p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Give Feedback Modal */}
      <AnimatePresence>
        {feedbackModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setFeedbackModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-lg w-full border border-zinc-200 dark:border-zinc-800 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" /> Give Feedback
                </h2>
                <button onClick={() => setFeedbackModalOpen(false)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-all">
                  <X className="w-5 h-5 text-zinc-500" />
                </button>
              </div>

              {feedbackSuccess ? (
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-emerald-500" />
                  </div>
                  <p className="text-lg font-bold text-zinc-900 dark:text-white">Feedback Submitted!</p>
                  <p className="text-sm text-zinc-500 mt-1">Thank you for your review</p>
                </motion.div>
              ) : (
                <div className="space-y-5">
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Rate <span className="font-bold text-zinc-700 dark:text-zinc-200">{profileUser?.name}</span> based on your experience working together.
                  </p>

                  {/* Event Selector */}
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Event Context</label>
                    <select
                      value={feedbackForm.eventId}
                      onChange={e => setFeedbackForm(f => ({ ...f, eventId: e.target.value }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                    >
                      <option value="">Select an event...</option>
                      {allEvents.map(ev => (
                        <option key={ev.id} value={ev.id}>{ev.title}</option>
                      ))}
                    </select>
                  </div>

                  {/* Overall Rating */}
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Overall Rating</label>
                    <StarRating value={feedbackForm.rating} onChange={v => setFeedbackForm(f => ({ ...f, rating: v }))} />
                  </div>

                  {/* Per-skill Ratings */}
                  {profileUser?.skills && profileUser.skills.length > 0 && (
                    <div>
                      <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-3">Skill Ratings <span className="text-zinc-400 normal-case">(optional)</span></label>
                      <div className="space-y-3">
                        {profileUser.skills.map(skill => (
                          <div key={skill} className="flex items-center justify-between gap-3 p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl">
                            <span className="text-sm font-bold text-zinc-700 dark:text-zinc-300">{skill}</span>
                            <StarRating
                              value={feedbackForm.skillRatings[skill] || 0}
                              onChange={v => setFeedbackForm(f => ({
                                ...f,
                                skillRatings: { ...f.skillRatings, [skill]: v }
                              }))}
                              size="sm"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Comment */}
                  <div>
                    <label className="block text-xs font-black text-zinc-500 uppercase tracking-widest mb-2">Comment</label>
                    <textarea
                      rows={3}
                      value={feedbackForm.comment}
                      onChange={e => setFeedbackForm(f => ({ ...f, comment: e.target.value }))}
                      className="w-full px-4 py-3 bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-sm text-zinc-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none"
                      placeholder="Share your experience working with this person..."
                    />
                  </div>

                  {feedbackError && (
                    <p className="text-sm text-red-500 font-bold">{feedbackError}</p>
                  )}

                  <div className="flex items-center gap-3 mt-6">
                    <button
                      onClick={() => setFeedbackModalOpen(false)}
                      className="flex-1 py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitFeedback}
                      disabled={feedbackSubmitting || !feedbackForm.eventId || feedbackForm.rating === 0}
                      className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" /> {feedbackSubmitting ? 'Submitting...' : 'Submit Review'}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
