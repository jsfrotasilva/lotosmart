/**
 * =====================================================
 * LOTOSMART - Serviço de Integração com API de Loterias
 * =====================================================
 * 
 * Este serviço conecta com a API pública de loterias brasileiras
 * para obter resultados em tempo real.
 * 
 * API utilizada: https://loteriascaixa-api.herokuapp.com
 * 
 * Loterias suportadas:
 * - megasena, lotofacil, quina, lotomania
 * - duplasena, timemania, diadesorte, supersete
 */

import { LotteryResult, LotteryType, Prize, LOTTERY_CONFIGS } from '../types/lottery';

// URL base da API de loterias (API pública não oficial)
const API_BASE_URL = 'https://loteriascaixa-api.herokuapp.com/api';

// URL alternativa caso a principal falhe
// const API_BACKUP_URL = 'https://apiloterias.com.br/app/resultado';

// Interface da resposta da API
interface APIResponse {
  loteria: string;
  concurso: number;
  data: string;
  local: string;
  dezenas: string[];
  dezenasOrdemSorteio?: string[];
  tpimoMes?: string;
  timeCoracao?: string;
  premiacoes: {
    descricao: string;
    faixa: number;
    ganhadores: number;
    valorPremio: number;
  }[];
  estadosPremiados?: string[];
  acumulou: boolean;
  acumuladaProxConcurso: number;
  dataProxConcurso: string;
  proxConcurso: number;
  valorArrecadado: number;
  valorAcumuladoConcurso_0_5?: number;
  valorAcumuladoConcursoEspecial?: number;
  valorAcumuladoProxConcurso: number;
  valorEstimadoProxConcurso: number;
  // Dupla Sena
  dezenas2?: string[];
}

// Cache para evitar requisições repetidas
const cache: Map<string, { data: LotteryResult; timestamp: number }> = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

/**
 * Busca o último resultado de uma loteria
 */
export async function fetchLatestResult(lottery: LotteryType): Promise<LotteryResult | null> {
  const cacheKey = `latest-${lottery}`;
  const cached = cache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log(`[Cache] Retornando resultado em cache para ${lottery}`);
    return cached.data;
  }

  try {
    console.log(`[API] Buscando último resultado de ${lottery}...`);
    const response = await fetch(`${API_BASE_URL}/${lottery}/latest`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: APIResponse = await response.json();
    const result = transformAPIResponse(data, lottery);
    
    cache.set(cacheKey, { data: result, timestamp: Date.now() });
    console.log(`[API] Resultado obtido: Concurso ${result.concurso}`);
    return result;
  } catch (error) {
    console.error(`[API] Erro ao buscar resultado de ${lottery}:`, error);
    return null;
  }
}

/**
 * Busca um concurso específico
 */
export async function fetchResultByContest(
  lottery: LotteryType, 
  contestNumber: number
): Promise<LotteryResult | null> {
  const cacheKey = `${lottery}-${contestNumber}`;
  const cached = cache.get(cacheKey);
  
  if (cached) {
    return cached.data;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/${lottery}/${contestNumber}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data: APIResponse = await response.json();
    const result = transformAPIResponse(data, lottery);
    
    cache.set(cacheKey, { data: result, timestamp: Date.now() });
    return result;
  } catch (error) {
    console.error(`[API] Erro ao buscar concurso ${contestNumber} de ${lottery}:`, error);
    return null;
  }
}

/**
 * Busca múltiplos resultados recentes de uma loteria
 */
export async function fetchRecentResults(
  lottery: LotteryType, 
  count: number = 10
): Promise<LotteryResult[]> {
  try {
    // Primeiro busca o último para saber o número do concurso atual
    const latest = await fetchLatestResult(lottery);
    if (!latest) return [];

    const results: LotteryResult[] = [latest];
    const promises: Promise<LotteryResult | null>[] = [];

    // Busca os concursos anteriores em paralelo
    for (let i = 1; i < count; i++) {
      const contestNumber = latest.concurso - i;
      if (contestNumber > 0) {
        promises.push(fetchResultByContest(lottery, contestNumber));
      }
    }

    const additionalResults = await Promise.all(promises);
    additionalResults.forEach(result => {
      if (result) results.push(result);
    });

    return results.sort((a, b) => b.concurso - a.concurso);
  } catch (error) {
    console.error(`[API] Erro ao buscar resultados recentes de ${lottery}:`, error);
    return [];
  }
}

/**
 * Busca os últimos resultados de todas as loterias
 */
export async function fetchAllLatestResults(): Promise<LotteryResult[]> {
  const lotteries: LotteryType[] = [
    'megasena', 'lotofacil', 'quina', 'lotomania',
    'duplasena', 'timemania', 'diadesorte', 'supersete'
  ];

  console.log('[API] Buscando resultados de todas as loterias...');
  
  const promises = lotteries.map(lottery => fetchLatestResult(lottery));
  const results = await Promise.all(promises);
  
  const validResults = results.filter((r): r is LotteryResult => r !== null);
  console.log(`[API] ${validResults.length} resultados obtidos`);
  
  return validResults;
}

