import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, LotteryType } from '../types/lottery';
import LotteryBall from '../components/LotteryBall';

export default function GameGenerator() {
  const { generateSmartGame, addGame, resultsLoading } = useApp();
  
  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [strategy, setStrategy] = useState<'hot' | 'cold' | 'balanced' | 'random'>('balanced');
  const [quantity, setQuantity] = useState(1);
  const [generatedGames, setGeneratedGames] = useState<number[][]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const lotteries = Object.values(LOTTERY_CONFIGS);
  const config = LOTTERY_CONFIGS[selectedLottery];

  const strategies = [
    { 
      id: 'hot', 
      name: 'Números Quentes 🔥', 
      description: 'Prioriza números que mais saíram',
      color: 'from-red-500 to-orange-500'
    },
    { 
      id: 'cold', 
      name: 'Números Frios ❄️', 
      description: 'Prioriza números atrasados',
      color: 'from-blue-500 to-cyan-500'
    },
    { 
      id: 'balanced', 
      name: 'Equilibrado ⚖️', 
      description: 'Mix de quentes, frios e aleatórios',
      color: 'from-purple-500 to-pink-500'
    },
    { 
      id: 'random', 
      name: 'Aleatório 🎲', 
      description: 'Números totalmente aleatórios',
      color: 'from-gray-500 to-gray-700'
    }
  ];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setGeneratedGames([]);
    
    try {
      const games: number[][] = [];
      for (let i = 0; i < quantity; i++) {
        // Agora generateSmartGame é assíncrono
        const numbers = await generateSmartGame(selectedLottery, strategy);
        games.push(numbers);
      }
      
      setGeneratedGames(games);
    } catch (error) {
      console.error('Erro ao gerar jogos:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGame = (numbers: number[]) => {
    addGame({
      lottery: selectedLottery,
      numbers
    });
  };

  const handleSaveAll = () => {
    generatedGames.forEach(numbers => {
      addGame({
        lottery: selectedLottery,
        numbers
      });
    });
    setGeneratedGames([]);
  };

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gerador Inteligente</h1>
          <p className="text-gray-500 mt-1">Gere combinações baseadas em estatísticas reais da API</p>
        </div>
        {resultsLoading && (
          <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Carregando dados...
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lottery Selection */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">1. Escolha a Loteria</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {lotteries.map((lottery) => (
                <button
                  key={lottery.id}
                  onClick={() => {
                    setSelectedLottery(lottery.id);
                    setGeneratedGames([]);
                  }}
                  className={`p-4 rounded-xl font-medium transition-all ${
                    selectedLottery === lottery.id
                      ? 'text-white shadow-lg scale-105'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                  }`}
                  style={selectedLottery === lottery.id ? { backgroundColor: lottery.color } : {}}
                >
                  <span className="text-2xl block mb-2">🎱</span>
                  {lottery.name}
                </button>
              ))}
            </div>
          </div>

          {/* Strategy Selection */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">2. Escolha a Estratégia</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {strategies.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStrategy(s.id as typeof strategy)}
                  className={`p-4 rounded-xl text-left transition-all ${
                    strategy === s.id
                      ? `bg-gradient-to-r ${s.color} text-white shadow-lg`
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <h3 className="font-semibold">{s.name}</h3>
                  <p className={`text-sm mt-1 ${strategy === s.id ? 'text-white/80' : 'text-gray-500'}`}>
                    {s.description}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 mb-4">3. Quantidade de Jogos</h2>
            <div className="flex items-center gap-4">
              <input
                type="range"
                min="1"
                max="10"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="w-16 text-center">
                <span className="text-2xl font-bold text-emerald-600">{quantity}</span>
                <span className="text-sm text-gray-500 block">jogos</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-3">
              Custo total: <span className="font-semibold text-gray-900">
                {formatCurrency(config.price * quantity)}
              </span>
            </p>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-3"
          >
            {isGenerating ? (
              <>
                <svg className="w-6 h-6 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Gerando com dados da API...
              </>
            ) : (
              <>
                🎲 Gerar {quantity} {quantity === 1 ? 'Jogo' : 'Jogos'}
              </>
            )}
          </button>
        </div>

        {/* Info Panel */}
        <div className="space-y-6">
          {/* Selected Lottery Info */}
          <div 
            className="card p-6 text-white"
            style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}dd)` }}
          >
            <h3 className="font-bold text-lg">{config.name}</h3>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="opacity-80">Números:</span>
                <span className="font-semibold">{config.numbersToSelect} de {config.maxNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Preço:</span>
                <span className="font-semibold">{formatCurrency(config.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Sorteios:</span>
                <span className="font-semibold">{config.drawDays.join(', ')}</span>
              </div>
            </div>
          </div>

          {/* API Status */}
          <div className="card p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-100">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <h3 className="font-semibold text-green-900">API Conectada</h3>
            </div>
            <p className="text-sm text-green-800">
              Estatísticas baseadas em dados reais da Caixa Econômica Federal.
            </p>
          </div>

          {/* Strategy Info */}
          <div className="card p-6">
            <h3 className="font-semibold text-gray-900 mb-3">💡 Sobre a Estratégia</h3>
            <div className="text-sm text-gray-600 space-y-2">
              {strategy === 'hot' && (
                <p>
                  <strong>Números Quentes:</strong> São os números que mais apareceram nos últimos sorteios. 
                  A teoria é que esses números estão "em alta" e podem continuar saindo.
                </p>
              )}
              {strategy === 'cold' && (
                <p>
                  <strong>Números Frios:</strong> São os números que menos apareceram ou estão atrasados. 
                  A teoria é que esses números "devem" sair em breve para equilibrar a estatística.
                </p>
              )}
              {strategy === 'balanced' && (
                <p>
                  <strong>Equilibrado:</strong> Combina números quentes e frios com alguns aleatórios. 
                  É a estratégia mais conservadora e diversificada.
                </p>
              )}
              {strategy === 'random' && (
                <p>
                  <strong>Aleatório:</strong> Números completamente aleatórios, como a surpresinha. 
                  Todas as combinações têm a mesma chance.
                </p>
              )}
            </div>
          </div>

          {/* Tips */}
          <div className="card p-6 bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100">
            <h3 className="font-semibold text-amber-900 mb-2">⚠️ Lembre-se</h3>
            <p className="text-sm text-amber-800">
              Loterias são jogos de azar. Estratégias estatísticas não garantem ganhos. 
              Jogue com responsabilidade e apenas o que pode perder.
            </p>
          </div>
        </div>
      </div>

      {/* Generated Games */}
      {generatedGames.length > 0 && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900 text-lg">
              🎉 Jogos Gerados ({generatedGames.length})
            </h2>
            <button
              onClick={handleSaveAll}
              className="btn-primary text-sm"
            >
              Salvar Todos
            </button>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {generatedGames.map((numbers, index) => (
              <div 
                key={index} 
                className="p-4 bg-gray-50 rounded-xl border border-gray-100"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-500">Jogo {index + 1}</span>
                  <button
                    onClick={() => handleSaveGame(numbers)}
                    className="text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                  >
                    Salvar
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {numbers.map((num, i) => (
                    <LotteryBall
                      key={i}
                      number={num}
                      lottery={selectedLottery}
                      size="sm"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
