
---
name: revisio-git
description: Revisa el codi abans de fer un commit, comprova la seguretat, l'arquitectura i els tests.
---

Quan l'usuari demani revisar la feina o preparar
un commit:

1. Executa git status.
2. Executa git diff i git diff --cached.
3. Revisa els fitxers nous pendents d'afegir.
4. Comprova les normes definides a AGENTS.md.
5. Verifica la separació de responsabilitats.
6. Comprova que no s'utilitza any.
7. Revisa els límits entre servidor i client.
8. Comprova que no hi ha credencials exposades.
9. Executa les comprovacions disponibles:
   - npm run lint
   - npx tsc --noEmit
   - npm run test
   - npm run build, si és necessari.
10. Si hi ha errors, informa'n abans de continuar.
11. Proposa un missatge de Conventional Commits.
12. Espera confirmació abans de fer el commit.

No facis git push sense autorització explícita.