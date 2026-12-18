# Bloco de Notas: Documentação do Projeto

Autor: Matheus · Versão 0.1 · Dezembro de 2026

## 1. Objetivo

### 1.1 Visão geral

Aplicativo de bloco de notas para **Android** e **Windows**, com formatação de texto, sincronização em nuvem e exportação de arquivos. O projeto não usa servidor próprio: a sincronização acontece diretamente na conta Google Drive do usuário.

### 1.2 Objetivos

- Ter um bloco de notas pessoal, rápido e com a aparência desejada, nos dois sistemas.
- Manter as notas sincronizadas entre celular e computador sem custo de infraestrutura.
- Permitir escrever com formatação básica (negrito, itálico, marca-texto, títulos) e anexar imagens.
- Exportar qualquer nota em TXT e PDF.

### 1.3 Fora do escopo (por enquanto)

- Colaboração em tempo real entre vários usuários.
- Versão para iOS e macOS.
- Busca dentro das imagens, lembretes e notificações.
- Backend próprio.

### 1.4 Decisões técnicas

| Decisão | Escolha | Motivo |
| --- | --- | --- |
| Framework | React Native com Expo e TypeScript | Preferência do autor; um código para as duas plataformas |
| Windows | React Native Web empacotado com Electron | O editor rico é mais maduro na web |
| Armazenamento local | AsyncStorage (JSON) e arquivos para imagens | Simples e funciona nas duas plataformas |
| Nuvem | Google Drive, pasta `appDataFolder`, via API REST | Gratuito, oculto ao usuário, sem servidor |
| Formato das notas | HTML | Mesmo conteúdo nos editores de Android e Windows |

## 2. Lista de funcionalidades

Legenda: ✅ pronto · 🔄 em andamento · ⬜ a fazer

### 2.1 Notas

| Funcionalidade | Status | Etapa |
| --- | --- | --- |
| Criar nota | ✅ | 2 |
| Editar título e conteúdo | ✅ | 2 |
| Apagar nota (ícone de lixeira) | ✅ | 2 |
| Lista ordenada pela edição mais recente | ✅ | 2 |
| Salvamento local automático | ✅ | 2 |
| Busca por título e conteúdo | ⬜ | Futuro |

### 2.2 Edição e formatação

| Funcionalidade | Status | Etapa |
| --- | --- | --- |
| Título com fonte maior | 🔄 | 3 |
| Negrito | ⬜ | 3 |
| Itálico | ⬜ | 3 |
| Marca-texto | ⬜ | 3 |
| Anexar imagens | ⬜ | 5 |

### 2.3 Aparência

| Funcionalidade | Status | Etapa |
| --- | --- | --- |
| Modo claro e escuro automático (segue o sistema) | ✅ | 2 |
| Alternância manual de tema | ⬜ | 4 |

### 2.4 Exportação

| Funcionalidade | Status | Etapa |
| --- | --- | --- |
| Exportar TXT | ⬜ | 6 |
| Exportar PDF | ⬜ | 6 |

### 2.5 Plataformas e nuvem

| Funcionalidade | Status | Etapa |
| --- | --- | --- |
| App Android (Expo) | ✅ | 1 |
| Versão web | ✅ | 1 |
| App Windows (Electron) | ⬜ | 7 |
| Login com Google | ⬜ | 8 |
| Sincronização com Google Drive | ⬜ | 8 |
| Resolução de conflito (vale a edição mais recente) | ⬜ | 9 |

### 2.6 Critérios de pronto

Uma funcionalidade só é considerada pronta quando:

- Funciona no Android e no navegador (e no Windows, a partir da etapa 7).
- Funciona nos temas claro e escuro.
- Não perde dados ao fechar e reabrir o app.

## 3. Guia de estilos

### 3.1 Princípios

- **Simples e legível:** o texto da nota é o protagonista; a interface fica em segundo plano.
- **Consistente:** as mesmas cores, espaçamentos e tamanhos em todas as telas.
- **Acessível:** bom contraste nos dois temas e áreas de toque confortáveis.

### 3.2 Cores

| Papel | Tema claro | Tema escuro |
| --- | --- | --- |
| Fundo (`bg`) | `#ffffff` | `#121212` |
| Cartão (`card`) | `#f3f4f6` | `#1e1e1e` |
| Texto (`text`) | `#111111` | `#f2f2f2` |
| Texto secundário (`sub`) | `#6b7280` | `#9a9a9a` |
| Destaque (`accent`) | `#2563eb` | `#6ea8fe` |
| Perigo (apagar) | `#ef4444` | `#ef4444` |

Regras:

- Nunca escrever cores direto nos componentes. Usar sempre o objeto de tema (`c.bg`, `c.text` e assim por diante).
- O marca-texto (etapa 3) deve ter uma cor para cada tema, para manter o texto legível sobre ele.

### 3.3 Tipografia

| Uso | Tamanho | Peso |
| --- | --- | --- |
| Cabeçalho da lista | 28 | 700 |
| Título da nota (edição) | 28 | 700 |
| Título do cartão na lista | 18 | 600 |
| Corpo do texto | 16 | normal |
| Texto secundário | 14 a 16 | normal |