/**
 * Busca histórico para estatísticas
 */
export async function fetchHistoryForStatistics(
  lottery: LotteryType,
  count: number = 50
): Promise<LotteryResult[]> {
  return fetchRecentResults(lottery, count);
}

/**
 * Transforma a resposta da API no formato interno
 */
function transformAPIResponse(data: APIResponse, lottery: LotteryType): LotteryResult {
  // Formata a data
  const dateParts = data.data.split('/');
  const formattedDate = dateParts.length === 3 
    ? `${dateParts[2]}-${dateParts[1]}-${dateParts[0]}`
    : data.data;

  // Transforma premiações
  const prizes: Prize[] = data.premiacoes.map(p => ({
    faixa: p.descricao,
    winners: p.ganhadores,
    value: p.valorPremio
  }));

  // Valor acumulado
  const accumulatedValue = data.acumulou 
    ? data.acumuladaProxConcurso || data.valorAcumuladoProxConcurso || 0
    : 0;

  return {
    id: `${lottery}-${data.concurso}`,
    lottery: lottery,
    concurso: data.concurso,
    date: formattedDate,
    numbers: data.dezenas.map(n => parseInt(n, 10)),
    prizes: prizes,
    accumulated: data.acumulou,
    accumulatedValue: accumulatedValue,
    nextDrawDate: data.dataProxConcurso || '',
    nextDrawValue: data.valorEstimadoProxConcurso || 0,
    // Campos específicos
    secondDraw: data.dezenas2?.map(n => parseInt(n, 10)),
    teamOfHeart: data.timeCoracao,
    luckyMonth: data.tpimoMes,
  };
}

/**
 * Calcula estatísticas dos números baseado no histórico
 */
export async function calculateStatistics(lottery: LotteryType) {
  const history = await fetchHistoryForStatistics(lottery, 100);
  
  if (history.length === 0) {
    console.log(`[Stats] Sem histórico para ${lottery}, usando dados locais`);
    return null;
  }

  const config = LOTTERY_CONFIGS[lottery];
  const frequency: Record<number, number> = {};
  const lastAppearance: Record<number, number> = {};

  // Inicializa
  for (let i = 1; i <= config.maxNumber; i++) {
    frequency[i] = 0;
    lastAppearance[i] = -1;
  }

  // Conta frequências
  history.forEach((result, index) => {
    result.numbers.forEach(num => {
      frequency[num]++;
      if (lastAppearance[num] === -1) {
        lastAppearance[num] = index;
      }
    });
  });

  // Ordena por frequência
  const sortedByFrequency = Object.entries(frequency)
    .map(([num, freq]) => ({ number: parseInt(num), frequency: freq }))
    .sort((a, b) => b.frequency - a.frequency);

  // Números mais sorteados (quentes)
  const hotNumbers = sortedByFrequency.slice(0, 10);
  
  // Números menos sorteados (frios)
  const coldNumbers = [...sortedByFrequency].sort((a, b) => a.frequency - b.frequency).slice(0, 10);

  // Números atrasados (que não saem há mais tempo)
  const delayedNumbers = Object.entries(lastAppearance)
    .map(([num, appearance]) => ({ 
      number: parseInt(num), 
      delay: appearance === -1 ? history.length : appearance 
    }))
    .sort((a, b) => b.delay - a.delay)
    .slice(0, 10);

  return {
    totalContests: history.length,
    hotNumbers,
    coldNumbers,
    delayedNumbers,
    frequency
  };
}

/**
 * Gera jogos inteligentes baseado em estatísticas reais
 */
export async function generateSmartGames(
  lottery: LotteryType,
  strategy: 'hot' | 'cold' | 'balanced' | 'random',
  quantity: number = 1
): Promise<number[][]> {
  const config = LOTTERY_CONFIGS[lottery];
  const stats = await calculateStatistics(lottery);
  const games: number[][] = [];

  for (let i = 0; i < quantity; i++) {
    let selectedNumbers: number[] = [];

    if (stats) {
      switch (strategy) {
        case 'hot':
          // Prioriza números quentes
          const hotPool = stats.hotNumbers.map(h => h.number);
          selectedNumbers = selectFromPool(hotPool, config.numbersToSelect, config.maxNumber);
          break;

        case 'cold':
          // Prioriza números frios
          const coldPool = stats.coldNumbers.map(c => c.number);
          selectedNumbers = selectFromPool(coldPool, config.numbersToSelect, config.maxNumber);
          break;

        case 'balanced':
          // Mix equilibrado
          const hotCount = Math.floor(config.numbersToSelect * 0.4);
          const coldCount = Math.floor(config.numbersToSelect * 0.3);
          const delayedCount = config.numbersToSelect - hotCount - coldCount;

          const hot = stats.hotNumbers.slice(0, hotCount * 2).map(h => h.number);
          const cold = stats.coldNumbers.slice(0, coldCount * 2).map(c => c.number);
          const delayed = stats.delayedNumbers.slice(0, delayedCount * 2).map(d => d.number);

          const combined = [...new Set([...hot, ...cold, ...delayed])];
          selectedNumbers = selectFromPool(combined, config.numbersToSelect, config.maxNumber);
          break;

        default:
          selectedNumbers = generateRandomNumbers(config.numbersToSelect, config.maxNumber);
      }
    } else {
      selectedNumbers = generateRandomNumbers(config.numbersToSelect, config.maxNumber);
    }

    games.push(selectedNumbers.sort((a, b) => a - b));
  }

  return games;
}

