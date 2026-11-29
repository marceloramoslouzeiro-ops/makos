# Makos Barbearia — site com agendamento pelo WhatsApp

Site de página única da Makos Barbearia: serviços e preços, equipe, galeria,
horário de funcionamento e um formulário que monta a solicitação de
agendamento e a envia para o WhatsApp da barbearia, que confirma o horário.

Projeto da disciplina Programação Básica Aplicada — Análise e Desenvolvimento
de Sistemas, UniEVANGÉLICA, 2026/2. Origem: arquivo do Figma Make
"MVP - Markos Barbearia".

**Site publicado:** https://marceloramoslouzeiro-ops.github.io/makos/

## O que o site faz

| Requisito | Situação |
| --- | --- |
| RF01 Ver serviços, preços e duração | Atendido |
| RF02 Ver a equipe | Atendido |
| RF03 Escolher o serviço | Atendido (pelo card ou pela lista) |
| RF04 Escolher data e horário válidos | Atendido (data a partir de hoje, horário dentro do expediente do dia e da duração do serviço) |
| RF05 Informar nome e WhatsApp válidos | Atendido (nome e sobrenome; WhatsApp com DDD, 11 dígitos) |
| RF06 Enviar a solicitação à barbearia | Atendido pelo WhatsApp; a barbearia confirma por lá |
| RF07 Guardar os agendamentos | Não implementado (fora do MVP) |
| RF08 Impedir dois agendamentos no mesmo horário | Não implementado (fora do MVP) |

## Como rodar

Requisitos: Node.js 18 ou mais recente.

```bash
npm install
npm run build      # gera a pasta dist/
npm run dev        # servidor de desenvolvimento em http://localhost:5173
```

A pasta `dist/` é um site estático: pode ser publicada em Vercel, Netlify,
GitHub Pages ou qualquer hospedagem de arquivos. A versão no ar fica no
branch `gh-pages` deste repositório (GitHub Pages); para atualizar, gere o
build e substitua o conteúdo desse branch pela pasta `dist/`.

## Como alterar preços, serviços, equipe, contatos e horários

Tudo fica em **`src/config.ts`**. Não é preciso mexer em `App.tsx`.

- `SHOP`: nome, frase de apresentação, telefone, WhatsApp (só números, com 55
  e DDD), Instagram, endereço e números de destaque.
- `SERVICES`: nome, preço, descrição e duração. A duração (ex.: "45 min") é
  usada para calcular quais horários cabem no expediente.
- `TEAM` e `GALLERY`: nomes e endereços das fotos. Se uma foto não carregar,
  o site mostra um painel com o nome no lugar.
- `OPENING`: expediente de cada dia da semana. A tabela de horário de
  funcionamento e a validação do agendamento usam esta mesma lista.
- `TIMES`: horários oferecidos no formulário.

Depois de alterar, rode `npm run build` e publique a pasta `dist/` de novo.

## Dados ainda não confirmados pela barbearia

Os dados vieram do protótipo e precisam ser conferidos (card BK-12):
cidade ("São Paulo" no texto, mas telefone com DDD 62 e endereço no bairro
Frei Eustáquio), nome (Makos ou Markos), preços, equipe, fotos (banco de
imagens Unsplash) e os números "16+ anos", "3.200+ clientes" e "98%".

## Limitações conhecidas

- O site não guarda agendamentos nem bloqueia horários já ocupados: quem
  controla a agenda é a barbearia, ao responder no WhatsApp.
- A validação de data e hora usa o relógio do aparelho do cliente.
- As fotos vêm de um banco de imagens externo (Unsplash).

## Testes

O roteiro de validação final (33 casos) e os resultados ficam no material da
Sprint 04: `run_tests_s4.py` e `resultados_sprint04.json`. Auditorias:
Lighthouse 100 em desempenho, acessibilidade e SEO; axe-core sem violações
WCAG 2.1 AA.

## Histórico

| Branch | Conteúdo |
| --- | --- |
| `sprint-01` | Código original do Figma Make |
| `sprint-02` | Validações, mensagens de erro, envio pelo WhatsApp, links do rodapé |
| `release-v1.0` | Sprint 04: dados centralizados, acessibilidade, fontes locais, fotos com reserva, documentação |
| `main` | Versão atual |
| `gh-pages` | Site compilado publicado no GitHub Pages |
