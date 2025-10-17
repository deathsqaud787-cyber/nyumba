import React from 'react';
import { Page, User } from '../types';
import {
  DashboardIcon,
  PropertiesIcon,
  TenantsIcon,
  PaymentsIcon,
  BroadcastIcon,
  MaintenanceIcon,
  ComplaintsIcon,
  ReportsIcon,
  TaxCalculatorIcon,
  LogoutIcon,
  UserCircleIcon
} from './icons';
import { NyumbaLogo } from './NyumbaLogo';

interface SidebarProps {
  isOpen: boolean;
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  onLogout: () => void;
  user: User;
}

// FIX: Explicitly type `navItems` to ensure `page` is of type `Page` and not inferred as a generic string.
const navItems: { page: Page, icon: React.FC<React.SVGProps<SVGSVGElement>> }[] = [
  { page: 'Dashboard', icon: DashboardIcon },
  { page: 'Properties', icon: PropertiesIcon },
  { page: 'Tenants', icon: TenantsIcon },
  { page: 'Payments', icon: PaymentsIcon },
  { page: 'Broadcasts', icon: BroadcastIcon },
  { page: 'Maintenance', icon: MaintenanceIcon },
  { page: 'Complaints', icon: ComplaintsIcon },
  { page: 'Reports', icon: ReportsIcon },
  { page: 'Tax Calculator', icon: TaxCalculatorIcon },
];

const Sidebar: React.FC<SidebarProps> = ({ isOpen, currentPage, setCurrentPage, onLogout, user }) => {
  return (
    <aside className={`w-64 bg-primary/80 backdrop-blur-lg flex flex-col h-screen border-r border-border-color shadow-2xl shadow-primary/50
                       fixed inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0
                       ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex items-center justify-center h-20 border-b border-border-color">
        <NyumbaLogo className="h-8 w-8 text-accent" />
        <h1 className="text-2xl font-display font-bold text-text-primary ml-3 tracking-wider">Nyumba</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map(({ page, icon: Icon }) => (
          <button
            key={page}
            onClick={() => setCurrentPage(page)}
            className={`w-full flex items-center py-2.5 px-4 rounded-lg transition-all duration-200 text-left ${
              currentPage === page
                ? 'bg-accent text-primary shadow-lg shadow-accent/20'
                : 'text-text-secondary hover:bg-secondary hover:text-text-primary'
            }`}
          >
            <Icon className="h-5 w-5 mr-3" />
            <span className="font-semibold">{page}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-border-color">
          <div className="flex items-center space-x-3 p-2 rounded-lg bg-secondary">
              <UserCircleIcon className="h-9 w-9 text-accent" />
              <div>
                  <p className="font-semibold text-text-primary text-sm">{user.name}</p>
                  <p className="text-xs text-text-secondary">{user.email}</p>
              </div>
          </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center mt-4 py-2.5 px-4 rounded-lg text-text-secondary hover:bg-secondary hover:text-status-red transition-colors duration-200"
        >
          <LogoutIcon className="h-5 w-5 mr-3" />
          <span className="font-semibold">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;