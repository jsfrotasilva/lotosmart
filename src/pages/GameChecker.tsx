import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, LotteryType, UserGame } from '../types/lottery';
import NumberSelector from '../components/NumberSelector';
import LotteryBall from '../components/LotteryBall';

export default function GameChecker() {
  const { 
    userGames, 
    addGame, 
    removeGame,
    checkGame,
    checkAllGames,
    getLatestResult
  } = useApp();

  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [selectedNumbers, setSelectedNumbers] = useState<number[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'checked' | 'won'>('all');

  const lotteries = Object.values(LOTTERY_CONFIGS);

  const filteredGames = userGames.filter((game: UserGame) => {
    if (filter === 'pending') return !game.checked;
    if (filter === 'checked') return game.checked;
    if (filter === 'won') return game.checked && game.prize && game.prize > 0;
    return true;
  });

  const handleAddGame = () => {
    const config = LOTTERY_CONFIGS[selectedLottery];
    if (selectedNumbers.length < config.minNumbers) {
      alert(`Selecione pelo menos ${config.minNumbers} números`);
      return;
    }
    
    addGame({
      lottery: selectedLottery,
      numbers: selectedNumbers
    });
    
    setSelectedNumbers([]);
    setShowAddModal(false);
  };

  const handleCheckGame = (gameId: string) => {
    try {
      checkGame(gameId);
    } catch (error) {
      alert('Não foi possível conferir o jogo. Resultado ainda não disponível.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    }).format(value);
  };

  const pendingCount = userGames.filter((g: UserGame) => !g.checked).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Conferir Jogos</h1>
          <p className="text-gray-500 mt-1">Cadastre e confira seus jogos automaticamente</p>
        </div>
        <div className="flex gap-3">
          {pendingCount > 0 && (
            <button
              onClick={checkAllGames}
              className="btn-secondary flex items-center gap-2"
            >
              ✅ Conferir Todos ({pendingCount})
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Novo Jogo
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'Todos', count: userGames.length },
          { id: 'pending', label: 'Pendentes', count: userGames.filter((g: UserGame) => !g.checked).length },
          { id: 'checked', label: 'Conferidos', count: userGames.filter((g: UserGame) => g.checked).length },
          { id: 'won', label: 'Premiados', count: userGames.filter((g: UserGame) => g.prize && g.prize > 0).length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as typeof filter)}
            className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
              filter === tab.id
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {tab.label}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              filter === tab.id ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Games List */}
      <div className="space-y-4">
        {filteredGames.map((game: UserGame) => {
          const config = LOTTERY_CONFIGS[game.lottery];
          const result = getLatestResult(game.lottery);
          
          return (
            <div key={game.id} className="card overflow-hidden">
              <div 
                className="p-4 text-white flex items-center justify-between"
                style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}dd)` }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎱</span>
                  <div>
                    <h3 className="font-bold">{config.name}</h3>
                    <p className="text-white/80 text-sm">
                      {game.concurso ? `Concurso ${game.concurso}` : 'Aguardando sorteio'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {game.checked ? (
                    game.hits !== undefined && (
                      <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                        game.prize && game.prize > 0 
                          ? 'bg-yellow-400 text-yellow-900' 
                          : 'bg-white/20 text-white'
                      }`}>
                        {game.hits} acertos {game.prize && game.prize > 0 ? '🎉' : ''}
                      </span>
                    )
                  ) : (
                    <span className="bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold">
                      Pendente
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6">
                <p className="text-sm text-gray-500 mb-3">Seus números:</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {game.numbers.map((num: number, i: number) => {
                    const isHit = game.checked && result?.numbers.includes(num);
                    return (
                      <LotteryBall
                        key={i}
                        number={num}
                        lottery={game.lottery}
                        size="md"
                        isHit={isHit}
                      />
                    );
                  })}
                </div>

                {game.checked && result && (
                  <>
                    <p className="text-sm text-gray-500 mb-3">Números sorteados:</p>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {result.numbers.map((num: number, i: number) => (
                        <span
                          key={i}
                          className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
                            ${game.numbers.includes(num) 
                              ? 'bg-emerald-500 text-white ring-2 ring-yellow-400' 
                              : 'bg-gray-100 text-gray-600'
                            }`}
                        >
                          {String(num).padStart(2, '0')}
                        </span>
                      ))}
                    </div>
                  </>
                )}

                {game.prize !== undefined && game.prize > 0 && (
                  <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
                    <div className="flex items-center justify-between">
                      <span className="text-yellow-800 font-medium">🎉 Prêmio ganho:</span>
                      <span className="text-xl font-bold text-yellow-700">{formatCurrency(game.prize)}</span>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                  <span className="text-sm text-gray-500">
                    Cadastrado em {new Date(game.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                  <div className="flex gap-2">
                    {!game.checked && (
                      <button
                        onClick={() => handleCheckGame(game.id)}
                        className="btn-primary text-sm py-2 px-4"
                      >
                        Conferir
                      </button>
                    )}
                    <button
                      onClick={() => removeGame(game.id)}
                      className="text-red-500 hover:text-red-600 p-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredGames.length === 0 && (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">🎱</span>
          <h3 className="text-lg font-semibold text-gray-900">
            {filter === 'all' ? 'Nenhum jogo cadastrado' : 'Nenhum jogo encontrado'}
          </h3>
          <p className="text-gray-500 mt-2">
            {filter === 'all' 
              ? 'Cadastre seus jogos para conferir automaticamente' 
              : 'Tente outro filtro'}
          </p>
          {filter === 'all' && (
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary mt-4"
            >
              Cadastrar Jogo
            </button>
          )}
        </div>
      )}

      {/* Add Game Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-gray-900">Cadastrar Novo Jogo</h2>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSelectedNumbers([]);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Lottery Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Escolha a loteria:
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {lotteries.map((lottery) => (
                    <button
                      key={lottery.id}
                      onClick={() => {
                        setSelectedLottery(lottery.id);
                        setSelectedNumbers([]);
                      }}
                      className={`p-3 rounded-xl font-medium text-sm transition-all flex items-center gap-2 ${
                        selectedLottery === lottery.id
                          ? 'text-white shadow-lg'
                          : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                      style={selectedLottery === lottery.id ? { backgroundColor: lottery.color } : {}}
                    >
                      <span 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: selectedLottery === lottery.id ? 'white' : lottery.color }}
                      />
                      {lottery.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number Selector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Selecione os números:
                </label>
                <NumberSelector
                  lottery={selectedLottery}
                  selectedNumbers={selectedNumbers}
                  onChange={setSelectedNumbers}
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-100 flex gap-3 justify-end sticky bottom-0 bg-white">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSelectedNumbers([]);
                }}
                className="btn-secondary"
              >
                Cancelar
              </button>
              <button
                onClick={handleAddGame}
                disabled={selectedNumbers.length < LOTTERY_CONFIGS[selectedLottery].minNumbers}
                className="btn-primary"
              >
                Cadastrar Jogo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
