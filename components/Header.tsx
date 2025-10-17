import React from 'react';
import { Page, User } from '../types';
import { UserCircleIcon, MenuIcon } from './icons';

interface HeaderProps {
  currentPage: Page;
  user: User | null;
  onToggleSidebar: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, user, onToggleSidebar }) => {

  return (
    <header className="p-4 flex justify-between items-center border-b border-border-color flex-shrink-0">
      <div className="flex items-center space-x-4">
        <button onClick={onToggleSidebar} className="text-text-secondary hover:text-text-primary md:hidden">
            <MenuIcon className="h-6 w-6" />
        </button>
        <h2 className="text-xl md:text-2xl font-display font-semibold text-text-primary tracking-wide">{currentPage}</h2>
      </div>
      {user && (
          <div className="flex items-center space-x-3">
              <span className="text-text-secondary hidden sm:inline">Welcome, <span className="font-semibold text-text-primary">{user.name}</span></span>
              <UserCircleIcon className="h-8 w-8 text-accent" />
          </div>
      )}
    </header>
  );
};

export default Header;