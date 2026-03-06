import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, UserGame } from '../types/lottery';
import LotteryBall from '../components/LotteryBall';

interface DashboardProps {
  onNavigate: (page: string) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { 
    results, 
    resultsLoading,
    resultsError,
    refreshResults,
    lastUpdate,
    userGames, 
    notifications,
    checkAllGames,
    user
  } = useApp();

  // Estatísticas rápidas
  const totalGames = userGames.length;
  const checkedGames = userGames.filter((g: UserGame) => g.checked).length;
  const pendingGames = totalGames - checkedGames;
  const winningGames = userGames.filter((g: UserGame) => g.prize && g.prize > 0).length;
  const totalWinnings = userGames.reduce((acc: number, g: UserGame) => acc + (g.prize || 0), 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl sm:rounded-2xl p-4 sm:p-6 text-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        {/* API Status Indicator */}
        {resultsLoading && (
          <div className="absolute top-2 right-2 sm:top-4 sm:right-4 flex items-center gap-1.5 text-[10px] sm:text-xs bg-white/20 px-2 py-1 rounded-full">
            <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <span className="hidden sm:inline">Atualizando...</span>
          </div>
        )}
        {resultsError && (
          <div className="absolute top-2 right-2 sm:top-4 sm:right-4 text-[10px] sm:text-xs bg-red-500/80 px-2 py-1 rounded-full">
            ⚠️ <span className="hidden sm:inline">Modo offline</span>
          </div>
        )}
        
        <div className="relative z-10">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold">
            {user ? `Olá, ${user.name}! 👋` : 'Bem-vindo ao LotoSmart! 🍀'}
          </h1>
          <p className="mt-1 sm:mt-2 text-emerald-100 text-sm sm:text-base">
            Confira os últimos resultados e gerencie seus jogos
          </p>
          
          <div className="flex flex-wrap gap-2 sm:gap-3 mt-4">
            <button 
              onClick={() => onNavigate('generator')}
              className="flex-1 sm:flex-none bg-white text-emerald-600 font-semibold px-4 sm:px-5 py-2.5 rounded-xl hover:bg-emerald-50 active:bg-emerald-100 transition-colors text-sm sm:text-base min-w-[120px]"
            >
              🎲 Gerar Jogo
            </button>
            <button 
              onClick={() => onNavigate('checker')}
              className="flex-1 sm:flex-none bg-emerald-600 text-white font-semibold px-4 sm:px-5 py-2.5 rounded-xl border-2 border-white/30 hover:bg-emerald-700 active:bg-emerald-800 transition-colors text-sm sm:text-base min-w-[120px]"
            >
              ✅ Conferir
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="stat-card">
          <div className="absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-emerald-500 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2" />
          <p className="text-xs sm:text-sm text-gray-500">Total de Jogos</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{totalGames}</p>
          <p className="text-[10px] sm:text-xs text-emerald-600 mt-1 sm:mt-2">📋 Cadastrados</p>
        </div>
        
        <div className="stat-card">
          <div className="absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-yellow-500 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2" />
          <p className="text-xs sm:text-sm text-gray-500">Aguardando</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{pendingGames}</p>
          <p className="text-[10px] sm:text-xs text-yellow-600 mt-1 sm:mt-2">⏳ Para conferir</p>
        </div>
        
        <div className="stat-card">
          <div className="absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-green-500 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2" />
          <p className="text-xs sm:text-sm text-gray-500">Premiados</p>
          <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{winningGames}</p>
          <p className="text-[10px] sm:text-xs text-green-600 mt-1 sm:mt-2">🎉 Jogos ganhos</p>
        </div>
        
        <div className="stat-card">
          <div className="absolute top-0 right-0 w-16 sm:w-20 h-16 sm:h-20 bg-purple-500 rounded-full opacity-10 -translate-y-1/2 translate-x-1/2" />
          <p className="text-xs sm:text-sm text-gray-500">Total Ganho</p>
          <p className="text-lg sm:text-2xl font-bold text-gray-900 mt-1 truncate">{formatCurrency(totalWinnings)}</p>
          <p className="text-[10px] sm:text-xs text-purple-600 mt-1 sm:mt-2">💰 Em prêmios</p>
        </div>
      </div>

      {/* Pending Games Alert */}
      {pendingGames > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <span className="text-xl sm:text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-yellow-800 text-sm sm:text-base">
                Você tem {pendingGames} {pendingGames === 1 ? 'jogo' : 'jogos'} para conferir!
              </p>
              <p className="text-xs sm:text-sm text-yellow-600">
                Clique para conferir automaticamente
              </p>
            </div>
          </div>
          <button
            onClick={checkAllGames}
            className="w-full sm:w-auto bg-yellow-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-yellow-600 active:bg-yellow-700 transition-colors text-sm"
          >
            Conferir Agora
          </button>
        </div>
      )}

