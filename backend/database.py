"""
=====================================================
LOTOSMART - Configuração do Banco de Dados
=====================================================
Configuração do SQLAlchemy e criação das tabelas.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings

# Configuração do engine
# Para SQLite, precisamos de check_same_thread=False
if settings.DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        settings.DATABASE_URL,
        connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(settings.DATABASE_URL)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para os models
Base = declarative_base()


def get_db():
    """
    Dependency que fornece uma sessão do banco de dados.
    Fecha a sessão automaticamente após o uso.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """
    Inicializa o banco de dados criando todas as tabelas.
    Deve ser chamado na inicialização da aplicação.
    """
    from models import User, Game, Result, Notification, Token
    Base.metadata.create_all(bind=engine)
    print("✅ Banco de dados inicializado com sucesso!")
