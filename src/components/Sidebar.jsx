import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getVisibleMenuItems, getRoleDisplayName, getRoleColor, ROLES } from '../utils/rolePermissions';
import { useAuth } from '../hooks/useAuth';

function NavItem({ icon, label, active, onClick, collapsed, badge }) {
  return (
    <button 
      className={`nav-item ${active ? 'active' : ''}`} 
      onClick={onClick}
      title={collapsed ? label : ''}
    >
      <span className="nav-item-icon">{icon}</span>
      {!collapsed && (
        <>
          <span className="nav-item-label">{label}</span>
          {badge && <span className="nav-item-badge">{badge}</span>}
        </>
      )}
      {active && <div className="nav-item-indicator" />}
    </button>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const { user, role, checkPermission } = useAuth();
  const [roleLocal, setRoleLocal] = useState(role);
  
  const visibleMenuItems = getVisibleMenuItems(role);

  useEffect(() => {
    setRoleLocal(role);
  }, [role]);

  useEffect(() => {
    function onClick(e){
      if(profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  function updateRole(r){
    localStorage.setItem('currentRole', r);
    setRoleLocal(r);
    window.dispatchEvent(new CustomEvent('role-updated', { detail: r }));
  }

  function doLogout(){
    localStorage.removeItem('currentRole');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('isAuthenticated');
    setUser({ name: 'Guest', email: '' });
    setRoleLocal('employee');
    window.dispatchEvent(new Event('logout'));
    navigate('/login');
  }

  function isActive(path) {
    return location && location.pathname === path;
  }

  function go(path, opts) {
    if (opts) navigate(path, opts);
    else navigate(path);
  }

  return (
    <aside className={`enhanced-sidebar ${collapsed ? 'collapsed' : ''}`} style={{position: 'fixed', top: 0, left: 0, height: '100vh', overflowY: 'hidden'}}>
      <div className="sidebar-header">
        <div className="brand-section">
          <div className="brand-logo">
            <div className="logo-icon">🏢</div>
            {!collapsed && <span className="brand-text">TravelAdmin</span>}
          </div>
          <button type="button" className="collapse-btn" onClick={() => setCollapsed(s => !s)} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            {collapsed ? '→' : '←'}
          </button>
        </div>
      </div>

      <div className="profile-section">
        <div className="profile-card" onClick={() => setProfileOpen(s => !s)}>
          <div className="profile-avatar">
            <span>{user?.name?.charAt(0).toUpperCase() || 'A'}</span>
            <div className="status-indicator"></div>
          </div>
          {!collapsed && (
            <div className="profile-info">
              <div className="profile-name">{user?.name || 'Admin User'}</div>
              <div className={`profile-role px-2 py-1 rounded text-xs ${getRoleColor(role)}`}>{getRoleDisplayName(role)}</div>
            </div>
          )}
          {!collapsed && <div className="profile-arrow">{profileOpen ? '▲' : '▼'}</div>}
        </div>

        {profileOpen && !collapsed && (
          <div className="profile-dropdown">
            <div className="profile-menu-item" onClick={() => { setProfileOpen(false); go('/profile'); }}>
              <span className="menu-icon">👤</span>
              <span>Profile</span>
            </div>
            <div className="profile-menu-item" onClick={() => { setProfileOpen(false); go('/settings'); }}>
              <span className="menu-icon">⚙️</span>
              <span>Settings</span>
            </div>
            <div className="role-selector">
              <label>Role:</label>
              <select value={roleLocal} onChange={e => updateRole(e.target.value)}>
                <option value={ROLES.EMPLOYEE}>Employee</option>
                <option value={ROLES.MANAGER}>Manager</option>
                <option value={ROLES.FINANCE}>Finance</option>
                <option value={ROLES.ADMIN}>Administrator</option>
              </select>
            </div>
            <div className="profile-menu-item logout" onClick={doLogout}>
              <span className="menu-icon">🚪</span>
              <span>Logout</span>
            </div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">{!collapsed && 'Navigation'}</div>
          {visibleMenuItems.map(item => (
            <NavItem 
              key={item.path}
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
              active={isActive(item.path)} 
              onClick={() => go(item.path)} 
              collapsed={collapsed} 
            />
          ))}
        </div>
      </nav>
    </aside>
  );
}