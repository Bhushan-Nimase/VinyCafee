import { useEffect, useMemo, useState } from 'react';
import { Coffee, ImagePlus, Loader2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { saveProduct } from '../../api/admin';

const INPUT =
  'h-10 w-full rounded-xl border border-line bg-canvas/60 px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = /^image\/(jpeg|png|webp)$/i;

export function AdminItemModal({ open, product, categories, onClose, onSaved, notify }) {
  const [form, setForm] = useState({ name: '', description: '', price: '', categoryId: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const editing = Boolean(product);

  useEffect(() => {
    if (!open) return;
    setForm({
      name: product?.name ?? '',
      description: product?.description ?? '',
      price: product ? String(product.price) : '',
      categoryId: String(product?.categoryId ?? categories[0]?.id ?? ''),
    });
    setFile(null);
    setPreview(product?.imageUrl ?? '');
    setError('');
    setSaving(false);
  }, [open, product, categories]);

  useEffect(() => {
    if (!file) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, saving, onClose]);

  const canSave = useMemo(() => categories.length > 0, [categories.length]);

  if (!open) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const name = form.name.trim();
    const price = Number(form.price);
    const categoryId = Number(form.categoryId);

    if (name.length < 2) return setError('Give the item a name (at least 2 characters).');
    if (!(price > 0)) return setError('Enter a price greater than zero.');
    if (!categoryId) return setError('Pick a category.');
    if (file) {
      if (!ALLOWED_TYPES.test(file.type)) return setError('Use a JPG, PNG or WebP image.');
      if (file.size > MAX_IMAGE_BYTES) return setError('The photo must be under 2 MB.');
    }

    const body = new FormData();
    body.append('Name', name);
    body.append('Description', form.description.trim());
    body.append('Price', String(price));
    body.append('CategoryId', String(categoryId));
    if (file) body.append('Image', file);

    setSaving(true);
    try {
      await saveProduct(product?.id, body);
      notify(editing ? 'Menu item updated' : 'Menu item added');
      onSaved();
    } catch (err) {
      setError(err.message || 'Could not save that item.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-canvas-deep/85 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-item-title"
      data-admin-nested-modal="true"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <motion.form
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        onSubmit={handleSubmit}
        noValidate
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[1.75rem] border border-ink/10 bg-surface p-6 shadow-[0_50px_120px_-40px_rgba(0,0,0,0.95)]"
      >
        <div className="flex items-center justify-between border-b border-line pb-4">
          <h2 id="admin-item-title" className="font-display text-2xl font-medium text-ink">
            {editing ? 'Edit menu item' : 'Add menu item'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close item editor"
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-canvas/60 text-ink hover:bg-elevated disabled:opacity-50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!canSave && (
          <p className="mt-4 rounded-md border border-accent/40 bg-elevated px-3 py-2 text-xs text-accent">
            Create a category first, then add menu items to it.
          </p>
        )}

        <div className="mt-4 space-y-4">
          <Field label="Item name" htmlFor="admin-item-name">
            <input
              id="admin-item-name"
              type="text"
              maxLength={100}
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="Forest Cortado"
              className={INPUT}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" htmlFor="admin-item-category">
              <select
                id="admin-item-category"
                value={form.categoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, categoryId: event.target.value }))}
                className={INPUT}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Price (USD)" htmlFor="admin-item-price">
              <input
                id="admin-item-price"
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) => setForm((prev) => ({ ...prev, price: event.target.value }))}
                placeholder="4.75"
                className={INPUT}
              />
            </Field>
          </div>

          <Field label="Description" htmlFor="admin-item-description">
            <textarea
              id="admin-item-description"
              rows={3}
              maxLength={500}
              value={form.description}
              onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
              placeholder="Tasting note or short description"
              className="w-full rounded-xl border border-line bg-canvas/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
          </Field>

          <Field label="Photo (JPG, PNG or WebP, max 2 MB)" htmlFor="admin-item-image">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-canvas/60">
                {preview ? (
                  <img src={preview} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Coffee className="h-5 w-5 text-muted" strokeWidth={1.5} />
                )}
              </div>
              <label
                htmlFor="admin-item-image"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-canvas/60 px-3.5 py-2 text-xs font-medium text-ink hover:bg-elevated"
              >
                <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.8} />
                {file ? 'Change photo' : 'Choose photo'}
              </label>
              <input
                id="admin-item-image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </div>
          </Field>

          {error && (
            <p role="alert" className="rounded-md border border-accent/40 bg-elevated px-3 py-2 text-xs text-accent">
              {error}
            </p>
          )}
        </div>

        <div className="mt-6 flex items-center justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-full border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || !canSave}
            className="inline-flex items-center gap-2 shadow-glow rounded-full bg-accent px-4 py-2 text-xs font-semibold text-canvas-deep hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editing ? 'Save changes' : 'Add item'}
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}
