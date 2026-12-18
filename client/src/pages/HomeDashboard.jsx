import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../api/client';
import { Navbar } from '../components/common/Navbar';
import {
  Plus,
  Search,
  Instagram,
  Youtube,
  Presentation,
  FileText,
  CreditCard,
  Maximize2,
  MoreVertical,
  Copy,
  Trash2,
  Heart,
  Clock,
  Sparkles,
  FolderPlus,
  ExternalLink,
} from 'lucide-react';

const PRESETS = [
  { id: 'instagram-post', name: 'Instagram Post', width: 1080, height: 1080, icon: Instagram, color: 'from-pink-500 to-rose-500' },
  { id: 'instagram-story', name: 'Instagram Story', width: 1080, height: 1920, icon: Instagram, color: 'from-purple-500 to-pink-500' },
  { id: 'youtube-thumbnail', name: 'YouTube Thumbnail', width: 1280, height: 720, icon: Youtube, color: 'from-red-500 to-amber-500' },
  { id: 'presentation', name: 'Presentation (16:9)', width: 1920, height: 1080, icon: Presentation, color: 'from-blue-500 to-indigo-500' },
  { id: 'poster', name: 'Poster', width: 1200, height: 1600, icon: FileText, color: 'from-emerald-500 to-teal-500' },
  { id: 'business-card', name: 'Business Card', width: 1050, height: 600, icon: CreditCard, color: 'from-slate-700 to-slate-900' },
];

