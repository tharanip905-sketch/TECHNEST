import { useState } from 'react';
import { Plus, Pencil, Trash2, Upload, Loader2, X } from 'lucide-react';
import {
  createPoster,
  updatePoster,
  deletePoster,
  uploadMediaFile,
} from '../../services/dataService';

const EMPTY_POSTER = {
  title: '',
  description: '',
  category: 'Brand Campaign',
  image_url: '',
  downloadable: false,
};

export default function AdminPostersTab({ posters, onRefresh, onNotify }) {
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_POSTER);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_POSTER);
    setFormOpen(true);
  };

  const openEdit = (poster) => {
    setEditingId(poster.id);
    setForm({
      title: poster.title || '',
      description: poster.description || '',
      category: poster.category || 'Brand Campaign',
      image_url: poster.image_url || '',
      downloadable: Boolean(poster.downloadable),
    });
    setFormOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const publicUrl = await uploadMediaFile(file, 'posters');
      setForm((prev) => ({ ...prev, image_url: publicUrl }));
      onNotify('success', 'Poster artwork uploaded.');
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updatePoster(editingId, form);
        onNotify('success', 'Poster updated.');
      } else {
        await createPoster(form);
        onNotify('success', 'Poster uploaded and published.');
      }
      setFormOpen(false);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (poster) => {
    if (!window.confirm(`Delete poster "${poster.title}"?`)) return;
    try {
      await deletePoster(poster.id);
      onNotify('success', `Deleted "${poster.title}".`);
      await onRefresh();
    } catch (err) {
      onNotify('error', err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white">Manage Posters & Designs</h2>
          <p className="text-xs text-slate-400">
            Upload poster artwork, organize categories, and control download permissions.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="neon-button text-xs">
          <Plus className="h-4 w-4" />
          <span>Upload Poster</span>
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-panel rounded-2xl border border-cyan-400/35 p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-heading text-lg font-bold text-white">
              {editingId ? 'Edit Poster' : 'Upload New Poster'}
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
              <label className="mb-1 block text-xs font-semibold text-slate-300">Poster Title *</label>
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
                placeholder="Brand Campaign, Tech Event, Product Launch..."
                className="input-futuristic"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                Poster Artwork (Upload or URL) *
              </label>
              <div className="flex flex-wrap gap-3">
                <input
                  type="url"
                  required
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  placeholder="https://... or click Upload Image"
                  className="input-futuristic flex-1"
                />
                <label className="neon-outline-button cursor-pointer text-xs">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-300">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="input-futuristic"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={form.downloadable}
                  onChange={(e) => setForm({ ...form, downloadable: e.target.checked })}
                  className="rounded border-cyan-500/40 bg-slate-950 text-cyan-400"
                />
                <span>Allow visitors to download full-size image</span>
              </label>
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
              <span>{editingId ? 'Save Poster' : 'Publish Poster'}</span>
            </button>
          </div>
        </form>
      )}

      {posters.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
          No posters uploaded to Supabase yet. Click "Upload Poster" to publish your first design.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posters.map((poster) => (
            <div key={poster.id} className="glass-panel flex flex-col justify-between overflow-hidden rounded-2xl">
              {poster.image_url && (
                <img
                  src={poster.image_url}
                  alt={poster.title}
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="font-mono text-[11px] text-cyan-400">{poster.category}</span>
                  <h3 className="mt-1 font-heading text-base font-bold text-white">
                    {poster.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">{poster.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(poster)}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs text-cyan-200 hover:bg-cyan-500/20"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(poster)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
