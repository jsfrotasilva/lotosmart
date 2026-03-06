"""
=====================================================
LOTOSMART - Serviço de Loterias
=====================================================
Integração com API pública de loterias e análises.
"""

import httpx
import random
from typing import List, Dict, Optional, Any
from datetime import datetime, timedelta
from config import settings

# Configurações das loterias
LOTTERY_CONFIGS = {
    "megasena": {"name": "Mega-Sena", "numbers": 6, "max": 60},
    "lotofacil": {"name": "Lotofácil", "numbers": 15, "max": 25},
    "quina": {"name": "Quina", "numbers": 5, "max": 80},
    "lotomania": {"name": "Lotomania", "numbers": 50, "max": 100},
    "duplasena": {"name": "Dupla Sena", "numbers": 6, "max": 50},
    "timemania": {"name": "Timemania", "numbers": 7, "max": 80},
    "diadesorte": {"name": "Dia de Sorte", "numbers": 7, "max": 31},
    "supersete": {"name": "Super Sete", "numbers": 7, "max": 10},
}


class LotteryService:
    """Serviço para consulta e análise de loterias."""
    
    def __init__(self):
        self.api_url = settings.LOTTERY_API_URL
        self.cache: Dict[str, Any] = {}
        self.cache_time: Dict[str, datetime] = {}
        self.cache_duration = timedelta(minutes=settings.LOTTERY_CACHE_MINUTES)
    
    def _is_cache_valid(self, key: str) -> bool:
        """Verifica se o cache ainda é válido."""
        if key not in self.cache_time:
            return False
        return datetime.now() - self.cache_time[key] < self.cache_duration
    
    async def get_latest_result(self, lottery_type: str) -> Optional[Dict]:
        """
        Busca o último resultado de uma loteria.
        
        Args:
            lottery_type: Tipo da loteria (megasena, lotofacil, etc)
            
        Returns:
            Dicionário com dados do resultado ou None
        """
        cache_key = f"latest_{lottery_type}"
        
        # Verifica cache
        if self._is_cache_valid(cache_key):
            return self.cache.get(cache_key)
        
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.get(f"{self.api_url}/{lottery_type}/latest")
                
                if response.status_code == 200:
                    data = response.json()
                    
                    # Normaliza os dados
                    result = self._normalize_result(lottery_type, data)
                    
                    # Salva no cache
                    self.cache[cache_key] = result
                    self.cache_time[cache_key] = datetime.now()
                    
                    return result
                    
        except Exception as e:
            print(f"[LotteryService] Erro ao buscar {lottery_type}: {e}")
        
        # Retorna cache antigo se existir
        return self.cache.get(cache_key)
    
    async def get_history(self, lottery_type: str, limit: int = 20) -> List[Dict]:
        """
        Busca histórico de resultados.
        
        Args:
            lottery_type: Tipo da loteria
            limit: Quantidade de resultados
            
        Returns:
            Lista de resultados
        """
        cache_key = f"history_{lottery_type}_{limit}"
        
        if self._is_cache_valid(cache_key):
            return self.cache.get(cache_key, [])
        
        results = []
        
        try:
            # Primeiro busca o último para saber o concurso atual
            latest = await self.get_latest_result(lottery_type)
            
            if latest:
                current = latest.get("concurso", 0)
                
                async with httpx.AsyncClient(timeout=30.0) as client:
                    for i in range(limit):
                        concurso = current - i
                        if concurso <= 0:
                            break
                            
                        try:
                            response = await client.get(
                                f"{self.api_url}/{lottery_type}/{concurso}"
                            )
                            
                            if response.status_code == 200:
                                data = response.json()
                                result = self._normalize_result(lottery_type, data)
                                results.append(result)
                                
                        except Exception:
                            pass
                
                # Salva no cache
                self.cache[cache_key] = results
                self.cache_time[cache_key] = datetime.now()
                
        except Exception as e:
            print(f"[LotteryService] Erro ao buscar histórico: {e}")
        
        return results
    
    async def get_statistics(self, lottery_type: str) -> Dict:
        """
        Calcula estatísticas de uma loteria.
        
        Args:
            lottery_type: Tipo da loteria
            
        Returns:
            Dicionário com estatísticas
        """
        cache_key = f"stats_{lottery_type}"
        
        if self._is_cache_valid(cache_key):
            return self.cache.get(cache_key, {})
        
        # Busca histórico para análise
        history = await self.get_history(lottery_type, 100)
        
        if not history:
            return {}
        
        config = LOTTERY_CONFIGS.get(lottery_type, {})
        max_number = config.get("max", 60)
        
        # Conta frequência de cada número
        frequency: Dict[int, int] = {}
        last_seen: Dict[int, int] = {}  # Último concurso em que apareceu
        
        for i, result in enumerate(history):
            for num in result.get("numbers", []):
                frequency[num] = frequency.get(num, 0) + 1
                if num not in last_seen:
                    last_seen[num] = i
        
        total_contests = len(history)
        
        # Números mais sorteados (hot)
        hot_numbers = sorted(
            [(n, f) for n, f in frequency.items()],
            key=lambda x: x[1],
            reverse=True
        )[:10]
        
        # Números menos sorteados (cold)
        cold_numbers = sorted(
            [(n, f) for n, f in frequency.items()],
            key=lambda x: x[1]
        )[:10]
        
        # Números atrasados (não saem há mais tempo)
        all_numbers = set(range(1, max_number + 1))
        drawn_numbers = set(frequency.keys())
        never_drawn = all_numbers - drawn_numbers
        
        overdue = []
        for num in all_numbers:
            delay = last_seen.get(num, total_contests)
            overdue.append((num, delay))
        
        overdue_numbers = sorted(overdue, key=lambda x: x[1], reverse=True)[:10]
        
        # Pares mais frequentes
        pairs: Dict[tuple, int] = {}
        for result in history:
            numbers = sorted(result.get("numbers", []))
            for i in range(len(numbers)):
                for j in range(i + 1, len(numbers)):
                    pair = (numbers[i], numbers[j])
                    pairs[pair] = pairs.get(pair, 0) + 1
        
        top_pairs = sorted(pairs.items(), key=lambda x: x[1], reverse=True)[:10]
        
        stats = {
            "lottery_type": lottery_type,
            "total_contests": total_contests,
            "hot_numbers": [
                {
                    "number": n,
                    "frequency": f,
                    "percentage": round(f / total_contests * 100, 1)
                }
                for n, f in hot_numbers
            ],
            "cold_numbers": [
                {
                    "number": n,
                    "frequency": f,
                    "percentage": round(f / total_contests * 100, 1)
                }
                for n, f in cold_numbers
            ],
            "overdue_numbers": [
                {
                    "number": n,
                    "delay": d,
                    "frequency": frequency.get(n, 0)
                }
                for n, d in overdue_numbers
            ],
            "pairs": [
                {
                    "numbers": list(pair),
                    "frequency": freq
                }
                for pair, freq in top_pairs
            ]
        }
        
        # Salva no cache
        self.cache[cache_key] = stats
        self.cache_time[cache_key] = datetime.now()
        
        return stats
    
    async def generate_games(
        self,
        lottery_type: str,
        strategy: str,
        quantity: int = 1
    ) -> List[List[int]]:
        """
        Gera jogos baseados em estratégias estatísticas.
        
        Args:
            lottery_type: Tipo da loteria
            strategy: Estratégia (hot, cold, balanced, random)
            quantity: Quantidade de jogos
            
        Returns:
            Lista de jogos gerados
        """
        config = LOTTERY_CONFIGS.get(lottery_type, {})
        numbers_needed = config.get("numbers", 6)
        max_number = config.get("max", 60)
        
        stats = await self.get_statistics(lottery_type)
        
        games = []
        
        for _ in range(quantity):
            if strategy == "hot":
                # Prioriza números mais sorteados
                hot = [n["number"] for n in stats.get("hot_numbers", [])]
                pool = hot + list(range(1, max_number + 1))
                
            elif strategy == "cold":
                # Prioriza números menos sorteados
                cold = [n["number"] for n in stats.get("cold_numbers", [])]
                pool = cold + list(range(1, max_number + 1))
                
            elif strategy == "balanced":
                # Mix de hot, cold e atrasados
                hot = [n["number"] for n in stats.get("hot_numbers", [])[:5]]
                cold = [n["number"] for n in stats.get("cold_numbers", [])[:3]]
                overdue = [n["number"] for n in stats.get("overdue_numbers", [])[:5]]
                pool = hot + cold + overdue + list(range(1, max_number + 1))
                
            else:  # random
                pool = list(range(1, max_number + 1))
            
            # Gera números únicos
            game = []
            attempts = 0
            while len(game) < numbers_needed and attempts < 1000:
                num = random.choice(pool)
                if num not in game and 1 <= num <= max_number:
                    game.append(num)
                attempts += 1
            
            game.sort()
            games.append(game)
        
        return games
    
    def _normalize_result(self, lottery_type: str, data: Dict) -> Dict:
        """
        Normaliza os dados da API para formato padrão.
        
        Args:
            lottery_type: Tipo da loteria
            data: Dados brutos da API
            
        Returns:
            Dados normalizados
        """
        config = LOTTERY_CONFIGS.get(lottery_type, {})
        
        # Extrai números (pode vir em diferentes formatos)
        numbers = []
        if "dezenas" in data:
            numbers = [int(n) for n in data["dezenas"]]
        elif "listaDezenas" in data:
            numbers = [int(n) for n in data["listaDezenas"]]
        elif "numeros" in data:
            numbers = [int(n) for n in data["numeros"]]
        
        # Extrai premiações
        prizes = []
        if "listaRateioPremio" in data:
            for p in data["listaRateioPremio"]:
                prizes.append({
                    "faixa": p.get("descricaoFaixa", ""),
                    "hits": p.get("numeroDeGanhadores", 0),
                    "winners": p.get("numeroDeGanhadores", 0),
                    "value": p.get("valorPremio", 0)
                })
        elif "premiacoes" in data:
            for p in data["premiacoes"]:
                prizes.append({
                    "faixa": p.get("descricao", ""),
                    "hits": p.get("acertos", 0),
                    "winners": p.get("vencedores", 0),
                    "value": p.get("premio", 0)
                })
        
        return {
            "lottery": lottery_type,
            "name": config.get("name", lottery_type),
            "concurso": data.get("concurso", data.get("numero", 0)),
            "date": data.get("data", data.get("dataApuracao", "")),
            "numbers": numbers,
            "prizes": prizes,
            "accumulated": data.get("acumulou", data.get("acumulado", False)),
            "next_estimated": data.get("valorEstimadoProximoConcurso", 
                                       data.get("valorAcumuladoProximoConcurso", 0)),
            "next_date": data.get("dataProximoConcurso", None)
        }
