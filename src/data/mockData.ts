import { LotteryResult, UserGame, Notification, NumberStats, LotteryType } from '../types/lottery';

// Resultados simulados das loterias
export const mockResults: LotteryResult[] = [
  {
    id: '1',
    lottery: 'megasena',
    concurso: 2750,
    date: '2024-12-14',
    numbers: [7, 14, 22, 35, 48, 56],
    prizes: [
      { faixa: 'Sena (6 acertos)', winners: 2, value: 45000000 },
      { faixa: 'Quina (5 acertos)', winners: 156, value: 45678.90 },
      { faixa: 'Quadra (4 acertos)', winners: 10234, value: 987.65 }
    ],
    accumulated: false,
    accumulatedValue: 0,
    nextDrawDate: '2024-12-17',
    nextDrawValue: 3500000
  },
  {
    id: '2',
    lottery: 'lotofacil',
    concurso: 3200,
    date: '2024-12-14',
    numbers: [1, 2, 4, 6, 8, 9, 10, 11, 14, 15, 17, 18, 20, 23, 25],
    prizes: [
      { faixa: '15 acertos', winners: 5, value: 1234567.89 },
      { faixa: '14 acertos', winners: 456, value: 1567.89 },
      { faixa: '13 acertos', winners: 12345, value: 30.00 },
      { faixa: '12 acertos', winners: 123456, value: 12.00 },
      { faixa: '11 acertos', winners: 456789, value: 6.00 }
    ],
    accumulated: false,
    accumulatedValue: 0,
    nextDrawDate: '2024-12-16',
    nextDrawValue: 1700000
  },
  {
    id: '3',
    lottery: 'quina',
    concurso: 6540,
    date: '2024-12-14',
    numbers: [12, 28, 45, 67, 78],
    prizes: [
      { faixa: 'Quina (5 acertos)', winners: 0, value: 0 },
      { faixa: 'Quadra (4 acertos)', winners: 89, value: 8765.43 },
      { faixa: 'Terno (3 acertos)', winners: 6543, value: 123.45 },
      { faixa: 'Duque (2 acertos)', winners: 123456, value: 3.21 }
    ],
    accumulated: true,
    accumulatedValue: 15000000,
    nextDrawDate: '2024-12-16',
    nextDrawValue: 16500000
  },
  {
    id: '4',
    lottery: 'lotomania',
    concurso: 2580,
    date: '2024-12-13',
    numbers: [2, 5, 8, 12, 15, 19, 23, 27, 31, 35, 39, 42, 46, 50, 54, 58, 62, 66, 70, 74],
    prizes: [
      { faixa: '20 acertos', winners: 0, value: 0 },
      { faixa: '19 acertos', winners: 3, value: 234567.89 },
      { faixa: '18 acertos', winners: 45, value: 4567.89 },
      { faixa: '17 acertos', winners: 567, value: 345.67 },
      { faixa: '16 acertos', winners: 4567, value: 45.67 },
      { faixa: '15 acertos', winners: 23456, value: 12.34 },
      { faixa: '0 acertos', winners: 12, value: 567890.12 }
    ],
    accumulated: true,
    accumulatedValue: 8500000,
    nextDrawDate: '2024-12-17',
    nextDrawValue: 9200000
  },
  {
    id: '5',
    lottery: 'duplasena',
    concurso: 2650,
    date: '2024-12-14',
    numbers: [8, 15, 23, 31, 42, 49],
    secondDraw: [3, 11, 27, 35, 44, 50],
    prizes: [
      { faixa: 'Sena 1º sorteio', winners: 1, value: 5678901.23 },
      { faixa: 'Sena 2º sorteio', winners: 0, value: 0 },
      { faixa: 'Quina 1º sorteio', winners: 78, value: 5678.90 },
      { faixa: 'Quadra 1º sorteio', winners: 4567, value: 123.45 }
    ],
    accumulated: false,
    accumulatedValue: 0,
    nextDrawDate: '2024-12-17',
    nextDrawValue: 2500000
  },
  {
    id: '6',
    lottery: 'timemania',
    concurso: 2150,
    date: '2024-12-14',
    numbers: [5, 12, 28, 34, 45, 56, 67, 72, 78, 80],
    teamOfHeart: 'Flamengo/RJ',
    prizes: [
      { faixa: '7 acertos', winners: 0, value: 0 },
      { faixa: '6 acertos', winners: 12, value: 34567.89 },
      { faixa: '5 acertos', winners: 456, value: 678.90 },
      { faixa: '4 acertos', winners: 8901, value: 12.34 },
      { faixa: '3 acertos', winners: 67890, value: 3.00 },
      { faixa: 'Time do Coração', winners: 23456, value: 10.00 }
    ],
    accumulated: true,
    accumulatedValue: 12000000,
    nextDrawDate: '2024-12-17',
    nextDrawValue: 13500000
  },
  {
    id: '7',
    lottery: 'diadesorte',
    concurso: 980,
    date: '2024-12-14',
    numbers: [3, 8, 14, 19, 24, 28, 31],
    luckyMonth: 'Dezembro',
    prizes: [
      { faixa: '7 acertos', winners: 1, value: 2345678.90 },
      { faixa: '6 acertos', winners: 45, value: 3456.78 },
      { faixa: '5 acertos', winners: 1234, value: 34.56 },
      { faixa: '4 acertos', winners: 23456, value: 5.00 },
      { faixa: 'Mês da Sorte', winners: 78901, value: 3.00 }
    ],
    accumulated: false,
    accumulatedValue: 0,
    nextDrawDate: '2024-12-17',
    nextDrawValue: 800000
  },
  {
    id: '8',
    lottery: 'supersete',
    concurso: 580,
    date: '2024-12-13',
    numbers: [3, 5, 1, 8, 2, 9, 4],
    prizes: [
      { faixa: '7 acertos', winners: 0, value: 0 },
      { faixa: '6 acertos', winners: 8, value: 45678.90 },
      { faixa: '5 acertos', winners: 234, value: 1234.56 },
      { faixa: '4 acertos', winners: 4567, value: 78.90 },
      { faixa: '3 acertos', winners: 34567, value: 6.00 }
    ],
    accumulated: true,
    accumulatedValue: 4500000,
    nextDrawDate: '2024-12-16',
    nextDrawValue: 5200000
  }
];

