# Compilar o INVICTO para Android pelo GitHub

Este projeto mantém a versão Electron/Windows e acrescenta uma preparação Capacitor para Android.

## Como usar
1. Envie o conteúdo desta pasta para um repositório GitHub (branch `main` ou `master`).
2. Abra a aba **Actions** do repositório.
3. Se necessário, autorize GitHub Actions a executar workflows.
4. O workflow **Build INVICTO Android APK** executa automaticamente após push, ou pode ser iniciado em **Run workflow**.
5. Quando terminar, abra a execução concluída e baixe o artifact **INVICTO-Android-debug-APK**.
6. Extraia o artifact ZIP e instale `app-debug.apk` no Android para testes.

O APK gerado é de depuração (debug), destinado a testes. Para distribuição pública/Play Store, será necessário criar uma chave de assinatura e configurar um workflow de release seguro.

## Arquivos adicionados
- `capacitor.config.json`: configura Capacitor e ID Android.
- `android-prepare.js`: copia os arquivos web para a pasta `www` usada pelo app.
- `.github/workflows/build-android-apk.yml`: compila e publica o APK como artifact.

## Observações
- O projeto original Electron/Windows permanece intacto.
- O app Android usa os arquivos `index.html` e `social.js`.
- Login Google via popup pode exigir adaptação para WebView/Android; teste Email/Senha primeiro.
- Recursos que usam APIs exclusivas do Electron ou do navegador desktop poderão precisar de adaptação específica para Android.