      {/* Latest Results */}
      <div>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Últimos Resultados</h2>
            {lastUpdate && (
              <span className="text-[10px] sm:text-xs text-gray-500 bg-gray-100 px-2 py-0.5 sm:py-1 rounded-full hidden sm:inline-block">
                {lastUpdate.toLocaleTimeString('pt-BR')}
              </span>
            )}
            <button 
              onClick={refreshResults}
              disabled={resultsLoading}
              className="text-emerald-600 hover:text-emerald-700 p-1 rounded-lg hover:bg-emerald-50 transition-colors"
              title="Atualizar resultados"
            >
              <svg className={`w-4 h-4 ${resultsLoading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
          <button 
            onClick={() => onNavigate('results')}
            className="text-xs sm:text-sm text-emerald-600 hover:text-emerald-700 font-medium whitespace-nowrap"
          >
            Ver todos →
          </button>
        </div>
        
        {/* Horizontal scrolling on mobile */}
        <div className="overflow-x-auto -mx-3 sm:mx-0 px-3 sm:px-0 scrollbar-hide">
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 pb-2 sm:pb-0">
            {results.slice(0, 8).map((result) => {
              const config = LOTTERY_CONFIGS[result.lottery];
              return (
                <div 
                  key={result.id} 
                  className="card-hover p-3 sm:p-4 cursor-pointer flex-shrink-0 w-[280px] sm:w-auto"
                  onClick={() => onNavigate('results')}
                >
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: config.color }}
                      />
                      <span className="font-semibold text-gray-900 text-sm sm:text-base">{config.name}</span>
                    </div>
                    <span className="text-[10px] sm:text-xs text-gray-500">
                      #{result.concurso}
                    </span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1 sm:gap-1.5 mb-2 sm:mb-3">
                    {result.numbers.slice(0, 6).map((num, i) => (
                      <LotteryBall 
                        key={i} 
                        number={num} 
                        lottery={result.lottery}
                        size="sm"
                      />
                    ))}
                    {result.numbers.length > 6 && (
                      <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gray-200 flex items-center justify-center text-[10px] sm:text-xs text-gray-500">
                        +{result.numbers.length - 6}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-gray-500">
                      {new Date(result.date).toLocaleDateString('pt-BR')}
                    </span>
                    {result.accumulated ? (
                      <span className="badge badge-warning">Acumulou!</span>
                    ) : (
                      <span className="badge badge-success">Com ganhadores</span>
                    )}
                  </div>
                  
                  {result.accumulated && (
                    <div className="mt-2 text-right">
                      <span className="text-[10px] sm:text-xs text-gray-500">Próximo prêmio:</span>
                      <p className="text-emerald-600 font-bold text-sm sm:text-base">
                        {formatCurrency(result.nextDrawValue)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Recent Notifications */}
        <div className="card">
          <div className="p-3 sm:p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Notificações Recentes</h3>
            <span className="text-[10px] sm:text-xs text-gray-500">
              {notifications.filter(n => !n.read).length} não lidas
            </span>
          </div>
          <div className="divide-y divide-gray-50">
            {notifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className="p-3 sm:p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                <div className="flex gap-2 sm:gap-3">
                  <span className="text-lg sm:text-xl flex-shrink-0">
                    {notification.type === 'win' ? '🎉' : 
                     notification.type === 'result' ? '🎱' : 
                     notification.type === 'reminder' ? '⏰' : '📢'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs sm:text-sm ${!notification.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                      {notification.title}
                    </p>
                    <p className="text-[10px] sm:text-xs text-gray-500 mt-0.5 line-clamp-1">
                      {notification.message}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div className="p-6 sm:p-8 text-center text-gray-500">
                <span className="text-2xl sm:text-3xl block mb-2">🔔</span>
                <span className="text-sm">Nenhuma notificação</span>
              </div>
            )}
          </div>
        </div>

        {/* My Games */}
        <div className="card">
          <div className="p-3 sm:p-4 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Meus Jogos</h3>
            <button 
              onClick={() => onNavigate('checker')}
              className="text-[10px] sm:text-xs text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Ver todos →
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {userGames.slice(0, 5).map((game: UserGame) => {
              const config = LOTTERY_CONFIGS[game.lottery];
              return (
                <div key={game.id} className="p-3 sm:p-4 hover:bg-gray-50 active:bg-gray-100 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: config.color }}
                      />
                      <span className="font-medium text-gray-900 text-xs sm:text-sm">{config.name}</span>
                      {game.concurso && (
                        <span className="text-[10px] sm:text-xs text-gray-500">#{game.concurso}</span>
                      )}
                    </div>
                    {game.checked ? (
                      game.hits !== undefined && game.hits >= config.prizeRanges[config.prizeRanges.length - 1] ? (
                        <span className="badge badge-success">
                          {game.hits} acertos 🎉
                        </span>
                      ) : (
                        <span className="badge badge-info">
                          {game.hits || 0} acertos
                        </span>
                      )
                    ) : (
                      <span className="badge badge-warning">Pendente</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {game.numbers.slice(0, 8).map((num: number, i: number) => (
                      <span
                        key={i}
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full text-[10px] sm:text-xs font-semibold flex items-center justify-center
                          ${game.checked && game.result?.numbers.includes(num)
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gray-100 text-gray-700'
                          }`}
                      >
                        {String(num).padStart(2, '0')}
                      </span>
                    ))}
                    {game.numbers.length > 8 && (
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gray-100 text-gray-500 text-[10px] sm:text-xs flex items-center justify-center">
                        +{game.numbers.length - 8}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            {userGames.length === 0 && (
              <div className="p-6 sm:p-8 text-center text-gray-500">
                <span className="text-2xl sm:text-3xl block mb-2">🎱</span>
                <span className="text-sm">Nenhum jogo cadastrado</span>
                <button 
                  onClick={() => onNavigate('checker')}
                  className="block mx-auto mt-3 text-emerald-600 font-medium hover:text-emerald-700 text-sm"
                >
                  Cadastrar jogo →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button 
          onClick={() => onNavigate('results')}
          className="card-hover p-4 sm:p-6 text-left group"
        >
          <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block group-hover:scale-110 transition-transform">🎱</span>
          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Ver Resultados</h3>
          <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">Confira os últimos sorteios</p>
        </button>
        
        <button 
          onClick={() => onNavigate('statistics')}
          className="card-hover p-4 sm:p-6 text-left group"
        >
          <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block group-hover:scale-110 transition-transform">📊</span>
          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Estatísticas</h3>
          <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">Análise de números</p>
        </button>
        
        <button 
          onClick={() => onNavigate('scanner')}
          className="card-hover p-4 sm:p-6 text-left group"
        >
          <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block group-hover:scale-110 transition-transform">📷</span>
          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Escanear Bilhete</h3>
          <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">Leia com a câmera</p>
        </button>
        
        <button 
          onClick={() => onNavigate('history')}
          className="card-hover p-4 sm:p-6 text-left group"
        >
          <span className="text-2xl sm:text-3xl mb-2 sm:mb-3 block group-hover:scale-110 transition-transform">📜</span>
          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Histórico</h3>
          <p className="text-[10px] sm:text-sm text-gray-500 mt-0.5 sm:mt-1 hidden sm:block">Resultados anteriores</p>
        </button>
      </div>
    </div>
  );
}
