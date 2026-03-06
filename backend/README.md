# 🍀 LotoSmart - Backend API

Backend em Python com FastAPI para o sistema LotoSmart.

## Tecnologias

- **FastAPI** - Framework web moderno e rápido
- **SQLAlchemy** - ORM para banco de dados
- **SQLite/PostgreSQL** - Banco de dados
- **JWT** - Autenticação com tokens
- **Bcrypt** - Hash seguro de senhas
- **Pydantic** - Validação de dados

## Instalação

```bash
# 1. Criar ambiente virtual
cd backend
python -m venv venv

# 2. Ativar ambiente virtual
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# 3. Instalar dependências
pip install -r requirements.txt

# 4. Configurar variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações

# 5. Iniciar servidor
uvicorn main:app --reload --port 8000
```

## Endpoints da API

### Autenticação
- `POST /api/auth/register` - Criar conta
- `POST /api/auth/login` - Fazer login
- `POST /api/auth/logout` - Sair
- `POST /api/auth/forgot-password` - Recuperar senha
- `GET /api/auth/me` - Dados do usuário logado

### Usuários
- `GET /api/users/profile` - Perfil do usuário
- `PUT /api/users/profile` - Atualizar perfil
- `PUT /api/users/password` - Alterar senha
- `DELETE /api/users/account` - Excluir conta

### Jogos
- `GET /api/games` - Listar jogos do usuário
- `POST /api/games` - Cadastrar novo jogo
- `GET /api/games/{id}` - Detalhes de um jogo
- `DELETE /api/games/{id}` - Excluir jogo
- `POST /api/games/{id}/check` - Conferir jogo
- `POST /api/games/check-all` - Conferir todos os jogos

### Loterias
- `GET /api/lotteries` - Listar loterias disponíveis
- `GET /api/lotteries/{type}/latest` - Último resultado
- `GET /api/lotteries/{type}/history` - Histórico de resultados
- `GET /api/lotteries/{type}/statistics` - Estatísticas

### Gerador
- `POST /api/generator/generate` - Gerar jogos inteligentes

## Estrutura do Banco de Dados

```sql
-- Tabela de Usuários
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    notifications_enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Jogos
CREATE TABLE games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    lottery_type VARCHAR(50) NOT NULL,
    numbers TEXT NOT NULL,  -- JSON array
    concurso INTEGER,
    checked BOOLEAN DEFAULT FALSE,
    hits INTEGER,
    prize DECIMAL(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabela de Resultados (cache)
CREATE TABLE results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lottery_type VARCHAR(50) NOT NULL,
    concurso INTEGER NOT NULL,
    date DATE NOT NULL,
    numbers TEXT NOT NULL,  -- JSON array
    prizes TEXT,  -- JSON array
    accumulated BOOLEAN DEFAULT FALSE,
    next_estimated DECIMAL(15,2),
    fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(lottery_type, concurso)
);

-- Tabela de Notificações
CREATE TABLE notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    lottery_type VARCHAR(50),
    concurso INTEGER,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Tabela de Tokens (para logout/invalidação)
CREATE TABLE tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## Segurança

- ✅ Senhas hasheadas com bcrypt (custo 12)
- ✅ Tokens JWT com expiração de 24h
- ✅ CORS configurado
- ✅ Rate limiting
- ✅ Validação de entrada com Pydantic
- ✅ SQL injection prevenido pelo ORM

## Variáveis de Ambiente

```env
# Banco de dados
DATABASE_URL=sqlite:///./lotosmart.db
# Para PostgreSQL:
# DATABASE_URL=postgresql://user:pass@localhost/lotosmart

# JWT
JWT_SECRET_KEY=sua-chave-secreta-muito-segura-aqui
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# API
API_HOST=0.0.0.0
API_PORT=8000
DEBUG=True

# CORS
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```
