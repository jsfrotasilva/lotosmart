/**
 * LotoSmart - Tipos do Sistema de Loterias
 */

// Tipos de loterias suportadas
export type LotteryType = 
  | 'megasena' 
  | 'lotofacil' 
  | 'quina' 
  | 'lotomania' 
  | 'duplasena' 
  | 'timemania' 
  | 'diadesorte' 
  | 'supersete';

// Configuração de cada loteria
export interface LotteryConfig {
  id: LotteryType;
  name: string;
  shortName: string;
  color: string;
  bgColor: string;
  textColor: string;
  maxNumber: number;
  numbersToSelect: number;
  minNumbers: number;
  maxNumbers: number;
  prizeRanges: number[];
  drawDays: string[];
  price: number;
}

// Premiação
export interface Prize {
  faixa: string;
  winners: number;
  value: number;
}

// Resultado de uma loteria
export interface LotteryResult {
  id: string;
  lottery: LotteryType;
  concurso: number;
  date: string;
  numbers: number[];
  prizes: Prize[];
  accumulated: boolean;
  accumulatedValue: number;
  nextDrawDate?: string;
  nextDrawValue?: number;
  secondDraw?: number[]; // Para Dupla Sena
  teamOfHeart?: string; // Para Timemania
  luckyMonth?: string; // Para Dia de Sorte
}

// Jogo do usuário
export interface UserGame {
  id: string;
  lottery: LotteryType;
  numbers: number[];
  concurso?: number;
  createdAt: string;
  checked: boolean;
  hits?: number;
  prize?: number;
}

// Notificação
export interface Notification {
  id: string;
  type: 'result' | 'win' | 'reminder' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  lottery?: LotteryType;
  concurso?: number;
}

// Estatísticas de números
export interface NumberStats {
  number: number;
  frequency: number;
  lastDraw: number;
  delay: number;
  percentage: number;
}

// Usuário
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

// Configurações de cada loteria
export const LOTTERY_CONFIGS: Record<LotteryType, LotteryConfig> = {
  megasena: {
    id: 'megasena',
    name: 'Mega-Sena',
    shortName: 'Mega',
    color: '#209869',
    bgColor: 'bg-green-500',
    textColor: 'text-green-600',
    maxNumber: 60,
    numbersToSelect: 6,
    minNumbers: 6,
    maxNumbers: 15,
    prizeRanges: [6, 5, 4],
    drawDays: ['Terça', 'Quinta', 'Sábado'],
    price: 5.00
  },
  lotofacil: {
    id: 'lotofacil',
    name: 'Lotofácil',
    shortName: 'Fácil',
    color: '#930089',
    bgColor: 'bg-purple-600',
    textColor: 'text-purple-600',
    maxNumber: 25,
    numbersToSelect: 15,
    minNumbers: 15,
    maxNumbers: 20,
    prizeRanges: [15, 14, 13, 12, 11],
    drawDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
    price: 3.00
  },
  quina: {
    id: 'quina',
    name: 'Quina',
    shortName: 'Quina',
    color: '#260085',
    bgColor: 'bg-blue-700',
    textColor: 'text-blue-700',
    maxNumber: 80,
    numbersToSelect: 5,
    minNumbers: 5,
    maxNumbers: 15,
    prizeRanges: [5, 4, 3, 2],
    drawDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
    price: 2.50
  },
  lotomania: {
    id: 'lotomania',
    name: 'Lotomania',
    shortName: 'Mania',
    color: '#F78100',
    bgColor: 'bg-orange-500',
    textColor: 'text-orange-500',
    maxNumber: 100,
    numbersToSelect: 50,
    minNumbers: 50,
    maxNumbers: 50,
    prizeRanges: [20, 19, 18, 17, 16, 15, 0],
    drawDays: ['Terça', 'Sexta'],
    price: 3.00
  },
  duplasena: {
    id: 'duplasena',
    name: 'Dupla Sena',
    shortName: 'Dupla',
    color: '#A61324',
    bgColor: 'bg-pink-600',
    textColor: 'text-pink-600',
    maxNumber: 50,
    numbersToSelect: 6,
    minNumbers: 6,
    maxNumbers: 15,
    prizeRanges: [6, 5, 4, 3],
    drawDays: ['Terça', 'Quinta', 'Sábado'],
    price: 2.50
  },
  timemania: {
    id: 'timemania',
    name: 'Timemania',
    shortName: 'Time',
    color: '#00FF48',
    bgColor: 'bg-lime-500',
    textColor: 'text-lime-600',
    maxNumber: 80,
    numbersToSelect: 10,
    minNumbers: 10,
    maxNumbers: 10,
    prizeRanges: [7, 6, 5, 4, 3],
    drawDays: ['Terça', 'Quinta', 'Sábado'],
    price: 3.50
  },
  diadesorte: {
    id: 'diadesorte',
    name: 'Dia de Sorte',
    shortName: 'Dia',
    color: '#CB852B',
    bgColor: 'bg-amber-500',
    textColor: 'text-amber-600',
    maxNumber: 31,
    numbersToSelect: 7,
    minNumbers: 7,
    maxNumbers: 15,
    prizeRanges: [7, 6, 5, 4],
    drawDays: ['Terça', 'Quinta', 'Sábado'],
    price: 2.50
  },
  supersete: {
    id: 'supersete',
    name: 'Super Sete',
    shortName: 'S7',
    color: '#A8CF45',
    bgColor: 'bg-cyan-500',
    textColor: 'text-cyan-600',
    maxNumber: 10,
    numbersToSelect: 7,
    minNumbers: 7,
    maxNumbers: 21,
    prizeRanges: [7, 6, 5, 4, 3],
    drawDays: ['Segunda', 'Quarta', 'Sexta'],
    price: 2.50
  }
};

// Lista de meses
export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

// Lista de times (Timemania)
export const TEAMS = [
  'Flamengo/RJ', 'Corinthians/SP', 'São Paulo/SP', 'Palmeiras/SP', 'Santos/SP',
  'Grêmio/RS', 'Internacional/RS', 'Cruzeiro/MG', 'Atlético/MG', 'Vasco/RJ',
  'Botafogo/RJ', 'Fluminense/RJ', 'Bahia/BA', 'Sport/PE', 'Fortaleza/CE'
];

// Helper para formatar valores em Real
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

// Helper para formatar data
export const formatDate = (dateString: string): string => {
  try {
    const [day, month, year] = dateString.split('/');
    if (day && month && year) {
      return dateString;
    }
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  } catch {
    return dateString;
  }
};
