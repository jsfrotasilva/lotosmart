import { useState, useEffect } from 'react';
import { LotteryType, LOTTERY_CONFIGS } from '../types/lottery';

interface NumberSelectorProps {
  lottery: LotteryType;
  selectedNumbers: number[];
  onChange: (numbers: number[]) => void;
  maxSelect?: number;
  minSelect?: number;
  disabled?: boolean;
}

export default function NumberSelector({
  lottery,
  selectedNumbers,
  onChange,
  maxSelect,
  minSelect,
  disabled = false
}: NumberSelectorProps) {
  const config = LOTTERY_CONFIGS[lottery];
  const max = maxSelect || config.maxNumbers;
  const min = minSelect || config.minNumbers;
  
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedNumbers.length > max) {
      setError(`Máximo de ${max} números`);
    } else if (selectedNumbers.length > 0 && selectedNumbers.length < min) {
      setError(`Mínimo de ${min} números`);
    } else {
      setError(null);
    }
  }, [selectedNumbers, max, min]);

  const handleToggle = (num: number) => {
    if (disabled) return;
    
    if (selectedNumbers.includes(num)) {
      onChange(selectedNumbers.filter(n => n !== num));
    } else {
      if (selectedNumbers.length >= max) {
        setError(`Máximo de ${max} números`);
        setTimeout(() => setError(null), 2000);
        return;
      }
      onChange([...selectedNumbers, num].sort((a, b) => a - b));
    }
  };

  const handleClear = () => {
    onChange([]);
  };

  const handleRandom = () => {
    const numbers: number[] = [];
    while (numbers.length < config.numbersToSelect) {
      const num = Math.floor(Math.random() * config.maxNumber) + 1;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    onChange(numbers.sort((a, b) => a - b));
  };

  const colorClass = {
    megasena: 'bg-green-500 border-green-500',
    lotofacil: 'bg-purple-500 border-purple-500',
    quina: 'bg-blue-600 border-blue-600',
    lotomania: 'bg-orange-500 border-orange-500',
    duplasena: 'bg-pink-500 border-pink-500',
    timemania: 'bg-lime-500 border-lime-500',
    diadesorte: 'bg-amber-500 border-amber-500',
    supersete: 'bg-cyan-500 border-cyan-500',
  }[lottery];

  // Para Super Sete, o layout é diferente (7 colunas de 0-9)
  if (lottery === 'supersete') {
    return (
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="text-xs sm:text-sm text-gray-500">
            Selecione 1 número para cada coluna (0-9)
          </div>
          <div className="flex gap-2">
            <button onClick={handleClear} className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3">
              Limpar
            </button>
            <button onClick={handleRandom} className="btn btn-primary text-xs sm:text-sm py-1.5 px-3">
              Aleatório
            </button>
          </div>
        </div>
        
        {/* Scrollable on mobile */}
        <div className="overflow-x-auto -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 min-w-[320px] sm:min-w-0">
            {[1, 2, 3, 4, 5, 6, 7].map(col => (
              <div key={col} className="space-y-1.5 sm:space-y-2">
                <div className="text-center text-[10px] sm:text-xs font-semibold text-gray-400">
                  Col {col}
                </div>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                  <button
                    key={`${col}-${num}`}
                    disabled={disabled}
                    onClick={() => handleToggle(col * 10 + num)}
                    className={`w-full h-8 sm:h-10 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200 border-2 ${
                      selectedNumbers.includes(col * 10 + num)
                        ? `${colorClass} text-white shadow-lg`
                        : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-cyan-400 hover:bg-cyan-50 active:bg-cyan-100'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
        
        {error && (
          <p className="text-red-500 text-xs sm:text-sm text-center">{error}</p>
        )}
      </div>
    );
  }

  // Calculate optimal grid columns based on maxNumber
  const getGridCols = () => {
    if (config.maxNumber <= 25) return 'grid-cols-5 sm:grid-cols-5 md:grid-cols-5';
    if (config.maxNumber <= 50) return 'grid-cols-6 sm:grid-cols-8 md:grid-cols-10';
    if (config.maxNumber <= 60) return 'grid-cols-6 sm:grid-cols-10 md:grid-cols-10';
    return 'grid-cols-8 sm:grid-cols-10 md:grid-cols-10';
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="text-xs sm:text-sm text-gray-500">
          Selecione de {min} a {max} números
          <span className="ml-2 font-semibold text-gray-700">
            ({selectedNumbers.length}/{max})
          </span>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleClear} 
            className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
          >
            Limpar
          </button>
          <button 
            onClick={handleRandom} 
            className="btn btn-primary text-xs sm:text-sm py-1.5 px-3"
          >
            🎲 Surpresinha
          </button>
        </div>
      </div>

      {/* Number Grid - Responsive */}
      <div className={`grid ${getGridCols()} gap-1.5 sm:gap-2`}>
        {Array.from({ length: config.maxNumber }, (_, i) => i + 1).map(num => (
          <button
            key={num}
            disabled={disabled}
            onClick={() => handleToggle(num)}
            className={`aspect-square w-full min-w-[36px] sm:min-w-[40px] max-w-[48px] rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all duration-200 border-2 ${
              selectedNumbers.includes(num)
                ? `${colorClass} text-white shadow-lg`
                : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-emerald-400 hover:bg-emerald-50 active:bg-emerald-100'
            }`}
          >
            {String(num).padStart(2, '0')}
          </button>
        ))}
      </div>

      {error && (
        <p className="text-red-500 text-xs sm:text-sm text-center animate-fade-in">{error}</p>
      )}

      {/* Selected Numbers Preview */}
      {selectedNumbers.length > 0 && (
        <div className="p-3 sm:p-4 bg-gray-50 rounded-xl">
          <p className="text-xs sm:text-sm text-gray-500 mb-2">Números selecionados:</p>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {selectedNumbers.map(num => (
              <span
                key={num}
                onClick={() => handleToggle(num)}
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full ${colorClass} text-white font-bold flex items-center justify-center text-xs sm:text-sm shadow-lg cursor-pointer hover:opacity-80 active:scale-95 transition-all`}
              >
                {String(num).padStart(2, '0')}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
