"""
=====================================================
LOTOSMART - Modelos do Banco de Dados
=====================================================
Definição de todas as tabelas usando SQLAlchemy ORM.
"""

from sqlalchemy import (
    Column, Integer, String, Boolean, Float, 
    DateTime, Text, ForeignKey, UniqueConstraint
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import json


class User(Base):
    """Tabela de usuários."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    notifications_enabled = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Relacionamentos
    games = relationship("Game", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    tokens = relationship("Token", back_populates="user", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<User(id={self.id}, email='{self.email}')>"


class Game(Base):
    """Tabela de jogos cadastrados pelos usuários."""
    __tablename__ = "games"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lottery_type = Column(String(50), nullable=False, index=True)
    numbers_json = Column(Text, nullable=False)  # JSON array de números
    concurso = Column(Integer, nullable=True)
    checked = Column(Boolean, default=False)
    hits = Column(Integer, nullable=True)
    prize = Column(Float, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relacionamento
    user = relationship("User", back_populates="games")
    
    @property
    def numbers(self):
        """Retorna a lista de números do jogo."""
        return json.loads(self.numbers_json)
    
    @numbers.setter
    def numbers(self, value):
        """Define os números do jogo."""
        self.numbers_json = json.dumps(value)
    
    def __repr__(self):
        return f"<Game(id={self.id}, lottery='{self.lottery_type}', numbers={self.numbers})>"


class Result(Base):
    """Tabela de resultados das loterias (cache)."""
    __tablename__ = "results"
    
    id = Column(Integer, primary_key=True, index=True)
    lottery_type = Column(String(50), nullable=False, index=True)
    concurso = Column(Integer, nullable=False)
    date = Column(String(20), nullable=False)
    numbers_json = Column(Text, nullable=False)
    prizes_json = Column(Text, nullable=True)
    accumulated = Column(Boolean, default=False)
    next_estimated = Column(Float, nullable=True)
    fetched_at = Column(DateTime(timezone=True), server_default=func.now())
    
    __table_args__ = (
        UniqueConstraint('lottery_type', 'concurso', name='uq_lottery_concurso'),
    )
    
    @property
    def numbers(self):
        return json.loads(self.numbers_json)
    
    @numbers.setter
    def numbers(self, value):
        self.numbers_json = json.dumps(value)
    
    @property
    def prizes(self):
        if self.prizes_json:
            return json.loads(self.prizes_json)
        return []
    
    @prizes.setter
    def prizes(self, value):
        self.prizes_json = json.dumps(value)
    
    def __repr__(self):
        return f"<Result(lottery='{self.lottery_type}', concurso={self.concurso})>"


class Notification(Base):
    """Tabela de notificações dos usuários."""
    __tablename__ = "notifications"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    type = Column(String(50), nullable=False)  # 'result', 'win', 'system'
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    lottery_type = Column(String(50), nullable=True)
    concurso = Column(Integer, nullable=True)
    read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relacionamento
    user = relationship("User", back_populates="notifications")
    
    def __repr__(self):
        return f"<Notification(id={self.id}, type='{self.type}', read={self.read})>"


class Token(Base):
    """Tabela de tokens JWT (para invalidação/logout)."""
    __tablename__ = "tokens"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    token = Column(String(500), nullable=False, unique=True)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    revoked = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relacionamento
    user = relationship("User", back_populates="tokens")
    
    def __repr__(self):
        return f"<Token(id={self.id}, user_id={self.user_id}, revoked={self.revoked})>"
