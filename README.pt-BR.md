# Salão & Barbearia / HTML

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Sistema para salão de beleza/barbearia em HTML + Tailwind: site público (serviços, profissionais, agendar) e gestão (recepção) com dashboard (agendamentos hoje, faturamento, ticket médio, ocupação), agenda por profissional, comandas (serviços + produtos), serviços, profissionais e clientes (fidelidade). i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Agenda por profissional + agendar
- Comandas: serviços + produtos
- Profissionais, serviços e clientes
- Dashboard: faturamento e ocupação
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Serviços: Vitrine e agendar
- Agenda: Por profissional
- Comandas: Serviços e produtos
- Dashboard: Faturamento e ocupação

## Stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `recepcao@salao.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.
Gera as páginas e assets otimizados em `dist/`. Os arquivos HTML também funcionam servidos direto por qualquer servidor estático.

## Estrutura do projeto

```
16 HTML pages at the root
assets/
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/salon-react
- Vue 3: https://github.com/danilo62x/salon-vue3
- Angular 19: https://github.com/danilo62x/salon-angular
- Laravel 11: https://github.com/danilo62x/salon-laravel

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
