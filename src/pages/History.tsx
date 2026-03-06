import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, LotteryType, LotteryResult } from '../types/lottery';
import LotteryBall from '../components/LotteryBall';

export default function History() {
  const { getResultHistory, resultsLoading } = useApp();
  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [searchConcurso, setSearchConcurso] = useState('');
  const [history, setHistory] = useState<LotteryResult[]>([]);
  const [loading, setLoading] = useState(false);

  const lotteries = Object.values(LOTTERY_CONFIGS);
  const config = LOTTERY_CONFIGS[selectedLottery];

  // Carrega histórico quando muda a loteria
  useEffect(() => {
    const loadHistory = async () => {
      setLoading(true);
      try {
        const results = await getResultHistory(selectedLottery);
        setHistory(results);
      } catch (error) {
        console.error('Erro ao carregar histórico:', error);
        setHistory([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadHistory();
  }, [selectedLottery, getResultHistory]);

  const filteredHistory = searchConcurso 
    ? history.filter((r: LotteryResult) => r.concurso.toString().includes(searchConcurso))
    : history;

  const formatCurrency = (value: number) => {
    if (value === 0) return '—';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const isLoading = loading || resultsLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Histórico de Concursos</h1>
          <p className="text-gray-500 mt-1">Consulte resultados de concursos anteriores via API</p>
        </div>
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Carregando da API...
          </div>
        )}
      </div>

      {/* Lottery Selection */}
      <div className="flex flex-wrap gap-2">
        {lotteries.map((lottery) => (
          <button
            key={lottery.id}
            onClick={() => setSelectedLottery(lottery.id)}
            className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 ${
              selectedLottery === lottery.id
                ? 'text-white shadow-lg'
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

      {/* Search */}
      <div className="card p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar por número do concurso..."
            value={searchConcurso}
            onChange={(e) => setSearchConcurso(e.target.value)}
            className="input-field pl-12"
          />
          <svg 
            className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Results Table */}
      <div className="card overflow-hidden">
        <div 
          className="p-4 text-white"
          style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}dd)` }}
        >
          <h2 className="font-bold text-lg">{config.name}</h2>
          <p className="text-white/80 text-sm">
            {isLoading ? 'Carregando...' : `${filteredHistory.length} resultados encontrados`}
          </p>
        </div>

        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center">
            <svg className="w-12 h-12 animate-spin text-emerald-500 mb-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <p className="text-gray-500">Buscando dados da API de Loterias...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Concurso
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Números Sorteados
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Prêmio
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredHistory.map((result: LotteryResult) => (
                  <tr key={result.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <span className="font-bold text-gray-900">#{result.concurso}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-gray-600">
                        {new Date(result.date).toLocaleDateString('pt-BR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric'
                        })}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {result.numbers.map((num: number, i: number) => (
                          <LotteryBall
                            key={i}
                            number={num}
                            lottery={selectedLottery}
                            size="sm"
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-semibold text-emerald-600">
                        {result.prizes.length > 0 && result.prizes[0].value > 0
                          ? formatCurrency(result.prizes[0].value)
                          : formatCurrency(result.accumulatedValue)
                        }
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {result.accumulated ? (
                        <span className="badge badge-warning">Acumulou</span>
                      ) : (
                        <span className="badge badge-success">Com ganhador</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!isLoading && filteredHistory.length === 0 && (
          <div className="p-12 text-center">
            <span className="text-5xl mb-4 block">📜</span>
            <h3 className="text-lg font-semibold text-gray-900">Nenhum resultado encontrado</h3>
            <p className="text-gray-500 mt-2">
              {searchConcurso 
                ? 'Tente outro número de concurso' 
                : 'Não foi possível carregar o histórico. A API pode estar indisponível.'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination Info */}
      {!isLoading && filteredHistory.length > 0 && (
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Mostrando {filteredHistory.length} resultados (dados da API)</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-green-600">API Online</span>
          </div>
        </div>
      )}
    </div>
  );
}
