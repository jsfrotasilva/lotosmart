import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, LotteryType } from '../types/lottery';
import LotteryBall from '../components/LotteryBall';

export default function Results() {
  const { results, resultsLoading, refreshResults, lastUpdate } = useApp();
  const loading = resultsLoading;
  const [selectedLottery, setSelectedLottery] = useState<LotteryType | 'all'>('all');

  const lotteries = Object.values(LOTTERY_CONFIGS);
  
  const filteredResults = selectedLottery === 'all' 
    ? results 
    : results.filter(r => r.lottery === selectedLottery);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resultados</h1>
          <p className="text-gray-500 mt-1">
            Confira os últimos sorteios das loterias
            {lastUpdate && (
              <span className="text-xs ml-2">
                • Atualizado {lastUpdate.toLocaleTimeString('pt-BR')}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={refreshResults}
          disabled={loading}
          className="btn-primary flex items-center gap-2"
        >
          <svg className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {loading ? 'Atualizando...' : 'Atualizar'}
        </button>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedLottery('all')}
          className={`px-4 py-2 rounded-xl font-medium transition-all ${
            selectedLottery === 'all'
              ? 'bg-gray-900 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
          }`}
        >
          Todas
        </button>
        {lotteries.map((lottery) => (
          <button
            key={lottery.id}
            onClick={() => setSelectedLottery(lottery.id)}
            className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 ${
              selectedLottery === lottery.id
                ? 'text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
            }`}
            style={selectedLottery === lottery.id ? { backgroundColor: lottery.color } : {}}
          >
            <span 
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: selectedLottery === lottery.id ? 'white' : lottery.color }}
            />
            {lottery.shortName}
          </button>
        ))}
      </div>

      {/* Results Grid */}
      <div className="space-y-4">
        {filteredResults.map((result) => {
          const config = LOTTERY_CONFIGS[result.lottery];
          
          return (
            <div key={result.id} className="card overflow-hidden">
              {/* Header */}
              <div 
                className="p-4 text-white"
                style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}dd)` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold">{config.name}</h2>
                    <p className="text-white/80 text-sm">
                      Concurso {result.concurso} • {new Date(result.date).toLocaleDateString('pt-BR', {
                        weekday: 'long',
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  {result.accumulated ? (
                    <span className="bg-yellow-500 text-yellow-900 px-3 py-1 rounded-full text-sm font-bold">
                      ⚡ ACUMULOU!
                    </span>
                  ) : (
                    <span className="bg-green-500/30 text-white px-3 py-1 rounded-full text-sm font-medium">
                      ✓ Com ganhadores
                    </span>
                  )}
                </div>
              </div>

              {/* Numbers */}
              <div className="p-6">
                <p className="text-sm text-gray-500 mb-3">Números sorteados:</p>
                <div className="flex flex-wrap gap-2 mb-6">
                  {result.numbers.map((num, i) => (
                    <LotteryBall 
                      key={i} 
                      number={num} 
                      lottery={result.lottery}
                      size="md"
                    />
                  ))}
                </div>

                {/* Second Draw for Dupla Sena */}
                {result.secondDraw && (
                  <>
                    <p className="text-sm text-gray-500 mb-3">2º Sorteio:</p>
                    <div className="flex flex-wrap gap-2 mb-6">
                      {result.secondDraw.map((num, i) => (
                        <LotteryBall 
                          key={i} 
                          number={num} 
                          lottery={result.lottery}
                          size="md"
                        />
                      ))}
                    </div>
                  </>
                )}

                {/* Team for Timemania */}
                {result.teamOfHeart && (
                  <div className="mb-6 p-3 bg-lime-50 rounded-xl">
                    <p className="text-sm text-gray-500">Time do Coração:</p>
                    <p className="font-bold text-lime-700">{result.teamOfHeart}</p>
                  </div>
                )}

                {/* Month for Dia de Sorte */}
                {result.luckyMonth && (
                  <div className="mb-6 p-3 bg-amber-50 rounded-xl">
                    <p className="text-sm text-gray-500">Mês da Sorte:</p>
                    <p className="font-bold text-amber-700">{result.luckyMonth}</p>
                  </div>
                )}

                {/* Prizes */}
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-500 mb-3">Premiação:</p>
                  <div className="space-y-2">
                    {result.prizes.map((prize, i) => (
                      <div 
                        key={i} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <span className="text-sm text-gray-700">{prize.faixa}</span>
                        <div className="text-right">
                          <span className="text-xs text-gray-500 block">
                            {prize.winners} {prize.winners === 1 ? 'ganhador' : 'ganhadores'}
                          </span>
                          <span className="font-bold text-emerald-600">
                            {prize.value > 0 ? formatCurrency(prize.value) : '—'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Draw */}
                {result.nextDrawValue > 0 && (
                  <div className="mt-4 p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Próximo sorteio</p>
                        <p className="text-sm text-emerald-700 font-medium">
                          {new Date(result.nextDrawDate).toLocaleDateString('pt-BR', {
                            weekday: 'long',
                            day: '2-digit',
                            month: 'long'
                          })}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">Prêmio estimado</p>
                        <p className="text-xl font-bold text-emerald-600">
                          {formatCurrency(result.nextDrawValue)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredResults.length === 0 && (
        <div className="card p-12 text-center">
          <span className="text-5xl mb-4 block">🎱</span>
          <h3 className="text-lg font-semibold text-gray-900">Nenhum resultado encontrado</h3>
          <p className="text-gray-500 mt-2">Selecione outra loteria ou atualize os resultados</p>
        </div>
      )}
    </div>
  );
}
