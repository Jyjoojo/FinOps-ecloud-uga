# eCloud FinOps Console — Migration vers votre projet Next.js

## Comment intégrer ces fichiers

Copiez l'intégralité des dossiers et fichiers dans la **racine de votre projet Next.js** en écrasant les fichiers existants :

```
votre-projet/
├── app/
│   ├── globals.css          ← remplace l'existant
│   ├── layout.tsx           ← remplace l'existant  
│   ├── page.tsx             ← remplace l'existant (Dashboard)
│   ├── not-found.tsx        ← nouveau
│   ├── costs/page.tsx       ← nouveau
│   ├── exports/page.tsx     ← nouveau
│   ├── metrics-history/page.tsx ← nouveau
│   └── vms/
│       ├── page.tsx         ← nouveau
│       └── [id]/page.tsx    ← nouveau
├── components/              ← nouveau dossier complet
│   ├── layout.tsx
│   ├── stat-card.tsx
│   ├── dashboard-chart.tsx
│   ├── cost-chart.tsx
│   ├── vm-list-client.tsx
│   ├── vm-detail-client.tsx
│   ├── metrics-history-client.tsx
│   ├── exports-client.tsx
│   └── ui/                  ← shadcn/ui components
├── hooks/
│   ├── use-toast.ts
│   └── use-mobile.tsx
├── lib/
│   ├── utils.ts
│   └── mock-data.ts         ← données statiques (remplacer par vos appels API)
├── types/
│   └── index.ts             ← interfaces TypeScript
├── package.json             ← remplace l'existant (nouvelles dépendances)
├── tsconfig.json            ← remplace l'existant
├── postcss.config.mjs       ← remplace l'existant
└── next.config.ts           ← identique

```

## Installation des dépendances

```bash
npm install
```

## Structure des données mock → API réelle

Quand vous branchez votre API, remplacez les imports dans chaque page :

```ts
// Avant (mock)
import { MOCK_VMS } from "@/lib/mock-data";
const vms = MOCK_VMS;

// Après (API réelle)
const vms = await fetch("/api/vms").then(r => r.json());
// ou avec votre ORM directement dans le Server Component
const vms = await db.select().from(vmsTable);
```

Les types dans `types/index.ts` correspondent exactement au schéma de la DB originale.

## Stack

- Next.js 16 + React 19
- Tailwind CSS v4 (config dans `globals.css` via `@theme`)
- shadcn/ui components (Radix UI)
- Recharts (charts)
- react-hook-form + Zod (formulaires)
- date-fns (formatage dates)
