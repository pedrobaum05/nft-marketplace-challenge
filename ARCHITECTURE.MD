# Architecture — NFT Marketplace

## 1. Visão geral

O NFT Marketplace é uma aplicação frontend desenvolvida com React e TypeScript, tendo como ponto de partida um `Desafio Técnico de Front-End`.

O projeto foi evoluído como uma aplicação de estudo, com foco em arquitetura de componentes, gerenciamento de estado, simulação de serviços, experiência do usuário e testes automatizados.

A arquitetura organiza as responsabilidades em camadas:

- **Interface:** componentes reutilizáveis e páginas.
- **Roteamento:** navegação e proteção de páginas.
- **Hooks:** lógica de estado e operações dos recursos.
- **Services:** comunicação HTTP.
- **Mocks:** simulação de APIs e persistência local.
- **Types:** contratos e modelos de dados.

O frontend utiliza o Axios para realizar requisições HTTP, enquanto o Mock Service Worker (MSW) intercepta essas requisições e fornece respostas simuladas.

Não existe um backend REST independente nesta implementação.

## 2. Stack tecnológica

| Tecnologia | Responsabilidade |
|---|---|
| React 19 | Construção da interface por componentes. |
| TypeScript 6 | Tipagem estática e contratos de dados. |
| Vite 8 | Ambiente de desenvolvimento e build. |
| TanStack Router | Roteamento e navegação. |
| TanStack Query | Consultas, cache e mutações assíncronas. |
| Tailwind CSS 4 | Estilização da interface. |
| Base UI | Componentes acessíveis de interface. |
| Axios | Cliente HTTP. |
| Decimal.js | Operações com valores decimais. |
| MSW 2 | Interceptação e simulação de APIs. |
| Socket.IO Client | Comunicação por eventos. |
| Playwright | Testes E2E e regressão visual. |
| Lighthouse | Auditorias de qualidade da aplicação. |

## 3. Organização do projeto

A aplicação está organizada por responsabilidade, separando interface, lógica de negócio, comunicação e dados simulados.

```text
src/
├── assets/
├── components/
│   ├── auth/
│   ├── layout/
│   └── ui/
├── hooks/
├── lib/
├── mocks/
│   ├── data/
│   ├── handlers/
│   └── scenarios/
├── pages/
├── router/
├── services/
├── types/
├── App.tsx
├── index.css
└── main.tsx

e2e/
lighthouse-reports/
public/
```

### Responsabilidade das pastas

| Diretório | Responsabilidade |
|---|---|
| `assets/` | Recursos estáticos utilizados pela aplicação. |
| `components/` | Componentes reutilizáveis, organizados por domínio e apresentação. |
| `components/auth/` | Componentes relacionados à autenticação. |
| `components/layout/` | Estrutura visual compartilhada entre páginas. |
| `components/ui/` | Componentes básicos de interface. |
| `hooks/` | Hooks para encapsular lógica de estado, consultas e operações. |
| `lib/` | Configurações e utilitários compartilhados. |
| `mocks/data/` | Dados iniciais utilizados nas simulações. |
| `mocks/handlers/` | Handlers responsáveis pelas respostas simuladas. |
| `mocks/scenarios/` | Cenários de simulação utilizados pela aplicação. |
| `pages/` | Páginas e telas da aplicação. |
| `router/` | Configuração de rotas, layouts e proteção de páginas. |
| `services/` | Serviços responsáveis pelas chamadas HTTP. |
| `types/` | Tipos, modelos e contratos TypeScript. |
| `e2e/` | Testes automatizados com Playwright. |
| `lighthouse-reports/` | Relatórios das auditorias Lighthouse. |
| `public/` | Arquivos públicos, incluindo o Service Worker do MSW. |

## 4. Arquitetura e fluxo de dados

O fluxo de comunicação segue uma separação entre interface, lógica de aplicação e acesso aos recursos.

```text
Usuário
   |
   v
Página / Componente React
   |
   v
Custom Hook
   |
   v
Service
   |
   v
Axios
   |
   v
MSW
   |
   v
Handler
   |
   v
Dados simulados / localStorage
   |
   v
Resposta HTTP
   |
   v
TanStack Query
   |
   v
Atualização da interface
```

Cada camada possui uma responsabilidade específica:

- Os componentes apresentam informações e recebem interações.
- Os hooks concentram a lógica de consultas, mutações e estados.
- Os services centralizam o acesso aos recursos HTTP.
- Os handlers simulam o comportamento de um backend.
- O TanStack Query administra os dados assíncronos e o cache.

Essa organização reduz o acoplamento entre a interface e a implementação dos serviços.

