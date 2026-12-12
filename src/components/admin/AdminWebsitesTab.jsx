import { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Loader2, X } from 'lucide-react';
import {
  createWebsite,
  updateWebsite,
  deleteWebsite,
  uploadMediaFile,
} from '../../services/dataService';
import StatusBadge from '../StatusBadge';

const EMPTY_SITE = {
  title: '',
  description: '',
  category: 'Web Application',
  status: 'Prototype',
  technologiesText: '',
  screenshot_url: '',
  demo_url: '',
  github_url: '',
};

export default function AdminWebsitesTab({ websites, onRefresh, onNotify }) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_SITE);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_SITE);
    setFormOpen(true);
  };

  const openEdit = (site) => {
    setEditingId(site.id);
    setForm({
      title: site.title || '',
      description: site.description || '',
      category: site.category || 'Web Application',
      status: site.status || 'Prototype',
      technologiesText: Array.isArray(site.technologies) ? site.technologies.join(', ') : '',
      screenshot_url: site.screenshot_url || '',
      demo_url: site.demo_url || '',
      github_url: site.github_url || '',
    });
    setFormOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const publicUrl = await uploadMediaFile(file, 'websites');
      setForm((prev) => ({ ...prev, screenshot_url: publicUrl }));
      onNotify('success', 'Website screenshot uploaded.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const technologies = form.technologiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      if (editingId) {
        await updateWebsite(editingId, { ...form, technologies });
        onNotify('success', 'Website updated.');
      } else {
        await createWebsite({ ...form, technologies });
        onNotify('success', 'Website added.');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (site) => {
    if (!window.confirm(`Delete website "${site.title}"?`)) return;
    try {
      await deleteWebsite(site.id);
      onNotify('success', `Deleted "${site.title}".`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Manage Websites</h2>
          <p className="text-xs text-slate-400">
            Showcase websites with screenshots, tech stack, demo links, and GitHub repositories.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="neon-button text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Website</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl border border-cyan-400/35 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-white">
              {editingId ? 'Edit Website' : 'Add Website Showcase'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Website Name *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Category</label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="input-futuristic"
              >
                <option value="Completed">Completed</option>
                <option value="Prototype">Prototype</option>
                <option value="Concept">Concept</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Technologies (comma-separated)
              </label>
              <input
                type="text"
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Live Demo URL</label>
              <input
                type="url"
                value={form.demo_url}
                onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">GitHub URL</label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Screenshot (Upload or URL)
              </label>
              <div className="flex flex-wrap gap-3">
                <input
                  type="url"
                  value={form.screenshot_url}
                  onChange={(e) => setForm({ ...form, screenshot_url: e.target.value })}
                  className="input-futuristic flex-1"
                />
                <label className="neon-outline-button cursor-pointer text-xs">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload Screenshot'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-futuristic"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="neon-outline-button text-xs"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="neon-button text-xs">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingId ? 'Save Website' : 'Add Website'}</span>
            </button>
          </div>
        </form>
      )}

      {websites.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No websites in Supabase yet. Add one above or seed starter items from Overview.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {websites.map((site) => (
            <div key={site.id} className="glass-panel flex flex-col justify-between rounded-2xl p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-cyan-400">{site.category}</span>
                  <StatusBadge status={site.status || 'Prototype'} />
                </div>
                <h3 className="mt-2 font-heading text-lg font-bold text-white">{site.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">{site.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(site)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(site)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
