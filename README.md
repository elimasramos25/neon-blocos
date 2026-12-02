# NEON BLOCOS

Jogo web de blocos neon, desenvolvido com Vite + TypeScript. Controles por gesto:
- Toque: girar no sentido horário.
- Arraste horizontal: mover.
- Arraste para baixo: queda instantânea.

## Executar localmente
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Ranking online (Supabase)
1. Crie um projeto no Supabase.
2. Execute `supabase/schema.sql` no SQL Editor.
3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. No GitHub, adicione os mesmos valores como Actions secrets:
   `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
5. Habilite GitHub Pages usando GitHub Actions.

O ranking é compartilhado quando o Supabase está configurado. Sem configuração, o jogo funciona localmente, mas não envia recordes online.

## Imagens
`public/assets/icon.png` e `public/assets/splash.png` são os dois recursos visuais aprovados. Não substitua por imagens geradas automaticamente.
