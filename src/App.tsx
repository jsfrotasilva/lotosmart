/**
 * LotoSmart - Aplicativo Principal
 * Plataforma inteligente para análise de loterias brasileiras
 */

import React, { useState, useEffect } from 'react';
import { LotteryType, LotteryResult, UserGame, Notification, LOTTERY_CONFIGS, formatCurrency } from './types/lottery';
import { LotteryAPI } from './services/api';

// ========== TIPOS ==========
type Page = 'dashboard' | 'results' | 'checker' | 'generator' | 'statistics' | 'history' | 'scanner' | 'auth';

interface User {
  id: string;
  name: string;
  email: string;
}

// ========== COMPONENTES AUXILIARES ==========
const LotteryBall: React.FC<{ number: number; color?: string; size?: 'sm' | 'md' | 'lg'; hit?: boolean }> = ({ 
  number, color = 'bg-green-500', size = 'md', hit 
}) => {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-base' };
  return (
    <div className={`${sizes[size]} ${hit ? 'bg-yellow-400 ring-2 ring-yellow-600' : color} 
      rounded-full flex items-center justify-center text-white font-bold shadow-md`}>
      {number.toString().padStart(2, '0')}
    </div>
  );
};

const NumberSelector: React.FC<{
  maxNumber: number;
  selected: number[];
  onToggle: (n: number) => void;
  maxSelect: number;
}> = ({ maxNumber, selected, onToggle, maxSelect }) => (
  <div className="grid grid-cols-8 sm:grid-cols-10 gap-2 max-h-64 overflow-y-auto p-2">
    {Array.from({ length: maxNumber }, (_, i) => i + 1).map(n => (
      <button
        key={n}
        onClick={() => onToggle(n)}
        disabled={selected.length >= maxSelect && !selected.includes(n)}
        className={`w-9 h-9 rounded-full text-sm font-bold transition-all
          ${selected.includes(n) ? 'bg-green-500 text-white scale-110' : 'bg-gray-200 hover:bg-gray-300'}
          ${selected.length >= maxSelect && !selected.includes(n) ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {n.toString().padStart(2, '0')}
      </button>
    ))}
  </div>
);

// ========== APP PRINCIPAL ==========
export default function App() {
  // Estados de autenticação
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Estados de dados
  const [results, setResults] = useState<Record<LotteryType, LotteryResult | null>>({
    megasena: null, lotofacil: null, quina: null, lotomania: null,
    duplasena: null, timemania: null, diadesorte: null, supersete: null,
  });
  const [games, setGames] = useState<UserGame[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados de UI
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeLottery, setActiveLottery] = useState<LotteryType>('megasena');

  // ========== INIT ==========
  useEffect(() => {
    const init = async () => {
      // Carregar usuário
      const savedUser = localStorage.getItem('lotosmart_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
        setIsAuthenticated(true);
      }
      
      // Carregar jogos
      const savedGames = localStorage.getItem('lotosmart_games');
      if (savedGames) setGames(JSON.parse(savedGames));
      
      // Carregar notificações
      const savedNotifs = localStorage.getItem('lotosmart_notifications');
      if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
      
      // Carregar resultados
      await refreshResults();
      setLoading(false);
    };
    init();
  }, []);

  // Persistir
  useEffect(() => {
    localStorage.setItem('lotosmart_games', JSON.stringify(games));
  }, [games]);

  useEffect(() => {
    localStorage.setItem('lotosmart_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // ========== FUNÇÕES ==========
  const refreshResults = async () => {
    const lotteries: LotteryType[] = ['megasena', 'lotofacil', 'quina', 'lotomania', 'duplasena', 'timemania', 'diadesorte', 'supersete'];
    const fetched = await Promise.all(lotteries.map(async l => ({ l, r: await LotteryAPI.getLatestResult(l) })));
    const newResults = { ...results };
    fetched.forEach(({ l, r }) => { newResults[l] = r; });
    setResults(newResults);
  };

  const login = (email: string, password: string): boolean => {
    if (password.length < 6) return false;
    const newUser: User = { id: crypto.randomUUID(), name: email.split('@')[0], email };
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('lotosmart_user', JSON.stringify(newUser));
    addNotification('system', 'Bem-vindo!', `Olá ${newUser.name}!`);
    return true;
  };

  const register = (name: string, email: string, password: string): boolean => {
    if (password.length < 6) return false;
    const newUser: User = { id: crypto.randomUUID(), name, email };
    setUser(newUser);
    setIsAuthenticated(true);
    localStorage.setItem('lotosmart_user', JSON.stringify(newUser));
    addNotification('system', 'Conta criada!', `Bem-vindo, ${name}!`);
    return true;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('lotosmart_user');
    setCurrentPage('auth');
  };

  const addGame = (lottery: LotteryType, numbers: number[], concurso?: number) => {
    const newGame: UserGame = {
      id: crypto.randomUUID(),
      lottery,
      numbers: [...numbers].sort((a, b) => a - b),
      concurso,
      createdAt: new Date().toISOString(),
      checked: false,
    };
    setGames(prev => [newGame, ...prev]);
    addNotification('system', 'Jogo salvo!', `${LOTTERY_CONFIGS[lottery].name} cadastrado.`);
  };

  const removeGame = (id: string) => {
    setGames(prev => prev.filter(g => g.id !== id));
  };

  const checkGame = (id: string): { hits: number; prize: number } => {
    const game = games.find(g => g.id === id);
    if (!game) return { hits: 0, prize: 0 };
    const result = results[game.lottery];
    if (!result) return { hits: 0, prize: 0 };
    
    const hits = game.numbers.filter(n => result.numbers.includes(n)).length;
    const prize = calculatePrize(game.lottery, hits);
    
    setGames(prev => prev.map(g => g.id === id ? { ...g, checked: true, hits, prize } : g));
    if (prize > 0) addNotification('win', '🎉 Parabéns!', `${hits} acertos na ${LOTTERY_CONFIGS[game.lottery].name}!`);
    
    return { hits, prize };
  };

  const addNotification = (type: Notification['type'], title: string, message: string) => {
    const notif: Notification = {
      id: crypto.randomUUID(), type, title, message, read: false, createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const generateGame = (lottery: LotteryType): number[] => {
    const config = LOTTERY_CONFIGS[lottery];
    const numbers: number[] = [];
    while (numbers.length < config.numbersToSelect) {
      const n = Math.floor(Math.random() * config.maxNumber) + 1;
      if (!numbers.includes(n)) numbers.push(n);
    }
    return numbers.sort((a, b) => a - b);
  };

  // ========== RENDER ==========
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">🍀</div>
          <h1 className="text-3xl font-bold mb-2">LotoSmart</h1>
          <p>Carregando resultados...</p>
          <div className="mt-4 w-48 h-2 bg-white/30 rounded-full overflow-hidden">
            <div className="h-full bg-white rounded-full animate-pulse" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPage onLogin={login} onRegister={register} />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-green-600 to-green-700 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 hover:bg-white/20 rounded">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="text-2xl">🍀</span>
            <h1 className="text-xl font-bold">LotoSmart</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={markAllAsRead} className="relative p-2 hover:bg-white/20 rounded">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>
            
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline">{user?.name}</span>
              <button onClick={logout} className="p-2 hover:bg-white/20 rounded" title="Sair">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white shadow-lg transform transition-transform
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
          <nav className="p-4 pt-20 lg:pt-4 space-y-2">
            {[
              { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
              { id: 'results', icon: '🎱', label: 'Resultados' },
              { id: 'checker', icon: '✅', label: 'Conferir Jogos' },
              { id: 'generator', icon: '🎲', label: 'Gerar Jogos' },
              { id: 'statistics', icon: '📊', label: 'Estatísticas' },
              { id: 'history', icon: '📜', label: 'Histórico' },
              { id: 'scanner', icon: '📷', label: 'Escanear Bilhete' },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => { setCurrentPage(item.id as Page); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                  ${currentPage === item.id ? 'bg-green-100 text-green-700' : 'hover:bg-gray-100'}`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 min-h-[calc(100vh-64px)]">
          {currentPage === 'dashboard' && (
            <DashboardPage results={results} games={games} notifications={notifications} />
          )}
          {currentPage === 'results' && (
            <ResultsPage results={results} activeLottery={activeLottery} setActiveLottery={setActiveLottery} onRefresh={refreshResults} />
          )}
          {currentPage === 'checker' && (
            <CheckerPage games={games} results={results} onCheck={checkGame} onRemove={removeGame} 
              activeLottery={activeLottery} setActiveLottery={setActiveLottery} onAddGame={addGame} />
          )}
          {currentPage === 'generator' && (
            <GeneratorPage activeLottery={activeLottery} setActiveLottery={setActiveLottery} 
              onGenerate={generateGame} onAddGame={addGame} />
          )}
          {currentPage === 'statistics' && (
            <StatisticsPage activeLottery={activeLottery} setActiveLottery={setActiveLottery} />
          )}
          {currentPage === 'history' && (
            <HistoryPage activeLottery={activeLottery} setActiveLottery={setActiveLottery} />
          )}
          {currentPage === 'scanner' && (
            <ScannerPage activeLottery={activeLottery} setActiveLottery={setActiveLottery} onAddGame={addGame} />
          )}
        </main>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
        <div className="flex justify-around py-2">
          {[
            { id: 'dashboard', icon: '🏠' },
            { id: 'results', icon: '🎱' },
            { id: 'checker', icon: '✅' },
            { id: 'generator', icon: '🎲' },
            { id: 'statistics', icon: '📊' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setCurrentPage(item.id as Page)}
              className={`p-3 rounded-lg ${currentPage === item.id ? 'bg-green-100' : ''}`}
            >
              <span className="text-2xl">{item.icon}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

// ========== PÁGINAS ==========

// Auth Page
const AuthPage: React.FC<{ onLogin: (e: string, p: string) => boolean; onRegister: (n: string, e: string, p: string) => boolean }> = ({ onLogin, onRegister }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isLogin) {
      if (!onLogin(email, password)) setError('Senha deve ter pelo menos 6 caracteres');
    } else {
      if (!onRegister(name, email, password)) setError('Preencha todos os campos corretamente');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 to-green-800 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <span className="text-6xl">🍀</span>
          <h1 className="text-3xl font-bold text-gray-800 mt-4">LotoSmart</h1>
          <p className="text-gray-600">Sua sorte começa aqui</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              required
            />
          )}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            required
          />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
            required
          />
          
          {error && <p className="text-red-500 text-sm">{error}</p>}
          
          <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition">
            {isLogin ? 'Entrar' : 'Criar Conta'}
          </button>
        </form>

        <p className="text-center mt-6 text-gray-600">
          {isLogin ? 'Não tem conta?' : 'Já tem conta?'}
          <button onClick={() => setIsLogin(!isLogin)} className="text-green-600 font-bold ml-2 hover:underline">
            {isLogin ? 'Cadastre-se' : 'Fazer login'}
          </button>
        </p>
      </div>
    </div>
  );
};

// Dashboard Page
const DashboardPage: React.FC<{
  results: Record<LotteryType, LotteryResult | null>;
  games: UserGame[];
  notifications: Notification[];
}> = ({ results, games, notifications }) => {
  const resultsArray = Object.values(results).filter(r => r !== null) as LotteryResult[];
  const pendingGames = games.filter(g => !g.checked).length;
  const winningGames = games.filter(g => g.prize && g.prize > 0).length;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Jogos Cadastrados', value: games.length, icon: '🎫', color: 'bg-blue-500' },
          { label: 'Aguardando Conferência', value: pendingGames, icon: '⏳', color: 'bg-yellow-500' },
          { label: 'Jogos Premiados', value: winningGames, icon: '🏆', color: 'bg-green-500' },
          { label: 'Notificações', value: notifications.filter(n => !n.read).length, icon: '🔔', color: 'bg-red-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl shadow p-4">
            <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center text-2xl mb-3`}>
              {stat.icon}
            </div>
            <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
            <p className="text-sm text-gray-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Latest Results */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Últimos Resultados</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resultsArray.slice(0, 6).map(result => {
            const config = LOTTERY_CONFIGS[result.lottery];
            return (
              <div key={result.id} className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: config.color }} />
                  <span className="font-bold">{config.name}</span>
                  <span className="text-sm text-gray-500 ml-auto">#{result.concurso}</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {result.numbers.slice(0, 7).map((num, i) => (
                    <LotteryBall key={i} number={num} color={config.bgColor} size="sm" />
                  ))}
                </div>
                <p className="text-sm text-gray-600">
                  Prêmio: <span className="font-bold text-green-600">{formatCurrency(result.accumulatedValue)}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Games */}
      {games.length > 0 && (
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Seus Jogos Recentes</h3>
          <div className="space-y-3">
            {games.slice(0, 5).map(game => {
              const config = LOTTERY_CONFIGS[game.lottery];
              return (
                <div key={game.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 ${config.bgColor} rounded-lg flex items-center justify-center text-white font-bold`}>
                      {config.shortName.substring(0, 2)}
                    </div>
                    <div>
                      <p className="font-medium">{config.name}</p>
                      <p className="text-sm text-gray-500">{game.numbers.join(', ')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {game.checked ? (
                      <span className={`px-2 py-1 rounded text-sm ${game.prize && game.prize > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100'}`}>
                        {game.hits} acertos
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded text-sm bg-yellow-100 text-yellow-700">Pendente</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// Results Page
const ResultsPage: React.FC<{
  results: Record<LotteryType, LotteryResult | null>;
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
  onRefresh: () => void;
}> = ({ results, activeLottery, setActiveLottery, onRefresh }) => {
  const result = results[activeLottery];
  const config = LOTTERY_CONFIGS[activeLottery];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Resultados</h2>
        <button onClick={onRefresh} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          Atualizar
        </button>
      </div>

      {/* Lottery Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
          <button
            key={lottery}
            onClick={() => setActiveLottery(lottery)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap font-medium transition
              ${activeLottery === lottery ? 'text-white' : 'bg-white text-gray-700 hover:bg-gray-100'}`}
            style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
          >
            {LOTTERY_CONFIGS[lottery].shortName}
          </button>
        ))}
      </div>

      {/* Result Card */}
      {result ? (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-2xl font-bold" style={{ color: config.color }}>{config.name}</h3>
              <p className="text-gray-600">Concurso #{result.concurso} • {result.date}</p>
            </div>
            {result.accumulated && (
              <span className="px-3 py-1 bg-red-100 text-red-600 rounded-full text-sm font-bold">ACUMULOU!</span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-6">
            {result.numbers.map((num, i) => (
              <LotteryBall key={i} number={num} color={config.bgColor} size="lg" />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Prêmio Principal</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(result.accumulatedValue)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">Próximo Sorteio</p>
              <p className="text-xl font-bold text-blue-600">{result.nextDrawDate || 'Em breve'}</p>
            </div>
          </div>

          {result.prizes.length > 0 && (
            <div className="mt-6">
              <h4 className="font-bold text-gray-800 mb-3">Premiação</h4>
              <div className="space-y-2">
                {result.prizes.map((prize, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b">
                    <span className="text-gray-600">{prize.faixa}</span>
                    <span className="text-gray-800">{prize.winners} ganhadores</span>
                    <span className="font-bold text-green-600">{formatCurrency(prize.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-gray-500">Carregando resultado...</p>
        </div>
      )}
    </div>
  );
};

// Checker Page
const CheckerPage: React.FC<{
  games: UserGame[];
  results: Record<LotteryType, LotteryResult | null>;
  onCheck: (id: string) => { hits: number; prize: number };
  onRemove: (id: string) => void;
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
  onAddGame: (lottery: LotteryType, numbers: number[], concurso?: number) => void;
}> = ({ games, results, onCheck, onRemove, activeLottery, setActiveLottery, onAddGame }) => {
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const config = LOTTERY_CONFIGS[activeLottery];

  const toggleNumber = (n: number) => {
    setSelectedNumbers(prev => 
      prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n]
    );
  };

  const handleAddGame = () => {
    if (selectedNumbers.length === config.numbersToSelect) {
      onAddGame(activeLottery, selectedNumbers);
      setSelectedNumbers([]);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Conferir Jogos</h2>

      {/* Add New Game */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-bold text-gray-800 mb-4">Cadastrar Novo Jogo</h3>
        
        {/* Lottery Selector */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
          {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
            <button
              key={lottery}
              onClick={() => { setActiveLottery(lottery); setSelectedNumbers([]); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
                ${activeLottery === lottery ? 'text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
              style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
            >
              {LOTTERY_CONFIGS[lottery].shortName}
            </button>
          ))}
        </div>

        <p className="text-sm text-gray-600 mb-2">
          Selecione {config.numbersToSelect} números ({selectedNumbers.length}/{config.numbersToSelect})
        </p>

        <NumberSelector
          maxNumber={config.maxNumber}
          selected={selectedNumbers}
          onToggle={toggleNumber}
          maxSelect={config.numbersToSelect}
        />

        <button
          onClick={handleAddGame}
          disabled={selectedNumbers.length !== config.numbersToSelect}
          className={`w-full mt-4 py-3 rounded-lg font-bold transition
            ${selectedNumbers.length === config.numbersToSelect 
              ? 'bg-green-600 text-white hover:bg-green-700' 
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
        >
          Cadastrar Jogo
        </button>
      </div>

      {/* My Games */}
      <div className="bg-white rounded-xl shadow p-6">
        <h3 className="font-bold text-gray-800 mb-4">Meus Jogos ({games.length})</h3>
        
        {games.length === 0 ? (
          <p className="text-gray-500 text-center py-8">Nenhum jogo cadastrado ainda.</p>
        ) : (
          <div className="space-y-4">
            {games.map(game => {
              const gameConfig = LOTTERY_CONFIGS[game.lottery];
              const gameResult = results[game.lottery];
              
              return (
                <div key={game.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 ${gameConfig.bgColor} rounded text-white flex items-center justify-center font-bold text-sm`}>
                        {gameConfig.shortName.substring(0, 2)}
                      </div>
                      <span className="font-medium">{gameConfig.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!game.checked && gameResult && (
                        <button
                          onClick={() => onCheck(game.id)}
                          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                        >
                          Conferir
                        </button>
                      )}
                      <button
                        onClick={() => onRemove(game.id)}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {game.numbers.map((num, i) => (
                      <LotteryBall 
                        key={i} 
                        number={num} 
                        color={gameConfig.bgColor} 
                        size="sm"
                        hit={game.checked && gameResult?.numbers.includes(num)}
                      />
                    ))}
                  </div>

                  {game.checked && (
                    <div className="mt-3 pt-3 border-t flex justify-between items-center">
                      <span className={`font-bold ${game.prize && game.prize > 0 ? 'text-green-600' : 'text-gray-600'}`}>
                        {game.hits} acertos
                      </span>
                      {game.prize && game.prize > 0 && (
                        <span className="font-bold text-green-600">{formatCurrency(game.prize)}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// Generator Page
const GeneratorPage: React.FC<{
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
  onGenerate: (lottery: LotteryType) => number[];
  onAddGame: (lottery: LotteryType, numbers: number[]) => void;
}> = ({ activeLottery, setActiveLottery, onGenerate, onAddGame }) => {
  const [generatedGames, setGeneratedGames] = useState<number[][]>([]);
  const [quantity, setQuantity] = useState(1);
  const config = LOTTERY_CONFIGS[activeLottery];

  const handleGenerate = () => {
    const newGames: number[][] = [];
    for (let i = 0; i < quantity; i++) {
      newGames.push(onGenerate(activeLottery));
    }
    setGeneratedGames(newGames);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Gerador de Jogos</h2>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
          {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
            <button
              key={lottery}
              onClick={() => { setActiveLottery(lottery); setGeneratedGames([]); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
                ${activeLottery === lottery ? 'text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
              style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
            >
              {LOTTERY_CONFIGS[lottery].shortName}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 mb-6">
          <label className="text-gray-700">Quantidade:</label>
          <select
            value={quantity}
            onChange={e => setQuantity(Number(e.target.value))}
            className="px-4 py-2 border rounded-lg"
          >
            {[1, 2, 3, 5, 10].map(n => (
              <option key={n} value={n}>{n} jogo{n > 1 ? 's' : ''}</option>
            ))}
          </select>
          <button
            onClick={handleGenerate}
            className="px-6 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
          >
            Gerar
          </button>
        </div>

        {generatedGames.length > 0 && (
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800">Jogos Gerados:</h4>
            {generatedGames.map((numbers, i) => (
              <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex flex-wrap gap-2">
                  {numbers.map((num, j) => (
                    <LotteryBall key={j} number={num} color={config.bgColor} size="sm" />
                  ))}
                </div>
                <button
                  onClick={() => onAddGame(activeLottery, numbers)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
                >
                  Salvar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Statistics Page
const StatisticsPage: React.FC<{
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
}> = ({ activeLottery, setActiveLottery }) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const config = LOTTERY_CONFIGS[activeLottery];

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      const history = await LotteryAPI.getHistory(activeLottery, 50);
      const calculated = LotteryAPI.calculateStatistics(history);
      setStats(calculated);
      setLoading(false);
    };
    loadStats();
  }, [activeLottery]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Estatísticas</h2>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
          <button
            key={lottery}
            onClick={() => setActiveLottery(lottery)}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
              ${activeLottery === lottery ? 'text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
            style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
          >
            {LOTTERY_CONFIGS[lottery].shortName}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <p className="text-gray-500">Carregando estatísticas...</p>
        </div>
      ) : stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              🔥 Números Quentes (Mais Sorteados)
            </h3>
            <div className="flex flex-wrap gap-2">
              {stats.hotNumbers.map((item: any) => (
                <div key={item.number} className="text-center">
                  <LotteryBall number={item.number} color={config.bgColor} size="md" />
                  <p className="text-xs text-gray-500 mt-1">{item.count}x</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              ❄️ Números Frios (Menos Sorteados)
            </h3>
            <div className="flex flex-wrap gap-2">
              {stats.coldNumbers.map((item: any) => (
                <div key={item.number} className="text-center">
                  <LotteryBall number={item.number} color="bg-blue-400" size="md" />
                  <p className="text-xs text-gray-500 mt-1">{item.count}x</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 md:col-span-2">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              ⏰ Números Atrasados
            </h3>
            <div className="flex flex-wrap gap-2">
              {stats.delayedNumbers.map((item: any) => (
                <div key={item.number} className="text-center">
                  <LotteryBall number={item.number} color="bg-orange-400" size="md" />
                  <p className="text-xs text-gray-500 mt-1">{item.delay} sorteios</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// History Page
const HistoryPage: React.FC<{
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
}> = ({ activeLottery, setActiveLottery }) => {
  const [history, setHistory] = useState<LotteryResult[]>([]);
  const [loading, setLoading] = useState(false);
  const config = LOTTERY_CONFIGS[activeLottery];

  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      const data = await LotteryAPI.getHistory(activeLottery, 20);
      setHistory(data);
      setLoading(false);
    };
    loadHistory();
  }, [activeLottery]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Histórico de Concursos</h2>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
          <button
            key={lottery}
            onClick={() => setActiveLottery(lottery)}
            className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
              ${activeLottery === lottery ? 'text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
            style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
          >
            {LOTTERY_CONFIGS[lottery].shortName}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Carregando...</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Concurso</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Data</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Números</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-600">Prêmio</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {history.map(result => (
                <tr key={result.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">#{result.concurso}</td>
                  <td className="px-4 py-3 text-gray-600">{result.date}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {result.numbers.slice(0, 7).map((num, i) => (
                        <span key={i} className={`w-7 h-7 ${config.bgColor} rounded-full text-white text-xs flex items-center justify-center`}>
                          {num}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-green-600">
                    {formatCurrency(result.accumulatedValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

// Scanner Page
const ScannerPage: React.FC<{
  activeLottery: LotteryType;
  setActiveLottery: (l: LotteryType) => void;
  onAddGame: (lottery: LotteryType, numbers: number[]) => void;
}> = ({ activeLottery, setActiveLottery, onAddGame }) => {
  const [scanning, setScanning] = useState(false);
  const [scannedNumbers, setScannedNumbers] = useState<number[]>([]);
  const currentConfig = LOTTERY_CONFIGS[activeLottery];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    // Simular OCR - em produção, usaria Tesseract.js ou API de OCR
    setTimeout(() => {
      const numbers: number[] = [];
      const maxNum = LOTTERY_CONFIGS[activeLottery].maxNumber;
      const count = LOTTERY_CONFIGS[activeLottery].numbersToSelect;
      while (numbers.length < count) {
        const n = Math.floor(Math.random() * maxNum) + 1;
        if (!numbers.includes(n)) numbers.push(n);
      }
      setScannedNumbers(numbers.sort((a, b) => a - b));
      setScanning(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Escanear Bilhete</h2>

      <div className="bg-white rounded-xl shadow p-6">
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4">
          {(Object.keys(LOTTERY_CONFIGS) as LotteryType[]).map(lottery => (
            <button
              key={lottery}
              onClick={() => { setActiveLottery(lottery); setScannedNumbers([]); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap
                ${activeLottery === lottery ? 'text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
              style={activeLottery === lottery ? { backgroundColor: LOTTERY_CONFIGS[lottery].color } : {}}
            >
              {LOTTERY_CONFIGS[lottery].shortName}
            </button>
          ))}
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center">
          {scanning ? (
            <div>
              <div className="animate-spin w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Processando imagem...</p>
            </div>
          ) : (
            <label className="cursor-pointer">
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <div className="text-6xl mb-4">📷</div>
              <p className="text-gray-600 mb-2">Clique para enviar foto do bilhete</p>
              <p className="text-sm text-gray-400">ou arraste e solte aqui</p>
            </label>
          )}
        </div>

        {scannedNumbers.length > 0 && (
          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <h4 className="font-bold text-green-800 mb-3">Números Detectados:</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {scannedNumbers.map((num, i) => (
                <LotteryBall key={i} number={num} color={currentConfig.bgColor} size="md" />
              ))}
            </div>
            <button
              onClick={() => { onAddGame(activeLottery, scannedNumbers); setScannedNumbers([]); }}
              className="w-full py-3 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
            >
              Salvar Jogo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper
function calculatePrize(lottery: LotteryType, hits: number): number {
  const config = LOTTERY_CONFIGS[lottery];
  const minHits = config.prizeRanges[config.prizeRanges.length - 1] || 4;
  if (hits < minHits) return 0;
  const prizeMap: Record<number, number> = {
    6: 50000000, 5: 50000, 4: 1000, 3: 25,
    15: 2000000, 14: 2000, 13: 30, 12: 12, 11: 6,
    7: 500000,
  };
  return prizeMap[hits] || 0;
}
