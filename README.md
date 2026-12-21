# Makari — site institucional

O site institucional e a promoção da Makari estão em [makarimassas.vercel.app](https://makarimassas.vercel.app/). O frontend usa React, TypeScript, Tailwind CSS 4 e Vite. A promoção usa Supabase.

## Publicação

O projeto na Vercel está conectado ao repositório [gustavosergio/makari-massas](https://github.com/gustavosergio/makari-massas). Cada push para a branch de produção `codex/site-makari` inicia um deploy que atualiza o domínio após um build bem-sucedido.

A Vercel usa Node.js 24, executa `npm run build` e publica a pasta `dist/`. A promoção usa as variáveis de produção `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` configuradas no projeto da Vercel.

O [endereço do GitHub Pages](https://gustavosergio.github.io/makari-massas/) também é publicado pelo workflow `pages.yml`.

## Desenvolvimento

Use Node.js 24 para reproduzir o ambiente de produção.

```sh
npm ci
npm run dev
```

Acesse [localhost:5173](http://localhost:5173). Para testar a promoção localmente, copie `.env.example` para `.env.local` e preencha as variáveis do Supabase.

```sh
npm run build
npm run preview
```

A pasta `dist/` contém o resultado da compilação.

## Conteúdo e identidade

- `src/business.ts`: contatos, mensagens do WhatsApp, endereço, horário, Maps e supermercados. Campos não confirmados permanecem nulos/vazios.
- `src/App.tsx`: textos e seções.
- `src/styles.css`: direção de arte, responsividade e animações CSS. Rolagem nativa, foco visível, link de pular conteúdo e suporte a movimento reduzido.
- `public/images/`: fotografias gastronômicas **ilustrativas geradas por IA**, convertidas para WebP. Não representam produtos preparados ou fotografados pela Makari. Não há embalagens simuladas.
- `public/images/logo-makari.png`: logotipo oficial fornecido pela marca.
- `public/images/makari-yakissoba-compartilhamento.png`: logotipo oficial Makari Yakissoba para compartilhamento social (600 × 600). Título, descrição e Open Graph em `index.html`.

## Revisão de conteúdo e experiência

1. Aprovar textos e direção visual com o dono; confirmar nome comercial completo.
2. Receber fotografias oficiais das massas, embalagens e fábrica, se disponíveis.
3. Confirmar endereço, horários e link correto do Google Maps. O botão de rota só aparece com endereço e Maps preenchidos.
4. Confirmar pontos de venda e links dos supermercados; adicionar em `business.retailers`.
5. Confirmar condições comerciais com a equipe. Não foram publicados preços, pesos, pedido mínimo, certificações ou depoimentos.
6. Validar o cartão de compartilhamento no domínio publicado.
7. Executar revisão visual real em desktop e celular, navegação completa por teclado, menu móvel e modo de movimento reduzido.