export const HomeDashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('recent'); // 'recent' | 'favorites' | 'templates'

  // Custom size modal state
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customWidth, setCustomWidth] = useState(1200);
  const [customHeight, setCustomHeight] = useState(800);
  const [customTitle, setCustomTitle] = useState('Custom Design');

  // Project menu state
  const [activeMenuId, setActiveMenuId] = useState(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [projRes, tempRes] = await Promise.all([
        api.getProjects(searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''),
        api.getTemplates('?featured=true'),
      ]);

      if (projRes.success) setProjects(projRes.projects || []);
      if (tempRes.success) setTemplates(tempRes.templates || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchQuery]);

  const handleCreateFromPreset = async (preset) => {
    try {
      const res = await api.createProject({
        title: `Untitled ${preset.name}`,
        width: preset.width,
        height: preset.height,
        category: preset.id,
      });
      if (res.success && res.project) {
        navigate(`/editor/${res.project._id}`);
      }
    } catch (err) {
      alert(`Could not create project: ${err.message}`);
    }
  };

  const handleCreateCustom = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createProject({
        title: customTitle || 'Custom Canvas',
        width: Number(customWidth) || 1200,
        height: Number(customHeight) || 800,
        category: 'custom',
      });
      if (res.success && res.project) {
        setShowCustomModal(false);
        navigate(`/editor/${res.project._id}`);
      }
    } catch (err) {
      alert(`Could not create custom project: ${err.message}`);
    }
  };

  const handleDuplicate = async (projectId, e) => {
    e.stopPropagation();
    try {
      const res = await api.duplicateProject(projectId);
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      alert(`Duplicate failed: ${err.message}`);
    } finally {
      setActiveMenuId(null);
    }
  };

  const handleDelete = async (projectId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.deleteProject(projectId);
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
    } catch (err) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setActiveMenuId(null);
    }
  };

  const handleToggleFavorite = async (projectId, e) => {
    e.stopPropagation();
    try {
      const res = await api.toggleFavorite(projectId);
      if (res.success) {
        setProjects((prev) =>
          prev.map((p) => (p._id === projectId ? { ...p, isFavorite: res.isFavorite } : p))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUseTemplate = async (templateId) => {
    try {
      const res = await api.useTemplate(templateId);
      if (res.success && res.project) {
        navigate(`/editor/${res.project._id}`);
      }
    } catch (err) {
      alert(`Could not use template: ${err.message}`);
    }
  };

  const displayedProjects =
    activeTab === 'favorites' ? projects.filter((p) => p.isFavorite) : projects;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Hero Section */}
        <div className="relative rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 p-8 sm:p-12 text-white shadow-xl shadow-brand-500/20 overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center space-x-2 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider text-brand-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Next-Generation Visual Studio</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              What will you design today?
            </h1>
            <p className="text-base sm:text-lg text-indigo-100 font-normal">
              Create marketing posts, viral thumbnails, presentation decks, vector posters, and custom graphics in seconds.
            </p>

            {/* Quick Search */}
            <div className="pt-2 relative max-w-lg">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                placeholder="Search your designs and templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder-slate-400 text-sm font-medium shadow-md focus:outline-none focus:ring-4 focus:ring-white/30"
              />
            </div>
          </div>

          <div className="absolute -right-16 -bottom-24 w-96 h-96 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        </div>

        {/* Preset Formats Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Start with a preset format</h2>
            <button
              onClick={() => setShowCustomModal(true)}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Custom size</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
            {PRESETS.map((preset) => {
              const Icon = preset.icon;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleCreateFromPreset(preset)}
                  className="group bg-white p-4 rounded-2xl border border-slate-200 hover:border-brand-500 hover:shadow-md transition-all text-left flex flex-col justify-between h-36 active:scale-95"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${preset.color} flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-1">
                      {preset.name}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {preset.width} × {preset.height} px
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Tab Navigation */}
        <div className="border-b border-slate-200 flex items-center justify-between">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('recent')}
              className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'recent'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Recent Designs ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab('favorites')}
              className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'favorites'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Favorites ({projects.filter((p) => p.isFavorite).length})
            </button>
            <button
              onClick={() => setActiveTab('templates')}
              className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                activeTab === 'templates'
                  ? 'border-brand-600 text-brand-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              Starter Templates ({templates.length})
            </button>
          </nav>

          <Link
            to="/templates"
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 mb-4 inline-flex items-center space-x-1"
          >
            <span>Explore all templates</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Content Section */}
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-400">Loading your creative workspace...</p>
          </div>
        ) : activeTab === 'templates' ? (
          /* Templates Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg transition-all group flex flex-col"
              >
                <div className="h-48 bg-slate-100 flex items-center justify-center p-4 relative overflow-hidden group-hover:bg-slate-200/60 transition-colors">
                  <div className="w-28 h-36 bg-white rounded-lg shadow-md border border-slate-200 flex flex-col items-center justify-center p-3 text-center">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{tpl.category}</span>
                    <p className="text-xs font-extrabold text-slate-700 mt-2 line-clamp-2">{tpl.title}</p>
                  </div>
                  <div className="absolute inset-0 bg-brand-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button
                      onClick={() => handleUseTemplate(tpl._id)}
                      className="bg-white text-brand-700 font-bold text-xs px-4 py-2 rounded-xl shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all hover:bg-brand-50"
                    >
                      Customize this template
                    </button>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm truncate">{tpl.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-1">{tpl.description}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                    <span>{tpl.width} × {tpl.height} px</span>
                    <button
                      onClick={() => handleUseTemplate(tpl._id)}
                      className="font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayedProjects.length > 0 ? (
          /* Projects Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedProjects.map((proj) => (
              <div
                key={proj._id}
                onClick={() => navigate(`/editor/${proj._id}`)}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md hover:border-brand-300 transition-all cursor-pointer group flex flex-col relative"
              >
                {/* Thumbnail Preview Box */}
                <div className="h-48 bg-slate-100 flex items-center justify-center p-4 relative">
                  {proj.thumbnail ? (
                    <img
                      src={proj.thumbnail}
                      alt={proj.title}
                      className="max-h-full max-w-full object-contain rounded-md shadow-sm"
                    />
                  ) : (
                    <div className="w-28 h-36 bg-white rounded-lg shadow-sm border border-slate-200 flex flex-col items-center justify-center p-3 text-center">
                      <span className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">{proj.category}</span>
                      <p className="text-xs font-extrabold text-slate-700 mt-2 line-clamp-2">{proj.title}</p>
                    </div>
                  )}

                  {/* Favorite Button */}
                  <button
                    onClick={(e) => handleToggleFavorite(proj._id, e)}
                    className="absolute top-3 right-3 p-1.5 rounded-full bg-white/80 hover:bg-white text-slate-400 hover:text-red-500 shadow-sm backdrop-blur-sm transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${proj.isFavorite ? 'fill-red-500 text-red-500' : ''}`}
                    />
                  </button>
                </div>

                {/* Info row */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-brand-600 transition-colors truncate max-w-[180px]">
                        {proj.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Edited {new Date(proj.updatedAt).toLocaleDateString()}</span>
                      </p>
                    </div>

                    {/* Context menu toggle */}
                    <div className="relative">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenuId(activeMenuId === proj._id ? null : proj._id);
                        }}
                        className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeMenuId === proj._id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 bottom-full mb-2 w-40 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20"
                        >
                          <button
                            onClick={(e) => handleDuplicate(proj._id, e)}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
                          >
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                            <span>Make a copy</span>
                          </button>
                          <button
                            onClick={(e) => handleDelete(proj._id, e)}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center space-x-2"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-500" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>{proj.width} × {proj.height} px</span>
                    <span className="capitalize">{proj.category.replace('-', ' ')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="py-20 text-center max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 mx-auto rounded-3xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Plus className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No designs found</h3>
            <p className="text-sm text-slate-500">
              {searchQuery
                ? `No designs matching "${searchQuery}". Try another search term.`
                : 'Get started by creating a new design from our preset formats or starter templates.'}
            </p>
            <button
              onClick={() => handleCreateFromPreset(PRESETS[0])}
              className="inline-flex items-center space-x-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Instagram Post</span>
            </button>
          </div>
        )}
      </main>

      {/* Custom Size Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Custom Dimensions</h3>
              <button
                onClick={() => setShowCustomModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Design Title
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Width (px)
                  </label>
                  <input
                    type="number"
                    min="100"
                    max="5000"
                    required
                    value={customWidth}
                    onChange={(e) => setCustomWidth(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Height (px)
                  </label>
                  <input
                    type="number"
                    min="100"
                    max="5000"
                    required
                    value={customHeight}
                    onChange={(e) => setCustomHeight(e.target.value)}
                    className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-lg shadow-sm"
                >
                  Create Canvas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
