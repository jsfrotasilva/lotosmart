import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Results from './pages/Results';
import GameChecker from './pages/GameChecker';
import GameGenerator from './pages/GameGenerator';
import Statistics from './pages/Statistics';
import History from './pages/History';
import Scanner from './pages/Scanner';
import Auth from './pages/Auth';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const { } = useApp();

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // Páginas que não precisam de autenticação
  if (currentPage === 'auth') {
    return <Auth onNavigate={handleNavigate} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={handleNavigate} />;
      case 'results':
        return <Results />;
      case 'checker':
        return <GameChecker />;
      case 'generator':
        return <GameGenerator />;
      case 'statistics':
        return <Statistics />;
      case 'history':
        return <History />;
      case 'scanner':
        return <Scanner />;
      case 'profile':
        return <ProfilePage onNavigate={handleNavigate} />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <Dashboard onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={handleNavigate}>
      {renderPage()}
    </Layout>
  );
}

// Profile Page Component
function ProfilePage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const { user, userGames, logout } = useApp();

  if (!user) {
    return (
      <div className="card p-12 text-center">
        <span className="text-5xl mb-4 block">👤</span>
        <h2 className="text-xl font-bold text-gray-900">Faça login para acessar seu perfil</h2>
        <button 
          onClick={() => onNavigate('auth')} 
          className="btn-primary mt-4"
        >
          Entrar
        </button>
      </div>
    );
  }

  const totalGames = userGames.length;
  const wonGames = userGames.filter(g => g.prize && g.prize > 0).length;
  const totalWinnings = userGames.reduce((acc, g) => acc + (g.prize || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Meu Perfil</h1>

      {/* Profile Card */}
      <div className="card p-6">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-green-600 rounded-full flex items-center justify-center text-white text-4xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-gray-500">{user.email}</p>
            <p className="text-sm text-gray-400 mt-1">
              Membro desde {new Date(user.createdAt).toLocaleDateString('pt-BR', {
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-gray-900">{totalGames}</p>
          <p className="text-gray-500">Jogos cadastrados</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-emerald-600">{wonGames}</p>
          <p className="text-gray-500">Jogos premiados</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-2xl font-bold text-emerald-600">
            {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL',
              minimumFractionDigits: 0
            }).format(totalWinnings)}
          </p>
          <p className="text-gray-500">Total ganho</p>
        </div>
      </div>

      {/* Actions */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Ações</h3>
        <div className="space-y-3">
          <button className="w-full btn-secondary justify-start text-left">
            ✏️ Editar perfil
          </button>
          <button className="w-full btn-secondary justify-start text-left">
            🔔 Configurar notificações
          </button>
          <button className="w-full btn-secondary justify-start text-left">
            📊 Exportar dados
          </button>
          <button 
            onClick={logout}
            className="w-full bg-red-50 text-red-600 font-medium py-2.5 px-5 rounded-xl border border-red-200 hover:bg-red-100 transition-colors text-left"
          >
            🚪 Sair da conta
          </button>
        </div>
      </div>
    </div>
  );
}

// Settings Page Component
function SettingsPage() {
  const { user } = useApp();
  const [notificationsEnabled, setNotificationsEnabled] = useState(user?.notifications ?? true);
  const [autoCheck, setAutoCheck] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>

      {/* Notifications */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">🔔 Notificações</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Notificações push</p>
              <p className="text-sm text-gray-500">Receba alertas de novos resultados</p>
            </div>
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`w-12 h-6 rounded-full transition-colors ${
                notificationsEnabled ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                notificationsEnabled ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900">Conferência automática</p>
              <p className="text-sm text-gray-500">Confira jogos automaticamente ao sair resultado</p>
            </div>
            <button
              onClick={() => setAutoCheck(!autoCheck)}
              className={`w-12 h-6 rounded-full transition-colors ${
                autoCheck ? 'bg-emerald-500' : 'bg-gray-300'
              }`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
                autoCheck ? 'translate-x-6' : 'translate-x-0.5'
              }`} />
            </button>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">🎨 Aparência</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Modo escuro</p>
            <p className="text-sm text-gray-500">Usar tema escuro (em breve)</p>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            disabled
            className={`w-12 h-6 rounded-full transition-colors opacity-50 cursor-not-allowed ${
              darkMode ? 'bg-emerald-500' : 'bg-gray-300'
            }`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform ${
              darkMode ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
          </button>
        </div>
      </div>

      {/* Data */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">💾 Dados</h2>
        <div className="space-y-3">
          <button className="w-full btn-secondary text-left">
            📥 Exportar meus jogos
          </button>
          <button className="w-full btn-secondary text-left">
            📤 Importar jogos
          </button>
          <button className="w-full bg-red-50 text-red-600 font-medium py-2.5 px-5 rounded-xl border border-red-200 hover:bg-red-100 transition-colors text-left">
            🗑️ Limpar todos os jogos
          </button>
        </div>
      </div>

      {/* About */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">ℹ️ Sobre</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <p><strong>LotoSmart</strong> v1.0.0</p>
          <p>Plataforma inteligente de análise de loterias brasileiras</p>
          <div className="pt-4 space-y-1">
            <a href="#" className="block text-emerald-600 hover:underline">Termos de Uso</a>
            <a href="#" className="block text-emerald-600 hover:underline">Política de Privacidade</a>
            <a href="#" className="block text-emerald-600 hover:underline">Suporte</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