/**
 * Seleciona números de um pool, completando com aleatórios se necessário
 */
function selectFromPool(pool: number[], count: number, maxNumber: number): number[] {
  const selected: number[] = [];
  const shuffledPool = [...pool].sort(() => Math.random() - 0.5);

  for (const num of shuffledPool) {
    if (selected.length >= count) break;
    if (!selected.includes(num)) {
      selected.push(num);
    }
  }

  // Completa com números aleatórios se necessário
  while (selected.length < count) {
    const num = Math.floor(Math.random() * maxNumber) + 1;
    if (!selected.includes(num)) {
      selected.push(num);
    }
  }

  return selected;
}

/**
 * Gera números aleatórios
 */
function generateRandomNumbers(count: number, maxNumber: number): number[] {
  const numbers: number[] = [];
  while (numbers.length < count) {
    const num = Math.floor(Math.random() * maxNumber) + 1;
    if (!numbers.includes(num)) {
      numbers.push(num);
    }
  }
  return numbers;
}

/**
 * Confere um jogo contra um resultado
 */
export function checkGame(
  playerNumbers: number[], 
  resultNumbers: number[]
): { hits: number; matchedNumbers: number[] } {
  const matchedNumbers = playerNumbers.filter(num => resultNumbers.includes(num));
  return {
    hits: matchedNumbers.length,
    matchedNumbers
  };
}

/**
 * Verifica se o jogo foi premiado
 */
export function checkPrize(
  lottery: LotteryType, 
  hits: number
): { won: boolean; description: string } {
  const prizeRules: Record<LotteryType, { minHits: number; descriptions: Record<number, string> }> = {
    megasena: {
      minHits: 4,
      descriptions: { 4: 'Quadra', 5: 'Quina', 6: 'Sena (JACKPOT!)' }
    },
    lotofacil: {
      minHits: 11,
      descriptions: { 11: '11 acertos', 12: '12 acertos', 13: '13 acertos', 14: '14 acertos', 15: '15 acertos (JACKPOT!)' }
    },
    quina: {
      minHits: 2,
      descriptions: { 2: 'Duque', 3: 'Terno', 4: 'Quadra', 5: 'Quina (JACKPOT!)' }
    },
    lotomania: {
      minHits: 15,
      descriptions: { 0: 'Nenhum acerto (prêmio!)', 15: '15 acertos', 16: '16 acertos', 17: '17 acertos', 18: '18 acertos', 19: '19 acertos', 20: '20 acertos (JACKPOT!)' }
    },
    duplasena: {
      minHits: 3,
      descriptions: { 3: 'Terno', 4: 'Quadra', 5: 'Quina', 6: 'Sena (JACKPOT!)' }
    },
    timemania: {
      minHits: 3,
      descriptions: { 3: '3 acertos', 4: '4 acertos', 5: '5 acertos', 6: '6 acertos', 7: '7 acertos (JACKPOT!)' }
    },
    diadesorte: {
      minHits: 4,
      descriptions: { 4: '4 acertos', 5: '5 acertos', 6: '6 acertos', 7: '7 acertos (JACKPOT!)' }
    },
    supersete: {
      minHits: 3,
      descriptions: { 3: '3 acertos', 4: '4 acertos', 5: '5 acertos', 6: '6 acertos', 7: '7 acertos (JACKPOT!)' }
    }
  };

  const rules = prizeRules[lottery];
  const won = hits >= rules.minHits || (lottery === 'lotomania' && hits === 0);
  const description = rules.descriptions[hits] || `${hits} acertos`;

  return { won, description };
}

/**
 * Formata valor em Real brasileiro
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
}

/**
 * Formata data
 */
export function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  } catch {
    return dateString;
  }
}

// Exporta funções do serviço
export default {
  fetchLatestResult,
  fetchResultByContest,
  fetchRecentResults,
  fetchAllLatestResults,
  fetchHistoryForStatistics,
  calculateStatistics,
  generateSmartGames,
  checkGame,
  checkPrize,
  formatCurrency,
  formatDate
};
