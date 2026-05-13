import React from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import StudentDetail from './components/StudentDetail';

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const navItems = [
    { icon: '👥', label: 'Students', path: '/' },
    { icon: '📚', label: 'Courses', path: '/courses' },
    { icon: '📊', label: 'Reports', path: '/reports' },
    { icon: '📅', label: 'Attendance', path: '/attendance' },
  ];

  const settings = [
    { icon: '⚙️', label: 'Settings', path: '/settings' },
    { icon: '❓', label: 'Help', path: '/help' },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">S</div>
        <div className="brand-text">
          <div className="brand-title">EduManage</div>
          <div className="brand-subtitle">Student Records</div>
        </div>
      </div>

      <div className="nav-section-label">Main</div>
      <ul className="nav-list">
        {navItems.map((item) => (
          <li
            key={item.path}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => item.path === '/' && navigate(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>

      <div className="nav-section-label" style={{ marginTop: 16 }}>
        Account
      </div>
      <ul className="nav-list">
        {settings.map((item) => (
          <li key={item.path} className="nav-item">
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function App() {
  return (
    <div className="app">
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students/:id" element={<StudentDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
