# Gerador de ideias de conteúdo

Site da Conversão Extrema que sorteia uma ideia de post para o Instagram — com passo a passo de produção, legenda e story do dia —, de forma aleatória ou por categoria.

No ar: https://gerador-de-ideias-five.vercel.app

## Rodar no computador

```bash
npm install
npm run dev
```

## Publicar

```bash
npm run build
npx vercel deploy --prod
```

O projeto na Vercel é `gerador-de-ideias` (time rafael-7329s-projects).

## Onde mexer

- **Ideias:** `src/data/ideias.json`. Cada ideia tem `pilar` (pode ter dois, como `"Conexão humana + Posicionamento"`), `titulo`, `legenda`, `story` e, opcionalmente, `formato` e `passos`.
- **Categorias:** `CATEGORIAS` em `src/lib/ideias.js`.
- **Referência:** `referencia/ideias-como-no-pdf.json` guarda os 70 dias exatamente como estão no PDF "60 dias para se tornar autoridade no Instagram", antes dos ajustes feitos para o sorteio.

O site não mostra quantas ideias existem — nem contador, nem número no link (os links usam o título da ideia).
