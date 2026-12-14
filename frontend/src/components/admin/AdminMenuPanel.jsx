import { useMemo, useState } from 'react';
import { Coffee, Loader2, Pencil, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { addStarterMenu, deleteProduct } from '../../api/admin';
import { formatCurrency } from '../../utils/cart';
import { AdminItemModal } from './AdminItemModal';

export function AdminMenuPanel({ products, categories, onReload, notify }) {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [seeding, setSeeding] = useState(false);

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      `${product.name} ${product.description ?? ''} ${product.categoryName ?? ''}`
        .toLowerCase()
        .includes(term),
    );
  }, [products, query]);

  const openAdd = () => {
    if (categories.length === 0) {
      notify('Create a category first, then add menu items.');
      return;
    }
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setModalOpen(true);
  };

  const remove = async (product) => {
    if (!window.confirm(`Delete “${product.name}” from the menu?`)) return;
    setDeletingId(product.id);
    try {
      await deleteProduct(product.id);
      notify(`Deleted ${product.name}`);
      onReload();
    } catch (err) {
      notify(err.message || 'Could not delete that item.');
    } finally {
      setDeletingId(null);
    }
  };

  const seedMenu = async () => {
    setSeeding(true);
    try {
      const result = await addStarterMenu();
      const added = result?.itemsAdded ?? 0;
      const updated = result?.itemsUpdated ?? 0;
      notify(
        added || updated
          ? `Starter menu: ${added} added, ${updated} updated`
          : 'Starter menu is already complete',
      );
      onReload();
    } catch (err) {
      notify(err.message || 'Could not add the starter menu.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <label htmlFor="admin-menu-search" className="sr-only">
            Search menu items
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted"
            strokeWidth={1.75}
          />
          <input
            id="admin-menu-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search menu items…"
            className="h-9 w-full rounded-full border border-line bg-canvas/60 pr-3 pl-8 text-xs text-ink placeholder:text-muted/80 focus:border-accent/70 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={seedMenu}
            disabled={seeding}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-elevated disabled:opacity-60 cursor-pointer"
          >
            {seeding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
            )}
            Add starter menu
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="shadow-glow inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
            Add item
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line/80 bg-surface/60">
        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border border-line bg-canvas/50">
              <Coffee className="h-5 w-5 text-accent" strokeWidth={1.5} />
            </span>
            <p className="mt-1 font-display text-xl text-ink">
              {products.length ? 'No items match that search' : 'The menu is empty'}
            </p>
            <p className="max-w-sm text-sm text-muted">
              {products.length
                ? 'Try a different name or category.'
                : 'Add the starter menu or create your first item.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-4 py-3 font-medium">Photo</th>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((product) => (
                  <tr key={product.id} className="text-ink transition-colors hover:bg-elevated/25">
                    <td className="w-[76px] px-4 py-3">
                      <div className="grid h-12 w-12 place-items-center overflow-hidden rounded-md border border-line bg-canvas">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <Coffee className="h-4 w-4 text-muted" strokeWidth={1.5} />
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{product.name}</p>
                      {product.description && (
                        <p className="mt-0.5 line-clamp-1 max-w-[360px] text-xs text-muted">
                          {product.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">{product.categoryName ?? '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">
                      {formatCurrency(Number(product.price || 0))}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-[11px] font-medium text-ink transition-colors hover:bg-elevated cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" strokeWidth={1.8} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(product)}
                          disabled={deletingId === product.id}
                          aria-label={`Delete ${product.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-accent/35 px-2.5 py-1.5 text-[11px] font-medium text-accent transition-colors hover:bg-accent hover:text-canvas-deep disabled:opacity-50 cursor-pointer"
                        >
                          {deletingId === product.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" strokeWidth={1.8} />
                          )}
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminItemModal
        open={modalOpen}
        product={editing}
        categories={categories}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSaved={() => {
          setModalOpen(false);
          setEditing(null);
          onReload();
        }}
        notify={notify}
      />
    </section>
  );
}
