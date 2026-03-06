# 🍀 LotoSmart - Plataforma Inteligente de Loterias

Sistema completo para análise e conferência das loterias brasileiras com integração à API oficial de resultados.

## ✨ Funcionalidades

### 1. 📊 Consulta Automática de Resultados
- **8 loterias suportadas**: Mega-Sena, Lotofácil, Quina, Lotomania, Dupla Sena, Timemania, Dia de Sorte e Super Sete
- **Dados em tempo real** via API pública de loterias
- **Cache inteligente** para performance otimizada
- **Atualização automática** a cada 5 minutos

### 2. ✅ Conferência Automática de Jogos
- Cadastre seus jogos manualmente ou via scanner
- Conferência automática com os resultados
- Destaque visual dos números acertados
- Notificação de prêmios

### 3. 📷 Leitor de Bilhete (Scanner)
- Upload de foto do bilhete
- Simulação de OCR para identificar números
- Salvamento automático no sistema

### 4. 📜 Histórico de Concursos
- Últimos 20 resultados de cada loteria
- Busca por número do concurso
- Informações completas de premiação

### 5. 📈 Painel Estatístico
- Números mais sorteados (quentes)
- Números menos sorteados (frios)
- Números atrasados
- Frequência de dezenas
- Gráficos interativos

### 6. 🎲 Gerador Inteligente de Jogos
- 4 estratégias baseadas em estatísticas reais:
  - **Quentes**: Prioriza números mais frequentes
  - **Frios**: Prioriza números atrasados
  - **Equilibrado**: Mix de estratégias
  - **Aleatório**: Números totalmente aleatórios
- Geração de múltiplos jogos
- Salvamento direto no sistema

### 7. 🔔 Alertas e Notificações
- Notificação de novos resultados
- Alertas de jogos premiados
- Lembretes de sorteios

### 8. 👤 Sistema de Usuários
- Login e cadastro
- Painel do usuário
- Persistência de dados no localStorage

### 9. 🏠 Dashboard
- Visão geral dos resultados
- Estatísticas rápidas
- Jogos cadastrados
- Ações rápidas

### 10. 📱 Design Responsivo
- Interface moderna e limpa
- Compatível com mobile
- Animações suaves
- Tema verde esmeralda

## 🔌 Integração com API

O sistema utiliza a API pública de loterias:

```
https://loteriascaixa-api.herokuapp.com/api
```

### Endpoints utilizados:

| Endpoint | Descrição |
|----------|-----------|
| `GET /api/{loteria}/latest` | Último resultado |
| `GET /api/{loteria}/{concurso}` | Resultado específico |

### Loterias disponíveis:
- `megasena`
- `lotofacil`
- `quina`
- `lotomania`
- `duplasena`
- `timemania`
- `diadesorte`
- `supersete`

### Exemplo de resposta:
```json
{
  "loteria": "megasena",
  "concurso": 2750,
  "data": "21/12/2024",
  "dezenas": ["05", "17", "23", "34", "41", "56"],
  "premiacoes": [
    {
      "descricao": "6 acertos",
      "faixa": 1,
      "ganhadores": 2,
      "valorPremio": 100000000.00
    }
  ],
  "acumulou": false,
  "valorEstimadoProxConcurso": 3500000.00
}
```

## 🛠️ Tecnologias

- **Frontend**: React 18 + TypeScript
- **Build**: Vite
- **Estilização**: Tailwind CSS
- **Estado**: Context API + Hooks
- **Persistência**: localStorage
- **API**: Fetch API com cache

## 📦 Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
│   ├── Layout.tsx       # Layout principal
│   ├── LotteryBall.tsx  # Bola de loteria
│   └── NumberSelector.tsx # Seletor de números
├── context/
│   └── AppContext.tsx   # Estado global
├── data/
│   └── mockData.ts      # Dados de fallback
├── pages/               # Páginas da aplicação
│   ├── Auth.tsx         # Login/Cadastro
│   ├── Dashboard.tsx    # Painel principal
│   ├── GameChecker.tsx  # Conferir jogos
│   ├── GameGenerator.tsx # Gerar jogos
│   ├── History.tsx      # Histórico
│   ├── Results.tsx      # Resultados
│   ├── Scanner.tsx      # Leitor de bilhete
│   └── Statistics.tsx   # Estatísticas
├── services/
│   └── lotteryApi.ts    # 🔌 INTEGRAÇÃO COM API
├── types/
│   └── lottery.ts       # Tipos TypeScript
├── App.tsx              # Componente principal
├── main.tsx             # Entry point
└── index.css            # Estilos globais
```

## 🚀 Como executar

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🔄 Fluxo de Dados

1. **Inicialização**: App carrega resultados via `fetchAllLatestResults()`
2. **Cache**: Resultados são armazenados em memória por 5 minutos
3. **Fallback**: Se API falhar, usa dados do localStorage
4. **Atualização**: Timer atualiza dados automaticamente

## 📝 Notas

- Os dados são obtidos de uma API não oficial (pode haver instabilidade)
- O sistema funciona offline usando cache do localStorage
- Estatísticas são calculadas com base nos últimos 100 concursos
- Gerador de jogos usa algoritmos baseados em frequência real

## 🎯 Roadmap

- [ ] Backend próprio com FastAPI
- [ ] Banco de dados PostgreSQL
- [ ] Push notifications
- [ ] PWA (Progressive Web App)
- [ ] App mobile (React Native)
- [ ] Integração com pagamentos

## 📄 Licença

MIT License
