# YOOK MODS — Gamer Store

Projeto original preservado em `public/`. Esta primeira etapa adiciona a base para Cloudflare Pages Functions + D1, sem alterar o visual ou ativar gateway de pagamento.

## Estrutura adicionada

- `wrangler.toml`: configuração inicial do Cloudflare Pages e binding D1.
- `migrations/0001_initial.sql`: tabelas de clientes, produtos, pedidos e itens.
- `migrations/0002_seed_products.sql`: cadastro inicial dos 28 produtos que já estavam no catálogo.
- `functions/api/health.js`: verificação da API e do banco.
- `functions/api/products.js`: consulta pública de produtos ativos.
- `functions/api/orders.js`: registro de pedidos pendentes, calculando os preços no servidor a partir do banco (não confia nos preços enviados pelo navegador).

## Preparar no Cloudflare

1. Instale Node.js LTS e Wrangler: `npm install -g wrangler`.
2. Faça login: `wrangler login`.
3. Crie o banco: `npx wrangler d1 create yookmods-db`.
4. Copie o `database_id` retornado para `wrangler.toml`, substituindo `COLE_AQUI_O_DATABASE_ID`.
5. Aplique as migrations no banco remoto: `npx wrangler d1 migrations apply yookmods-db --remote`.
6. Publique pelo Pages conectado ao repositório GitHub ou rode `npx wrangler pages deploy public` a partir da raiz do projeto.

## Endpoints iniciais

- `GET /api/health`
- `GET /api/products`
- `GET /api/products?category=coins`
- `GET /api/products?category=other`
- `POST /api/orders` com JSON: `{"customer_name":"Nome do cliente","items":[{"product_id":"coin-rio-rise-100k","quantity":1}]}`

## Importante — etapa ainda não concluída

O site atual ainda não está conectado a esses endpoints. Autenticação, painel administrativo, proteção contra abuso (rate limiting/Turnstile), fluxo de recuperação de acesso, integração do gateway e automação de entrega ainda precisam ser implementados e testados antes de abrir a loja ao público. Não cadastre credenciais secretas no HTML ou no Git.

O gateway foi deixado intencionalmente para a última etapa, conforme combinado.
