
# AGENTS.md - GameVault

## 1. Descripció del projecte

GameVault és una aplicació web isomòrfica de gestió
de col·leccions personals de videojocs.

L'aplicació permet explorar un catàleg públic,
consultar videojocs, iniciar sessió amb Google
i gestionar una col·lecció personal al núvol.

És un projecte acadèmic de l'AEA3 de DAW.

## 2. Stack tecnològic obligatori

- Next.js amb App Router, versió estable.
- React.
- TypeScript amb strict: true.
- Prohibit utilitzar any.
- Tailwind CSS.
- Firebase Authentication amb Google Provider.
- Cloud Firestore.
- Vitest per als tests unitaris.
- Git i GitHub.
- Vercel amb el pla gratuït Hobby.
- Firebase amb el pla gratuït Spark.
- Utilitzar npm com a gestor de paquets.

No utilitzar serveis de pagament ni APIs que
requereixin subscripcions o targetes bancàries.

## 3. Funcionalitats

### Catàleg públic

- Mostrar un mínim de 18 videojocs.
- Cerca per nom.
- Filtratge per gènere i plataforma.
- Pàgina individual de cada videojoc.
- Mostrar títol, descripció, gènere, plataformes
  i any de llançament.
- Emmagatzemar el catàleg inicial localment.
- No dependre d'APIs externes.

### Autenticació

- Iniciar sessió mitjançant Google.
- Tancar sessió.
- Mostrar el perfil de l'usuari.
- Permetre explorar el catàleg sense autenticació.

### Col·lecció personal

- Afegir videojocs a la col·lecció.
- Eliminar videojocs de la col·lecció.
- Marcar videojocs com a favorits.
- Assignar un estat:
  - pending
  - playing
  - completed
- Filtrar la col·lecció per estat.
- Persistir les dades a Cloud Firestore.
- Cada usuari només pot accedir a les seves dades.

## 4. Arquitectura

Separar les responsabilitats del projecte:

- src/app/: pàgines, layouts i rutes.
- src/components/: components reutilitzables.
- src/lib/firebase/: configuració singleton de Firebase.
- src/services/: serveis i accés a dades.
- src/context/: context global d'autenticació.
- src/hooks/: hooks reutilitzables.
- src/types/: interfícies i tipus TypeScript.
- src/data/: catàleg inicial de videojocs.
- src/utils/: funcions auxiliars.
- tests/: tests unitaris.
- public/: recursos estàtics.

Aplicar Repository Pattern per a l'accés a Firestore.

Els components no poden importar directament
funcions de firebase/firestore.

## 5. Arquitectura isomòrfica

- Utilitzar Server Components per defecte.
- Renderitzar el catàleg al servidor.
- Renderitzar les pàgines de detall al servidor.
- Garantir SSR en temps de petició, no només SSG.
- Utilitzar les APIs de renderització dinàmica
  compatibles amb la versió de Next.js instal·lada.
- Afegir use client únicament als components
  que necessitin interactivitat, hooks o Firebase Client SDK.
- Separar la lògica del servidor de la del navegador.
- No accedir a window ni localStorage des del servidor.
- No convertir tot el projecte en una SPA.
- Evitar errors d'hidratació.

## 6. Model de dades

Tipus Game:

- id: string
- title: string
- description: string
- genre: string
- platforms: string[]
- releaseYear: number

Tipus CollectionItem:

- gameId: string
- userId: string
- favorite: boolean
- status: pending | playing | completed
- createdAt: timestamp
- updatedAt: timestamp

Col·lecció de Firestore:

users/{userId}/collection/{gameId}

No duplicar un videojoc dins de la mateixa col·lecció.

Consultar el catàleg local per obtenir les dades
completes de cada videojoc.

## 7. Seguretat

- Configurar Firebase amb variables d'entorn.
- Utilitzar el prefix NEXT_PUBLIC_FIREBASE_.
- Crear un fitxer .env.example sense valors reals.
- No pujar .env.local a GitHub.
- No utilitzar credencials d'administrador de Firebase.
- Crear firestore.rules a l'arrel del projecte.
- Validar l'autenticació i la propietat dels documents.
- Validar els camps escrits a Firestore.
- Impedir l'accés a les dades d'altres usuaris.
- Denegar qualsevol accés no autoritzat.
- Gestionar errors d'autenticació i de base de dades.

## 8. Disseny visual

- Interfície moderna, fosca i responsive.
- Colors principals gris fosc i violeta.
- Targetes de videojocs.
- Barra de navegació.
- Cercador i filtres.
- Indicadors visuals dels estats.
- Missatges d'error i confirmació.
- Estats de càrrega i llistes buides.
- Accessibilitat mitjançant teclat.
- Tota la interfície ha d'estar en català.
- Utilitzar recursos visuals locals, originals
  o amb una llicència adequada.
- No dependre d'imatges externes inestables.

## 9. Control de versions

- Utilitzar commits atòmics.
- Aplicar Conventional Commits:
  - feat:
  - fix:
  - chore:
  - test:
  - docs:
  - refactor:
- Escriure els missatges en català o anglès.
- Treballar sobre main per a fites estables.
- Utilitzar la skill revisio-git abans de cada commit.
- No fer git push sense autorització explícita.
- No modificar ni eliminar fitxers aliens a la tasca.

## 10. Verificació

Abans de considerar una funcionalitat finalitzada:

1. Executar npm run lint.
2. Executar npx tsc --noEmit.
3. Executar npm run test.
4. Executar npm run build quan sigui necessari.
5. Revisar els errors de seguretat.
6. Comprovar que no hi ha errors d'hidratació.

Durant la configuració inicial, ometre únicament
les comprovacions que encara no estiguin disponibles.

No donar cap tasca per finalitzada si les
comprovacions corresponents fallen.

## 11. Documentació

Crear i mantenir un README.md en català amb:

- Descripció del projecte.
- Funcionalitats.
- Stack tecnològic.
- Arquitectura del projecte.
- Explicació del funcionament isomòrfic.
- Instal·lació local.
- Configuració de Firebase.
- Variables d'entorn necessàries.
- Execució dels tests.
- Desplegament a Vercel.
- Enllaç públic de producció.

## 12. Forma de treball

- Dividir el desenvolupament en fases.
- No implementar funcionalitats no sol·licitades.
- Prioritzar el codi senzill i mantenible.
- Evitar dependències innecessàries.
- Explicar breument els canvis realitzats.
- Verificar cada fase abans de continuar.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
