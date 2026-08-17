import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Settings, Factory } from 'lucide-react';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <Factory color="var(--accent)" size={28} />
        Manufacturing OS
      </div>
      <nav>
        <NavLink to="/" className={({isActive}) => isActive ? "nav-link active" : "nav-link"} end>
          <LayoutDashboard size={20} />
          Fleet Overview
        </NavLink>
        <NavLink to="/tickets" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <ClipboardList size={20} />
          Maintenance Tickets
        </NavLink>
      </nav>
    </aside>
  )
}
