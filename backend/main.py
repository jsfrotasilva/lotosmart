"""
=====================================================
LOTOSMART - API Principal
=====================================================
Aplicação FastAPI com todos os endpoints.
"""

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from config import settings
from database import get_db, init_db
from models import User, Game, Notification, Token
from schemas import (
    UserRegister, UserLogin, UserResponse, TokenResponse,
    PasswordChange, PasswordReset, MessageResponse,
    GameCreate, GameResponse, GameCheckResult,
    NotificationResponse, GenerateRequest, GenerateResponse
)
from auth import (
    hash_password, verify_password, create_access_token,
    get_current_user
)
from lottery_service import LotteryService

# Inicializa a aplicação
app = FastAPI(
    title="🍀 LotoSmart API",
    description="API para análise inteligente de loterias brasileiras",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# Configuração CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serviço de loterias
lottery_service = LotteryService()


# ==================== EVENTOS ====================

@app.on_event("startup")
async def startup_event():
    """Inicialização da aplicação."""
    print("🍀 Iniciando LotoSmart API...")
    init_db()
    print(f"✅ API rodando em http://{settings.API_HOST}:{settings.API_PORT}")
    print(f"📚 Documentação em http://{settings.API_HOST}:{settings.API_PORT}/api/docs")


# ==================== AUTENTICAÇÃO ====================

@app.post("/api/auth/register", response_model=TokenResponse, tags=["Autenticação"])
async def register(data: UserRegister, db: Session = Depends(get_db)):
    """
    Registra um novo usuário.
    
    - **name**: Nome do usuário (2-100 caracteres)
    - **email**: Email válido e único
    - **password**: Senha com mínimo 6 caracteres
    """
    # Verifica se email já existe
    existing = db.query(User).filter(User.email == data.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Este email já está cadastrado"
        )
    
    # Cria o usuário
    user = User(
        name=data.name,
        email=data.email.lower(),
        password_hash=hash_password(data.password)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Cria o token
    token, expires_at = create_access_token(user.id, user.email)
    
    # Salva o token no banco
    db_token = Token(user_id=user.id, token=token, expires_at=expires_at)
    db.add(db_token)
    
    # Cria notificação de boas-vindas
    notification = Notification(
        user_id=user.id,
        type="system",
        title="🎉 Bem-vindo ao LotoSmart!",
        message="Sua conta foi criada com sucesso. Comece cadastrando seus jogos!"
    )
    db.add(notification)
    db.commit()
    
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user)
    )


@app.post("/api/auth/login", response_model=TokenResponse, tags=["Autenticação"])
async def login(data: UserLogin, db: Session = Depends(get_db)):
    """
    Realiza login do usuário.
    
    - **email**: Email cadastrado
    - **password**: Senha do usuário
    """
    # Busca o usuário
    user = db.query(User).filter(User.email == data.email.lower()).first()
    
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou senha inválidos"
        )
    
    # Cria o token
    token, expires_at = create_access_token(user.id, user.email)
    
    # Salva o token
    db_token = Token(user_id=user.id, token=token, expires_at=expires_at)
    db.add(db_token)
    db.commit()
    
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user)
    )


