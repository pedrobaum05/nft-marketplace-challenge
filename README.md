
# NFT Marketplace

Aplicação web de um marketplace de NFTs desenvolvida com React, TypeScript e Vite, com base em um desafio técnico de Front-End.

O projeto foi utilizado como oportunidade de estudo e evolução prática, recebendo melhorias de arquitetura, funcionalidades, experiência de usuário, acessibilidade e testes automatizados.

**Aplicação publicada:** https://nft-marketplace-challenge-kappa.vercel.app/

**Repositório:** https://github.com/pedrobaum05/nft-marketplace-challenge

## Tecnologias

- React 19 — construção da interface.
- TypeScript 6 — tipagem estática.
- Vite 8 — ferramenta de desenvolvimento e build.
- TanStack Router — roteamento.
- TanStack Query — gerenciamento de estado assíncrono e cache.
- Tailwind CSS 4 — estilização.
- Base UI — componentes de interface(toast).
- Axios — comunicação HTTP.
- Decimal.js — operações com valores decimais, incluindo ETH.
- MSW 2 — simulação das APIs REST.
- Socket.IO Client — comunicação por eventos em tempo real.
- Playwright — testes automatizados E2E e regressão visual.
- Lighthouse — auditoria de qualidade e desempenho.

## Funcionalidades

- Cadastro, login e gerenciamento de sessão.
- Visualização e edição de perfil, incluindo nome e avatar.
- Alteração de senha.
- Catálogo de NFTs com pesquisa, filtros, ordenação e paginação.
- Visualização dos detalhes de NFTs.
- Adição, remoção e filtragem de favoritos.
- Carrinho de compras.
- Cotação e resumo do pedido.
- Aplicação de descontos e cálculo de taxa de rede.
- Checkout com criação de pedidos.
- Simulação de aprovação e recusa de pagamentos.
- Exibição dos estados dos pedidos: pendente, confirmado e recusado.
- Gerenciamento de carteiras simuladas.
- Notificações Toast para feedback das ações.

## Executando localmente

### Pré-requisitos

- Node.js.
- npm.
- Git.

### Instalação

Clone o repositório:

```bash
git clone https://github.com/pedrobaum05/nft-marketplace-challenge.git
```

Entre na pasta:

```bash
cd nft-marketplace-challenge
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor:

```bash
npm run dev
```

O Vite disponibilizará o endereço local no terminal, normalmente:

```text
http://localhost:5173
```

## Scripts disponíveis

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia o ambiente de desenvolvimento. |
| `npm run build` | Executa a verificação TypeScript e gera o build de produção. |
| `npm run typecheck` | Verifica os tipos TypeScript da aplicação. |
| `npm run typecheck:e2e` | Verifica os tipos dos testes E2E. |
| `npm run lint` | Executa o ESLint. |
| `npm run test:e2e` | Executa os testes automatizados com Playwright. |
| `npm run test:e2e:ui` | Abre a interface do Playwright. |
| `npm run test:e2e:report` | Abre o relatório HTML dos testes. |
| `npm run preview` | Executa uma prévia local do build de produção. |

## Testes e validações

O projeto utiliza Playwright para validar os principais fluxos da aplicação.

### Cenários cobertos

- Cadastro e autenticação.
- Validação de credenciais e e-mails duplicados.
- Proteção de rotas e logout.
- Catálogo, pesquisa, ordenação e paginação.
- Favoritos.
- Carrinho.
- Checkout e criação de pedidos.
- Aprovação e recusa simuladas.
- Nova tentativa após recusa.
- Estado pendente do pedido.
- Regressão visual em desktop e mobile.

### Resultados da última execução

A suíte E2E contém 25 testes automatizados.

- 22 testes aprovados.
- 3 testes com divergências na comparação visual dos snapshots.
- Os três casos restantes estão relacionados exclusivamente à regressão visual: catálogo desktop e pagamento em desktop e mobile.
- Os principais fluxos funcionais foram exercitados pelos testes e também por validações manuais.

Validações adicionais:

- Typecheck da aplicação aprovado.
- Typecheck dos testes E2E aprovado anteriormente.
- Build de produção concluído.
- ESLint executado sem erros.

### Lighthouse

Foram gerados três relatórios de auditoria Lighthouse para a página inicial em perfil mobile.

As pontuações variaram entre as execuções. Os relatórios não representam uma auditoria completa de todas as páginas ou dispositivos.

Os arquivos estão disponíveis no diretório `lighthouse-reports/`.

## Observações e limitações

### API e persistência

A aplicação utiliza Mock Service Worker (MSW) para interceptar e simular as requisições da API. O MSW também é inicializado no ambiente publicado.

Os dados de autenticação, carteiras e pedidos são simulados e armazenados localmente no navegador. Não existe um backend persistente compartilhado entre usuários ou dispositivos.

### Autenticação

O fluxo de autenticação é simulado pelo MSW. O armazenamento local de credenciais não representa uma implementação adequada para um sistema real de produção.

### Pagamentos

Não existe integração com uma carteira blockchain ou gateway de pagamento real.

O checkout cria pedidos simulados. As opções de simular aprovação e recusa estão disponíveis também no ambiente publicado, permitindo testar os diferentes estados do pedido.

Nenhuma transação financeira real é realizada.

### Rede e taxa

A taxa de rede exibida no checkout utiliza valores simulados. Não há integração com uma rede blockchain real.

### Socket.IO

A integração utiliza Socket.IO Client e eventos simulados para demonstrar atualizações em tempo real.

A comunicação depende da infraestrutura simulada pelo MSW e não representa uma conexão com um backend de produção.

## Deploy

A aplicação está publicada na Vercel:

https://nft-marketplace-challenge-kappa.vercel.app/

## Autor

Desenvolvido por Pedro Baum como projeto de estudo e evolução prática, tendo como ponto de partida um `Desafio Técnico` de `Front-End`.
