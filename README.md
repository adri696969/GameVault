# GameVault

GameVault és una aplicació web isomòrfica per gestionar una col·lecció personal de videojocs. Permet explorar un catàleg públic, consultar la fitxa de cada joc i, un cop iniciada la sessió amb Google, gestionar una col·lecció privada al núvol.

## Objectiu de l'AEA3

L'objectiu de l'AEA3 (DAW) és construir una aplicació **isomòrfica** amb Next.js: el mateix projecte utilitza TypeScript tant al servidor com al client, renderitza contingut al servidor (SSR real) i incorpora interactivitat al navegador només on és necessari. GameVault demostra aquesta arquitectura amb un catàleg renderitzat al servidor i una àrea personal autenticada amb Firebase.

## Funcionalitats principals

### Catàleg públic (sense autenticació)
- Llistat de videojocs amb un catàleg local (mínim 18 títols).
- Cerca per nom.
- Filtres per gènere i plataforma.
- Fitxa de detall de cada videojoc: títol, descripció, gènere, plataformes i any de llançament.
- Pàgina 404 per a videojocs o rutes inexistents.

### Autenticació
- Inici de sessió amb Google (Firebase Authentication, `signInWithPopup`).
- Tancament de sessió.
- Persistència de sessió al navegador.
- Visualització del nom i avatar de l'usuari.
- Gestió d'errors i estats de càrrega.

### Col·lecció personal (usuari autenticat)
- Afegir i eliminar videojocs de la col·lecció.
- Marcar/desmarcar favorits.
- Canviar l'estat: `pending`, `playing` o `completed`.
- Filtrar la col·lecció per estat.
- Dades persistides a Cloud Firestore.
- Aïllament de dades: cada usuari només accedeix als seus documents.

## Stack tecnològic

- **Next.js 16** (App Router) + **React 19**
- **TypeScript** (`strict: true`, sense `any`)
- **Tailwind CSS 4**
- **Firebase Authentication** (Google Provider)
- **Cloud Firestore**
- **Vitest** + Testing Library (tests unitaris)
- **ESLint**
- **npm** com a gestor de paquets

Sense serveis de pagament ni APIs externes de pagament.

## Estructura de carpetes

```text
.
├── public/
│   └── images/                 # Recursos visuals locals (SVG)
├── src/
│   ├── app/                    # Rutes, layouts i pàgines (App Router)
│   │   ├── page.tsx            # Catàleg (Server Component, SSR)
│   │   ├── loading.tsx         # Estat de càrrega del catàleg
│   │   ├── not-found.tsx       # 404 global
│   │   ├── games/[id]/         # Detall de joc (Server Component, SSR)
│   │   └── coleccio/           # Pàgina de col·lecció personal
│   ├── components/
│   │   ├── auth/               # Controls d'autenticació (Client)
│   │   ├── catalog/            # UI del catàleg (Server + Client)
│   │   └── collection/         # UI de la col·lecció (Client)
│   ├── context/                # Context d'autenticació (Client)
│   ├── hooks/                  # Hooks reutilitzables (Client)
│   ├── lib/firebase/           # Inicialització singleton de Firebase
│   ├── services/               # Lògica d'accés a dades (catàleg/auth/Firestore)
│   ├── data/                   # Catàleg local de videojocs
│   ├── types/                  # Tipus i interfícies TypeScript
│   └── utils/                  # Funcions auxiliars (filtres, tema visual)
├── tests/                      # Tests unitaris (Vitest)
├── firestore.rules             # Regles de seguretat de Firestore
├── .env.example                # Plantilla de variables d'entorn
└── AGENTS.md                   # Instruccions del projecte per a OpenCode
```

## Arquitectura isomòrfica

L'aplicació combina renderitzat al servidor i execució al client dins del mateix projecte Next.js (App Router):

- **Server Components per defecte**: el catàleg i les fitxes de detall es renderitzen al servidor.
- **SSR real en temps de petició**: les pàgines del catàleg i del detall criden `await connection()` de `next/server`, forçant renderització dinàmica per petició (no SSG). Amb Cache Components, Next.js serveix un shell estàtic i transmet el contingut dinàmic (Partial Prerender).
- **Client Components només quan cal**: la cerca/filtrat, l'autenticació i la gestió de la col·lecció usen `"use client"` perquè requereixen estat, esdeveniments, hooks i SDK de Firebase al navegador.
- **Límit servidor/client**: els components no importen directament `firebase/firestore` ni `firebase/auth`; l'accés a Firebase queda encapsulat a `src/lib/firebase` i `src/services`.
- **Sense APIs exclusives del navegador al servidor**: els serveis d'auth/col·lecció comproven `window` abans d'accedir a Firebase.

### Fitxers que s'executen al servidor

- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/loading.tsx`, `src/app/not-found.tsx`
- `src/app/games/[id]/page.tsx`, `src/app/games/[id]/loading.tsx`, `src/app/games/[id]/not-found.tsx`
- `src/app/coleccio/page.tsx` (embolcall de servidor; el contingut interactiu és client)
- `src/components/catalog/GameCard.tsx`, `src/components/catalog/GameCover.tsx`
- `src/services/catalog.service.ts`, `src/data/games.ts`
- `src/utils/catalog.ts`, `src/utils/game-theme.ts`, `src/types/*`

### Fitxers que s'executen al client

- `src/components/catalog/CatalogExplorer.tsx` (cerca i filtres amb estat)
- `src/components/auth/AuthControls.tsx`
- `src/context/AuthContext.tsx`, `src/hooks/useAuth.ts`
- `src/app/coleccio/CollectionPageClient.tsx`
- `src/components/collection/CollectionActions.tsx`, `src/components/collection/CollectionManager.tsx`
- `src/lib/firebase/client.ts` (inicialització Firebase al navegador)
- `src/services/auth.service.ts`, `src/services/collection.service.ts` (cridats des del client)

## Diferències entre SSR, SSG i CSR en aquest projecte

| Estratègia | Què significa | Aplicació a GameVault |
|---|---|---|
| **SSR (Server-Side Rendering)** | El servidor genera HTML en cada petició. | `/` i `/games/[id]` usen `await connection()` i es renderitzen en temps de petició (sortida `◐` al build: Partial Prerender amb contingut dinàmic). |
| **SSG (Static Site Generation)** | L'HTML es genera en build time. | No s'usa com a estratègia principal del catàleg. Les parts estàtiques del shell i rutes com `/_not-found` o `/coleccio` es prerenderitzen (`○`). |
| **CSR (Client-Side Rendering)** | El navegador carrega dades i actualitza la UI. | La cerca/filtre del catàleg s'executa al client sobre dades rebudes del servidor. L'autenticació i la col·lecció (Firestore, temps real) s'executen al client després d'hidratar. |

## Instal·lació local

### Requisits
- Node.js 20+ (recomanat LTS)
- npm
- Un projecte Firebase (pla Spark) amb Authentication i Firestore

### Passos

```bash
npm install
cp .env.example .env.local
# Omple .env.local amb les claus del teu projecte Firebase (vegeu l'apartat següent)
npm run dev
```

Obre [http://localhost:3000](http://localhost:3000).

## Configuració de Firebase Authentication

1. Crea un projecte a la [consola de Firebase](https://console.firebase.google.com/) (pla Spark).
2. A **Authentication > Sign-in method**, activa el proveïdor **Google**.
3. A **Authentication > Settings > Authorized domains**, afegeix `localhost` i el domini de Vercel quan despleguis.
4. A **Project settings > General**, crea una aplicació web i copia la configuració al teu `.env.local`.

## Configuració de Cloud Firestore

1. A la consola de Firebase, crea una base de dades **Cloud Firestore** (pla Spark).
2. Tria la ubicació més propera.
3. Publica les regles del fitxer `firestore.rules`:

```bash
# Amb Firebase CLI (si el tens configurat al projecte)
firebase deploy --only firestore:rules
```

També pots copiar el contingut de `firestore.rules` a l'editor de regles de la consola.

### Model de dades

Col·lecció per usuari:

```text
users/{userId}/collection/{gameId}
```

Camps d'un document:

- `gameId` (string)
- `userId` (string)
- `favorite` (boolean)
- `status` (`pending` | `playing` | `completed`)
- `createdAt` (timestamp de servidor)
- `updatedAt` (timestamp de servidor)

## Regles de seguretat

El fitxer `firestore.rules` aplica:

- Només usuaris autenticats.
- Cada usuari només pot llegir/escriure la seva pròpia col·lecció (`request.auth.uid == userId`).
- Validació de camps permesos, tipus i valors (`status` vàlid).
- `createdAt` i `updatedAt` han de ser `request.time` en crear; `updatedAt` en actualitzar.
- No es permet canviar `gameId`, `userId` ni `createdAt` en una actualització.
- Denegació per defecte de la resta d'accessos.

## Variables d'entorn necessàries

Crea `.env.local` a partir de `.env.example` (no el pugis a Git):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

> No incloguis credencials reals al repositori. `.env.local` està ignorat per Git.

## Execució dels tests

```bash
npm run test
```

Els tests unitaris (Vitest) cobreixen la lògica del catàleg/filtrat i els serveis d'autenticació i col·lecció amb mocks de Firebase.

Comprovacions de qualitat:

```bash
npm run lint
npx tsc --noEmit
npm run test
npm run build
```

## Desplegament a Vercel (pla Hobby)

1. Puja el repositori a GitHub.
2. Importa el projecte a [Vercel](https://vercel.com/) (pla Hobby, gratuït).
3. Configura les variables d'entorn `NEXT_PUBLIC_FIREBASE_*` a *Project Settings > Environment Variables*.
4. Desplega. Vercel detectarà Next.js automàticament (`npm run build`).
5. Afegeix el domini de producció de Vercel als *Authorized domains* de Firebase Authentication.

## Ús d'OpenCode, AGENTS.md i skills durant el desenvolupament

El projecte s'ha desenvolupat seguint les instruccions de `AGENTS.md`, que defineix l'stack, l'arquitectura, les convencions i les comprovacions obligatòries. Durant el desenvolupament amb OpenCode:

- `AGENTS.md` actua com a guia persistent (arquitectura isomòrfica, separació de capes, seguretat, idioma català, prohibició de `any`).
- Es fan servir **skills** d'OpenCode per estandarditzar tasques (per exemple, la skill `revisio-git` per revisar canvis, seguretat i comprovacions abans de preparar commits).
- El flux de treball segueix commits atòmics amb Conventional Commits i validació amb `lint`, `tsc`, `test` i `build`.

## Enllaç públic de producció

- Producció: _pendent d'afegir (URL de Vercel)_
