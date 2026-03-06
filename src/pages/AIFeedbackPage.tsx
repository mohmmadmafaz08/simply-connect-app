import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import { Brain, TrendingUp, Target, Award, Star, Loader2, RefreshCw } from 'lucide-react';
import { generateAIFeedback } from '../services/aiService';
import { useAuth } from '../context/AuthContext';
import { MOCK_USERS, MOCK_EVENT_PERFORMANCE, EventPerformance } from '../data/mockData';

interface AIFeedbackData {
  overallScore: number;
  skillRatings: Array<{
    skill: string;
    score: number;
    category: string;
  }>;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
  careerTrajectory: string[];
  summary: string;
}

export const AIFeedbackPage: React.FC = () => {
  const { user } = useAuth();
  const [feedback, setFeedback] = useState<AIFeedbackData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get event performance data for the current user - in a real app, this would come from your backend
  const eventPerformanceData = useMemo((): EventPerformance[] => {
    const currentUserId = user?.id || MOCK_USERS[0].id;
    return MOCK_EVENT_PERFORMANCE.filter(performance => performance.userId === currentUserId);
  }, [user?.id]);

  const loadFeedback = useCallback(async () => {
    try {
      setError(null);
      const userData = user || MOCK_USERS[0]; // Fallback to mock user
      const feedbackData = await generateAIFeedback(userData, eventPerformanceData);
      
      if (feedbackData) {
        setFeedback(feedbackData);
      } else {
        setError('Unable to generate AI feedback. Please try again.');
      }
    } catch (err) {
      setError('Failed to load AI feedback. Please check your connection.');
      console.error('Feedback loading error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, eventPerformanceData]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadFeedback();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-100 dark:bg-emerald-500/20';
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-500/20';
    return 'bg-red-100 dark:bg-red-500/20';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-4" />
          <p className="text-zinc-600 dark:text-zinc-400">Analyzing your performance...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
        <div className="text-center max-w-md">
          <Brain className="w-16 h-16 text-zinc-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">Unable to Load Feedback</h2>
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!feedback) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-white">AI Feedback</h1>
              <p className="text-zinc-600 dark:text-zinc-400">Personalized performance analysis and skill insights</p>
            </div>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Overall Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-zinc-800 rounded-xl p-6 mb-6 shadow-sm border border-zinc-200 dark:border-zinc-700"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-2">Overall Performance Score</h2>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm">Based on your event participation and skill demonstrations</p>
            </div>
            <div className={`w-24 h-24 rounded-full ${getScoreBgColor(feedback.overallScore)} flex items-center justify-center`}>
              <div className="text-center">
                <div className={`text-3xl font-bold ${getScoreColor(feedback.overallScore)}`}>
                  {feedback.overallScore}
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">out of 100</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Skill Ratings */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-700"
          >
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              Skill Ratings
            </h3>
            <div className="space-y-4">
              {feedback.skillRatings.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center justify-between p-3 bg-zinc-50 dark:bg-zinc-900 rounded-lg"
                >
                  <div>
                    <div className="font-medium text-zinc-900 dark:text-white">{skill.skill}</div>
                    <div className="text-sm text-zinc-600 dark:text-zinc-400">{skill.category}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-zinc-200 dark:bg-zinc-700 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full"
                        style={{ width: `${skill.score}%` }}
                      />
                    </div>
                    <span className={`font-semibold ${getScoreColor(skill.score)}`}>
                      {skill.score}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-4"
          >
            <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-700">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-500" />
                Strengths
              </h3>
              <div className="space-y-2">
                {feedback.strengths.map((strength, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Star className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">{strength}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-700">
              <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                Improvements
              </h3>
              <div className="space-y-2">
                {feedback.improvements.map((improvement, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <div className="w-4 h-4 border-2 border-blue-500 rounded-full mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">{improvement}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Detailed Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-700"
          >
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">Recommendations</h3>
            <div className="space-y-3">
              {feedback.recommendations.map((recommendation, index) => (
                <div key={index} className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-lg">
                  <p className="text-sm text-emerald-800 dark:text-emerald-300">{recommendation}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-zinc-800 rounded-xl p-6 shadow-sm border border-zinc-200 dark:border-zinc-700"
          >
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">Career Trajectory</h3>
            <div className="space-y-3">
              {feedback.careerTrajectory.map((path, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0">
                    {index + 1}
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{path}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-r from-emerald-500 to-blue-500 rounded-xl p-6 mt-6 text-white"
        >
          <h3 className="text-lg font-semibold mb-3">AI Summary</h3>
          <p className="text-emerald-50">{feedback.summary}</p>
        </motion.div>
      </div>
    </div>
  );
};
