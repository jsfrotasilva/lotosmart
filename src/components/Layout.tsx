import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS } from '../types/lottery';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Layout({ children, currentPage, onNavigate }: LayoutProps) {
  const { 
    user, 
    logout, 
    notifications, 
    unreadCount, 
    markAllAsRead,
    sidebarOpen, 
    setSidebarOpen 
  } = useApp();
  
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile screen
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setShowNotifications(false);
      setShowUserMenu(false);
    };
    
    if (showNotifications || showUserMenu) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [showNotifications, showUserMenu]);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'results', label: 'Resultados', icon: '🎱' },
    { id: 'checker', label: 'Conferir Jogos', icon: '✅' },
    { id: 'generator', label: 'Gerar Jogos', icon: '🎲' },
    { id: 'statistics', label: 'Estatísticas', icon: '📊' },
    { id: 'history', label: 'Histórico', icon: '📜' },
    { id: 'scanner', label: 'Escanear Bilhete', icon: '📷' },
  ];

  // Mobile bottom navigation items (subset)
  const mobileNavItems = [
    { id: 'dashboard', label: 'Início', icon: '🏠' },
    { id: 'results', label: 'Resultados', icon: '🎱' },
    { id: 'checker', label: 'Conferir', icon: '✅' },
    { id: 'generator', label: 'Gerar', icon: '🎲' },
    { id: 'statistics', label: 'Stats', icon: '📊' },
  ];

  const lotteries = Object.values(LOTTERY_CONFIGS);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-14 sm:h-16 bg-white border-b border-gray-200 z-40 px-3 sm:px-4 safe-area-top">
        <div className="h-full flex items-center justify-between max-w-7xl mx-auto">
          {/* Mobile menu button - hidden on desktop */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSidebarOpen(!sidebarOpen);
            }}
            className="lg:hidden p-2 -ml-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
            aria-label="Menu"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer" 
            onClick={() => onNavigate('dashboard')}
          >
            <span className="text-2xl sm:text-3xl">🍀</span>
            <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-emerald-600 to-green-500 bg-clip-text text-transparent">
              LotoSmart
            </span>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-3">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowNotifications(!showNotifications);
                  setShowUserMenu(false);
                }}
                className="relative p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
                aria-label="Notificações"
              >
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1 w-4 h-4 sm:w-5 sm:h-5 bg-red-500 text-white text-[10px] sm:text-xs font-bold rounded-full flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications dropdown */}
              {showNotifications && (
                <div 
                  className="absolute right-0 sm:right-0 mt-2 w-[calc(100vw-1.5rem)] sm:w-96 max-w-sm bg-white rounded-xl shadow-xl border border-gray-100 z-50 max-h-[70vh] overflow-hidden animate-slide-up"
                  style={{ right: isMobile ? '-0.5rem' : '0' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-3 sm:p-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Notificações</h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllAsRead()}
                        className="text-xs sm:text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                      >
                        Marcar como lidas
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">
                        <span className="text-4xl mb-2 block">🔔</span>
                        Nenhuma notificação
                      </div>
                    ) : (
                      notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 sm:p-4 border-b border-gray-50 hover:bg-gray-50 active:bg-gray-100 transition-colors ${
                            !notification.read ? 'bg-emerald-50/50' : ''
                          }`}
                        >
                          <div className="flex gap-2 sm:gap-3">
                            <span className="text-xl sm:text-2xl flex-shrink-0">
                              {notification.type === 'win' ? '🎉' : 
                               notification.type === 'result' ? '🎱' : 
                               notification.type === 'reminder' ? '⏰' : '📢'}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-gray-900 text-xs sm:text-sm">{notification.title}</p>
                              <p className="text-gray-600 text-xs sm:text-sm mt-0.5 line-clamp-2">{notification.message}</p>
                              <p className="text-gray-400 text-[10px] sm:text-xs mt-1">
                                {new Date(notification.createdAt).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                            {!notification.read && (
                              <span className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1.5" />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User menu */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (user) {
                    setShowUserMenu(!showUserMenu);
                    setShowNotifications(false);
                  } else {
                    onNavigate('auth');
                  }
                }}
                className="flex items-center gap-2 p-1.5 sm:p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors"
              >
                {user ? (
                  <>
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-emerald-400 to-green-600 rounded-full flex items-center justify-center text-white font-semibold text-xs sm:text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
                      {user.name}
                    </span>
                  </>
                ) : (
                  <span className="text-xs sm:text-sm font-medium text-emerald-600 px-2">Entrar</span>
                )}
              </button>

              {showUserMenu && user && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-2 animate-slide-up"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900 truncate">{user.name}</p>
                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('profile');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                  >
                    <span>👤</span> Meu Perfil
                  </button>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('settings');
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 flex items-center gap-2"
                  >
                    <span>⚙️</span> Configurações
                  </button>
                  <hr className="my-2" />
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 active:bg-red-100 flex items-center gap-2"
                  >
                    <span>🚪</span> Sair
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Sidebar backdrop - mobile only */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-14 sm:top-16 left-0 bottom-0 w-72 sm:w-64 bg-white border-r border-gray-200 z-30 transform transition-transform duration-300 overflow-y-auto safe-area-bottom
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <nav className="p-3 sm:p-4 space-y-1 sm:space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full sidebar-link ${currentPage === item.id ? 'sidebar-link-active' : ''}`}
            >
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-3 sm:p-4 border-t border-gray-100">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Loterias
          </h3>
          <div className="space-y-1">
            {lotteries.map((lottery) => (
              <button
                key={lottery.id}
                onClick={() => {
                  onNavigate('results');
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 sm:py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: lottery.color }}
                />
                <span className="truncate">{lottery.name}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64 pt-14 sm:pt-16 min-h-screen main-content-mobile">
        <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav lg:hidden">
        {mobileNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`mobile-nav-item ${currentPage === item.id ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
