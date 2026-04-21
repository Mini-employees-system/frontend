import { FormEvent, useEffect, useState } from 'react';
import api from '../api/client';
import { Department, Employee, Paginated } from '../api/types';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { useAuth } from '../context/AuthContext';

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  departmentId: number | '';
  hireDate: string;
  salary: number | '';
};

const emptyForm: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  departmentId: '',
  hireDate: '',
  salary: '',
};

export default function EmployeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [data, setData] = useState<Paginated<Employee>>({ items: [], total: 0, page: 1, pageSize: 10 });
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('id');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);

  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDepartments = async () => {
    const res = await api.get<Paginated<Department>>('/departments', { params: { pageSize: 1000 } });
    setDepartments(res.data.items);
  };

  const load = async (opts?: { page?: number; search?: string; sortBy?: string; sortDir?: 'ASC' | 'DESC' }) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<Paginated<Employee>>('/employees', {
        params: {
          page: opts?.page ?? page,
          pageSize: 10,
          search: opts?.search ?? search,
          sortBy: opts?.sortBy ?? sortBy,
          sortDir: opts?.sortDir ?? sortDir,
        },
      });
      setData(res.data);
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
  }, []);

  useEffect(() => {
    load({ page, sortBy, sortDir });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sortBy, sortDir]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    load({ page: 1, search });
  };

  const toggleSort = (key: string) => {
    if (sortBy === key) {
      setSortDir(sortDir === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(key);
      setSortDir('ASC');
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setEditOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      departmentId: emp.departmentId,
      hireDate: emp.hireDate.slice(0, 10),
      salary: Number(emp.salary),
    });
    setFormErrors({});
    setEditOpen(true);
  };

  const validate = () => {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (form.firstName.trim().length < 2) errs.firstName = 'Min 2 chars';
    if (form.lastName.trim().length < 2) errs.lastName = 'Min 2 chars';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.departmentId) errs.departmentId = 'Required';
    if (!form.hireDate) errs.hireDate = 'Required';
    if (form.salary === '' || Number(form.salary) < 0) errs.salary = 'Must be >= 0';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        departmentId: Number(form.departmentId),
        hireDate: form.hireDate,
        salary: Number(form.salary),
      };
      if (editing) {
        await api.patch(`/employees/${editing.id}`, payload);
      } else {
        await api.post('/employees', payload);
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
      await api.delete(`/employees/${deleteId}`);
      setDeleteId(null);
      await load();
    } catch (e: any) {
      setError(e.response?.data?.message ?? 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  };

  const sortIndicator = (key: string) => (sortBy === key ? (sortDir === 'ASC' ? ' ▲' : ' ▼') : '');

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Employees</h3>
          <p className="text-muted" style={{ margin: 0, fontSize: 13 }}>Manage your company staff</p>
        </div>
        <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              className="form-control"
              placeholder="Search name/email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 260 }}
            />
            <button type="submit" className="btn btn-outline">Search</button>
          </form>
          {isAdmin && <button className="btn btn-primary" onClick={openCreate}>+ Add Employee</button>}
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
                  <th onClick={() => toggleSort('id')}>ID{sortIndicator('id')}</th>
                  <th onClick={() => toggleSort('firstName')}>First Name{sortIndicator('firstName')}</th>
                  <th onClick={() => toggleSort('lastName')}>Last Name{sortIndicator('lastName')}</th>
                  <th onClick={() => toggleSort('email')}>Email{sortIndicator('email')}</th>
                  <th>Department</th>
                  <th onClick={() => toggleSort('hireDate')}>Hire Date{sortIndicator('hireDate')}</th>
                  <th onClick={() => toggleSort('salary')}>Salary{sortIndicator('salary')}</th>
                  {isAdmin && <th style={{ width: 160 }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {data.items.map((e) => (
                  <tr key={e.id}>
                    <td>{e.id}</td>
                    <td>{e.firstName}</td>
                    <td>{e.lastName}</td>
                    <td>{e.email}</td>
                    <td><span className="badge">{e.department?.name ?? '-'}</span></td>
                    <td>{new Date(e.hireDate).toLocaleDateString()}</td>
                    <td>${Number(e.salary).toLocaleString()}</td>
                    {isAdmin && (
                      <td>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(e)}>Edit</button>
                        <button className="btn btn-ghost btn-sm text-danger" onClick={() => setDeleteId(e.id)}>Delete</button>
                      </td>
                    )}
                  </tr>
                ))}
                {data.items.length === 0 && (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="text-muted" style={{ textAlign: 'center' }}>
                      No employees found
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
        <Modal title={editing ? 'Edit Employee' : 'Add Employee'} onClose={() => setEditOpen(false)}>
          <form onSubmit={submit}>
            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  className="form-control"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                />
                {formErrors.firstName && <div className="form-error">{formErrors.firstName}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  className="form-control"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                />
                {formErrors.lastName && <div className="form-error">{formErrors.lastName}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {formErrors.email && <div className="form-error">{formErrors.email}</div>}
            </div>

            <div className="grid grid-2">
              <div className="form-group">
                <label className="form-label">Department</label>
                <select
                  className="form-control"
                  value={form.departmentId}
                  onChange={(e) => setForm({ ...form, departmentId: e.target.value ? Number(e.target.value) : '' })}
                >
                  <option value="">Select department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {formErrors.departmentId && <div className="form-error">{formErrors.departmentId}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Hire Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.hireDate}
                  onChange={(e) => setForm({ ...form, hireDate: e.target.value })}
                />
                {formErrors.hireDate && <div className="form-error">{formErrors.hireDate}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Salary</label>
              <input
                type="number"
                step="0.01"
                className="form-control"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value === '' ? '' : Number(e.target.value) })}
              />
              {formErrors.salary && <div className="form-error">{formErrors.salary}</div>}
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
          message="Are you sure you want to delete this employee?"
          onClose={() => setDeleteId(null)}
          onConfirm={confirmDelete}
          loading={deleting}
        />
      )}
    </div>
  );
}
