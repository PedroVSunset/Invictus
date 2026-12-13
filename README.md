# INVICTO — Performance System

Aplicativo de treino, hábitos, organização, XP e gamificação. Esta versão inclui um módulo **INVICTO Social** (modo local de demonstração + Firebase opcional).

## Recursos Social
- Perfil social e username
- Firebase Authentication (e-mail/senha e Google)
- Amigos e solicitações
- Ranking de perfis
- Desafios e duelos
- Guildas
- Feed de atividades
- Firebase Firestore para sincronização

> O modo demonstração não é multiplayer: ele salva os dados sociais apenas no dispositivo. Para sincronizar com amigos, configure o Firebase abaixo.

## Rodar no Windows
1. Instale Node.js LTS.
2. Abra a pasta do projeto no terminal.
3. Execute `npm install`.
4. Execute `npm start`.

### Gerar o instalador pelo PowerShell
Com Node.js LTS instalado, abra o PowerShell na pasta do projeto e execute:

```powershell
powershell -ExecutionPolicy Bypass -File .\Gerar-Instalador.ps1
```

O script instala as dependências, gera o instalador `.exe` e abre a pasta `dist`. Não é necessário executar como administrador. Para apenas compilar manualmente, use `npm install` e depois `npm run dist`.

## Publicar no GitHub
- Suba os arquivos do projeto para um repositório GitHub.
- **Não coloque chaves privadas, service accounts ou arquivos de credenciais no repositório.** O `firebaseConfig` de uma aplicação web identifica o projeto, mas a segurança real depende das Rules e da configuração de autenticação.
- Recomenda-se publicar uma versão web (GitHub Pages ou Firebase Hosting) para o login Google. No Electron, login por e-mail/senha é a opção mais simples; o fluxo Google popup pode não funcionar em `file://`.

## Configurar Firebase (Google Console)
1. Acesse https://console.firebase.google.com/ e crie um projeto.
2. Adicione um app Web (`</>`).
3. Copie o objeto `firebaseConfig`.
4. No INVICTO, abra **Social → ⚙ Firebase**, cole o JSON de configuração e recarregue.
5. No Firebase Authentication → Sign-in method, habilite **Email/Password**. Para web hospedada, habilite **Google** também.
6. Authentication → Settings → Authorized domains: inclua o domínio usado para hospedar a versão web.
7. Crie o Firestore Database.
8. Na aba Rules do Firestore, publique o conteúdo de `firestore.rules`.

### Exemplo do objeto de configuração
Copie os valores reais do Console. Não use o exemplo abaixo como configuração:
```json
{
  "apiKey": "SUA_API_KEY",
  "authDomain": "SEU_PROJETO.firebaseapp.com",
  "projectId": "SEU_PROJETO",
  "storageBucket": "SEU_PROJETO.appspot.com",
  "messagingSenderId": "SEU_ID",
  "appId": "SEU_APP_ID"
}
```

## Estrutura Firestore
- `profiles/{uid}` — perfil, username, avatar, nível e XP exibido
- `friendRequests/{requestId}` — solicitações de amizade
- `friends/{uid}/list/{friendUid}` — lista de amigos
- `challenges/{challengeId}` — desafio e participantes
- `challenges/{challengeId}/progress/{uid}` — progresso individual
- `guilds/{guildId}` — guilda e membros
- `feed/{postId}` — publicações sociais

## Segurança e limitações atuais
- A aplicação usa Firebase no cliente. Configure e revise as Rules antes de abrir o projeto ao público.
- O XP/nível do perfil é atualmente sincronizado a partir do app cliente; isso **não é à prova de fraude**. Para ranking competitivo confiável, mova o cálculo e a concessão de pontos para Cloud Functions e valide eventos de atividade no servidor.
- Convites completos de guilda/desafio, moderação, denúncia, bloqueio e ranking de temporada ainda precisam ser implementados em uma próxima etapa.
- A configuração Firebase é armazenada no dispositivo em `localStorage`; use contas e regras adequadas e nunca armazene segredos de servidor no cliente.

## Scripts
- `npm start` — executar app
- `npm run dist` — instalador Windows
- `npm run dist:portable` — executável portátil
- `Gerar-Instalador.ps1` — instalar dependências e gerar o instalador Windows pelo PowerShell