## 5. Inicialização e roteamento

O ponto de entrada da aplicação é `main.tsx`.

Nele são inicializadas as dependências necessárias para a execução, incluindo o MSW antes da renderização da aplicação.

A estrutura utiliza:

- `App.tsx` para a composição principal da aplicação.
- TanStack Router para navegação.
- Layouts compartilhados para estruturar as páginas.
- `ProtectedRoute` para controlar o acesso às páginas protegidas.

As rotas protegidas verificam a sessão simulada do usuário antes de permitir o acesso.

A autenticação é realizada por meio dos handlers do MSW, com operações de cadastro, login, recuperação de sessão e logout.

**Limitação:** a autenticação é simulada e não substitui um sistema real de identidade, autorização ou armazenamento seguro de credenciais.

## 6. Gerenciamento de estado

O gerenciamento de estado é dividido conforme a natureza dos dados.

### TanStack Query

Utilizado para dados assíncronos e operações que dependem dos serviços:

- Catálogo e detalhes de NFTs.
- Autenticação e sessão.
- Favoritos.
- Carrinho.
- Carteiras.
- Cotações e pedidos.

As consultas utilizam chaves de cache organizadas por recurso e pelos parâmetros necessários.

As mutações atualizam os dados e invalidam as consultas relacionadas quando necessário.

### Estado local

Estados específicos de interface permanecem próximos dos componentes responsáveis por eles, como seleções, campos de formulários e controles de apresentação.

### Persistência simulada

O MSW utiliza o armazenamento local do navegador para manter determinados dados entre navegações e recarregamentos.

Essa persistência é local ao navegador e não representa um banco de dados compartilhado.

## 7. Simulação de API com MSW

O Mock Service Worker intercepta as requisições HTTP realizadas pela aplicação.

Os handlers estão separados por domínio:

| Handler | Responsabilidade |
|---|---|
| `auth.ts` | Cadastro, login e sessão. |
| `wallets.ts` | Gerenciamento de carteiras. |
| `favorites.ts` | Favoritos. |
| `cart.ts` | Operações do carrinho. |
| `quote.ts` | Geração e validação de cotações. |
| `checkout.ts` | Criação e processamento simulado de pedidos. |
| `order.ts` | Consulta e atualização de pedidos. |
| `socket.ts` | Integração com eventos simulados. |

Os dados iniciais dos NFTs ficam em `mocks/data/nfts.ts`.

O Service Worker é inicializado pela aplicação inclusive no ambiente publicado. Dessa forma, o deploy também utiliza os serviços simulados.

**Limitação:** os dados e operações não são compartilhados entre usuários ou dispositivos por meio de um backend centralizado.

## 8. Valores monetários e precisão

A aplicação utiliza Decimal.js para operações que exigem precisão decimal.

Os valores monetários são representados por strings decimais nos contratos de dados, evitando depender diretamente de operações de ponto flutuante nativo do JavaScript.

Essa abordagem é aplicada principalmente em operações envolvendo ETH:

- Subtotal.
- Descontos.
- Taxas de rede.
- Total da compra.

As quantidades de itens permanecem representadas por números inteiros.

O objetivo é evitar imprecisões em cálculos financeiros simulados.

## 9. Carrinho e checkout

O fluxo de compra é dividido entre carrinho, cotação e pedidos.

### Fluxo de compra

1. O usuário adiciona NFTs ao carrinho.
2. A aplicação valida os itens selecionados.
3. O usuário solicita uma cotação.
4. O serviço retorna os valores da compra, incluindo descontos e taxa de rede.
5. O checkout apresenta o resumo e permite selecionar uma carteira conectada.
6. A criação do pedido utiliza uma chave `Idempotency-Key`.
7. O handler valida os dados da operação e a cotação.
8. O pedido é criado inicialmente com status `pending`.
9. A aplicação permite simular a aprovação ou recusa do pedido.
10. O estado atualizado é apresentado na interface.

### Idempotência

A chave de idempotência é utilizada para evitar a criação duplicada de pedidos decorrentes de uma mesma operação, conforme o comportamento implementado nos handlers.

### Estados do pedido

- `pending`: pedido aguardando atualização.
- `confirmed`: pedido confirmado na simulação.
- `declined`: pedido recusado na simulação.

**Limitação:** não existe integração com gateway de pagamento, contrato inteligente ou rede blockchain real. A confirmação e a recusa são operações simuladas.

## 10. Gerenciamento de carteiras

O gerenciamento de carteiras permite:

- Adicionar carteiras.
- Conectar carteiras.
- Desconectar carteiras.
- Excluir carteiras desconectadas.
- Editar o nome de carteiras conectadas.

