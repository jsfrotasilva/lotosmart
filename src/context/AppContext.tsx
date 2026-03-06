/**
 * =====================================================
 * LOTOSMART - Contexto Global da Aplicação
 * =====================================================
 * 
 * Gerencia todo o estado da aplicação incluindo:
 * - Autenticação de usuários
 * - Resultados das loterias (via API real)
 * - Jogos do usuário
 * - Notificações
 * - Preferências
 */

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { 
  LotteryType, 
  LotteryResult, 
  UserGame, 
  User, 
  Notification,
  LOTTERY_CONFIGS 
} from '../types/lottery';
import { 
  fetchAllLatestResults, 
  fetchLatestResult,
  fetchRecentResults,
  generateSmartGames as apiGenerateSmartGames,
  checkGame as apiCheckGame,
  checkPrize
} from '../services/lotteryApi';
import { mockUserGames, mockNotifications } from '../data/mockData';

interface AppContextType {
  // Estado do usuário
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  
  // Resultados das loterias
  results: LotteryResult[];
  resultsLoading: boolean;
  resultsError: string | null;
  getLatestResult: (lottery: LotteryType) => LotteryResult | undefined;
  getResultHistory: (lottery: LotteryType) => Promise<LotteryResult[]>;
  refreshResults: () => Promise<void>;
  lastUpdate: Date | null;
  
  // Jogos do usuário
  userGames: UserGame[];
  addGame: (game: Omit<UserGame, 'id' | 'createdAt' | 'checked'>) => void;
  removeGame: (gameId: string) => void;
  checkGame: (gameId: string) => Promise<UserGame>;
  checkAllGames: () => Promise<void>;
  
  // Notificações
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => void;
  clearNotifications: () => void;
  
  // UI State
  selectedLottery: LotteryType;
  setSelectedLottery: (lottery: LotteryType) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  loading: boolean;
  
  // Gerador de jogos
  generateSmartGame: (lottery: LotteryType, strategy: 'hot' | 'cold' | 'balanced' | 'random') => Promise<number[]>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // ==================== ESTADO DO USUÁRIO ====================
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lotosmart_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  // ==================== RESULTADOS ====================
  const [results, setResults] = useState<LotteryResult[]>([]);
  const [resultsLoading, setResultsLoading] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  
  // ==================== JOGOS DO USUÁRIO ====================
  const [userGames, setUserGames] = useState<UserGame[]>(() => {
    const saved = localStorage.getItem('lotosmart_games');
    return saved ? JSON.parse(saved) : mockUserGames;
  });
  
