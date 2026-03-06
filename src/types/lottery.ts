// Tipos para o sistema de loterias

export type LotteryType = 
  | 'megasena' 
  | 'lotofacil' 
  | 'quina' 
  | 'lotomania' 
  | 'duplasena' 
  | 'timemania' 
  | 'diadesorte' 
  | 'supersete';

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

export interface LotteryResult {
  id: string;
  lottery: LotteryType;
  concurso: number;
  date: string;
  numbers: number[];
  prizes: Prize[];
  accumulated: boolean;
  accumulatedValue: number;
  nextDrawDate: string;
  nextDrawValue: number;
  secondDraw?: number[]; // Para Dupla Sena
  teamOfHeart?: string; // Para Timemania
  luckyMonth?: string; // Para Dia de Sorte
}

export interface Prize {
  faixa: string;
  winners: number;
  value: number;
}

export interface UserGame {
  id: string;
  lottery: LotteryType;
  numbers: number[];
  concurso?: number;
  createdAt: string;
  checked: boolean;
  hits?: number;
  prize?: number;
  result?: LotteryResult;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt: string;
  notifications: boolean;
  games: UserGame[];
}

export interface NumberStats {
  number: number;
  frequency: number;
  lastDraw: number;
  delay: number; // Quantos sorteios sem aparecer
  percentage: number;
}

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

export const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export const TEAMS = [
  'ABC/RN', 'América/MG', 'América/RN', 'Atlético/GO', 'Atlético/MG', 'Atlético/PR',
  'Avaí/SC', 'Bahia/BA', 'Botafogo/PB', 'Botafogo/RJ', 'Bragantino/SP', 'Ceará/CE',
  'Chapecoense/SC', 'Corinthians/SP', 'Coritiba/PR', 'Criciúma/SC', 'Cruzeiro/MG',
  'CSA/AL', 'Cuiabá/MT', 'Figueirense/SC', 'Flamengo/RJ', 'Fluminense/RJ',
  'Fortaleza/CE', 'Goiás/GO', 'Grêmio/RS', 'Guarani/SP', 'Internacional/RS',
  'Joinville/SC', 'Juventude/RS', 'Londrina/PR', 'Náutico/PE', 'Operário/PR',
  'Palmeiras/SP', 'Paraná/PR', 'Paysandu/PA', 'Ponte Preta/SP', 'Portuguesa/SP',
  'Remo/PA', 'Sampaio Corrêa/MA', 'Santa Cruz/PE', 'Santos/SP', 'São Caetano/SP',
  'São Paulo/SP', 'Sport/PE', 'Treze/PB', 'Vila Nova/GO', 'Vitória/BA', 'Vasco/RJ'
];