As operações são realizadas por hooks e services, com persistência simulada pelos handlers do MSW.

As carteiras não representam conexões reais com provedores Web3 e não assinam transações.

## 11. Comunicação por eventos

A aplicação utiliza Socket.IO Client para demonstrar atualizações por eventos.

A integração é centralizada no hook `use-socket-events`, responsável por conectar a aplicação aos eventos recebidos e atualizar os dados correspondentes.

Entre os eventos considerados estão:

- `nft.updated`: atualização de informações de NFTs.
- `order.updated`: atualização do estado de pedidos.

A implementação utiliza a infraestrutura simulada de Socket.IO integrada ao ambiente MSW.

**Limitação:** a comunicação não está conectada a um servidor Socket.IO de produção. O comportamento demonstrado depende da infraestrutura local de simulação.

## 12. Feedback e notificações

O sistema de notificações Toast centraliza mensagens de sucesso e feedback das operações realizadas pelo usuário.

As notificações são utilizadas em fluxos como:

- Autenticação.
- Perfil e senha.
- Gerenciamento de carteiras.
- Favoritos.
- Carrinho.
- Checkout.

O sistema possui notificações com fechamento manual e encerramento automático, mantendo o feedback visual separado da lógica específica de cada página.

## 13. Testes e qualidade

O Playwright é utilizado para validar os principais fluxos da aplicação e realizar comparações visuais.

### Cobertura E2E

Os cenários incluem:

- Cadastro e autenticação.
- Proteção de rotas e logout.
- Catálogo, pesquisa, filtros, ordenação e paginação.
- Detalhes dos NFTs.
- Favoritos.
- Carrinho.
- Checkout.
- Criação e atualização de pedidos.
- Gerenciamento de carteiras.
- Regressão visual em desktop e mobile.

### Regressão visual

Os testes utilizam snapshots para comparar a aparência das páginas com referências previamente registradas.

Na última execução da suíte, foram obtidos os seguintes resultados:

- 22 testes aprovados.
- 3 testes com divergências visuais nos snapshots.

As divergências ocorreram no catálogo desktop e no checkout em desktop e mobile. Não representam, por si só, falhas nos fluxos funcionais.

### Lighthouse

O Lighthouse foi utilizado para auditorias de performance, acessibilidade, boas práticas e SEO.

Os relatórios foram gerados em perfil mobile para a página inicial. As pontuações podem variar conforme o ambiente e as condições de execução.

Os resultados não devem ser interpretados como garantia de desempenho de todas as páginas ou dispositivos.

## 14. Build e validação

Os principais comandos disponíveis são:

| Comando | Responsabilidade |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run typecheck` | Verifica os tipos da aplicação. |
| `npm run typecheck:e2e` | Verifica os tipos dos testes. |
| `npm run lint` | Executa a análise estática do código. |
| `npm run test:e2e` | Executa a suíte de testes E2E. |
| `npm run build` | Executa a verificação TypeScript e gera o build. |
| `npm run test:e2e:ui` | Abre a interface do Playwright. |
| `npm run test:e2e:report` | Abre o relatório HTML dos testes. |
| `npm run preview` | Executa uma prévia do build de produção. |

## 15. Deploy e ambiente publicado

A aplicação está hospedada na Vercel.

- **Repositório:** https://github.com/pedrobaum05/nft-marketplace-challenge
- **Aplicação:** https://nft-marketplace-challenge-kappa.vercel.app/

O ambiente publicado utiliza a mesma arquitetura frontend e os handlers simulados pelo MSW.

Não há backend de produção ou banco de dados externo associado ao deploy.

## 16. Limitações técnicas e evolução

As limitações conhecidas da implementação são:

1. Ausência de backend REST real e banco de dados centralizado.
2. Autenticação simulada e sem mecanismos de segurança de produção.
3. Ausência de integração com blockchain e gateway de pagamento.
4. Carteiras simuladas, sem assinatura de transações.
5. Comunicação por eventos simulada, sem servidor Socket.IO de produção.
6. Divergências pontuais nos testes de regressão visual.

Essas limitações representam a fronteira entre o que foi implementado e o que seria necessário para transformar a aplicação em um marketplace conectado a `serviços reais`.

Possíveis evoluções incluem:

- Implementação de backend com autenticação segura.
- Persistência centralizada em banco de dados.
- Integração com provedores de carteira Web3.
- Integração com contratos inteligentes e redes blockchain.
- Processamento real de pagamentos.
- Servidor Socket.IO independente.
- Ampliação da cobertura de testes de falha e integração.