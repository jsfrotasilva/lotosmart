# 🚀 Guia Completo de Configuração do Supabase para LotoSmart

## 📋 Índice
1. [Criar Conta no Supabase](#1-criar-conta-no-supabase)
2. [Criar Projeto](#2-criar-projeto)
3. [Obter Credenciais](#3-obter-credenciais)
4. [Criar Tabelas](#4-criar-tabelas)
5. [Configurar Autenticação](#5-configurar-autenticação)
6. [Configurar Storage](#6-configurar-storage)
7. [Testar a Integração](#7-testar-a-integração)

---

## 1. Criar Conta no Supabase

### Passo 1.1 - Acessar o site
1. Acesse: **https://supabase.com**
2. Clique em **"Start your project"** (botão verde)

### Passo 1.2 - Criar conta
Você pode criar conta usando:
- ✅ **GitHub** (recomendado - mais rápido)
- ✅ Email e senha

### Passo 1.3 - Confirmar email
Se usou email, verifique sua caixa de entrada e confirme.

---

## 2. Criar Projeto

### Passo 2.1 - Novo projeto
1. Após login, clique em **"New Project"**
2. Selecione sua organização (ou crie uma)

### Passo 2.2 - Configurar projeto
Preencha os campos:

| Campo | Valor |
|-------|-------|
| **Name** | `lotosmart` |
| **Database Password** | Crie uma senha forte (guarde ela!) |
| **Region** | `South America (São Paulo)` 🇧🇷 |
| **Pricing Plan** | `Free` (para começar) |

### Passo 2.3 - Aguardar criação
- Clique em **"Create new project"**
- Aguarde ~2 minutos enquanto o projeto é criado

---

## 3. Obter Credenciais

### Passo 3.1 - Acessar configurações
1. No painel do projeto, clique em **⚙️ Settings** (ícone de engrenagem)
2. Vá em **"API"** no menu lateral

### Passo 3.2 - Copiar credenciais
Você verá duas informações importantes:

```
📍 Project URL:
https://xxxxxxxxxx.supabase.co

🔑 Project API Keys:
- anon/public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
- service_role: (NÃO USE ESTE NO FRONTEND!)
```

### Passo 3.3 - Configurar no projeto
1. Abra o arquivo `.env` na raiz do projeto LotoSmart
2. Adicione suas credenciais:

```env
VITE_SUPABASE_URL=https://SEU_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

⚠️ **IMPORTANTE**: Use apenas a chave `anon/public`, NUNCA a `service_role`!

---

## 4. Criar Tabelas

### Passo 4.1 - Acessar SQL Editor
1. No menu lateral, clique em **"SQL Editor"** (ícone de banco de dados)
2. Clique em **"+ New query"**

### Passo 4.2 - Criar tabelas
Copie e cole o código SQL abaixo e clique em **"Run"**:

```sql
-- =============================================
-- LOTOSMART - CRIAÇÃO DAS TABELAS
-- =============================================

-- 1. TABELA DE PERFIS DE USUÁRIO
-- (complementa a tabela auth.users do Supabase)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  notifications_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TABELA DE JOGOS CADASTRADOS
CREATE TABLE IF NOT EXISTS games (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  lottery_type TEXT NOT NULL,
  numbers INTEGER[] NOT NULL,
  contest_number INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  checked BOOLEAN DEFAULT false,
  hits INTEGER DEFAULT 0,
  prize_amount DECIMAL(12,2) DEFAULT 0,
  is_winner BOOLEAN DEFAULT false
);

-- 3. TABELA DE NOTIFICAÇÕES
CREATE TABLE IF NOT EXISTS notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABELA DE RESULTADOS (CACHE)
CREATE TABLE IF NOT EXISTS lottery_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lottery_type TEXT NOT NULL,
  contest_number INTEGER NOT NULL,
  numbers INTEGER[] NOT NULL,
  date DATE NOT NULL,
  prize_amount DECIMAL(15,2),
  winners INTEGER DEFAULT 0,
  accumulated BOOLEAN DEFAULT false,
  next_prize_estimate DECIMAL(15,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(lottery_type, contest_number)
);

-- 5. TABELA DE BILHETES ESCANEADOS
CREATE TABLE IF NOT EXISTS scanned_tickets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT,
  lottery_type TEXT,
  numbers INTEGER[],
  processed BOOLEAN DEFAULT false,
  game_id UUID REFERENCES games(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- ÍNDICES PARA MELHOR PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS idx_games_user_id ON games(user_id);
CREATE INDEX IF NOT EXISTS idx_games_lottery_type ON games(lottery_type);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_lottery_results_type ON lottery_results(lottery_type);
CREATE INDEX IF NOT EXISTS idx_lottery_results_contest ON lottery_results(contest_number);

-- =============================================
-- ROW LEVEL SECURITY (RLS) - SEGURANÇA
-- =============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE scanned_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE lottery_results ENABLE ROW LEVEL SECURITY;

-- PROFILES: usuário só vê/edita seu próprio perfil
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- GAMES: usuário só vê/edita seus próprios jogos
CREATE POLICY "Users can view own games" 
  ON games FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own games" 
  ON games FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own games" 
  ON games FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own games" 
  ON games FOR DELETE 
  USING (auth.uid() = user_id);

-- NOTIFICATIONS: usuário só vê suas próprias notificações
CREATE POLICY "Users can view own notifications" 
  ON notifications FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications" 
  ON notifications FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notifications" 
  ON notifications FOR DELETE 
  USING (auth.uid() = user_id);

-- SCANNED_TICKETS: usuário só vê seus próprios bilhetes
CREATE POLICY "Users can view own tickets" 
  ON scanned_tickets FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tickets" 
  ON scanned_tickets FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- LOTTERY_RESULTS: todos podem ler (dados públicos)
CREATE POLICY "Anyone can view lottery results" 
  ON lottery_results FOR SELECT 
  TO authenticated, anon
  USING (true);

-- =============================================
-- FUNÇÃO PARA CRIAR PERFIL AUTOMATICAMENTE
-- =============================================

-- Trigger function para criar perfil quando usuário se cadastra
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.email
  );
  
  -- Criar notificação de boas-vindas
  INSERT INTO public.notifications (user_id, title, message, type)
  VALUES (
    NEW.id,
    '🎉 Bem-vindo ao LotoSmart!',
    'Sua conta foi criada com sucesso. Comece cadastrando seus jogos!',
    'success'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =============================================
-- FUNÇÃO PARA CONFERIR JOGOS AUTOMATICAMENTE
-- =============================================

CREATE OR REPLACE FUNCTION check_game_results(
  p_game_id UUID,
  p_result_numbers INTEGER[]
)
RETURNS TABLE(hits INTEGER, is_winner BOOLEAN) AS $$
DECLARE
  game_numbers INTEGER[];
  hit_count INTEGER;
  lottery TEXT;
  winner BOOLEAN;
BEGIN
  -- Buscar números do jogo
  SELECT g.numbers, g.lottery_type INTO game_numbers, lottery
  FROM games g WHERE g.id = p_game_id;
  
  -- Contar acertos
  SELECT COUNT(*) INTO hit_count
  FROM unnest(game_numbers) AS gn
  WHERE gn = ANY(p_result_numbers);
  
  -- Verificar se é ganhador (simplificado)
  winner := CASE lottery
    WHEN 'megasena' THEN hit_count >= 4
    WHEN 'lotofacil' THEN hit_count >= 11
    WHEN 'quina' THEN hit_count >= 2
    WHEN 'lotomania' THEN hit_count >= 15 OR hit_count = 0
    ELSE hit_count >= 4
  END;
  
  -- Atualizar jogo
  UPDATE games SET 
    checked = true,
    hits = hit_count,
    is_winner = winner
  WHERE id = p_game_id;
  
  RETURN QUERY SELECT hit_count, winner;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- DADOS INICIAIS (OPCIONAL)
-- =============================================

-- Inserir alguns resultados de exemplo
INSERT INTO lottery_results (lottery_type, contest_number, numbers, date, prize_amount, winners, accumulated)
VALUES 
  ('megasena', 2750, ARRAY[5, 10, 22, 35, 41, 56], '2024-01-20', 45000000.00, 2, false),
  ('lotofacil', 3000, ARRAY[1, 3, 5, 7, 8, 10, 11, 13, 15, 17, 18, 20, 22, 24, 25], '2024-01-20', 2500000.00, 5, false),
  ('quina', 6350, ARRAY[12, 25, 38, 55, 72], '2024-01-20', 8000000.00, 1, false)
ON CONFLICT (lottery_type, contest_number) DO NOTHING;

-- =============================================
-- ✅ PRONTO! Tabelas criadas com sucesso!
-- =============================================
```

### Passo 4.3 - Executar
1. Clique no botão **"Run"** (ou pressione Ctrl+Enter)
2. Aguarde a mensagem **"Success. No rows returned"**
3. Verifique se não há erros em vermelho

### Passo 4.4 - Verificar tabelas
1. Vá em **"Table Editor"** no menu lateral
2. Você deve ver as tabelas:
   - ✅ profiles
   - ✅ games
   - ✅ notifications
   - ✅ lottery_results
   - ✅ scanned_tickets

---

## 5. Configurar Autenticação

### Passo 5.1 - Acessar configurações de Auth
1. No menu lateral, clique em **"Authentication"**
2. Vá em **"Providers"**

### Passo 5.2 - Configurar Email
O provider **Email** já vem habilitado por padrão. Configure:

1. Clique em **"Email"**
2. Verifique as opções:
   - ✅ Enable Email Signup
   - ✅ Confirm Email (para produção, desative para testes)
   - ✅ Secure Email Change

### Passo 5.3 - (Opcional) Configurar Login Social

#### Google Login:
1. Clique em **"Google"**
2. Ative o toggle
3. Você precisará:
   - Client ID do Google Cloud Console
   - Client Secret
4. [Guia completo do Google](https://supabase.com/docs/guides/auth/social-login/auth-google)

### Passo 5.4 - Configurar URL de Redirect
1. Vá em **"URL Configuration"**
2. Configure:

```
Site URL: https://seu-dominio.com
Redirect URLs:
  - http://localhost:5173
  - http://localhost:5173/**
  - https://seu-dominio.com/**
```

### Passo 5.5 - Personalizar Emails (Opcional)
1. Vá em **"Email Templates"**
2. Personalize os emails de:
   - Confirmação de conta
   - Recuperação de senha
   - Magic Link

Exemplo de email personalizado:
```html
<h2>🍀 Bem-vindo ao LotoSmart!</h2>
<p>Olá,</p>
<p>Clique no link abaixo para confirmar seu email:</p>
<p><a href="{{ .ConfirmationURL }}">Confirmar Email</a></p>
<p>Boa sorte nos jogos! 🎰</p>
```

---

## 6. Configurar Storage (Para Fotos de Bilhetes)

### Passo 6.1 - Acessar Storage
1. No menu lateral, clique em **"Storage"**
2. Clique em **"New bucket"**

### Passo 6.2 - Criar bucket
Preencha:

| Campo | Valor |
|-------|-------|
| **Name** | `tickets` |
| **Public bucket** | ❌ Não (manter privado) |
| **File size limit** | `5MB` |
| **Allowed MIME types** | `image/jpeg, image/png, image/webp` |

### Passo 6.3 - Configurar políticas do bucket
1. Clique no bucket **"tickets"**
2. Vá na aba **"Policies"**
3. Clique em **"New Policy"**

#### Política para Upload:
```sql
-- Nome: Users can upload own tickets
CREATE POLICY "Users can upload own tickets"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'tickets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

#### Política para Visualizar:
```sql
-- Nome: Users can view own tickets
CREATE POLICY "Users can view own tickets"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'tickets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

#### Política para Deletar:
```sql
-- Nome: Users can delete own tickets
CREATE POLICY "Users can delete own tickets"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'tickets' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

---

## 7. Testar a Integração

### Passo 7.1 - Configurar variáveis de ambiente
Certifique-se que o arquivo `.env` está configurado:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Passo 7.2 - Iniciar o projeto
```bash
npm run dev
```

### Passo 7.3 - Testar cadastro
1. Acesse `http://localhost:5173`
2. Clique em **"Criar Conta"**
3. Preencha nome, email e senha
4. Clique em cadastrar

### Passo 7.4 - Verificar no Supabase
1. Vá em **"Authentication"** > **"Users"**
2. Você deve ver o novo usuário
3. Vá em **"Table Editor"** > **"profiles"**
4. Deve haver um perfil criado automaticamente

### Passo 7.5 - Testar funcionalidades
- [ ] Cadastrar um jogo
- [ ] Verificar na tabela `games`
- [ ] Fazer logout
- [ ] Fazer login novamente
- [ ] Verificar se os jogos aparecem

---

## 📱 Configuração para Produção

### Variáveis de Ambiente
Para deploy (Vercel, Netlify, etc):

```
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon
```

### Segurança
- ✅ Nunca exponha a `service_role` key
- ✅ Sempre use RLS nas tabelas
- ✅ Configure domínios permitidos em Auth > URL Configuration

---

## ❓ Problemas Comuns

### "Invalid API Key"
- Verifique se copiou a chave correta (anon, não service_role)
- Verifique se não há espaços extras

### "User not found"
- Verifique se o email foi confirmado
- Desative "Confirm email" para testes em Auth > Providers > Email

### "Permission denied"
- Verifique se as políticas RLS estão corretas
- Use o SQL Editor para testar queries

### Tabelas não aparecem
- Rode o script SQL novamente
- Verifique se não há erros no console

---

## 🎉 Pronto!

Seu LotoSmart está conectado ao Supabase com:
- ✅ Autenticação segura
- ✅ Banco de dados PostgreSQL
- ✅ Segurança por usuário (RLS)
- ✅ Storage para imagens
- ✅ Pronto para produção!

**Próximos passos:**
1. Personalizar emails de autenticação
2. Configurar login social (Google)
3. Fazer deploy em produção
4. Configurar domínio personalizado

Boa sorte! 🍀🎰
