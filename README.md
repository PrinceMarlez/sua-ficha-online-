# Sua Ficha Digital

Aplicativo Android de ficha de treino: importa a ficha em PDF, mostra um desenho (ou a sua foto) de cada exercício, registra séries e cargas, cronometra o descanso, acompanha peso e cintura e gera a ficha para impressão.

## Sobre o projeto

Criei este app para resolver um problema real: a ficha de treino da academia vinha em PDF, sem lugar para anotar as cargas nem acompanhar a evolução. O Sua Ficha Digital transforma esse PDF em uma ficha interativa no celular e funciona sem internet.

**Principais funcionalidades**

- Importa fichas de treino em PDF e reconhece os treinos, os exercícios, as séries e as repetições
- Registra as cargas de cada série e guarda o histórico, com recordes pessoais
- Cronômetro de descanso com vibração
- Aba Medidas: peso, cintura, avaliação física completa, calendário de treinos e gráficos de evolução
- Várias fichas salvas, um editor para criar treinos do zero e backup/restauração dos dados
- Gera a ficha em PDF para impressão
- Funciona 100% offline, com tema claro e escuro

**Tecnologias**

| Área | Ferramentas |
|---|---|
| Interface | TypeScript, HTML, Tailwind CSS (arquitetura MVC, sem framework) |
| Build | esbuild, Node.js, script em Python que gera e assina o APK sem Gradle |
| Android | WebView com uma `MainActivity` em Java |
| PDF | pdf.js (leitura) e geração própria da ficha impressa |
| Qualidade | testes automatizados com `node --test` e checagem de tipos com `tsc` |

**Rodando o projeto**

```bash
npm install
npm test          # testes automatizados
npm run check     # checagem de tipos
npm run build     # gera dist/
python build.py   # gera o APK (precisa do Android SDK e do JDK 17)
```

