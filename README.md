# Broadcast (SaaS demo)

Aplicação **React + TypeScript (Vite)** com **Material UI** e **Tailwind**, **Firebase Auth**, **Firestore** (tempo real, sem subcoleções) e **Cloud Functions** para marcar mensagens agendadas como enviadas.

## Estrutura

| Pasta | Conteúdo |
|-------|------------|
| `web/` | Frontend Vite |
| `functions/` | Cloud Functions (TypeScript) |

Na raiz: `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `.firebaserc`.

## Pré-requisitos

- Node 20+
- [pnpm](https://pnpm.io/) (web) e npm ou pnpm (functions; o deploy usa `npm ci` na pasta `functions` conforme `firebase.json`)
- [Firebase CLI](https://firebase.google.com/docs/cli)

## Configuração

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/), ative **Authentication** (e-mail/senha) e crie o banco **Firestore** (modo produção ou teste com regras deste repo).

2. Copie `web/.env.example` para `web/.env.local` e preencha com os dados do app Web.

3. Em `.firebaserc`, substitua `seu-projeto-firebase` pelo ID do projeto.

4. Índices e regras:

   ```bash
   firebase deploy --only firestore:indexes,firestore:rules
   ```

5. Instalação:

   ```bash
   pnpm --dir web install
   npm install --prefix functions
   ```

## Desenvolvimento local

```bash
pnpm --dir web dev
```

Em outro terminal (emuladores, opcional):

```bash
firebase emulators:start
```

Ajuste `web/.env.local` para apontar para o emulador se usar Auth/Firestore emulados (veja documentação do Firebase).

## Build e deploy (Hosting)

```bash
pnpm --dir web run build
firebase deploy --only hosting,functions
```

Após o primeiro deploy de **Functions**, associe o agendador (Cloud Scheduler) se o console solicitar.

## Função agendada

`processScheduledMessages` roda **a cada 1 minuto**, busca documentos em `messages` com `status == "scheduled"` e `scheduledAt <= agora`, e atualiza para `status: "sent"` com `sentAt`.

## Modelo de dados (coleções planas)

- `connections`: `ownerId`, `name`, `createdAt`
- `contacts`: `ownerId`, `connectionId`, `name`, `phone`, `createdAt`
- `messages`: `ownerId`, `connectionId`, `contactIds`, `body`, `status` (`scheduled` \| `sent`), `scheduledAt`, `sentAt`, `createdAt`

Cada cliente (`ownerId` = `auth.uid`) só acessa os próprios documentos (regras no `firestore.rules`).
