# Painel de Voos Offshore · Jacarepaguá (SBJR)

Next.js 14 (App Router) + TypeScript + Tailwind. Sem banco de dados e sem variáveis de ambiente obrigatórias.

## Subir no GitHub e na Vercel

1. Crie um repositório no GitHub e envie esta pasta:
   ```bash
   git init && git add . && git commit -m "painel sbjr"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/painel-sbjr.git
   git push -u origin main
   ```
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório e clique em **Deploy**. Nenhuma configuração extra.

## Rodar localmente

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # validação de produção
```

## Notas

- **Cron:** `vercel.json` agenda `/api/cron/sync-flights` a cada 5 min. Contas **Hobby** só aceitam cron diário e o deploy é recusado com `*/5`; nesse caso use o plano Pro ou troque o `schedule` por `0 6 * * *` (o painel continua atualizando por polling a cada 60 s).
- **Dados:** OpenSky (região RJ/Bacia de Santos) + escala determinística do dia pelo relógio de Brasília. A frota e as unidades ficam em `lib/fleet.ts`; os prefixos além dos seis do briefing são ilustrativos.
- **Opcional:** defina `CRON_SECRET` na Vercel para proteger a rota de cron.
