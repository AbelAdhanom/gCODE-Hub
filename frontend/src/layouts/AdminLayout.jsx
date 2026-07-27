import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar';
import Topbar from '../components/admin/Topbar';
import Breadcrumb from '../components/admin/Breadcrumb';
import { classNames } from '../utils/helpers';

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className={classNames('admin-shell', collapsed && 'admin-shell--collapsed')}>
      <div
        className={classNames('admin-shell__overlay', mobileOpen && 'admin-shell__overlay--visible')}
        onClick={() => setMobileOpen(false)}
      />

      <div className={classNames('admin-shell__sidebar-slot', mobileOpen && 'admin-shell__sidebar-slot--open')}>
        <Sidebar collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="admin-shell__body">
        <Topbar
          onToggleSidebar={() => {
            setCollapsed((value) => !value);
            setMobileOpen((value) => !value);
          }}
        />

        <div className="admin-shell__content">
          <Breadcrumb />
          <div className="admin-shell__page">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