// Histórico de resultados para estatísticas
export const mockHistory: Record<LotteryType, LotteryResult[]> = {
  megasena: [
    { ...mockResults[0] },
    { id: 'm2', lottery: 'megasena', concurso: 2749, date: '2024-12-11', numbers: [3, 17, 25, 41, 52, 58], prizes: [], accumulated: false, accumulatedValue: 0, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm3', lottery: 'megasena', concurso: 2748, date: '2024-12-07', numbers: [8, 19, 28, 37, 49, 55], prizes: [], accumulated: true, accumulatedValue: 42000000, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm4', lottery: 'megasena', concurso: 2747, date: '2024-12-05', numbers: [4, 12, 27, 33, 45, 60], prizes: [], accumulated: true, accumulatedValue: 38000000, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm5', lottery: 'megasena', concurso: 2746, date: '2024-12-03', numbers: [1, 15, 23, 38, 47, 54], prizes: [], accumulated: true, accumulatedValue: 35000000, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm6', lottery: 'megasena', concurso: 2745, date: '2024-11-30', numbers: [6, 21, 29, 44, 51, 59], prizes: [], accumulated: false, accumulatedValue: 0, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm7', lottery: 'megasena', concurso: 2744, date: '2024-11-28', numbers: [9, 18, 26, 40, 50, 57], prizes: [], accumulated: false, accumulatedValue: 0, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm8', lottery: 'megasena', concurso: 2743, date: '2024-11-26', numbers: [2, 13, 24, 36, 46, 53], prizes: [], accumulated: true, accumulatedValue: 25000000, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm9', lottery: 'megasena', concurso: 2742, date: '2024-11-23', numbers: [5, 16, 30, 39, 48, 56], prizes: [], accumulated: true, accumulatedValue: 22000000, nextDrawDate: '', nextDrawValue: 0 },
    { id: 'm10', lottery: 'megasena', concurso: 2741, date: '2024-11-21', numbers: [10, 20, 31, 42, 53, 58], prizes: [], accumulated: false, accumulatedValue: 0, nextDrawDate: '', nextDrawValue: 0 }
  ],
  lotofacil: [{ ...mockResults[1] }],
  quina: [{ ...mockResults[2] }],
  lotomania: [{ ...mockResults[3] }],
  duplasena: [{ ...mockResults[4] }],
  timemania: [{ ...mockResults[5] }],
  diadesorte: [{ ...mockResults[6] }],
  supersete: [{ ...mockResults[7] }]
};

// Jogos do usuário
export const mockUserGames: UserGame[] = [
  {
    id: 'g1',
    lottery: 'megasena',
    numbers: [7, 14, 22, 35, 48, 56],
    concurso: 2750,
    createdAt: '2024-12-13',
    checked: true,
    hits: 6,
    prize: 45000000
  },
  {
    id: 'g2',
    lottery: 'megasena',
    numbers: [5, 14, 22, 35, 41, 56],
    concurso: 2750,
    createdAt: '2024-12-13',
    checked: true,
    hits: 4,
    prize: 987.65
  },
  {
    id: 'g3',
    lottery: 'lotofacil',
    numbers: [1, 2, 4, 6, 8, 9, 10, 11, 14, 15, 17, 18, 20, 23, 24],
    concurso: 3200,
    createdAt: '2024-12-13',
    checked: true,
    hits: 14,
    prize: 1567.89
  },
  {
    id: 'g4',
    lottery: 'quina',
    numbers: [12, 28, 45, 67, 78],
    concurso: 6540,
    createdAt: '2024-12-14',
    checked: true,
    hits: 5,
    prize: 0
  },
  {
    id: 'g5',
    lottery: 'megasena',
    numbers: [3, 11, 19, 27, 35, 43],
    createdAt: '2024-12-15',
    checked: false
  },
  {
    id: 'g6',
    lottery: 'lotofacil',
    numbers: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 24, 25, 2],
    createdAt: '2024-12-15',
    checked: false
  }
];