@app.post("/api/auth/logout", response_model=MessageResponse, tags=["Autenticação"])
async def logout(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Realiza logout invalidando o token atual."""
    # Revoga todos os tokens do usuário
    db.query(Token).filter(
        Token.user_id == user.id,
        Token.revoked == False
    ).update({"revoked": True})
    db.commit()
    
    return MessageResponse(message="Logout realizado com sucesso")


@app.get("/api/auth/me", response_model=UserResponse, tags=["Autenticação"])
async def get_me(user: User = Depends(get_current_user)):
    """Retorna dados do usuário autenticado."""
    return UserResponse.model_validate(user)


@app.post("/api/auth/forgot-password", response_model=MessageResponse, tags=["Autenticação"])
async def forgot_password(data: PasswordReset, db: Session = Depends(get_db)):
    """
    Solicita recuperação de senha.
    
    Envia email com instruções (em produção).
    """
    # Sempre retorna sucesso por segurança
    return MessageResponse(
        message="Se este email estiver cadastrado, você receberá instruções para redefinir sua senha."
    )


# ==================== USUÁRIO ====================

@app.put("/api/users/password", response_model=MessageResponse, tags=["Usuário"])
async def change_password(
    data: PasswordChange,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Altera a senha do usuário."""
    if not verify_password(data.current_password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Senha atual incorreta"
        )
    
    user.password_hash = hash_password(data.new_password)
    db.commit()
    
    return MessageResponse(message="Senha alterada com sucesso")


@app.delete("/api/users/account", response_model=MessageResponse, tags=["Usuário"])
async def delete_account(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Exclui a conta do usuário e todos os seus dados."""
    db.delete(user)
    db.commit()
    
    return MessageResponse(message="Conta excluída com sucesso")


# ==================== JOGOS ====================

@app.get("/api/games", response_model=List[GameResponse], tags=["Jogos"])
async def list_games(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lista todos os jogos do usuário."""
    games = db.query(Game).filter(Game.user_id == user.id).order_by(Game.created_at.desc()).all()
    
    return [
        GameResponse(
            id=g.id,
            lottery_type=g.lottery_type,
            numbers=g.numbers,
            concurso=g.concurso,
            checked=g.checked,
            hits=g.hits,
            prize=g.prize,
            created_at=g.created_at
        )
        for g in games
    ]


@app.post("/api/games", response_model=GameResponse, tags=["Jogos"])
async def create_game(
    data: GameCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Cadastra um novo jogo."""
    game = Game(
        user_id=user.id,
        lottery_type=data.lottery_type,
        concurso=data.concurso
    )
    game.numbers = data.numbers
    
    db.add(game)
    db.commit()
    db.refresh(game)
    
    # Notificação
    notification = Notification(
        user_id=user.id,
        type="system",
        title="✅ Jogo cadastrado!",
        message=f"Seu jogo da {data.lottery_type} foi salvo com sucesso.",
        lottery_type=data.lottery_type
    )
    db.add(notification)
    db.commit()
    
    return GameResponse(
        id=game.id,
        lottery_type=game.lottery_type,
        numbers=game.numbers,
        concurso=game.concurso,
        checked=game.checked,
        hits=game.hits,
        prize=game.prize,
        created_at=game.created_at
    )


@app.delete("/api/games/{game_id}", response_model=MessageResponse, tags=["Jogos"])
async def delete_game(
    game_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Exclui um jogo."""
    game = db.query(Game).filter(Game.id == game_id, Game.user_id == user.id).first()
    
    if not game:
        raise HTTPException(status_code=404, detail="Jogo não encontrado")
    
    db.delete(game)
    db.commit()
    
    return MessageResponse(message="Jogo excluído com sucesso")


@app.post("/api/games/{game_id}/check", response_model=GameCheckResult, tags=["Jogos"])
async def check_game(
    game_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Confere um jogo com o resultado mais recente."""
    game = db.query(Game).filter(Game.id == game_id, Game.user_id == user.id).first()
    
    if not game:
        raise HTTPException(status_code=404, detail="Jogo não encontrado")
    
    # Busca resultado
    result = await lottery_service.get_latest_result(game.lottery_type)
    
    if not result:
        raise HTTPException(status_code=404, detail="Resultado não disponível")
    
    # Confere
    matched = [n for n in game.numbers if n in result.get("numbers", [])]
    hits = len(matched)
    
    # Calcula prêmio (simplificado)
    prize = 0.0
    prize_desc = "Não premiado"
    
    # Atualiza o jogo
    game.checked = True
    game.hits = hits
    game.prize = prize
    game.concurso = result.get("concurso")
    db.commit()
    
    return GameCheckResult(
        game_id=game.id,
        lottery_type=game.lottery_type,
        numbers=game.numbers,
        result_numbers=result.get("numbers", []),
        hits=hits,
        matched_numbers=matched,
        prize=prize,
        prize_description=prize_desc
    )


# ==================== LOTERIAS ====================

@app.get("/api/lotteries/{lottery_type}/latest", tags=["Loterias"])
async def get_latest_result(lottery_type: str):
    """Retorna o último resultado de uma loteria."""
    result = await lottery_service.get_latest_result(lottery_type)
    
    if not result:
        raise HTTPException(status_code=404, detail="Resultado não encontrado")
    
    return result


@app.get("/api/lotteries/{lottery_type}/history", tags=["Loterias"])
async def get_result_history(lottery_type: str, limit: int = 20):
    """Retorna histórico de resultados."""
    results = await lottery_service.get_history(lottery_type, limit)
    return results


@app.get("/api/lotteries/{lottery_type}/statistics", tags=["Loterias"])
async def get_statistics(lottery_type: str):
    """Retorna estatísticas de uma loteria."""
    stats = await lottery_service.get_statistics(lottery_type)
    return stats


# ==================== GERADOR ====================

@app.post("/api/generator/generate", response_model=GenerateResponse, tags=["Gerador"])
async def generate_games(data: GenerateRequest):
    """
    Gera jogos inteligentes baseados em estatísticas.
    
    Estratégias:
    - **hot**: Números mais sorteados
    - **cold**: Números menos sorteados  
    - **balanced**: Mix equilibrado
    - **random**: Totalmente aleatório
    """
    games = await lottery_service.generate_games(
        data.lottery_type,
        data.strategy,
        data.quantity
    )
    
    return GenerateResponse(
        lottery_type=data.lottery_type,
        strategy=data.strategy,
        games=games
    )


# ==================== NOTIFICAÇÕES ====================

@app.get("/api/notifications", response_model=List[NotificationResponse], tags=["Notificações"])
async def list_notifications(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Lista notificações do usuário."""
    notifications = db.query(Notification).filter(
        Notification.user_id == user.id
    ).order_by(Notification.created_at.desc()).limit(50).all()
    
    return [NotificationResponse.model_validate(n) for n in notifications]


@app.put("/api/notifications/{notification_id}/read", response_model=MessageResponse, tags=["Notificações"])
async def mark_notification_read(
    notification_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marca uma notificação como lida."""
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == user.id
    ).first()
    
    if not notification:
        raise HTTPException(status_code=404, detail="Notificação não encontrada")
    
    notification.read = True
    db.commit()
    
    return MessageResponse(message="Notificação marcada como lida")


@app.put("/api/notifications/read-all", response_model=MessageResponse, tags=["Notificações"])
async def mark_all_read(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Marca todas as notificações como lidas."""
    db.query(Notification).filter(
        Notification.user_id == user.id,
        Notification.read == False
    ).update({"read": True})
    db.commit()
    
    return MessageResponse(message="Todas as notificações foram marcadas como lidas")


# ==================== HEALTH CHECK ====================

@app.get("/api/health", tags=["Sistema"])
async def health_check():
    """Verifica se a API está funcionando."""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }


# ==================== ROOT ====================

@app.get("/")
async def root():
    """Redireciona para documentação."""
    return {
        "message": "🍀 LotoSmart API",
        "docs": "/api/docs",
        "version": "1.0.0"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.DEBUG
    )