  // ==================== NOTIFICAÇÕES ====================
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('lotosmart_notifications');
    return saved ? JSON.parse(saved) : mockNotifications;
  });
  
  // ==================== UI STATE ====================
  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // ==================== PERSISTÊNCIA ====================
  useEffect(() => {
    if (user) {
      localStorage.setItem('lotosmart_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('lotosmart_user');
    }
  }, [user]);
  
  useEffect(() => {
    localStorage.setItem('lotosmart_games', JSON.stringify(userGames));
  }, [userGames]);
  
  useEffect(() => {
    localStorage.setItem('lotosmart_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // ==================== CARREGAR RESULTADOS DA API ====================
  const loadResults = useCallback(async () => {
    setResultsLoading(true);
    setResultsError(null);
    
    try {
      console.log('[LotoSmart] Carregando resultados da API...');
      const apiResults = await fetchAllLatestResults();
      
      if (apiResults.length > 0) {
        setResults(apiResults);
        setLastUpdate(new Date());
        console.log(`[LotoSmart] ${apiResults.length} resultados carregados com sucesso!`);
        
        // Notifica sobre novos resultados
        addNotification({
          type: 'result',
          title: '📊 Resultados atualizados!',
          message: `${apiResults.length} loterias foram atualizadas.`
        });
      } else {
        throw new Error('Nenhum resultado retornado pela API');
      }
    } catch (error) {
      console.error('[LotoSmart] Erro ao carregar resultados:', error);
      setResultsError('Não foi possível carregar os resultados. Usando dados em cache.');
      
      // Tenta carregar do cache
      const cached = localStorage.getItem('lotosmart_results');
      if (cached) {
        setResults(JSON.parse(cached));
      }
    } finally {
      setResultsLoading(false);
    }
  }, []);

  // Carrega resultados ao iniciar
  useEffect(() => {
    loadResults();
    
    // Atualiza a cada 5 minutos
    const interval = setInterval(loadResults, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadResults]);

  // Salva resultados no cache quando atualiza
  useEffect(() => {
    if (results.length > 0) {
      localStorage.setItem('lotosmart_results', JSON.stringify(results));
    }
  }, [results]);
  
  // ==================== AUTENTICAÇÃO ====================
  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (email && password.length >= 6) {
      setUser({
        id: '1',
        name: email.split('@')[0],
        email,
        createdAt: new Date().toISOString(),
        notifications: true,
        games: []
      });
      
      addNotification({
        type: 'system',
        title: '👋 Bem-vindo de volta!',
        message: `Login realizado com sucesso.`
      });
      
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };
  
  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    if (name && email && password.length >= 6) {
      setUser({
        id: Date.now().toString(),
        name,
        email,
        createdAt: new Date().toISOString(),
        notifications: true,
        games: []
      });
      
      addNotification({
        type: 'system',
        title: '🎉 Bem-vindo ao LotoSmart!',
        message: 'Sua conta foi criada com sucesso. Comece cadastrando seus jogos!'
      });
      
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };
  
  const logout = () => {
    setUser(null);
    localStorage.removeItem('lotosmart_user');
  };
  
  // ==================== RESULTADOS ====================
  const getLatestResult = (lottery: LotteryType): LotteryResult | undefined => {
    return results.find(r => r.lottery === lottery);
  };
  
  const getResultHistory = async (lottery: LotteryType): Promise<LotteryResult[]> => {
    try {
      return await fetchRecentResults(lottery, 20);
    } catch (error) {
      console.error('Erro ao buscar histórico:', error);
      return [];
    }
  };
  
  const refreshResults = async (): Promise<void> => {
    await loadResults();
  };
  
  // ==================== JOGOS DO USUÁRIO ====================
  const addGame = (game: Omit<UserGame, 'id' | 'createdAt' | 'checked'>) => {
    const newGame: UserGame = {
      ...game,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      checked: false
    };
    setUserGames(prev => [newGame, ...prev]);
    
    addNotification({
      type: 'system',
      title: '✅ Jogo cadastrado!',
      message: `Seu jogo da ${LOTTERY_CONFIGS[game.lottery].name} foi salvo com sucesso.`,
      lottery: game.lottery
    });
  };
  
  const removeGame = (gameId: string) => {
    setUserGames(prev => prev.filter(g => g.id !== gameId));
  };
  
  const checkGameById = async (gameId: string): Promise<UserGame> => {
    const game = userGames.find(g => g.id === gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    // Busca resultado mais recente da API
    let result = getLatestResult(game.lottery);
    
    if (!result) {
      result = await fetchLatestResult(game.lottery) || undefined;
    }
    
    if (!result) throw new Error('Resultado não disponível');
    
    // Confere o jogo
    const { hits, matchedNumbers } = apiCheckGame(game.numbers, result.numbers);
    const prizeInfo = checkPrize(game.lottery, hits);
    
    // Calcula o prêmio
    let prizeValue = 0;
    if (prizeInfo.won) {
      const config = LOTTERY_CONFIGS[game.lottery];
      const prizeIndex = config.prizeRanges.indexOf(hits);
      if (prizeIndex !== -1 && result.prizes[prizeIndex]) {
        prizeValue = result.prizes[prizeIndex].value;
      }
    }
    
    const updatedGame: UserGame = {
      ...game,
      checked: true,
      hits,
      prize: prizeValue,
      concurso: result.concurso,
      result
    };
    
    setUserGames(prev => prev.map(g => g.id === gameId ? updatedGame : g));
    
    // Notifica se ganhou
    if (prizeInfo.won) {
      addNotification({
        type: 'win',
        title: `🎉 ${prizeInfo.description}!`,
        message: prizeValue > 0 
          ? `Parabéns! Seu jogo da ${LOTTERY_CONFIGS[game.lottery].name} ganhou R$ ${prizeValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}!`
          : `Seu jogo da ${LOTTERY_CONFIGS[game.lottery].name} acertou ${hits} números! ${matchedNumbers.join(', ')}`,
        lottery: game.lottery,
        concurso: result.concurso
      });
    }
    
    return updatedGame;
  };
  
  const checkAllGames = async () => {
    const uncheckedGames = userGames.filter(g => !g.checked);
    
    for (const game of uncheckedGames) {
      try {
        await checkGameById(game.id);
      } catch (e) {
        console.log('Não foi possível conferir jogo:', game.id);
      }
    }
  };
  
  // ==================== NOTIFICAÇÕES ====================
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };
  
  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };
  
  const addNotification = (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotification, ...prev.slice(0, 49)]); // Máximo 50 notificações
  };
  
  const clearNotifications = () => {
    setNotifications([]);
  };
  
  // ==================== GERADOR INTELIGENTE ====================
  const generateSmartGame = async (
    lottery: LotteryType, 
    strategy: 'hot' | 'cold' | 'balanced' | 'random'
  ): Promise<number[]> => {
    try {
      const games = await apiGenerateSmartGames(lottery, strategy, 1);
      return games[0] || [];
    } catch (error) {
      console.error('Erro ao gerar jogo:', error);
      
      // Fallback: gera aleatoriamente
      const config = LOTTERY_CONFIGS[lottery];
      const numbers: number[] = [];
      
      while (numbers.length < config.numbersToSelect) {
        const num = Math.floor(Math.random() * config.maxNumber) + 1;
        if (!numbers.includes(num)) {
          numbers.push(num);
        }
      }
      
      return numbers.sort((a, b) => a - b);
    }
  };
  
  // ==================== VALOR DO CONTEXTO ====================
  const value: AppContextType = {
    // Usuário
    user,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    
    // Resultados
    results,
    resultsLoading,
    resultsError,
    getLatestResult,
    getResultHistory,
    refreshResults,
    lastUpdate,
    
    // Jogos
    userGames,
    addGame,
    removeGame,
    checkGame: checkGameById,
    checkAllGames,
    
    // Notificações
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
    clearNotifications,
    
    // UI
    selectedLottery,
    setSelectedLottery,
    sidebarOpen,
    setSidebarOpen,
    loading,
    
    // Gerador
    generateSmartGame
  };
  
  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