// Notificações
export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    type: 'win',
    title: '🎉 Parabéns! Você ganhou!',
    message: 'Seu jogo da Mega-Sena acertou 4 números! Prêmio: R$ 987,65',
    read: false,
    createdAt: '2024-12-14T22:30:00',
    lottery: 'megasena',
    concurso: 2750
  },
  {
    id: 'n2',
    type: 'result',
    title: 'Novo resultado: Mega-Sena',
    message: 'Concurso 2750 sorteado! Confira seus jogos.',
    read: false,
    createdAt: '2024-12-14T20:00:00',
    lottery: 'megasena',
    concurso: 2750
  },
  {
    id: 'n3',
    type: 'result',
    title: 'Novo resultado: Lotofácil',
    message: 'Concurso 3200 sorteado! Confira seus jogos.',
    read: true,
    createdAt: '2024-12-14T20:00:00',
    lottery: 'lotofacil',
    concurso: 3200
  },
  {
    id: 'n4',
    type: 'reminder',
    title: 'Lembrete: Mega-Sena',
    message: 'O próximo sorteio será amanhã às 20h. Já fez seu jogo?',
    read: true,
    createdAt: '2024-12-13T18:00:00',
    lottery: 'megasena'
  },
  {
    id: 'n5',
    type: 'system',
    title: 'Bem-vindo ao LotoSmart!',
    message: 'Configure suas notificações para não perder nenhum resultado.',
    read: true,
    createdAt: '2024-12-01T10:00:00'
  }
];

// Função para gerar estatísticas de números
export function generateNumberStats(lottery: LotteryType, history: LotteryResult[]): NumberStats[] {
  const config = {
    megasena: 60,
    lotofacil: 25,
    quina: 80,
    lotomania: 100,
    duplasena: 50,
    timemania: 80,
    diadesorte: 31,
    supersete: 10
  };
  
  const maxNumber = config[lottery];
  const stats: NumberStats[] = [];
  
  for (let i = 1; i <= maxNumber; i++) {
    let frequency = 0;
    let lastDraw = 0;
    
    history.forEach((result, index) => {
      if (result.numbers.includes(i)) {
        frequency++;
        if (lastDraw === 0) lastDraw = index + 1;
      }
    });
    
    // Simulando dados para demonstração
    const simulatedFreq = Math.floor(Math.random() * 150) + 50;
    const simulatedDelay = Math.floor(Math.random() * 20);
    
    stats.push({
      number: i,
      frequency: simulatedFreq,
      lastDraw: history.length > 0 ? history[0].concurso - simulatedDelay : 0,
      delay: simulatedDelay,
      percentage: (simulatedFreq / 200) * 100
    });
  }
  
  return stats.sort((a, b) => b.frequency - a.frequency);
}

// Dados pré-gerados para estatísticas da Mega-Sena
export const megaSenaStats: NumberStats[] = [
  { number: 10, frequency: 285, lastDraw: 2750, delay: 0, percentage: 14.2 },
  { number: 53, frequency: 278, lastDraw: 2748, delay: 2, percentage: 13.9 },
  { number: 5, frequency: 275, lastDraw: 2749, delay: 1, percentage: 13.7 },
  { number: 23, frequency: 272, lastDraw: 2747, delay: 3, percentage: 13.6 },
  { number: 42, frequency: 270, lastDraw: 2750, delay: 0, percentage: 13.5 },
  { number: 33, frequency: 268, lastDraw: 2746, delay: 4, percentage: 13.4 },
  { number: 4, frequency: 265, lastDraw: 2745, delay: 5, percentage: 13.2 },
  { number: 27, frequency: 262, lastDraw: 2748, delay: 2, percentage: 13.1 },
  { number: 17, frequency: 260, lastDraw: 2749, delay: 1, percentage: 13.0 },
  { number: 37, frequency: 258, lastDraw: 2744, delay: 6, percentage: 12.9 },
  { number: 51, frequency: 255, lastDraw: 2747, delay: 3, percentage: 12.7 },
  { number: 2, frequency: 252, lastDraw: 2743, delay: 7, percentage: 12.6 },
  { number: 44, frequency: 250, lastDraw: 2750, delay: 0, percentage: 12.5 },
  { number: 28, frequency: 248, lastDraw: 2746, delay: 4, percentage: 12.4 },
  { number: 56, frequency: 245, lastDraw: 2750, delay: 0, percentage: 12.2 },
  { number: 30, frequency: 165, lastDraw: 2720, delay: 30, percentage: 8.2 },
  { number: 55, frequency: 162, lastDraw: 2718, delay: 32, percentage: 8.1 },
  { number: 26, frequency: 158, lastDraw: 2715, delay: 35, percentage: 7.9 },
  { number: 60, frequency: 155, lastDraw: 2712, delay: 38, percentage: 7.7 },
  { number: 9, frequency: 152, lastDraw: 2708, delay: 42, percentage: 7.6 }
];
