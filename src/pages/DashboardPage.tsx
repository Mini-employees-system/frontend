import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import api from '../api/client';

type Overview = {
  totalEmployees: number;
  totalDepartments: number;
  departmentDistribution: { departmentId: number; name: string; count: number }[];
  recentHires: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    hireDate: string;
    department: { name: string };
  }[];
};

const COLORS = ['#696cff', '#03c3ec', '#71dd37', '#ffab00', '#ff3e1d', '#8a8dff'];

export default function DashboardPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<Overview>('/dashboard/overview')
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loader-center"><span className="spinner" /></div>;
  if (!data) return null;

  const totalSalary = 0;

  return (
    <div className="grid" style={{ gap: 20 }}>
      {/* Welcome card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #f0f1ff, #fff)' }}>
        <div className="flex justify-between items-center" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>Congratulations Admin! 🎉</h2>
            <p className="text-muted mt-2">
              You are managing <b>{data.totalEmployees}</b> employees across{' '}
              <b>{data.totalDepartments}</b> departments.
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4">
        <StatCard label="Total Employees" value={data.totalEmployees} icon="users" color="primary" />
        <StatCard label="Departments" value={data.totalDepartments} icon="grid" color="info" />
        <StatCard label="Recent Hires" value={data.recentHires.length} icon="plus" color="success" />
        <StatCard label="Avg / Dept" value={data.totalDepartments ? Math.round(data.totalEmployees / data.totalDepartments) : 0} icon="chart" color="warning" />
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Department Distribution</h3>
          </div>
          {data.departmentDistribution.length === 0 ? (
            <p className="text-muted">No data yet.</p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={data.departmentDistribution}>
                  <XAxis dataKey="name" stroke="#a1acb8" fontSize={12} />
                  <YAxis stroke="#a1acb8" fontSize={12} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#696cff" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Share by Department</h3>
          </div>
          {data.departmentDistribution.length === 0 ? (
            <p className="text-muted">No data yet.</p>
          ) : (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.departmentDistribution}
                    dataKey="count"
                    nameKey="name"
                    outerRadius={90}
                    innerRadius={50}
                  >
                    {data.departmentDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Recent Hires</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Hire Date</th>
              </tr>
            </thead>
            <tbody>
              {data.recentHires.map((e) => (
                <tr key={e.id}>
                  <td>{e.firstName} {e.lastName}</td>
                  <td>{e.email}</td>
                  <td>{e.department?.name}</td>
                  <td>{new Date(e.hireDate).toLocaleDateString()}</td>
                </tr>
              ))}
              {data.recentHires.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-muted" style={{ textAlign: 'center' }}>
                    No hires yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: number; icon: string; color: string }) {
  const emoji: Record<string, string> = { users: '👥', grid: '🏢', plus: '✨', chart: '📈' };
  return (
    <div className="card">
      <div className="stat">
        <div className={`stat-icon ${color}`}>{emoji[icon]}</div>
        <div>
          <div className="stat-label">{label}</div>
          <div className="stat-value">{value}</div>
        </div>
      </div>
    </div>
  );
}