Desenvolvido por [Prince Marley](https://www.linkedin.com/in/princesantosdev/) com apoio de ferramentas de IA, que usei para acelerar o desenvolvimento, revisar o código e aprender boas práticas.

---

## Detalhes do app

- Versão atual: **2.4** (`versionCode` 15): avaliação física completa na aba Medidas (perimetria D/E, larguras, dobras, composição, indicadores, evolução e relatório em PDF). A 2.3 migrou todo o CSS para Tailwind; a 2.2 foi a reorganização em TypeScript e MVC. Até a 1.9 o app se chamava *Treino Prince*.
- Android 10 ou mais novo
- Funciona sem internet, apesar do nome. A única permissão pedida é a de vibrar.
- É uma página HTML/JavaScript (sem frameworks) exibida num WebView, com um pouco de Java para o que a página não faz sozinha.

### Novidades desta versão

- **Minhas fichas:** o app guarda várias fichas. Importar ou criar **adiciona** uma ficha em vez de substituir a em uso. Na primeira abertura aparece a lista; depois o app abre direto na ficha escolhida (dá para desligar). Cada ficha pode ser renomeada, duplicada e excluída.
- **Aba Medidas:** calendário do mês com treino completo (marcador cheio), parcial (vazado) e previsto sem registro (tracejado); adesão aos treinos previstos e comparação com o mês anterior; recordes de carga (marcas batidas no mês e melhores cargas); peso e cintura com gráfico, média da semana e variações.
- **Importação de PDF:** passou a ler a ficha "revisada" (`SEGUNDA · INFERIOR A`, subtítulo como foco, selo NOVO, descrição de cada exercício, aquecimento, cardio e alongamento por tipo de treino, nome em destaque e regra de dor nos avisos). "Usar esta ficha" não pede mais confirmação, porque só adiciona.
- **Lembrete de backup (2.1):** o app guarda a data do último backup (`ultimoBackup`), mostra em Medidas → Backup e avisa no alto da aba Treino quando há cargas e o último backup tem mais de 14 dias (ou nunca foi feito). **Restaurar backup** agora pede um segundo toque, porque substitui os dados atuais.
- **Atenção:** essas mudanças só chegam ao celular depois de gerar o APK de novo (`python build.py`). Aumente `versionCode` e `versionName` em `AndroidManifest.xml` (hoje 12 e 2.1) antes de gerar.

**Índice:** [Como usar](#como-usar) · [Estrutura](#estrutura-do-projeto) · [Arquitetura](#arquitetura) · [Dados](#dados) · [Desenvolvimento](#desenvolvimento) · [Gerar o APK](#gerar-o-apk) · [Cuidados](#cuidados) · [Limitações](#limitações-conhecidas)

---

## Como usar

### Instalar ou atualizar

1. **Se já usa o app, salve antes um backup** em Medidas → Salvar backup (arquivo).
2. Passe o `Sua_Ficha_Online.apk` para o celular.
3. Abra o arquivo e autorize a instalação, se o Android pedir.
4. Instale **por cima** do app existente. Desinstalar apaga os dados. O ícone passa a mostrar o novo nome.

### Primeira abertura

Sem nenhuma ficha, o app abre na tela inicial e oferece:

- **Importar ficha em PDF**
- **Criar meu treino** (abre o editor vazio)
- **Usar uma ficha de exemplo** (cinco treinos, de segunda a sexta)

### Minhas fichas

O app guarda **várias fichas** (até 20): importadas, criadas ou de exemplo. Importar outra ficha ou criar uma nova **não apaga a que estava em uso**; ela continua na lista.

- **Quando aparece:** na primeira abertura. Depois que você escolhe uma ficha, o app **abre direto nela**. Na aba Treino, o botão **Fichas** (no alto) volta para a lista.
- **Abrir direto na ficha em uso:** opção no fim da tela Minhas fichas. Desligada, o app abre sempre na lista.
- **Cada ficha mostra:** nome, treinos (rótulo e cor), número de exercícios, validade e a data do último treino. A ficha em uso aparece primeiro, com o selo **Em uso**.
- **Opções de cada ficha:** renomear, **Duplicar** e **Excluir** (pede um segundo toque). Excluir não apaga as cargas já anotadas.
- **Adicionar:** Importar ficha em PDF, Criar nova ficha e Adicionar ficha de exemplo.
- **Cargas:** valem por exercício de mesmo nome entre as fichas. Ao importar, o treino com mais exercícios iguais aos de uma ficha existente mantém o histórico dela. Voltar a uma ficha antiga mostra as cargas mais recentes desses exercícios.
- **Quem atualiza de versões anteriores:** a "ficha anterior" vira uma ficha da lista, e o app continua abrindo direto na ficha em uso.

Quem atualiza da 1.9 continua com a própria ficha e os registros. Se nada foi salvo no app antigo (nenhuma edição, carga, medida ou item marcado), a ficha dele é a que está em **Usar uma ficha de exemplo**.

### Importar a ficha

Em **Importar ficha em PDF** (tela inicial) ou **Importar PDF** (aba Treino e editor):

1. Escolha o arquivo. Ele é lido no próprio celular.
2. **Confira a ficha:** corrija nome, séries, repetições e descanso, troque imagens, remova ou adicione exercícios. Linhas não reconhecidas aparecem no fim, com um botão para adicionar.
3. Toque em **Usar esta ficha**. Ela é **adicionada** em Minhas fichas (o nome do arquivo vira o nome da ficha, que você pode trocar) e passa a ser a ficha em uso. Nada muda antes disso.

O que o leitor reconhece:

| Item | Formatos |
|---|---|
| Treinos | "Treino A", "Ficha 1", "Dia 2", dias da semana; sem eles, grupos musculares ("Peito e Tríceps") |
| Dia com nome | "SEGUNDA · INFERIOR A" (também com `-`, `—` ou `:`): o rótulo é SEG e o nome é "Inferior A". O subtítulo logo abaixo ("Glúteo e posterior de coxa") vira o foco do treino |
| Observações do exercício | o texto menor logo abaixo do nome vira a observação; o selo **NOVO** ao lado do nome vira a marca "novo" |
| Seções | "Aquecimento", "Cardio" e "Alongamento e mobilidade" com título próprio (sem dois-pontos) não viram exercício. Linhas com "Pernas:" ou "Superiores:" vão só para os treinos do mesmo tipo (inferior ou superior); sem rótulo, vão para todos |
| Disposição | tabelas lado a lado ou empilhadas, listas em uma coluna, colunas separadas de Séries / Repetições / Descanso |
| Séries | `3x12`, `3 x 8-12`, `3x8 a 10`, `3x12/10/8`, `3x10.10.10`, `3x1min`, `3x30s`, "3 séries de 12", "falha" |
| Combinados | `Rosca + Tríceps 3x12+12` vira dois exercícios em bi-set, cada um com a própria carga |
| Dados do aluno | nome (com "Aluno:" ou em fonte grande no começo da ficha), alongamento, aquecimento, cardio, dor/lesão, observações e validade. Uma seção "Dor no joelho: como treinar" entra nos avisos, cortada na última frase inteira que couber em 400 caracteres |
| Cabeçalhos e rodapés | "6 exercícios · 19 séries", "cerca de 52 min", títulos de coluna e contador de página ("2 / 5") são ignorados |

Páginas sem marcações de séries, como a de avaliação física, não geram exercícios.

Se o PDF for uma foto ou um documento escaneado, ou se nada for reconhecido, use **Colar o texto da ficha**: um exercício por linha, como `Supino reto 3x12`, com um título como `Treino A` antes de cada treino.

Ao importar uma ficha nova, os exercícios que continuam com o mesmo nome **mantêm o histórico de cargas** e a imagem escolhida. A ficha que estava em uso continua em **Minhas fichas**.

### Imagem de cada exercício

Cada exercício mostra um desenho do movimento, escolhido pelo nome, com o músculo trabalhado na cor do treino. Toque na imagem para:

- ver o movimento ampliado e animado (com "remover animações" ligado no celular, aparecem o início e o fim);
- **Usar minha imagem:** escolher uma foto da galeria ou dos arquivos, como a máquina da sua academia (tire a foto antes, com a câmera);
- **Escolher desenho:** trocar por outro do catálogo, ou voltar ao automático;
- **Remover minha imagem.**

A troca vale para todos os exercícios com o mesmo nome. Fotos JPG, PNG e WebP são reduzidas para até 640 px; GIF é mantido animado, com limite de 2 MB. Os desenhos são ilustrações, não o modelo exato de cada aparelho.

### Aba Treino

- Os botões no topo trocam de treino. O app abre no treino cujo rótulo é o dia da semana (`SEG`, `TER`…); se nenhum for, abre o primeiro.
- Avisos de **dor ou lesão** e de **ficha vencida** (ou a até 14 dias do fim) aparecem no alto.
- **Série N de M:** toque ao terminar a série. Ela é marcada, o peso é gravado, o celular vibra e o cronômetro de descanso começa.
- **Peso:** o campo já vem com o do último treino que teve carga anotada, série por série. Se você mudar o peso numa série, as seguintes ainda não gravadas acompanham. Tocar no campo seleciona o número.
- **Desfazer série:** remove a última marca.
- Exercício com todas as séries feitas encolhe e mostra um resumo. **Reabrir** expande de novo.
- **Cronômetro:** `+15 s` estende e `Parar` encerra. No app, a tela fica ligada enquanto ele roda.
- **Concluir treino:** reabre todos os exercícios do treino atual, mantendo os pesos e o histórico. Se faltarem séries, pede um segundo toque. Trocar de treino sem concluir não apaga nada.
- **Gerar PDF para imprimir:** A4 deitado, um treino por página, com a imagem de cada exercício, a última carga e colunas em branco para anotar à mão.
- **Copiar resumo dos últimos 7 dias:** copia cargas e medidas em texto, para mandar ao professor.

O dia de treino vira às **4h da manhã**: um treino que passa da meia-noite continua no mesmo dia.

### Editar treino

Em **Editar treino** dá para mudar nome, rótulo, cor, cardio, aquecimento, alongamento e exercícios (inclusive a imagem); criar, reordenar e excluir treinos; ajustar nome, avisos, orientação de cardio e validade da ficha; dar um nome à ficha; importar outra ficha (ela é adicionada, e esta continua em Minhas fichas); ver as fichas; e excluir a ficha. As mudanças são salvas na hora, e as ações que apagam pedem um segundo toque.

Para **trocar** um exercício, exclua e adicione outro. Renomear mantém o histórico de cargas do exercício antigo.

| Campo | Limite |
|---|---|
| Treinos | 1 a 7 |
| Exercícios por treino | até 30 |
| Séries | 1 a 10 |
| Repetições (mínimo e máximo) | 1 a 100 |
| Repetições como na ficha (opcional) | texto de até 24 caracteres, ex.: `12/10/8`, `1 min` |
| Descanso | 0 a 600 s (0 = sem pausa, para bi-set) |
| Cardio | 0 a 120 min |
| Aquecimento e alongamento | até 20 itens de 160 caracteres |

Quando preenchido, o campo "como na ficha" aparece no lugar da faixa de repetições. Mudar "Reps de" ou "Reps até" o apaga.

O **tipo** do exercício define o aumento de carga sugerido:

| Tipo | Quanto subir |
|---|---|
| Tronco (composto) | 2,5 a 5 kg |
| Perna (composto) | 5 a 10 kg |
| Isolado | 1 pino (1 a 2,5 kg) |
| Halter | 1 a 2 kg em cada halter |
| Peso corporal | sem carga; segurar 1 s no alto ou adicionar peso (por tempo: aumentar os segundos) |

### Aba Medidas e volume semanal

- **Medidas:**
  - **Treinos do mês:** calendário com um marcador (cor e rótulo do treino) em cada dia treinado, setas para trocar de mês, adesão ("3 de 4 treinos previstos"), séries, carga somada, comparação com o mês anterior e quantas vezes cada treino foi feito.
    - **Feito:** o dia com pelo menos uma série marcada. Marcador **cheio** = todas as séries da ficha; **vazado** = parcial. Treino que saiu da ficha aparece cinza com "?" e conta como completo.
    - **Previsto:** se os rótulos dos treinos são dias da semana (SEG, QUA…), vale cada data do mês com esse dia, até ontem (hoje só entra se já houve treino). Os dias previstos sem treino ficam **tracejados**. Com outros rótulos (A, B…), o previsto é uma estimativa (treinos por semana × semanas decorridas) e não há dias tracejados.
  - **Peso e cintura:** registro de hoje no topo (os anteriores ficam em "Registros anteriores"), aviso de quando foi a última medida, gráfico de evolução e quadro com atual, média da semana (e diferença para a semana anterior), mínimo e máximo (se diferentes do atual) e variação desde o início, 7 e 30 dias. Linhas sem dado não aparecem.
  - **Recordes de carga:** "Em [mês]" mostra as marcas batidas (carga estimada para 1 repetição, Epley: kg × (1 + reps ÷ 30), maior que a melhor de antes do mês) e as estreias (exercício sem histórico antes). "Melhores cargas" lista a melhor série de cada exercício, 5 à vista. Série sem repetições anotadas vale a própria carga.
  - Backup.
- **Volume semanal:** na tela de Treino, um bloco recolhível com as séries diretas por músculo, somando todos os treinos da ficha. Só aparece se a ficha tiver exercícios. O app já teve uma aba Guia; foi removida e só esse bloco ficou.

### Backup

Os dados ficam no celular. Em **Medidas → Salvar backup (arquivo)**, faça isso uma vez por semana. O arquivo inclui a ficha, os registros e as suas imagens. **Restaurar backup** substitui os dados atuais.

---

## Estrutura do projeto

```
treino/
├── Sua_Ficha_Online.apk         gerado pelo build
├── Treino_Prince.apk            versão 1.9 (não é mais gerada)
├── Treino_Prince_offline.html   versão antiga em arquivo único (não entra no build)
├── backup-v1.9/                 cópia do projeto antes da 2.0
└── app/
    ├── index.html               estrutura da página e o CSS das telas
    ├── web/                     código-fonte em TypeScript (MVC modular, sem framework)
    │   ├── main.ts              ponto de entrada; o esbuild empacota tudo em um script único
    │   ├── index.html           estrutura da página (modelo do dist/index.html)
    │   ├── estado.ts            S (dados salvos), ui (estado da tela), parse, save
    │   ├── styles/app.css       único CSS: fontes, tokens (@theme), reset e animações; o resto é utilitário Tailwind nos templates
    │   ├── model/               dados e regras, sem tela: tipos, plano, util, registros, fichas, historico, desenhos, leitor, fotos
    │   ├── view/                funções que devolvem HTML: treino, medidas, fichas, editor, importar, pdf-impressao, cabecalho, componentes
    │   └── controller/          eventos e ações: eventos, render, treino, editor, importar, imagens, cronometro, backup, pdf, ponte-android
    ├── scripts/                 build.mjs e empacota.mjs (esbuild + Tailwind)
    ├── package.json             scripts npm (build, test, check) e dependências de desenvolvimento
    ├── vendor/                  pdf.js da Mozilla (Apache 2.0)
    ├── testes/                  testes do leitor e dos desenhos (não entram no APK)
    ├── fonts/                   Barlow e Barlow Condensed (licença SIL OFL)
    ├── src/br/com/treinoprince/MainActivity.java
    ├── res/                     ícone, cores e tema (claro e escuro)
    ├── AndroidManifest.xml      versão, SDK e permissões
    ├── build.py                 gera o APK sem Gradle
    ├── keystore/                chave de assinatura (privada)
    └── build/                   saída temporária, apagada a cada build
```

`web/view/pdf-impressao.ts` **gera** a ficha impressa. A biblioteca que **lê** PDFs fica em `vendor/`.

## Arquitetura

### Camadas

O código está em `web/`, em TypeScript, com três camadas e sem framework:

- **model/** guarda dados e regras e não conhece a tela: `plano.ts` (ficha e validação), `fichas.ts`, `historico.ts`, `leitor.ts`, `desenhos.ts`, `fotos.ts` (IndexedDB) e `registros.ts` (cargas por dia). Roda no navegador e no Node (os testes importam estes arquivos direto).
- **view/** são funções que recebem o estado (`S` e `ui`, de `estado.ts`) e devolvem uma string HTML. Todo texto do usuário passa por `esc()`.
- **controller/** liga eventos às mudanças de estado e chama `render()`: `eventos.ts` (cliques e digitação, delegados no `document`; também desenha a primeira tela), `treino.ts`, `editor.ts`, `importar.ts`, `imagens.ts` (janela do exercício), `cronometro.ts`, `backup.ts`, `pdf.ts` e `ponte-android.ts`.

O `npm run build` usa o esbuild para empacotar `web/main.ts` num único script clássico (`dist/app.js`), que roda em `file://` no WebView, e o Tailwind para gerar `dist/app.css`. O `build.py` copia o `dist/` para o APK.

Tipagem: só `model/plano.ts`, `fichas.ts`, `historico.ts` e `fotos.ts` têm tipos estritos (`tsconfig.json`). O resto de `web/` é checado de forma leve (`tsconfig.leve.json`, sem `strict`): o `npm run check` falha se algum nome, import ou exportação não existir (o erro que só aparecia como "X is not defined" no app) e **ignora os cerca de 200 avisos de tipo do DOM** (`EventTarget` sem `dataset`, `Element` sem `focus` etc.). Ligar o `strict` em todo o código (cerca de 1100 erros) é trabalho pendente. Globais que não são TypeScript (`pdfjsLib`, `Android`, `backupSalvo`) estão declarados em `web/globais.d.ts`.

**Como tipar o que falta:** módulo por módulo, à mão, começando por `estado.ts` e `registros.ts` (um erro ali corrompe os dados salvos), usando os tipos de `model/tipos.ts` (`Estado`, `Registros`, `Plano`). Quando um módulo ficar limpo, acrescente-o ao `include` do `tsconfig.json`. **Não use a correção automática "inferir tipos pelo uso"** (`inferFromUsage`): numa tentativa, ela inventou tipos de retorno errados (`fmtT` virou `number`, `num` virou `null`) e deixou parâmetros sem tipo; desfazer isso com script apagou trechos de código, que só foram recuperados comparando linha a linha com `backup-v2.1/`. Mudanças só de tipo não alteram o app (somem na compilação), mas confira sempre com `npm test`, `npm run check` e o roteiro manual.

### Estado e telas

| Nome | Papel |
|---|---|
| `S` | dados salvos (ficha em uso, outras fichas, registros, medidas, configuração) |
| `ui` | estado da tela: aba, treino selecionado, dia atual, modo de edição, importação |
| `render()` | redesenha cabeçalho e conteúdo |
| `vFichas()` (e `vInicio()` sem nenhuma ficha), `vTreino()`, `vEditor()`, `vImportar()`, `vMedidas()` | montam o HTML de cada tela |
| `derive()` | atualiza o que muda sem redesenhar: progresso, marcas, pesos preenchidos, dicas |
| `abrirFigura()` | janela do exercício (`<dialog>`) |
| `adicionaFicha()` | adiciona uma ficha e passa a usá-la; a que estava em uso continua na lista |
| `getK()` / `setK()` | leem e gravam um valor pela chave do campo (`data-k`) |
| `save()` | grava `S` no `localStorage` |

Os eventos são delegados no `document` (e no `<dialog>`). Cada área usa os próprios atributos: `data-*` na aba Treino, `data-act` e o objeto `ACOES` no editor, `data-imp` e `data-r` na importação.

Chaves de `data-k`:

| Formato | Dado |
|---|---|
| `s\|data\|treino-exercício\|série\|campo` | série (série começa em 0) |
| `m\|data\|campo` | medida (`peso` ou `cint`) |
| `c\|item` | item do checklist da antiga aba Guia (não é mais usado, mas fica no backup) |

### Importação

1. `web/controller/importar.ts` carrega o pdf.js só quando preciso (`<script>` do worker e da biblioteca, para funcionar em `file://`) e extrai de cada página os textos com posição `{str, x, y, w, h}`.
2. `Leitor.lerFicha(paginas)` agrupa linhas e células, acha as marcações de séries (ou as colunas Séries/Reps) e liga cada exercício ao título acima dele **na mesma coluna**. Devolve a ficha e as linhas que sobraram.
3. A revisão fica em `ui.importar`. `montaFicha()` deduz músculo e tipo pelo desenho reconhecido, reaproveita os `id` de exercícios de mesmo nome e entrega a `adicionaFicha()`.

O texto colado passa por `Leitor.itensDeTexto()` e segue o mesmo caminho.

Ao ensinar um formato novo ao leitor, acrescente primeiro um caso em `testes/leitor.test.js`, **com dados fictícios**.

### Desenhos

Cada desenho é uma chamada em `web/model/desenhos.ts`:

```js
d('id','Nome','Músculo','tipo','partes destacadas','pose A','o que muda na pose B',[peças],{frente:1});
```

O quadro é 100 × 100. As juntas, as peças e as partes destacáveis estão explicadas nos comentários do arquivo. O `id` usa só letras minúsculas e `_`. Para um exercício novo, acrescente o desenho e, em `REGRAS`, o padrão de nome (do mais específico para o mais geral). Nomes são comparados sem acentos, com abreviações como "Abs." e "Desenv." expandidas.

### Peso preenchido

- `anterior(chave, série)`: carga no último dia anterior que teve carga anotada.
- `sugestao(chave, série)`: usa a carga nova se ela mudou numa série anterior de hoje; senão, `anterior()`.

A sugestão só é **gravada quando a série é marcada**. Antes disso ela existe apenas na tela.

### Ponte com o Android

A página chama o Java por `window.Android`, que só existe dentro do app. No navegador, o código usa recursos da própria página.

| JavaScript → Java | Função |
|---|---|
| `saveBackup(nome, conteúdo)` | abre o seletor para salvar o arquivo |
| `copy(texto)` | copia para a área de transferência |
| `printSheet(html, nome)` | abre a impressão do Android (dá para salvar em PDF) |
| `screenOn(ligada)` | mantém a tela ligada |

| Java → JavaScript | Quando |
|---|---|
| `window.retomar()` | o app volta ao primeiro plano; se o dia mudou, abre o treino do novo dia |
| `window.voltar()` | botão Voltar; devolve `false` para o app fechar |
| `window.backupSalvo(ok)` | resultado da gravação do backup |

O seletor de arquivos mostra só imagens ou só PDF conforme o `accept` do campo (`chooserType()`). O WebView só navega para `file:///android_asset/index.html`.

## Dados

### Ficha e registros

No `localStorage`, na chave `pm-ficha2`. A chave antiga `pm-ficha` é lida quando a nova não existe. Dados salvos sem ficha (versões antigas) usam a ficha de exemplo.

```json
{
  "plano": {
    "titulo": "Hipertrofia 2026", "nome": "Nome", "obs": "Dor no joelho", "validade": "2026-12-15", "cardioTxt": "25 min de bike",
    "treinos": [ { "id": "seg", "dia": "SEG", "ex": [ { "id": "supr", "rt": "12/10/8", "img": "", "foto": "" } ] } ]
  },
  "fichaId": "x1abc", "fichas": [ { "id": "x2def", "plano": { "titulo": "Ficha antiga", "treinos": [ ] } } ],
  "escolheu": true, "abrirNaFicha": true, "ultimoBackup": "2026-12-06",
  "arquivo": { "seg-supr": "Nome de um exercício removido" },
  "logs":    { "2026-11-30": { "seg-supr": [ { "kg": "42,5", "f": "1" } ] } },
  "medidas": { "2026-11-30": { "peso": "80", "cint": "90" } },
  "config":  { "check": { "reav": true } }
}
```

O exemplo de `plano` está resumido. Os campos completos estão em `normPlano()`, `normTreino()` e `normEx()`, em `web/model/plano.ts`. `plano` é a ficha em uso (`fichaId`); `fichas` guarda as outras, no mesmo formato. `escolheu` diz se a pessoa já escolheu uma ficha, e `abrirNaFicha`, se o app abre direto nela. `ultimoBackup` é a data do último backup salvo (vazio = nunca). Dados de versões anteriores com `planoAnterior` são convertidos: a ficha anterior entra em `fichas`.

| Campo do exercício | Significado |
|---|---|
| `rt` | repetições como estão na ficha; vazio = usa `r` (mínimo e máximo) |
| `img` | id do desenho escolhido; vazio = automático pelo nome |
| `foto` | id da imagem da pessoa; tem prioridade sobre o desenho |

### Imagens

No IndexedDB `sfo-fotos`, loja `fotos`: `id → data:image/...;base64`. Ficam fora do `localStorage` para nunca ocuparem o espaço das cargas. Uma imagem é apagada quando removida ou trocada e nenhuma ficha (a em uso, as de Minhas fichas ou a em revisão) a usa.

### Campos de uma série

| Campo | Significado |
|---|---|
| `kg` | carga, como texto (aceita vírgula) |
| `f` | `"1"` = série marcada |
| `d` | `"1"` = lado direito feito; só em exercício unilateral (`uni`). O 1º toque grava `d` e inicia o descanso do lado direito; o 2º toque grava `f` e inicia o do esquerdo. `meia(série)` = tem `d` mas ainda não está marcada. Sai ao concluir o treino |
| `r` | repetições; só em registros anteriores à versão 1.6 |
| `c` | `"1"` = série de um treino já concluído (fica no histórico, a tela a trata como não feita); `"r"` = concluída e marcada de novo no mesmo dia |

Duas perguntas diferentes, duas funções:

- `feita(série)`: foi feita? Usada no **histórico** e no resumo.
- `marcada(série)`: está marcada **na rodada atual**? Usada na tela.

### Regras

- Cada exercício é identificado por `idDoTreino-idDoExercício`. Mudar um `id` desconecta o histórico.
- Há **um registro por exercício por dia**.
- Ao excluir ou trocar exercícios, os nomes vão para `arquivo`, para o resumo continuar mostrando as cargas.
- Registros do formato antigo (por semanas) entram com as datas `0000-00-01` a `0000-00-08` e aparecem como "Antigo".
- Toda ficha importada ou restaurada passa por `normPlano()`.

### Formato do backup

Arquivo `treino-backup-AAAA-MM-DD.json`:

```json
{ "app": "ficha-prince", "v": 3, "data": { }, "fotos": { "fabc123": "data:image/jpeg;base64,..." } }
```

`data` é o conteúdo de `S`. `fotos` fica fora dele para versões antigas continuarem lendo o resto. Na restauração só entram imagens `data:image` válidas. Backups antigos sem ficha restauram os registros e mantêm a ficha atual (num app ainda vazio, usam a ficha de exemplo).

O identificador `ficha-prince`, a chave `pm-ficha2` e o pacote `br.com.treinoprince` vêm do nome antigo e **não devem mudar**: é o que preserva os dados de quem atualiza.

## Desenvolvimento

### Testes

Na pasta `app`, com Node instalado:

```powershell
npm test          # os mesmos testes, via node --test
npm run check     # tipos estritos dos módulos tipados + nomes e imports de todo o web/
```

Cobrem o leitor de fichas, os desenhos, o histórico (mês, medidas, recordes) e as fichas (trocar, adicionar, excluir). Os testes usam dados fictícios; a importação dos PDFs reais da aluna foi conferida à mão e esses PDFs não entram no projeto. As telas não têm testes automatizados no projeto: antes de gerar o APK, confira pelo menos importar um PDF, marcar e desfazer séries, concluir um treino, editar um exercício, usar uma imagem própria e salvar e restaurar um backup.

### Testar no navegador

Na pasta `app`:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

Abra `http://127.0.0.1:8765`. Os dados do navegador são separados dos do celular. As abas também abrem direto por `#treino` e `#medidas`.

### Ao alterar o código

- Passe por `esc()` todo texto digitado ou importado antes de colocá-lo em HTML.
- Ações destrutivas usam `confirmado(botão)` (segundo toque).
- Um campo novo na ficha precisa entrar em `normEx()`, `normTreino()` ou `normPlano()`, senão é descartado ao carregar.
- Mantenha a leitura dos dados antigos: quem atualiza o app continua com os registros anteriores.
- O `build.py` roda `npm run build` e copia o `dist/` (`index.html`, `app.js`, `app.css`) e as pastas `fonts/` e `vendor/`. Outras pastas novas precisam ser incluídas em `build.py`. Código novo vai em `web/` e entra no bundle pelos `import` a partir de `web/main.ts`; não é preciso mexer no `index.html`.

### pdf.js

Em `vendor/` estão os arquivos `legacy/build/pdf.min.js` e `pdf.worker.min.js` do pacote `pdfjs-dist` **3.11.174**, com build em script comum, que funciona em `file://`.

Essa versão tem a falha [CVE-2024-4367](https://github.com/advisories/GHSA-wgrm-67xf-hhpq) (um PDF malicioso executar código). A proteção é a opção `isEvalSupported:false` em `web/controller/importar.ts`: **não a remova**. A página tem ponte com o Java, então isso importa. O app só extrai texto, nunca desenha as páginas. As versões 4 em diante são distribuídas como módulos; antes de atualizar, confirme que carregam em `file://` no WebView.

## Gerar o APK

### Requisitos (Windows)

| Item | Local esperado |
|---|---|
| Python 3 | no `PATH` |
| JDK 17 | `%LOCALAPPDATA%\Programs\treino-jdk17\<pasta>\bin` |
| Android SDK, platform 35 | `%LOCALAPPDATA%\Android\Sdk\platforms\android-35` |
| Build-tools 35.0.0 | `%LOCALAPPDATA%\Android\Sdk\build-tools\35.0.0` |

### Passos

1. Aumente `versionCode` (sempre) e `versionName` em `AndroidManifest.xml`.
2. Na pasta `app`:

   ```powershell
   python build.py
   ```

3. O resultado é `..\Sua_Ficha_Online.apk`, substituindo o anterior.

O script compila os recursos (`aapt2`), compila o Java (`javac`), converte para DEX (`d8`), alinha (`zipalign`), assina e verifica (`apksigner`). Mensagens `zip: WARNING: header mismatch` podem aparecer; o que vale é a linha `Verifies` no fim.

## Cuidados

- **Chave de assinatura:** `keystore/treino.jks` e `keystore/senha.txt` são necessários para atualizar o app. Guarde uma cópia em lugar seguro e **não compartilhe**. Se os dois sumirem, o build cria uma chave nova sem avisar, e o APK não instala por cima do antigo: seria preciso desinstalar, o que apaga os dados.
- **Compartilhar o código:** não inclua `keystore/` (há uma cópia também em `backup-v1.9/`). Fichas em PDF de alunos, como a que está na pasta `app`, têm dados pessoais e de saúde: tire-as antes. A ficha de exemplo em `web/model/plano.ts` veio de uma ficha pessoal.
- **Controle de versão:** a pasta não é um repositório Git. Se criar um, coloque `keystore/`, `build/`, `backup-v1.9/` e `*.pdf` no `.gitignore` antes do primeiro commit.

### Avaliação física (aba Medidas)

`S.medidas['AAAA-MM-DD']` é um objeto de strings (cm, mm, kg ou %). Chaves: `peso`, `cint` (cintura, menor perímetro do tronco), `pesc`, `omb`, `torax`, `abd` (nível do umbigo), `quad`, `braRD/braRE` (relaxado), `braCD/braCE` (contraído), `antD/antE`, `coxaD/coxaE`, `panD/panE`, larguras `lomb` e `lquad`, dobras `dpeit daxil dtric dsub dabd dsup dcoxa` (mm), e composição informada `gord`, `mmag`, `agua`. `S.perfil = {sexo:'m'|'f'|'', nasc:'AAAA-MM-DD', altura:'cm'}`. Backups antigos (só `peso` e `cint`, sem `perfil`) continuam válidos. Valores derivados nunca são salvos. No código, `getK/setK` usam `m|data|campo` e `p|campo`.

Cálculos (`web/model/avaliacao.ts`, com testes): IMC, cintura÷quadril, cintura÷altura e faixas da OMS; simetria D×E; % de gordura por, nesta ordem, valor informado, Jackson & Pollock 7 dobras, Jackson & Pollock 3 dobras (homem: peitoral, abdominal, coxa; mulher: tríceps, suprailíaca, coxa), todos com Siri (`%G = 495/DC − 450`), ou método da Marinha dos EUA (fita). **Atenção:** as constantes do Jackson & Pollock 7 dobras masculino e do 3 dobras foram conferidas em fontes na internet; as do 7 dobras feminino foram escritas de memória e **não foram conferidas** contra o artigo de 1980. Confira antes de tratar o resultado feminino como confiável. Tudo é estimativa, não diagnóstico.

## Limitações conhecidas

- Avaliação física: PDF do relatório, teclado numérico e rolagem da tabela ainda não foram testados em aparelho.

- Nenhum leitor offline acerta todo layout de PDF: confira sempre a revisão. PDFs escaneados (imagem) não são lidos; cole o texto.
- Fichas com senha precisam ser salvas sem senha.
- A importação aceita PDFs de até 15 MB e lê as 20 primeiras páginas.
- Os desenhos são esquemáticos. Nomes fora do catálogo aparecem com um halter genérico.
- Não dá para tirar a foto de dentro do app: use a câmera e escolha a imagem depois.
- Exercício que mudar de treino numa nova importação pode começar um histórico novo.
- O limite é de 20 fichas. Duas fichas com exercícios de mesmo nome compartilham as cargas; para separar, dê outro nome ao exercício.
- As regras de progressão do PDF são gerais e fixas no código (`web/view/pdf-impressao.ts`).
- Fazer o mesmo treino duas vezes no dia atualiza o registro daquele dia; não cria um segundo.
- Apagar o peso de uma série ainda não marcada traz o último de volta. Para registrar sem carga, digite `0`.
- O app não registra repetições; os registros antigos que as têm continuam aparecendo.
- Não há sincronização entre aparelhos; use o backup.
- Só há versão para Android (APK). A página é HTML/JavaScript e, em tese, abriria no Safari do iPhone se publicada em HTTPS, mas isso **não foi testado**: a interface usa `light-dark()` (Safari 17.5 ou mais novo), o backup, a impressão e a tela ligada dependem da ponte Android, e não há `manifest` nem uso offline garantido fora do APK.

## Licenças

- Fontes Barlow: SIL Open Font License 1.1 (`fonts/OFL.txt`).
- pdf.js (Mozilla): Apache License 2.0 (`vendor/LICENSE-pdfjs.txt`).


## Estilos (Tailwind)

Todo o visual está em **utilitários do Tailwind v4 dentro dos templates** (`web/view/*.ts`, `web/controller/imagens.ts`, `web/index.html`). Não há mais CSS de componente. `web/styles/app.css` guarda só o que utilitário não cobre: `@font-face`, a paleta (`:root` com `light-dark()`), `@theme inline` (expõe `bg-card`, `text-mut`, `border-line`, `font-cond`, `rounded-r2`, `shadow-sombra`...), o reset (preflight do Tailwind, foco visível, `p{margin-block:1em}`), as animações e `prefers-reduced-motion`.

- **Constantes de classe** repetidas ficam em `web/view/componentes.ts` (`btn`, `btnP`, `btnPerigo`, `caixa`, `entrada`, `detalhes`/`resumoD`, `aviso`, `cartao`, `marcadorDe`, `CHECK_EX`...). Telas novas devem reaproveitá-las em vez de copiar strings longas.
- **Estado por atributo, não por classe.** O JS liga e desliga `data-done`, `data-fechado`, `data-atual`, `data-feita`, `data-on`, `data-erro` e `data-tm` (no `body`); o estilo vem de variantes (`data-[done]:`, `group-data-[fechado]/ex:`, `group-active/rcb:`, `aria-pressed:`, `group-open:`). Classes sem estilo (`set`, `dots`, `abre`, `resumo`, `thumb`, `mini`, `grade`, `imp`, `timp`, `card`) existem só para o JS achar o elemento.
- **Cor do dia** continua como variável inline (`style="--c:..;--o:.."`), lida por `bg-(--c)`, `text-(--o)`, `border-b-(--c)`.
- **Desenhos** (`model/desenhos.ts`) injetam o próprio CSS `.fig`; para sobrepô-lo use utilitário com `!` (ex.: `[&_svg]:w-[76px]!`).
- A ficha impressa (`view/pdf-impressao.ts`) tem CSS próprio de impressão, separado do app.

**Compatibilidade:** o Tailwind v4 usa `@layer`, `@property` e `color-mix`. O app já dependia de `light-dark()` e `color-mix`, que pedem um WebView atual; não foi testado em Android 10 com WebView desatualizado.
