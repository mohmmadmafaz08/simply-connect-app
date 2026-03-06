import React, { useState, useRef } from 'react';
import {
  FileText,
  Download,
  Plus,
  Trash2,
  Eye,
  Layout,
  CheckCircle2,
  Zap,
  Briefcase,
  GraduationCap,
  Loader2,
  Sparkles,
  User as UserIcon,
  Code
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/helpers';
import { optimizeResume } from '../services/aiService';
import html2canvas from 'html2canvas-pro';
import jsPDF from 'jspdf';

export const ResumeBuilderPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<{ score: number; suggestions: string[] } | null>(null);
  const resumeRef = useRef<HTMLDivElement>(null);

  const [resumeData, setResumeData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    branch: user?.branch || '',
    year: user?.year?.toString() || '',
    skills: user?.skills?.join(', ') || '',
    summary: 'Passionate student developer looking for opportunities to build impactful solutions.',
    experience: [
      { company: 'Tech Solutions Inc.', role: 'Intern', period: 'Summer 2025', desc: 'Assisted in building a React-based dashboard.' }
    ],
    projects: [
      { name: 'CampusNet', role: 'Lead Developer', desc: 'Built a student networking platform using React and AI.' }
    ]
  });

  const handleOptimize = async () => {
    setIsOptimizing(true);
    const result = await optimizeResume({ ...resumeData });
    if (result) {
      setOptimizationResult(result);
    }
    setIsOptimizing(false);
  };

  const handleDownload = async () => {
    if (!resumeRef.current) return;
    setIsDownloading(true);
    try {
      const element = resumeRef.current;
      // High-quality canvas render
      const canvas = await html2canvas(element, {
        scale: 3, // higher scale for better resolution in PDF
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          // Tailwind v4 uses oklch colors globally which crashes html2canvas's CSS parser.
          // We inject a high-specificity style tag into the cloned document to override
          // the global oklch variables and resets with safe Hex/RGBA fallbacks,
          // while preserving our inline styles.
          const style = clonedDoc.createElement('style');
          style.innerHTML = `
            *, ::before, ::after {
              border-color: transparent;
              outline-color: transparent;
              text-decoration-color: transparent;
              box-shadow: none;
              text-shadow: none;
            }
            html, body {
              background-color: #ffffff;
              color: #000000;
            }
          `;
          clonedDoc.head.appendChild(style);
        }
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${resumeData.name.replace(/\s+/g, '_') || 'My'}_Resume.pdf`);
    } catch (err) {
      console.error('PDF generation failed', err);
    } finally {
      setIsDownloading(false);
    }
  };

  const parseSkills = (skillsStr: string) => skillsStr.split(',').map(s => s.trim()).filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-32 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3"></div>
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 rounded-2xl">
              <FileText className="w-8 h-8 text-emerald-500" />
            </div>
            AI Resume Builder
          </h1>
          <p className="text-zinc-400 mt-2 text-sm font-medium">Craft a stunning, ATS-friendly resume in real-time.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-zinc-950 p-1.5 rounded-2xl border border-zinc-800 flex lg:hidden">
            <button
              onClick={() => setActiveTab('edit')}
              className={cn(
                "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                activeTab === 'edit' ? "bg-emerald-500 text-white shadow-lg" : "text-zinc-400 hover:text-white"
              )}
            >
              <Layout className="w-4 h-4" /> Edit
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={cn(
                "px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2",
                activeTab === 'preview' ? "bg-emerald-500 text-white shadow-lg" : "text-zinc-400 hover:text-white"
              )}
            >
              <Eye className="w-4 h-4" /> Preview
            </button>
          </div>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black text-sm hover:scale-105 transition-all flex items-center gap-3 shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] disabled:opacity-70 disabled:hover:scale-100 uppercase tracking-widest"
          >
            {isDownloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            {isDownloading ? 'Generating...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 items-start">
        {/* Left Column - Editor */}
        <div className={cn("space-y-6", activeTab === 'preview' && "hidden lg:block")}>

          {/* AI Optimization Card */}
          <div className="p-6 bg-gradient-to-br from-zinc-900 to-zinc-950 border border-emerald-500/30 rounded-[2.5rem] relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
            <div className="relative z-10 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                    <Zap className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white">AI Optimization</h4>
                    <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-widest">Powered by Gemini</p>
                  </div>
                </div>
                <button
                  onClick={handleOptimize}
                  disabled={isOptimizing}
                  className="px-6 py-3 bg-white text-zinc-900 rounded-xl text-xs font-black hover:bg-zinc-200 disabled:opacity-70 transition-all flex items-center gap-2 uppercase tracking-wide"
                >
                  {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin text-emerald-500" /> : <Sparkles className="w-4 h-4 text-emerald-500" />}
                  {isOptimizing ? 'Analyzing...' : 'Optimize'}
                </button>
              </div>

              {optimizationResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-zinc-950/50 p-6 rounded-3xl border border-white/5"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-4xl font-black text-emerald-400">{optimizationResult.score}%</div>
                    <div className="flex-1 h-3 bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${optimizationResult.score}%` }}
                        className="h-full bg-gradient-to-r from-emerald-500 to-green-400"
                      />
                    </div>
                  </div>
                  <ul className="space-y-3">
                    {optimizationResult.suggestions.map((s, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-zinc-300 leading-relaxed font-medium">
                        <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-500 mt-0.5" />
                        {s}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </div>
          </div>

          {/* Personal Info */}
          <section className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-xl">
            <h2 className="text-lg font-black text-white mb-6 flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-emerald-500" /> Personal Info
            </h2>
            <div className="grid grid-cols-2 gap-5">
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Full Name</label>
                <input
                  type="text"
                  value={resumeData.name}
                  onChange={(e) => setResumeData({ ...resumeData, name: e.target.value })}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold"
                  placeholder="John Doe"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Email</label>
                <input
                  type="email"
                  value={resumeData.email}
                  onChange={(e) => setResumeData({ ...resumeData, email: e.target.value })}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold"
                  placeholder="john@example.com"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Branch / Major</label>
                <input
                  type="text"
                  value={resumeData.branch}
                  onChange={(e) => setResumeData({ ...resumeData, branch: e.target.value })}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold"
                  placeholder="Computer Science"
                />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Year / Graduation</label>
                <input
                  type="text"
                  value={resumeData.year}
                  onChange={(e) => setResumeData({ ...resumeData, year: e.target.value })}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold"
                  placeholder="2026"
                />
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Professional Summary</label>
                <textarea
                  value={resumeData.summary}
                  onChange={(e) => setResumeData({ ...resumeData, summary: e.target.value })}
                  className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-medium h-32 resize-none"
                  placeholder="Write a brief summary..."
                />
              </div>
            </div>
          </section>

          {/* Skills */}
          <section className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-xl">
            <h2 className="text-lg font-black text-white mb-6 flex items-center gap-2">
              <Code className="w-5 h-5 text-emerald-500" /> Technical Skills
            </h2>
            <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Comma Separated List</label>
            <input
              type="text"
              value={resumeData.skills}
              onChange={(e) => setResumeData({ ...resumeData, skills: e.target.value })}
              className="w-full px-5 py-4 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-bold"
              placeholder="React, TypeScript, Node.js, Python..."
            />
          </section>

          {/* Experience */}
          <section className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-500" /> Experience
              </h2>
              <button
                onClick={() => setResumeData({
                  ...resumeData,
                  experience: [...resumeData.experience, { company: '', role: '', period: '', desc: '' }]
                })}
                className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              {resumeData.experience.map((exp, i) => (
                <div key={i} className="p-6 bg-zinc-950 rounded-3xl border border-zinc-800 relative group transition-all hover:border-emerald-500/50">
                  <button
                    onClick={() => {
                      const newExp = resumeData.experience.filter((_, index) => index !== i);
                      setResumeData({ ...resumeData, experience: newExp });
                    }}
                    className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-zinc-900 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-5 mb-5 pr-10">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5">Company</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) => {
                          const newExp = [...resumeData.experience];
                          newExp[i].company = e.target.value;
                          setResumeData({ ...resumeData, experience: newExp });
                        }}
                        className="w-full bg-transparent border-b-2 border-zinc-800 focus:border-emerald-500 outline-none pb-2 text-sm font-bold text-white transition-colors"
                        placeholder="Company Name"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5">Period</label>
                      <input
                        type="text"
                        value={exp.period}
                        onChange={(e) => {
                          const newExp = [...resumeData.experience];
                          newExp[i].period = e.target.value;
                          setResumeData({ ...resumeData, experience: newExp });
                        }}
                        className="w-full bg-transparent border-b-2 border-zinc-800 focus:border-emerald-500 outline-none pb-2 text-sm font-bold text-white transition-colors"
                        placeholder="e.g. Jun 2024 - Present"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[10px] font-black text-emerald-500/70 uppercase tracking-widest mb-1.5">Role / Title</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) => {
                          const newExp = [...resumeData.experience];
                          newExp[i].role = e.target.value;
                          setResumeData({ ...resumeData, experience: newExp });
                        }}
                        className="w-full bg-transparent border-b-2 border-zinc-800 focus:border-emerald-500 outline-none pb-2 text-sm font-black text-emerald-400 transition-colors"
                        placeholder="Software Engineer Intern"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={exp.desc}
                      onChange={(e) => {
                        const newExp = [...resumeData.experience];
                        newExp[i].desc = e.target.value;
                        setResumeData({ ...resumeData, experience: newExp });
                      }}
                      className="w-full p-4 bg-zinc-900 border border-zinc-800 rounded-2xl text-sm font-medium text-zinc-300 resize-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all h-24"
                      placeholder="Describe your achievements and responsibilities..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Projects */}
          <section className="p-8 bg-zinc-900 rounded-[2.5rem] border border-zinc-800 shadow-xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-emerald-500" /> Key Projects
              </h2>
              <button
                onClick={() => setResumeData({
                  ...resumeData,
                  projects: [...resumeData.projects, { name: '', role: '', desc: '' }]
                })}
                className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-6">
              {resumeData.projects.map((proj, i) => (
                <div key={i} className="p-6 bg-zinc-950 rounded-3xl border border-zinc-800 relative group transition-all hover:border-emerald-500/50">
                  <button
                    onClick={() => {
                      const newProj = resumeData.projects.filter((_, index) => index !== i);
                      setResumeData({ ...resumeData, projects: newProj });
                    }}
                    className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-zinc-900 rounded-xl"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="grid grid-cols-2 gap-5 mb-5 pr-10">
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1.5">Project Name</label>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) => {
                          const newProj = [...resumeData.projects];
                          newProj[i].name = e.target.value;
                          setResumeData({ ...resumeData, projects: newProj });
                        }}
                        className="w-full bg-transparent border-b-2 border-zinc-800 focus:border-emerald-500 outline-none pb-2 text-sm font-bold text-white transition-colors"
                        placeholder="Project Name"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-[10px] font-black text-emerald-500/70 uppercase tracking-widest mb-1.5">Your Role</label>
                      <input
                        type="text"
                        value={proj.role}
                        onChange={(e) => {
                          const newProj = [...resumeData.projects];
                          newProj[i].role = e.target.value;
                          setResumeData({ ...resumeData, projects: newProj });
                        }}
                        className="w-full bg-transparent border-b-2 border-zinc-800 focus:border-emerald-500 outline-none pb-2 text-sm font-black text-emerald-400 transition-colors"
                        placeholder="Lead Developer"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Description</label>
                    <textarea
                      value={proj.desc}
                      onChange={(e) => {
                        const newProj = [...resumeData.projects];
                        newProj[i].desc = e.target.value;
                        setResumeData({ ...resumeData, projects: newProj });
                      }}
                      className="w-full p-4 bg-zinc-900 border border-zinc-800 rounded-2xl text-sm font-medium text-zinc-300 resize-none focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all h-24"
                      placeholder="Describe the project and technologies used..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column - Live Preview (A4 Paper Aspect Ratio Container) */}
        <div className={cn("sticky top-24", activeTab === 'edit' && "hidden lg:block")}>
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-[2.5rem] shadow-2xl">
            {/* Aspect ratio container simulating A4 paper (1 : 1.414) */}
            <div className="relative w-full overflow-hidden bg-white rounded-[1.5rem]" style={{ paddingBottom: '141.4%' }}>

              {/* THE ACTUAL RESUME THAT GETS EXPORTED */}
              <div
                ref={resumeRef}
                className="absolute inset-0 p-8 sm:p-12 box-border transform origin-top-left flex flex-col font-sans"
                style={{ backgroundColor: '#ffffff', color: '#000000' }}
              >
                {/* Header Section */}
                <div className="text-center mb-8 border-b-[3px] pb-6" style={{ borderColor: '#000000' }}>
                  <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter m-0 mb-3 leading-none" style={{ color: '#000000' }}>
                    {resumeData.name || 'Your Name'}
                  </h1>
                  <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs font-bold uppercase tracking-widest" style={{ color: '#4b5563' }}>
                    {resumeData.email && <span>{resumeData.email}</span>}
                    {(resumeData.email && resumeData.branch) && <span>•</span>}
                    {resumeData.branch && <span>{resumeData.branch}</span>}
                    {((resumeData.email || resumeData.branch) && resumeData.year) && <span>•</span>}
                    {resumeData.year && <span>Year {resumeData.year}</span>}
                  </div>
                </div>

                {/* Professional Summary */}
                {resumeData.summary && (
                  <div className="mb-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] pb-1 mb-3" style={{ color: '#000000', borderColor: '#d1d5db', borderBottomWidth: '1px' }}>
                      Professional Summary
                    </h2>
                    <p className="text-sm leading-relaxed font-medium m-0" style={{ color: '#1f2937' }}>
                      {resumeData.summary}
                    </p>
                  </div>
                )}

                {/* Technical Skills */}
                {parseSkills(resumeData.skills).length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] pb-1 mb-3" style={{ color: '#000000', borderColor: '#d1d5db', borderBottomWidth: '1px' }}>
                      Technical Skills
                    </h2>
                    <div className="flex flex-wrap gap-x-4 gap-y-2">
                      {parseSkills(resumeData.skills).map((skill, idx) => (
                        <span key={idx} className="text-sm font-bold flex items-center gap-1.5" style={{ color: '#1f2937' }}>
                          <span className="w-1.5 h-1.5 rounded-full block" style={{ backgroundColor: '#000000' }}></span> {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience */}
                {resumeData.experience.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] pb-1 mb-4" style={{ color: '#000000', borderColor: '#d1d5db', borderBottomWidth: '1px' }}>
                      Experience
                    </h2>
                    <div className="space-y-5">
                      {resumeData.experience.map((exp, i) => (
                        <div key={i} className="flex flex-col">
                          <div className="flex justify-between items-baseline mb-1">
                            <h3 className="text-base font-black m-0" style={{ color: '#000000' }}>{exp.company || 'Company Name'}</h3>
                            <span className="text-xs font-bold uppercase tracking-wider whitespace-nowrap ml-4" style={{ color: '#6b7280' }}>
                              {exp.period || 'Period'}
                            </span>
                          </div>
                          <p className="text-sm font-bold italic m-0 mb-2" style={{ color: '#374151' }}>{exp.role || 'Role'}</p>
                          {exp.desc && (
                            <p className="text-sm leading-relaxed m-0 pl-4 border-l-[3px]" style={{ color: '#1f2937', borderColor: '#e5e7eb' }}>
                              {exp.desc}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Projects */}
                {resumeData.projects.length > 0 && (
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] pb-1 mb-4" style={{ color: '#000000', borderColor: '#d1d5db', borderBottomWidth: '1px' }}>
                      Key Projects
                    </h2>
                    <div className="space-y-5">
                      {resumeData.projects.map((proj, i) => (
                        <div key={i} className="flex flex-col">
                          <div className="mb-1">
                            <h3 className="text-base font-black m-0 inline-block mr-3" style={{ color: '#000000' }}>{proj.name || 'Project Name'}</h3>
                            <span className="text-sm font-bold italic" style={{ color: '#374151' }}>{proj.role}</span>
                          </div>
                          {proj.desc && (
                            <p className="text-sm leading-relaxed m-0 pl-4 border-l-[3px]" style={{ color: '#1f2937', borderColor: '#e5e7eb' }}>
                              {proj.desc}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            </div>
            <p className="text-center text-[10px] font-black text-zinc-500 uppercase tracking-widest mt-4">A4 Print Preview</p>
          </div>
        </div>
      </div>
    </div>
  );
};
