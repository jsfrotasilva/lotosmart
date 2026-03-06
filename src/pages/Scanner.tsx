import { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { LOTTERY_CONFIGS, LotteryType } from '../types/lottery';
import LotteryBall from '../components/LotteryBall';

export default function Scanner() {
  const { addGame } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [selectedLottery, setSelectedLottery] = useState<LotteryType>('megasena');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<number[] | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const lotteries = Object.values(LOTTERY_CONFIGS);
  const config = LOTTERY_CONFIGS[selectedLottery];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processImage(file);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImage(file);
    }
  };

  const processImage = async (file: File) => {
    setError(null);
    setScanResult(null);
    
    // Preview da imagem
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Simular processamento de OCR
    setIsScanning(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simular resultado do scanner
    // Em produção, aqui seria a chamada para uma API de OCR
    const mockNumbers = generateMockScanResult();
    
    setScanResult(mockNumbers);
    setIsScanning(false);
  };

  const generateMockScanResult = (): number[] => {
    const numbers: number[] = [];
    const count = config.numbersToSelect;
    const max = config.maxNumber;
    
    while (numbers.length < count) {
      const num = Math.floor(Math.random() * max) + 1;
      if (!numbers.includes(num)) {
        numbers.push(num);
      }
    }
    
    return numbers.sort((a, b) => a - b);
  };

  const handleSaveGame = () => {
    if (scanResult) {
      addGame({
        lottery: selectedLottery,
        numbers: scanResult
      });
      setScanResult(null);
      setPreviewUrl(null);
    }
  };

  const handleReset = () => {
    setScanResult(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Escanear Bilhete</h1>
        <p className="text-gray-500 mt-1">Use a câmera ou envie uma foto do seu bilhete</p>
      </div>

      {/* Lottery Selection */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Tipo de Loteria</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {lotteries.map((lottery) => (
            <button
              key={lottery.id}
              onClick={() => {
                setSelectedLottery(lottery.id);
                handleReset();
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

      {/* Scanner Area */}
      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Enviar Imagem do Bilhete</h2>
        
        {!previewUrl ? (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center hover:border-emerald-400 hover:bg-emerald-50/50 transition-all cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />
            <div className="space-y-4">
              <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div>
                <p className="text-lg font-medium text-gray-900">
                  Arraste uma imagem ou clique para selecionar
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  Formatos suportados: JPG, PNG, HEIC
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button className="btn-primary">
                  📷 Tirar Foto
                </button>
                <button className="btn-secondary">
                  📁 Escolher Arquivo
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Preview */}
            <div className="relative">
              <img 
                src={previewUrl} 
                alt="Bilhete" 
                className="w-full max-h-96 object-contain rounded-xl border border-gray-200"
              />
              <button
                onClick={handleReset}
                className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow-lg hover:bg-white transition-colors"
              >
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              {isScanning && (
                <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                  <div className="bg-white rounded-xl p-6 text-center">
                    <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="font-medium text-gray-900">Escaneando bilhete...</p>
                    <p className="text-sm text-gray-500 mt-1">Identificando números</p>
                  </div>
                </div>
              )}
            </div>

            {/* Scan Result */}
            {scanResult && (
              <div className="p-6 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-200">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-2xl">✅</span>
                  <h3 className="font-semibold text-gray-900">Números Identificados</h3>
                </div>
                <div className="flex flex-wrap gap-2 mb-6">
                  {scanResult.map((num, i) => (
                    <LotteryBall
                      key={i}
                      number={num}
                      lottery={selectedLottery}
                      size="md"
                    />
                  ))}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleSaveGame}
                    className="btn-primary flex-1"
                  >
                    💾 Salvar Jogo
                  </button>
                  <button
                    onClick={handleReset}
                    className="btn-secondary"
                  >
                    Escanear Outro
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <p className="font-medium">❌ {error}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tips */}
      <div className="card p-6 bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-100">
        <h3 className="font-semibold text-amber-900 mb-3">💡 Dicas para melhor leitura</h3>
        <ul className="space-y-2 text-sm text-amber-800">
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>Certifique-se de que a imagem está bem iluminada</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>Evite reflexos e sombras sobre os números</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>Mantenha o bilhete plano e centralizado na foto</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>Verifique sempre se os números foram identificados corretamente</span>
          </li>
        </ul>
      </div>

      {/* How it works */}
      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">📱 Como funciona</h3>
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center text-3xl mb-3">
              1️⃣
            </div>
            <h4 className="font-medium text-gray-900">Fotografe</h4>
            <p className="text-sm text-gray-500 mt-1">
              Tire uma foto do seu bilhete de loteria
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center text-3xl mb-3">
              2️⃣
            </div>
            <h4 className="font-medium text-gray-900">Processamento</h4>
            <p className="text-sm text-gray-500 mt-1">
              Nossa IA identifica os números automaticamente
            </p>
          </div>
          <div className="text-center">
            <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center text-3xl mb-3">
              3️⃣
            </div>
            <h4 className="font-medium text-gray-900">Confirme</h4>
            <p className="text-sm text-gray-500 mt-1">
              Verifique e salve o jogo no sistema
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
