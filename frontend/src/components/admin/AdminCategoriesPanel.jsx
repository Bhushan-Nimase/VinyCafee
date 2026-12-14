import { useState } from 'react';
import { Check, Loader2, Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import { addCategory, deleteCategory, renameCategory } from '../../api/admin';

const INPUT =
  'h-10 w-full rounded-xl border border-line bg-canvas/60 px-3.5 text-sm text-ink placeholder:text-muted/70 focus:border-accent/70 focus:outline-none';

export function AdminCategoriesPanel({ categories, onReload, notify }) {
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [busyId, setBusyId] = useState(null);

  const add = async (event) => {
    event.preventDefault();
    const name = newName.trim();
    if (name.length < 2) {
      notify('Category names need at least 2 characters.');
      return;
    }

    setAdding(true);
    try {
      await addCategory(name);
      setNewName('');
      notify(`Added category “${name}”`);
      onReload();
    } catch (err) {
      notify(err.message || 'Could not add that category.');
    } finally {
      setAdding(false);
    }
  };

  const saveRename = async (category) => {
    const name = editName.trim();
    if (name === category.name) {
      setEditingId(null);
      return;
    }
    if (name.length < 2) {
      notify('Category names need at least 2 characters.');
      return;
    }

    setBusyId(category.id);
    try {
      await renameCategory(category.id, name);
      setEditingId(null);
      notify('Category renamed');
      onReload();
    } catch (err) {
      notify(err.message || 'Could not rename that category.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (category) => {
    if (!window.confirm(`Delete category “${category.name}”?`)) return;
    setBusyId(category.id);
    try {
      await deleteCategory(category.id);
      notify('Category deleted');
      onReload();
    } catch (err) {
      notify(err.message || 'Could not delete that category.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section>
      <form onSubmit={add} className="mb-3 flex flex-wrap items-center gap-2">
        <input
          type="text"
          maxLength={50}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New category (e.g. Cold Brew & Pour-Over)"
          aria-label="New category name"
          className={`${INPUT} max-w-md flex-1`}
        />
        <button
          type="submit"
          disabled={adding}
          className="shadow-glow inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-accent px-4 text-xs font-semibold text-canvas-deep transition-colors hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
        >
          {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />}
          Add category
        </button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/60">
        {categories.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-canvas/50">
              <Tags className="h-5 w-5 text-accent" strokeWidth={1.5} />
            </span>
            <p className="mt-1 font-display text-xl text-ink">No categories yet</p>
            <p className="text-sm text-muted">Add one above before creating menu items.</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {categories.map((category) => {
                const editing = editingId === category.id;
                const busy = busyId === category.id;
                return (
                  <tr key={category.id} className="text-ink transition-colors hover:bg-elevated/25">
                    <td className="px-4 py-3">
                      {editing ? (
                        <input
                          type="text"
                          maxLength={50}
                          value={editName}
                          onChange={(event) => setEditName(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') saveRename(category);
                            if (event.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className={`${INPUT} h-9 max-w-xs`}
                          aria-label={`Rename ${category.name}`}
                        />
                      ) : (
                        <span className="font-medium">{category.name}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">{category.productCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        {editing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => saveRename(category)}
                              disabled={busy}
                              className="inline-flex items-center gap-1 rounded-full border border-accent/40 px-2 py-1.5 text-[11px] font-medium text-accent hover:bg-accent hover:text-canvas-deep disabled:opacity-50 cursor-pointer"
                            >
                              {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              disabled={busy}
                              className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1.5 text-[11px] font-medium text-muted hover:text-ink disabled:opacity-50 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(category.id);
                                setEditName(category.name);
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1.5 text-[11px] font-medium text-ink hover:bg-elevated cursor-pointer"
                            >
                              <Pencil className="h-3 w-3" strokeWidth={1.8} />
                              Rename
                            </button>
                            <button
                              type="button"
                              onClick={() => remove(category)}
                              disabled={busy}
                              aria-label={`Delete ${category.name}`}
                              className="inline-flex items-center gap-1 rounded-full border border-accent/35 px-2 py-1.5 text-[11px] font-medium text-accent hover:bg-accent hover:text-canvas-deep disabled:opacity-50 cursor-pointer"
                            >
                              {busy ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" strokeWidth={1.8} />
                              )}
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
