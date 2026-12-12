import { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Loader2, X } from 'lucide-react';
import {
  createProject,
  updateProject,
  deleteProject,
  uploadMediaFile,
} from '../../services/dataService';
import StatusBadge from '../StatusBadge';

const EMPTY_FORM = {
  title: '',
  slug: '',
  short_description: '',
  full_description: '',
  category: 'Web Platforms',
  status: 'Prototype',
  technologiesText: '',
  thumbnail_url: '',
  demo_url: '',
  github_url: '',
  featured: false,
  sort_order: 100,
};

export default function AdminProjectsTab({ projects, onRefresh, onNotify }) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (project) => {
    setEditingId(project.id);
    setForm({
      title: project.title || '',
      slug: project.slug || '',
      short_description: project.short_description || '',
      full_description: project.full_description || '',
      category: project.category || 'Web Platforms',
      status: project.status || 'Prototype',
      technologiesText: Array.isArray(project.technologies) ? project.technologies.join(', ') : '',
      thumbnail_url: project.thumbnail_url || '',
      demo_url: project.demo_url || '',
      github_url: project.github_url || '',
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? 100,
    });
    setFormOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const publicUrl = await uploadMediaFile(file, 'projects');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
      onNotify('success', 'Project thumbnail uploaded.');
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
        await updateProject(editingId, { ...form, technologies });
        onNotify('success', 'Project updated successfully.');
      } else {
        await createProject({ ...form, technologies });
        onNotify('success', 'New project added.');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project) => {
    if (!window.confirm(`Delete project "${project.title}"? This action cannot be undone.`)) {
      return;
    }
    try {
      await deleteProject(project.id);
      onNotify('success', `Deleted "${project.title}".`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Manage Projects</h2>
          <p className="text-xs text-slate-400">
            Add, edit, upload thumbnails, update stages, and attach verified links.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="neon-button text-xs">
          <Plus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl border border-cyan-400/35 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-white">
              {editingId ? 'Edit Project' : 'Create New Project'}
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
              <label className="mb-1 block text-xs font-semibold text-slate-300">Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Category *</label>
              <input
                type="text"
                required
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
                <option value="Demo Project">Demo Project</option>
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
                placeholder="React, Tailwind CSS, Supabase"
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">Live Demo URL</label>
              <input
                type="url"
                value={form.demo_url}
                onChange={(e) => setForm({ ...form, demo_url: e.target.value })}
                placeholder="https://..."
                className="input-futuristic"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">GitHub URL</label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm({ ...form, github_url: e.target.value })}
                placeholder="https://github.com/..."
                className="input-futuristic"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Thumbnail Image (Upload or URL)
              </label>
              <div className="flex flex-wrap gap-3">
                <input
                  type="url"
                  value={form.thumbnail_url}
                  onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  placeholder="https://... or upload below"
                  className="input-futuristic flex-1"
                />
                <label className="neon-outline-button cursor-pointer text-xs">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Short Description *
              </label>
              <textarea
                rows={2}
                required
                value={form.short_description}
                onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Full Description
              </label>
              <textarea
                rows={3}
                value={form.full_description}
                onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div className="flex items-center gap-6 sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-cyan-500/40 bg-slate-950 text-cyan-400"
                />
                <span>Feature on Homepage</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Sort Order:</span>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                  className="input-futuristic w-24 py-1.5 text-xs"
                />
              </div>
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
              <span>{editingId ? 'Save Changes' : 'Create Project'}</span>
            </button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No projects in Supabase yet. Click "Add Project" or use "Import 13 Starter Projects" on
          the Overview tab.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <div
              key={project.id}
              className="glass-panel flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-cyan-400">{project.category}</span>
                  <StatusBadge status={project.status} />
                </div>
                <h3 className="mt-2 font-heading text-lg font-bold text-white">
                  {project.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-slate-400">
                  {project.short_description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/20"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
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
