import React, { useContext } from 'react';
import { AppContext } from '../App';
import {
  LayoutDashboard, Wind, Droplets, FileText,
  Sprout, Menu, Leaf, X
} from 'lucide-react';

const navItems = [
  { key: 'dashboard',   label: 'Dashboard',     icon: LayoutDashboard },
  { key: 'ventilation', label: 'Ventilation',   icon: Wind },
  { key: 'pumps',       label: 'Pumps & Dosing',icon: Droplets },
  { key: 'logs',        label: 'Activity Logs', icon: FileText },
  { key: 'crops',       label: 'Crop Manager',  icon: Sprout }
];

export default function Sidebar() {
  const {
    sidebarCollapsed, setSidebarCollapsed,
    mobileSidebar, setMobileSidebar,
    activePage, setActivePage, logs
  } = useContext(AppContext);

  const alertCount = (logs || []).filter(l => l.type === 'alert' || l.type === 'error').length;

  return (
    <>
      {mobileSidebar && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileSidebar(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 99
          }}
        />
      )}

      <aside className={
        'sidebar ' +
        (sidebarCollapsed ? 'collapsed ' : '') +
        (mobileSidebar ? 'mobile-open' : '')
      }>
        <div className="sidebar-header">
          {!sidebarCollapsed && (
            <div className="logo">
              <div className="logo-icon"><Leaf size={20} /></div>
              <div className="logo-text">
                <h1>HydroGrow</h1>
                <span>Pro Dashboard</span>
              </div>
            </div>
          )}

          {sidebarCollapsed && (
            <div className="logo-collapsed">
              <div className="logo-icon"><Leaf size={20} /></div>
            </div>
          )}

          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand' : 'Collapse'}
          >
            <Menu size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {!sidebarCollapsed && <span className="nav-label">MONITORING</span>}
          {navItems.map(item => (
            <button
              key={item.key}
              className={'nav-item ' + (activePage === item.key ? 'active' : '')}
              onClick={() => {
                setActivePage(item.key);
                setMobileSidebar(false);
              }}
              title={sidebarCollapsed ? item.label : ''}
            >
              <span className="nav-icon"><item.icon size={18} /></span>
              {!sidebarCollapsed && <span className="sidebar-text">{item.label}</span>}
              {!sidebarCollapsed && item.key === 'logs' && alertCount > 0 && (
                <span className="nav-badge">{alertCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="system-status">
            <div className="status-dot" />
            {!sidebarCollapsed && <span className="sidebar-text">System Online</span>}
          </div>
          {!sidebarCollapsed && (
            <div className="system-info-text">Uptime: 14d 6h 32m</div>
          )}
        </div>
      </aside>
    </>
  );
}
