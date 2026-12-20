# My Notes are Mine

Aplicativo de notas para Android e Windows. As notas s&#227;o armazenadas localmente e podem ser editadas, organizadas e exportadas.

## Funcionalidades

### Organiza&#231;&#227;o

- Criar, editar e excluir notas.
- Selecionar v&#225;rias notas com um toque prolongado e confirmar a exclus&#227;o.
- Fechar a sele&#231;&#227;o tocando fora da lista.
- Buscar por t&#237;tulo, conte&#250;do e tags.
- Ordenar pela data e hora de cria&#231;&#227;o ou modifica&#231;&#227;o.
- Adicionar e remover tags.
- Salvar as altera&#231;&#245;es automaticamente.

### Editor

- Aplicar negrito, it&#225;lico, t&#237;tulos e par&#225;grafos.
- Aplicar e remover marca-texto amarelo transl&#250;cido.
- Inserir imagens e ajustar seu tamanho.
- Escolher o fundo de cada nota entre Padr&#227;o, Papelaria, &#205;ndigo, Oceano, Espacial e Neutro.
- Alternar entre os temas claro e escuro. Os fundos se adaptam ao tema.

### Exporta&#231;&#227;o

- Exportar uma nota ou uma sele&#231;&#227;o em PDF ou TXT.
- Reunir exporta&#231;&#245;es de m&#250;ltiplas notas em um arquivo ZIP.
- Exportar todas as notas em CSV, com datas e tags.
- Importar um CSV pelo &#237;cone de pasta na tela inicial.
- No Android, compartilhar arquivos pelo menu do sistema.

### Importa&#231;&#227;o CSV

O arquivo deve conter exatamente os campos `id`, `titulo`, `conteudo`, `criadaEm`, `modificadaEm`, `tags` e `fundo`. A ordem das colunas pode variar. Campos com nomes diferentes fazem a importa&#231;&#227;o ser recusada sem alterar as notas.

Notas com o mesmo ID s&#227;o atualizadas quando a vers&#227;o importada &#233; mais recente. Notas com t&#237;tulo e conte&#250;do id&#234;nticos s&#227;o ignoradas para evitar duplicatas. A tela mostra as quantidades antes da confirma&#231;&#227;o.

O CSV cont&#233;m refer&#234;ncias das imagens. Os arquivos de imagem separados n&#227;o s&#227;o inclu&#237;dos no backup CSV.

## Identidade visual

O &#237;cone usa p&#225;ginas em azul e &#237;ndigo com sombras suaves. A tela de abertura usa fundo &#237;ndigo e a marca My Notes are Mine.

Os arquivos de origem e o script de gera&#231;&#227;o est&#227;o em `assets/branding-draft/`. Os recursos utilizados pelo aplicativo ficam em `assets/`.

## Tecnologias

- Expo e React Native com TypeScript.
- Expo Router para navega&#231;&#227;o.
- AsyncStorage para notas e prefer&#234;ncias.
- Arquivos locais no Android e IndexedDB na web e no Windows para imagens.
- Electron para o aplicativo Windows.

## Executar localmente

Instale as depend&#234;ncias com `npm install`.

```sh
npx expo start
```

Para abrir a vers&#227;o web, pressione `w` no terminal do Expo.

## Verificar o projeto

```sh
npx tsc --noEmit
npx expo lint
```

## Gerar builds

### Android

Para compilar localmente sem conta Expo, instale o Android Studio com o SDK Android e um JDK compat&#237;vel. Para testar no emulador, crie um dispositivo virtual no Device Manager.

No Windows, depois de instalar as ferramentas e as depend&#234;ncias do projeto, gere o projeto nativo e compile o APK de release.

```powershell
npx expo prebuild --platform android
Set-Location android
.\gradlew.bat app:assembleRelease
Set-Location ..
```

O APK fica em `android/app/build/outputs/apk/release/`. A primeira compila&#231;&#227;o pode precisar de internet para baixar componentes do Gradle e do SDK.

### Android com Expo Build

Entre na sua conta Expo e vincule o projeto ao servi&#231;o de builds, caso ainda n&#227;o esteja vinculado.

```sh
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```

O perfil `preview` gera um APK para instala&#231;&#227;o direta. O perfil `production` gera um AAB para distribui&#231;&#227;o pela loja.

### Windows

```sh
npm run windows:preview
npm run windows:unpacked
npm run windows:build
```

O primeiro comando abre o aplicativo local. O segundo gera uma pasta execut&#225;vel. O terceiro gera o instalador em `dist-electron/`.

## Estrutura

- `src/app/` cont&#233;m as rotas do Expo Router.
- `src/screens/` cont&#233;m as telas.
- `src/components/` cont&#233;m os componentes reutiliz&#225;veis.
- `src/editor/` cont&#233;m o editor e a convers&#227;o de conte&#250;do.
- `src/storage/` cont&#233;m o armazenamento local.
- `src/export/` cont&#233;m a gera&#231;&#227;o de arquivos.
- `src/context/` cont&#233;m o estado compartilhado.
- `electron/` cont&#233;m a inicializa&#231;&#227;o do aplicativo Windows.

## Dados e manuten&#231;&#227;o

Cada nota possui t&#237;tulo, conte&#250;do HTML, datas, tags e fundo. As imagens s&#227;o armazenadas separadamente e referenciadas pelo conte&#250;do da nota.

O armazenamento usa a chave `notes_v4`. Vers&#245;es antigas s&#227;o migradas ao carregar as notas.

Antes de publicar uma vers&#227;o, verifique os temas claro e escuro, a persist&#234;ncia ap&#243;s reabrir o aplicativo e a exporta&#231;&#227;o de arquivos nas plataformas dispon&#237;veis.
