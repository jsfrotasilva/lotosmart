"""
=====================================================
LOTOSMART - Schemas Pydantic
=====================================================
Validação de entrada/saída de dados da API.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime


# ==================== AUTENTICAÇÃO ====================

class UserRegister(BaseModel):
    """Schema para registro de novo usuário."""
    name: str = Field(..., min_length=2, max_length=100, description="Nome do usuário")
    email: EmailStr = Field(..., description="Email do usuário")
    password: str = Field(..., min_length=6, max_length=100, description="Senha (mínimo 6 caracteres)")


class UserLogin(BaseModel):
    """Schema para login."""
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    """Schema de resposta com dados do usuário."""
    id: int
    name: str
    email: str
    notifications_enabled: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema de resposta com token JWT."""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class PasswordChange(BaseModel):
    """Schema para alteração de senha."""
    current_password: str
    new_password: str = Field(..., min_length=6)


class PasswordReset(BaseModel):
    """Schema para recuperação de senha."""
    email: EmailStr


# ==================== JOGOS ====================

class GameCreate(BaseModel):
    """Schema para criar um novo jogo."""
    lottery_type: str = Field(..., description="Tipo da loteria (megasena, lotofacil, etc)")
    numbers: List[int] = Field(..., description="Lista de números do jogo")
    concurso: Optional[int] = Field(None, description="Número do concurso (opcional)")


class GameResponse(BaseModel):
    """Schema de resposta com dados do jogo."""
    id: int
    lottery_type: str
    numbers: List[int]
    concurso: Optional[int]
    checked: bool
    hits: Optional[int]
    prize: Optional[float]
    created_at: datetime
    
    class Config:
        from_attributes = True


class GameCheckResult(BaseModel):
    """Schema de resultado da conferência."""
    game_id: int
    lottery_type: str
    numbers: List[int]
    result_numbers: List[int]
    hits: int
    matched_numbers: List[int]
    prize: float
    prize_description: str


# ==================== RESULTADOS ====================

class PrizeInfo(BaseModel):
    """Informações de premiação."""
    faixa: str
    hits: int
    winners: int
    value: float


class ResultResponse(BaseModel):
    """Schema de resposta com resultado da loteria."""
    lottery: str
    concurso: int
    date: str
    numbers: List[int]
    prizes: List[PrizeInfo]
    accumulated: bool
    next_estimated: Optional[float]
    next_date: Optional[str] = None
    
    class Config:
        from_attributes = True


# ==================== ESTATÍSTICAS ====================

class NumberStat(BaseModel):
    """Estatística de um número."""
    number: int
    frequency: int
    percentage: float
    last_drawn: Optional[int] = None  # Há quantos concursos


class StatisticsResponse(BaseModel):
    """Schema de resposta com estatísticas."""
    lottery_type: str
    total_contests: int
    hot_numbers: List[NumberStat]  # Mais sorteados
    cold_numbers: List[NumberStat]  # Menos sorteados
    overdue_numbers: List[NumberStat]  # Atrasados
    pairs: List[dict]  # Pares mais frequentes


# ==================== GERADOR ====================

class GenerateRequest(BaseModel):
    """Schema para gerar jogos."""
    lottery_type: str
    strategy: str = Field(..., description="Estratégia: hot, cold, balanced, random")
    quantity: int = Field(1, ge=1, le=10, description="Quantidade de jogos (1-10)")


class GenerateResponse(BaseModel):
    """Schema de resposta com jogos gerados."""
    lottery_type: str
    strategy: str
    games: List[List[int]]


# ==================== NOTIFICAÇÕES ====================

class NotificationResponse(BaseModel):
    """Schema de resposta com notificação."""
    id: int
    type: str
    title: str
    message: str
    lottery_type: Optional[str]
    concurso: Optional[int]
    read: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


# ==================== RESPOSTAS GENÉRICAS ====================

class MessageResponse(BaseModel):
    """Resposta simples com mensagem."""
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    """Resposta de erro."""
    detail: str
    error_code: Optional[str] = None
