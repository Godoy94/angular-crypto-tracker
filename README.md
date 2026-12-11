# CriptoTracker · Cotações de criptomoedas em Angular

Rastreador de preços de criptomoedas feito com **Angular 22**, **Signals** e **RxJS**, usando a **API pública da CoinGecko sem chave**. Mostra o top 50 por valor de mercado com atualização automática, gráfico de histórico por moeda, watchlist e uma carteira simulada com cálculo de lucro/prejuízo. Quando a API está indisponível ou atinge o limite de requisições, o app usa **dados de exemplo empacotados** e avisa o usuário com uma mensagem amigável.

![Tabela de mercado do CriptoTracker](docs/screenshot.png)

| Detalhe da moeda | Carteira simulada | Mobile |
| --- | --- | --- |
| ![Gráfico de preço do Bitcoin](docs/screenshot-detail.png) | ![Carteira simulada](docs/screenshot-portfolio.png) | ![Layout mobile](docs/screenshot-mobile.png) |

## Funcionalidades

- **Tabela de mercado**: as 50 maiores moedas com preço, variação em 24h, valor de mercado e *sparkline* dos últimos 7 dias; cards de resumo (valor de mercado total, moedas em alta/queda, maior alta).
- **Alternância BRL/USD** no cabeçalho, persistida no `localStorage`.
- **Atualização automática com RxJS**: `timer` + `switchMap` a cada 60 s, **pausada quando a aba está oculta** (Page Visibility API) e retomada com atualização imediata ao voltar; botão "Atualizar" manual.
- **Fallback com dados de exemplo**: snapshot do top 50 empacotado no app (BRL e USD). Em caso de HTTP 429, erro de rede ou resposta vazia, o app exibe os dados de exemplo e um aviso ("A API da CoinGecko atingiu o limite de requisições. Exibindo dados de exemplo.").
- **Busca e ordenação**: busca por nome/símbolo e ordenação por ranking, nome, preço, variação 24h e valor de mercado (clique no cabeçalho, com `aria-sort`).
- **Página de detalhe da moeda**: preço, variação, estatísticas (máxima/mínima 24h, valor de mercado, volume, ATH, oferta em circulação) e **gráfico de preço em SVG** com seletor de período **1D / 7D / 30D / 1A**, variação no período e tooltip ao passar o mouse. O gráfico também tem fallback de exemplo.
- **Watchlist**: estrela para favoritar moedas; página com cards das favoritas. Salva no `localStorage`.
- **Carteira simulada**: formulário reativo para adicionar posições (moeda, quantidade, preço médio, data), com botão "Usar cotação atual"; mostra valor atual, total investido e **lucro/prejuízo (P&L)** total e por posição. Posições registradas em outra moeda são convertidas pela cotação do dólar estimada via USDT.
- **Signals + interop com RxJS**: estado com `signal`/`computed`, `toSignal` para converter os fluxos HTTP e `toObservable` para reagir a mudanças de moeda/período.
- **Tema escuro**, layout responsivo (tabela adaptada no mobile), acessível (rótulos, `aria-*`, foco visível) e textos em pt-BR.

## Tecnologias

- [Angular 22](https://angular.dev) (componentes standalone, `@if`/`@for`, `OnPush`, `input()`, rotas com *lazy loading* e `withComponentInputBinding`)
- TypeScript (modo `strict`), RxJS, SCSS
- `HttpClient` (API pública da CoinGecko v3)
- Reactive Forms
- Testes com **Vitest** + jsdom e `HttpTestingController` (HttpClient mockado)
- ESLint com `angular-eslint` e GitHub Actions

## Estrutura de pastas

```
src/
├── app/
│   ├── core/
│   │   ├── config/        # intervalo de atualização (token de injeção)
│   │   ├── data/          # dados de exemplo empacotados (top 50 e forma do histórico)
│   │   ├── models/        # tipos (moeda, gráfico, carteira)
│   │   └── services/      # CoinGeckoApiService, MarketService (auto-refresh), MockDataService,
│   │                      # CoinChartService, CurrencyService, WatchlistService, PortfolioService
│   ├── features/
│   │   ├── shell/         # cabeçalho, navegação, aviso de fallback e rodapé
│   │   ├── market/        # tabela de mercado com busca e ordenação
│   │   ├── coin-detail/   # detalhe da moeda com gráfico e seletor de período
│   │   ├── watchlist/     # moedas favoritas
│   │   └── portfolio/     # carteira simulada
│   ├── shared/
│   │   ├── components/    # sparkline, gráfico de preço, ícone, estrela, seletor de moeda
│   │   ├── pipes/         # preço, compacto, percentual com sinal, quantidade
│   │   └── utils/         # formatação, busca/ordenação, geometria do gráfico, cálculos da carteira
│   └── testing/           # utilitários de teste
└── styles.scss            # tema escuro e componentes globais
docs/                      # capturas de tela
```

## Como rodar

Requer **Node.js 22.22.3+** (ou 24.15+), exigência do Angular 22. Não é necessária nenhuma chave de API.

```bash
npm install
npm start          # ng serve em http://localhost:4200
```

Outros comandos:

```bash
npm test           # testes unitários (Vitest, uma execução)
npm run test:watch # testes em modo watch
npm run lint       # ESLint
npm run build      # build de produção em dist/
```

Para ver o fallback, bloqueie as requisições para `api.coingecko.com` no DevTools (ou fique sem internet): o app continua funcionando com os dados de exemplo.

## Testes

81 testes cobrindo o cliente da API e o serviço de mercado (carga inicial, atualização a cada minuto, pausa com a aba oculta, troca de moeda, fallback em 429/erro de rede e recuperação), serviços de moeda/watchlist/carteira (persistência no `localStorage`), dados de exemplo, utilitários de formatação, busca/ordenação, gráfico e carteira, e as páginas Mercado, Detalhe, Watchlist e Carteira. Todas as chamadas HTTP são simuladas com `HttpTestingController`.

## Integração contínua

O workflow [`ci.yml`](.github/workflows/ci.yml) instala as dependências, roda lint, testes e build a cada push e pull request.

## Aviso

Dados fornecidos por [CoinGecko](https://www.coingecko.com/). Projeto apenas educacional; não é recomendação de investimento.
