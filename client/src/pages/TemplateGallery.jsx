import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { Navbar } from '../components/common/Navbar';
import { Search, Sparkles, Filter, Check, ArrowRight } from 'lucide-react';

const CATEGORIES = [
  { id: 'all', name: 'All Templates' },
  { id: 'instagram-post', name: 'Instagram Posts' },
  { id: 'instagram-story', name: 'Instagram Stories' },
  { id: 'youtube-thumbnail', name: 'YouTube Thumbnails' },
  { id: 'poster', name: 'Posters' },
  { id: 'presentation', name: 'Presentations' },
  { id: 'business-card', name: 'Business Cards' },
  { id: 'invitation', name: 'Invitations' },
  { id: 'certificate', name: 'Certificates' },
];

export const TemplateGallery = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchTemplates = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (search) params.append('search', search);

      const res = await api.getTemplates(`?${params.toString()}`);
      if (res.success) {
        setTemplates(res.templates || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory, search]);

  const handleUseTemplate = async (templateId) => {
    try {
      const res = await api.useTemplate(templateId);
      if (res.success && res.project) {
        navigate(`/editor/${res.project._id}`);
      }
    } catch (err) {
      alert(`Could not open template: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Gallery Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-brand-50 text-brand-600 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready-to-Edit Designs</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Curated Template Library
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            Every template is 100% editable with vector shapes, customizable fonts, backgrounds, and full layer control.
          </p>

          {/* Search bar */}
          <div className="relative max-w-md mx-auto pt-2">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Search templates by keyword or tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center justify-center flex-wrap gap-2 pt-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Template List */}
        {isLoading ? (
          <div className="py-24 flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
            <p className="text-sm text-slate-400">Loading templates...</p>
          </div>
        ) : templates.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl._id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col"
              >
                <div className="h-56 bg-gradient-to-br from-slate-100 to-slate-200/50 flex items-center justify-center p-6 relative overflow-hidden group-hover:bg-slate-200/70 transition-colors">
                  <div className="w-36 h-44 bg-white rounded-xl shadow-md border border-slate-200/80 flex flex-col items-center justify-center p-4 text-center transform group-hover:scale-105 transition-transform duration-300">
                    <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest">{tpl.category}</span>
                    <p className="text-xs font-black text-slate-800 mt-3 line-clamp-2">{tpl.title}</p>
                    <div className="mt-3 flex space-x-1">
                      <div className="w-2 h-2 rounded-full bg-brand-400" />
                      <div className="w-2 h-2 rounded-full bg-pink-400" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                    </div>
                  </div>

                  {/* Hover overlay with button */}
                  <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-xs">
                    <button
                      onClick={() => handleUseTemplate(tpl._id)}
                      className="bg-brand-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xl transform translate-y-3 group-hover:translate-y-0 transition-all hover:bg-brand-500 inline-flex items-center space-x-2"
                    >
                      <span>Customize Design</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm truncate">{tpl.title}</h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{tpl.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-medium">{tpl.width} × {tpl.height} px</span>
                    <button
                      onClick={() => handleUseTemplate(tpl._id)}
                      className="font-bold text-brand-600 hover:text-brand-700"
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center space-y-3">
            <p className="text-base font-semibold text-slate-700">No templates found for this filter.</p>
            <button
              onClick={() => { setSelectedCategory('all'); setSearch(''); }}
              className="text-xs font-bold text-brand-600 hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