Usar a fonte padrão do sistema, para manter a aparência nativa em cada plataforma.

### 3.4 Espaçamento e forma

- Escala de espaçamento: 4, 8, 12, 16, 20 (usar apenas esses valores).
- Margem lateral das telas: 16.
- Cartões: raio de borda 12, padding 14, margem vertical 6.
- Botão flutuante (`+`): 56 × 56, circular, canto inferior direito.

### 3.5 Ícones

- Biblioteca: `Ionicons`, de `@expo/vector-icons`.
- Tamanho padrão: 24 (seta de voltar: 26).
- Cor: `c.accent` para navegação, vermelho de perigo para apagar.
- Todo ícone tocável usa `hitSlop={12}` para aumentar a área de toque.

| Ação | Ícone |
| --- | --- |
| Voltar | `arrow-back` |
| Apagar | `trash-outline` |

### 3.6 Tema

- O tema segue o sistema (`useColorScheme`).
- Todas as telas devem ser testadas nos dois temas antes de considerar a tarefa pronta.

## 4. Padrão de código

### 4.1 Linguagem e ferramentas

- TypeScript com `strict` ativado. Evitar `any`.
- Formatação automática com Prettier e análise com ESLint (configurar na etapa 3).
- Idioma: **código em inglês** (nomes de variáveis, funções e arquivos) e **textos da interface em português**.

### 4.2 Nomenclatura

| Item | Padrão | Exemplo |
| --- | --- | --- |
| Componentes | PascalCase | `NoteCard` |
| Funções e variáveis | camelCase | `createNote` |
| Constantes | UPPER\_SNAKE\_CASE | `STORAGE_KEY` |
| Tipos e interfaces | PascalCase | `Note` |
| Arquivos de componente | PascalCase | `NoteCard.tsx` |
| Outros arquivos | camelCase | `storage.ts` |
| Funções que retornam booleano | prefixo `is`, `has`, `can` | `isLoaded` |

### 4.3 Estrutura de pastas (a partir da etapa 3)

O `App.tsx` único deve ser dividido assim:

```
src/
  components/   # componentes reutilizáveis (NoteCard, Editor, Toolbar)
  screens/      # telas (NoteListScreen, NoteEditScreen)
  theme/        # cores, tipografia, espaçamentos
  storage/      # leitura e escrita local
  sync/         # integração com o Google Drive
  export/       # exportação TXT e PDF
  types/        # tipos compartilhados
App.tsx         # só navegação e providers
```

### 4.4 Boas práticas

- Um componente por arquivo, com uma única responsabilidade.
- Componentes funcionais com hooks; não usar classes.
- Estilos com `StyleSheet.create` no fim do arquivo; sem estilo inline, exceto para cores vindas do tema.
- Lógica de dados (salvar, sincronizar, exportar) fica fora dos componentes visuais, em `storage/`, `sync/` e `export/`.
- Funções curtas; se passar de cerca de 30 linhas, dividir.
- Comentar o **porquê** de decisões não óbvias, não o que o código já diz.
- Tratar erros em toda operação de disco e de rede (try/catch) e nunca engolir erro em silêncio.
- Não usar APIs que só existem em uma plataforma sem verificar `Platform.OS`.

### 4.5 Modelo de dados

```ts
type Note = {
  id: string;        // identificador único (timestamp na etapa 2; UUID depois)
  title: string;
  content: string;   // texto simples na etapa 2; HTML a partir da etapa 3
  updatedAt: number; // milissegundos; usado na resolução de conflitos
};
```

Regras:

- Mudanças no formato exigem versionar a chave de armazenamento (`notes_v1`, `notes_v2`) e uma migração.
- Imagens ficam em arquivos separados, referenciadas pela nota, e nunca embutidas em base64 no JSON.

### 4.6 Git

- Commits pequenos, um por tarefa do checklist.
- Mensagens no formato `tipo: descrição curta`, com os tipos `feat`, `fix`, `style`, `refactor`, `docs` e `chore`.
  - Exemplo: `feat: adiciona ícones de voltar e apagar`.
- Branch principal sempre funcionando; trabalhar em branches como `feat/editor-rico`.

### 4.7 Checklist antes de concluir qualquer tarefa

- [ ] Testei no Android
- [ ] Testei no navegador
- [ ] Testei no tema claro e no escuro
- [ ] Fechei e reabri o app e os dados continuam
- [ ] Sem erros nem avisos no terminal
- [ ] Fiz o commit

## 5. Roteiro de etapas

| Etapa | Descrição | Status |
| --- | --- | --- |
| 1 | Criar o projeto Expo e rodar no Android | ✅ |
| 2 | Lista de notas com salvamento local e tema | ✅ |
| 3 | Editor rico (negrito, itálico, marca-texto, título grande) | 🔄 |
| 4 | Alternância manual de tema | ⬜ |
| 5 | Anexar imagens | ⬜ |
| 6 | Exportar TXT e PDF | ⬜ |
| 7 | Empacotar para Windows com Electron | ⬜ |
| 8 | Login Google e sincronização com o Drive | ⬜ |
| 9 | Resolução de conflitos | ⬜ |
