import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="logo">E</div>
          <span>empadmin</span>
        </div>

        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">
            <Icon name="home" />
          </span>
          Dashboard
        </NavLink>

        <div className="nav-section-title">Management</div>

        <NavLink to="/employees" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">
            <Icon name="users" />
          </span>
          Employees
        </NavLink>

        <NavLink to="/departments" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <span className="nav-icon">
            <Icon name="grid" />
          </span>
          Departments
        </NavLink>
      </aside>

      <div className="main">
        <div className="topbar">
          <div className="search">
            <Icon name="search" />
            <input placeholder="Search..." />
          </div>
          <div className="topbar-actions">
            <span className="text-muted">
              {user?.username} <span className="badge">{user?.role}</span>
            </span>
            <button className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
            <div className="avatar">{user?.username?.[0]?.toUpperCase() ?? 'U'}</div>
          </div>
        </div>

        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1V11z',
    users:
      'M16 11a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm-8 0a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.67 0-8 1.34-8 4v3h10v-3a5.16 5.16 0 0 1 2.84-4.47A13.9 13.9 0 0 0 8 13zm8 0a5.92 5.92 0 0 0-2 .37A5.47 5.47 0 0 1 18 17v3h6v-3c0-2.66-5.33-4-8-4z',
    grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
    search:
      'M21 20l-5.2-5.2a7.5 7.5 0 1 0-1.4 1.4L20 21zM4 10a6 6 0 1 1 6 6 6 6 0 0 1-6-6z',
  };
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d={paths[name] ?? ''} />
    </svg>
  );
}
