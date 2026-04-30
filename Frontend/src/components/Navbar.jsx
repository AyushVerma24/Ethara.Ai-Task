import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link to={to} style={{
      fontSize: 14, fontWeight: 500, padding: '6px 12px', borderRadius: 8,
      color: isActive(to) ? '#6366f1' : '#64748b',
      background: isActive(to) ? '#e0e7ff' : 'transparent',
      transition: 'all 0.15s',
    }}>{label}</Link>
  );

  return (
    <nav style={{
      background: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      padding: '0 24px',
      height: 60,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      {/* Logo */}
      <Link to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M9 11l3 3L22 4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <span style={{ fontWeight: 700, fontSize: 18, color: '#0f172a', letterSpacing: '-0.5px' }}>
          TaskFlow
        </span>
      </Link>

      {/* Nav Links */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {navLink('/dashboard', 'Dashboard')}
          {navLink('/projects', 'Projects')}
        </div>
      )}

      {/* Right Side */}
      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', margin: 0 }}>{user.name}</p>
            <p style={{ fontSize: 11, color: '#94a3b8', margin: 0 }}>{user.role}</p>
          </div>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 700, fontSize: 14,
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <button onClick={logout} className="btn btn-ghost" style={{ padding: '7px 14px', fontSize: 13 }}>
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}