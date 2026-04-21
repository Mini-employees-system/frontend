import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';
import { Department, Paginated } from '../api/types';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';

export default function DepartmentsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [data, setData] = useState<Paginated<Department>>({ items: [], total: 0, page: 1, pageSize: 10 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<keyof Department>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formName, setFormName] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async (opts?: { page?: number; search?: string }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Paginated<Department>>('/departments', {
        params: { page: opts?.page ?? page, pageSize: 10, search: opts?.search ?? search },
      });
      setData(res.data);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load({ page, search });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    load({ page: 1, search });
  };

  const toggleSort = (key: keyof Department) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sorted = [...data.items].sort((a, b) => {
    const va = a[sortKey] as any;
    const vb = b[sortKey] as any;
    if (va < vb) return sortDir === 'asc' ? -1 : 1;
    if (va > vb) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const openCreate = () => {
    setEditing(null);
    setFormName('');
    setEditOpen(true);
  };

  const openEdit = (dep: Department) => {
    setEditing(dep);
    setFormName(dep.name);
    setEditOpen(true);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (formName.trim().length < 2) {
      setError('Name must be at least 2 characters');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await api.patch(`/departments/${editing.id}`, { name: formName.trim() });
      } else {
        await api.post('/departments', { name: formName.trim() });
      }
      setEditOpen(false);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/departments/${deleteId}`);
      setDeleteId(null);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Departments</h3>
          <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Manage company departments</p>
        </div>
        <div className="flex gap-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              className="form-control"
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
            <button type="submit" className="btn btn-outline">Search</button>
          </form>
          {isAdmin && (
            <button className="btn btn-primary" onClick={openCreate}>+ Add</button>
          )}
        </div>
      </div>

      {error && <div className="form-error mb-3">{error}</div>}

      {loading ? (
        <div className="loader-center"><span className="spinner" /></div>
      ) : (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th onClick={() => toggleSort('id')}>ID {sortKey === 'id' && (sortDir === 'asc' ? '▲' : '▼')}</th>
                  <th onClick={() => toggleSort('name')}>Name {sortKey === 'name' && (sortDir === 'asc' ? '▲' : '▼')}</th>
                  {isAdmin && <th style={{ width: 160 }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {sorted.map((d) => (
                  <tr key={d.id}>
                    <td>{d.id}</td>
                    <td>{d.name}</td>
                    {isAdmin && (
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(d)}>Edit</button>
                        <button className="btn btn-ghost btn-sm text-danger" onClick={() => setDeleteId(d.id)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
                {sorted.length === 0 && (
                  <tr>
                    <td colSpan={3} className="text-muted" style={{ textAlign: 'center' }}>
                      No departments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onChange={setPage} />
        </>
      )}

      {editOpen && (
        <Modal title={editing ? 'Edit Department' : 'Add Department'} onClose={() => setEditOpen(false)}>
          <form onSubmit={submit}>
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                className="form-control"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                minLength={2}
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setEditOpen(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <span className="spinner" /> : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteId !== null && (
        <ConfirmDialog
          message="Are you sure you want to delete this department?"
          onClose={() => setDeleteId(null)}
          onConfirm={confirmDelete}
          loading={deleting}
        />
      )}
    </div>
  );
}
