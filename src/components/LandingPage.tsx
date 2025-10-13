import React, { useState } from 'react';

interface LandingPageProps {
  onUserLogin: () => void;
  onAdminLogin: () => void;
}

// Roster Logo Component (reusing from App.tsx)
const RosterLogo = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Calendar base */}
    <rect x="6" y="8" width="36" height="32" rx="3" stroke="currentColor" strokeWidth="2" fill="none"/>
    
    {/* Calendar header */}
    <rect x="6" y="8" width="36" height="8" rx="3" fill="currentColor" fillOpacity="0.1"/>
    
    {/* Calendar rings */}
    <circle cx="15" cy="4" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    <circle cx="33" cy="4" r="2" stroke="currentColor" strokeWidth="2" fill="none"/>
    
    {/* Calendar grid lines */}
    <line x1="14" y1="20" x2="34" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="26" x2="34" y2="26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="14" y1="32" x2="34" y2="32" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    
    {/* Schedule indicators */}
    <circle cx="17" cy="23" r="1.5" fill="#10B981"/>
    <circle cx="24" cy="23" r="1.5" fill="#F59E0B"/>
    <circle cx="31" cy="23" r="1.5" fill="#EF4444"/>
    
    <circle cx="20" cy="29" r="1.5" fill="#10B981"/>
    <circle cx="27" cy="29" r="1.5" fill="#10B981"/>
    
    <circle cx="17" cy="35" r="1.5" fill="#F59E0B"/>
    <circle cx="31" cy="35" r="1.5" fill="#10B981"/>
    
    {/* Clock overlay for time management */}
    <circle cx="35" cy="35" r="8" fill="currentColor" fillOpacity="0.9"/>
    <circle cx="35" cy="35" r="6" fill="none" stroke="white" strokeWidth="1"/>
    
    {/* Clock hands */}
    <line x1="35" y1="35" x2="35" y2="31" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
    <line x1="35" y1="35" x2="38" y2="35" stroke="white" strokeWidth="1" strokeLinecap="round"/>
    <circle cx="35" cy="35" r="1" fill="white"/>
  </svg>
);

// User Icon
const UserIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clipRule="evenodd" />
  </svg>
);

// Admin Shield Icon
const ShieldIcon = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
  </svg>
);

const LandingPage: React.FC<LandingPageProps> = ({ onUserLogin, onAdminLogin }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Top Navigation Bar */}
      <header className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            {/* Logo Section */}
            <div className="flex items-center space-x-3 flex-shrink-0">
              <RosterLogo className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                  Roster Management
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Shift Management System
                </p>
              </div>
            </div>

            {/* Right Side - Login Buttons */}
            <div className="ml-auto flex items-center space-x-3 sm:space-x-4 flex-shrink-0">
              {/* Mobile Menu Toggle */}
              <button
                className="lg:hidden p-2 rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label="Toggle navigation menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>

              {/* User Login Button */}
              <button
                onClick={onUserLogin}
                className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-sm hover:shadow-md"
              >
                <UserIcon className="w-4 h-4" />
                <span className="hidden sm:inline">User Login</span>
                <span className="sm:hidden">Login</span>
              </button>

              {/* Admin Login Button */}
              <button
                onClick={onAdminLogin}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors duration-200 shadow-sm hover:shadow-md"
              >
                <ShieldIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Admin Login</span>
                <span className="sm:hidden">Admin</span>
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="lg:hidden border-t border-slate-200 dark:border-slate-700 py-4">
              <div className="flex flex-col space-y-3">
                <button
                  onClick={onUserLogin}
                  className="flex items-center justify-center space-x-2 w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  <UserIcon className="w-4 h-4" />
                  <span>User Login</span>
                </button>
                <button
                  onClick={onAdminLogin}
                  className="flex items-center justify-center space-x-2 w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors duration-200"
                >
                  <ShieldIcon className="w-4 h-4" />
                  <span>Admin Login</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Content */}
          <div className="mb-12">
            <div className="flex items-center justify-center mb-6">
              <RosterLogo className="w-20 h-20 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-6">
              Welcome to
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                {' '}Roster Management
              </span>
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              Streamline your shift scheduling with intelligent marketplace management, 
              real-time notifications, and comprehensive attendance tracking.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Smart Scheduling
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Intelligent shift marketplace with conflict detection and automated emergency coverage.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600 dark:text-green-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.0 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                Real-time Notifications
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Multi-channel notifications via email and SMS with customizable preferences.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ShieldIcon className="w-6 h-6 text-purple-600 dark:text-purple-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                User Management & Admin Tools
              </h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                Add employees by ID, manage preferences and rosters, and keep access controlled with admin tools.
              </p>
            </div>
          </div>

          {/* Call to Action removed as requested */}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            <p>@2025 by Niral</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
