import { useState } from 'react';
import { LOTTERY_CONFIGS, LotteryType } from '../types/lottery';
import { megaSenaStats } from '../data/mockData';

export default function Statistics() {
  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [view, setView] = useState<'frequency' | 'delayed' | 'pairs'>('frequency');

  const lotteries = Object.values(LOTTERY_CONFIGS);
  const config = LOTTERY_CONFIGS[selectedLottery];

  // Para demonstração, usamos dados da Mega-Sena
  const stats = megaSenaStats;
  const maxFreq = Math.max(...stats.map(s => s.frequency));
  
  const hotNumbers = stats.slice(0, 10);
  const coldNumbers = [...stats].sort((a, b) => a.frequency - b.frequency).slice(0, 10);
  const delayedNumbers = [...stats].sort((a, b) => b.delay - a.delay).slice(0, 10);

  // Pares mais sorteados (simulado)
  const commonPairs = [
    { pair: [10, 53], frequency: 45 },
    { pair: [5, 23], frequency: 42 },
    { pair: [17, 42], frequency: 40 },
    { pair: [33, 51], frequency: 38 },
    { pair: [4, 27], frequency: 36 },
    { pair: [28, 56], frequency: 35 },
    { pair: [2, 44], frequency: 34 },
    { pair: [37, 53], frequency: 33 },
    { pair: [10, 17], frequency: 32 },
    { pair: [23, 42], frequency: 31 }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Estatísticas</h1>
        <p className="text-gray-500 mt-1">Análise completa dos números sorteados</p>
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

      {/* View Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'frequency', label: '📊 Frequência' },
          { id: 'delayed', label: '⏰ Atrasados' },
          { id: 'pairs', label: '🔗 Pares' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setView(tab.id as typeof view)}
            className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
              view === tab.id
                ? 'bg-gray-900 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-gray-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Hot Numbers */}
        <div className="card">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              🔥 Números Mais Sorteados
            </h3>
          </div>
          <div className="p-4 space-y-3">
            {hotNumbers.map((stat, index) => (
              <div key={stat.number} className="flex items-center gap-3">
                <span className="w-6 text-sm text-gray-400 font-medium">{index + 1}º</span>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg"
                  style={{ backgroundColor: config.color }}
                >
                  {String(stat.number).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill bg-gradient-to-r from-emerald-400 to-green-500"
                      style={{ width: `${(stat.frequency / maxFreq) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700 w-16 text-right">
                  {stat.frequency}x
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cold Numbers */}
        <div className="card">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              ❄️ Números Menos Sorteados
            </h3>
          </div>
          <div className="p-4 space-y-3">
            {coldNumbers.map((stat, index) => (
              <div key={stat.number} className="flex items-center gap-3">
                <span className="w-6 text-sm text-gray-400 font-medium">{index + 1}º</span>
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg bg-gradient-to-br from-blue-400 to-blue-600"
                >
                  {String(stat.number).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <div className="progress-bar">
                    <div 
                      className="progress-fill bg-gradient-to-r from-blue-400 to-cyan-500"
                      style={{ width: `${(stat.frequency / maxFreq) * 100}%` }}
                    />
                  </div>
                </div>
                <span className="text-sm font-semibold text-gray-700 w-16 text-right">
                  {stat.frequency}x
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Delayed Numbers */}
      {view === 'delayed' && (
        <div className="card">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              ⏰ Números Atrasados
              <span className="text-sm font-normal text-gray-500">
                (mais concursos sem sair)
              </span>
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
              {delayedNumbers.map((stat) => (
                <div key={stat.number} className="text-center">
                  <div 
                    className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-white font-bold shadow-lg bg-gradient-to-br from-amber-400 to-orange-500"
                  >
                    {String(stat.number).padStart(2, '0')}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {stat.delay} sorteios
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Common Pairs */}
      {view === 'pairs' && (
        <div className="card">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              🔗 Pares Mais Sorteados Juntos
            </h3>
          </div>
          <div className="p-6">
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {commonPairs.map((item, index) => (
                <div 
                  key={index} 
                  className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-100"
                >
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: config.color }}
                    >
                      {String(item.pair[0]).padStart(2, '0')}
                    </div>
                    <span className="text-gray-400">+</span>
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ backgroundColor: config.color }}
                    >
                      {String(item.pair[1]).padStart(2, '0')}
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-600">
                    <span className="font-semibold">{item.frequency}x</span> juntos
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Frequency Distribution */}
      <div className="card">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">📈 Distribuição de Frequência</h3>
        </div>
        <div className="p-6">
          <div className="h-64 flex items-end gap-1">
            {stats.slice(0, 30).map((stat) => {
              const height = (stat.frequency / maxFreq) * 100;
              const isHot = stat.frequency > maxFreq * 0.85;
              const isCold = stat.frequency < maxFreq * 0.6;
              
              return (
                <div 
                  key={stat.number}
                  className="flex-1 group relative"
                >
                  <div 
                    className={`w-full rounded-t transition-all duration-300 hover:opacity-80 ${
                      isHot ? 'bg-gradient-to-t from-red-500 to-orange-400' :
                      isCold ? 'bg-gradient-to-t from-blue-500 to-cyan-400' :
                      'bg-gradient-to-t from-emerald-500 to-green-400'
                    }`}
                    style={{ height: `${height}%` }}
                  />
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="bg-gray-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                      Nº {stat.number}: {stat.frequency}x
                    </div>
                  </div>
                  <p className="text-[10px] text-center text-gray-400 mt-1">
                    {stat.number}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="flex justify-center gap-6 mt-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-gradient-to-r from-red-500 to-orange-400" />
              <span className="text-gray-600">Quente</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-gradient-to-r from-emerald-500 to-green-400" />
              <span className="text-gray-600">Normal</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-gradient-to-r from-blue-500 to-cyan-400" />
              <span className="text-gray-600">Frio</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center text-2xl">
              🎯
            </div>
            <div>
              <p className="text-sm text-gray-500">Total de Concursos</p>
              <p className="text-2xl font-bold text-gray-900">2.750</p>
            </div>
          </div>
        </div>
        
        <div className="card p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center text-2xl">
              📊
            </div>
            <div>
              <p className="text-sm text-gray-500">Média por Número</p>
              <p className="text-2xl font-bold text-gray-900">234</p>
            </div>
          </div>
        </div>
        
        <div className="card p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-100">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center text-2xl">
              🔢
            </div>
            <div>
              <p className="text-sm text-gray-500">Números Analisados</p>
              <p className="text-2xl font-bold text-gray-900">{config.maxNumber}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
