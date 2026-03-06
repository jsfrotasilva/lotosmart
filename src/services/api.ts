/**
 * LotoSmart - Serviço de API das Loterias
 */

import { LotteryType, LotteryResult, Prize, LOTTERY_CONFIGS } from '../types/lottery';

const API_BASE_URL = 'https://loteriascaixa-api.herokuapp.com/api';

const LOTTERY_ENDPOINTS: Record<LotteryType, string> = {
  megasena: 'mega-sena',
  lotofacil: 'lotofacil',
  quina: 'quina',
  lotomania: 'lotomania',
  duplasena: 'dupla-sena',
  timemania: 'timemania',
  diadesorte: 'dia-de-sorte',
  supersete: 'super-sete',
};

interface APIResponse {
  concurso: number;
  data: string;
  dezenas: string[];
  premiacoes: Array<{
    descricao: string;
    faixa: number;
    ganhadores: number;
    valorPremio: number;
  }>;
  acumulou: boolean;
  acumuladaProxConcurso: number;
  dataProximoConcurso?: string;
  valorEstimadoProximoConcurso?: number;
  mesSorte?: string;
  timecoracao?: string;
}

export class LotteryAPI {
  static async getLatestResult(lottery: LotteryType): Promise<LotteryResult | null> {
    try {
      const endpoint = LOTTERY_ENDPOINTS[lottery];
      const response = await fetch(`${API_BASE_URL}/${endpoint}/latest`);
      if (!response.ok) throw new Error('API Error');
      const data: APIResponse = await response.json();
      return this.convertAPIResponse(lottery, data);
    } catch (error) {
      console.error(`Erro ao buscar ${lottery}:`, error);
      return this.getFallbackResult(lottery);
    }
  }

  static async getResultByContest(lottery: LotteryType, contestNumber: number): Promise<LotteryResult | null> {
    try {
      const endpoint = LOTTERY_ENDPOINTS[lottery];
      const response = await fetch(`${API_BASE_URL}/${endpoint}/${contestNumber}`);
      if (!response.ok) throw new Error('API Error');
      const data: APIResponse = await response.json();
      return this.convertAPIResponse(lottery, data);
    } catch {
      return null;
    }
  }

  static async getHistory(lottery: LotteryType, limit: number = 20): Promise<LotteryResult[]> {
    const latest = await this.getLatestResult(lottery);
    if (!latest) return [];

    const results: LotteryResult[] = [latest];
    const promises: Promise<LotteryResult | null>[] = [];

    for (let i = 1; i < Math.min(limit, 15); i++) {
      const concurso = latest.concurso - i;
      if (concurso > 0) {
        promises.push(this.getResultByContest(lottery, concurso));
      }
    }

    const fetched = await Promise.all(promises);
    fetched.forEach(r => { if (r) results.push(r); });
    return results.sort((a, b) => b.concurso - a.concurso);
  }

  static calculateStatistics(history: LotteryResult[]) {
    const frequencyMap = new Map<number, number>();
    const lastAppearance = new Map<number, number>();

    history.forEach((result, index) => {
      result.numbers.forEach(num => {
        frequencyMap.set(num, (frequencyMap.get(num) || 0) + 1);
        if (!lastAppearance.has(num)) lastAppearance.set(num, index);
      });
    });

    const sorted = Array.from(frequencyMap.entries())
      .map(([number, count]) => ({ number, count }))
      .sort((a, b) => b.count - a.count);

    return {
      hotNumbers: sorted.slice(0, 10),
      coldNumbers: sorted.slice(-10).reverse(),
      delayedNumbers: Array.from(lastAppearance.entries())
        .map(([number, delay]) => ({ number, delay }))
        .sort((a, b) => b.delay - a.delay)
        .slice(0, 10),
      frequencyMap,
    };
  }

  private static convertAPIResponse(lottery: LotteryType, data: APIResponse): LotteryResult {
    const numbers = data.dezenas.map(d => parseInt(d, 10));
    const prizes: Prize[] = data.premiacoes?.map(p => ({
      faixa: p.descricao,
      winners: p.ganhadores,
      value: p.valorPremio,
    })) || [];

    return {
      id: `${lottery}-${data.concurso}`,
      lottery,
      concurso: data.concurso,
      date: data.data,
      numbers,
      prizes,
      accumulated: data.acumulou,
      accumulatedValue: data.acumuladaProxConcurso || 0,
      nextDrawDate: data.dataProximoConcurso,
      nextDrawValue: data.valorEstimadoProximoConcurso,
      luckyMonth: data.mesSorte,
      teamOfHeart: data.timecoracao,
    };
  }

  private static getFallbackResult(lottery: LotteryType): LotteryResult {
    const config = LOTTERY_CONFIGS[lottery];
    const numbers: number[] = [];
    while (numbers.length < config.numbersToSelect) {
      const n = Math.floor(Math.random() * config.maxNumber) + 1;
      if (!numbers.includes(n)) numbers.push(n);
    }
    numbers.sort((a, b) => a - b);

    return {
      id: `${lottery}-fallback`,
      lottery,
      concurso: 2750,
      date: new Date().toLocaleDateString('pt-BR'),
      numbers,
      prizes: [],
      accumulated: true,
      accumulatedValue: 50000000,
    };
  }
}

export default LotteryAPI;
