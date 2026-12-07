# Skrita

**Skin + escrita.** Publicado em **[skrita.vercel.app](https://skrita.vercel.app)**. Um site para escrever com imersão: você escolhe uma sala, e o visual e o som da escrita mudam. O texto continua o mesmo de sala em sala.

## Interface

- **Home**: quatro portais ilustrados, cada um no formato do seu mundo (arco de pedra, escotilha de nave, monitor de tubo, janela de cafeteria), com plaquinhas temáticas. No celular, os portais viram um carrossel. O texto salvo aparece como marcador, com botão **Apagar** e opção de desfazer.
- **Cada sala tem a própria interface**, além do cenário:

| | Menu | Janelas | Estatísticas | Meta |
| --- | --- | --- | --- | --- |
| **Pergaminho** | Correia de couro costurada, com rebites. As salas são moedas de latão e a sala atual vira um lacre de cera. | Bilhetes de pergaminho | Fita de pergaminho | Vela que derrete (no limite, ela se apaga) |
| **Órbita** | Console de nave com régua neon | Hologramas projetados | Painel de instrumentos | Reator que carrega (no limite, alerta vermelho) |
| **Retrô** | Barra de tarefas com botão Iniciar, bandeja e relógio | Caixas de diálogo | Visor de LCD no monitor | Barra de instalação em blocos (no limite, LCD vermelho) |
| **Escritório** | Barra de vidro fosco com abas segmentadas | Cartões de vidro | Pílula de vidro dentro da tela do laptop | Xícara de café que enche (meta) ou esvazia (limite); no limite, a xícara fica vermelha |

- Ícones temáticos por sala (traço de pena, linhas neon, pixel art) e favicon próprio de cada sala.

## Salas

| Sala | Visual | Som das teclas |
| --- | --- | --- |
| **Pergaminho** | Pergaminho envelhecido com bordas irregulares, manchas, molduras ornamentadas, selo de cera, vela e tinteiro sobre a mesa. | Pena riscando o papel. O espaço é um traço longo e o Enter, um floreio com a pena tocando o tinteiro. |
| **Órbita** | Painel holográfico no espaço, com neon, varredura, farol pulsante, HUD e planeta. Os cantos pulsam a cada tecla. | Bipes digitais numa escala musical. O espaço é um pulso grave e o Enter, um chirp com eco. |
| **Retrô** | Monitor CRT bege dos anos 90, com tela curva, fósforo verde, linhas de varredura e cintilação. | Teclado mecânico. O espaço tem o chacoalho do estabilizador e o Enter é a tecla mais pesada. |
| **Escritório** | Laptop numa cafeteria no fim da tarde: janela, luminárias, bokeh, planta e café fumegando na mesa. | Teclado de laptop macio, toc toc. Espaço mais grave, Enter com toque duplo e marimba ao bater a meta. |

Todos os sons são **sintetizados no navegador** (Web Audio). Não há arquivos de áudio, cada tecla soa um pouco diferente e não há questão de licença.

## Meu Ambiente

A quinta sala (`#/meu`) é montada por quem escreve. O botão **Personalizar** abre um painel com:

- **Plataforma**: pergaminho, máquina de escrever (rolo e papel que desliza), papel pautado (margem, furos, lápis e borracha), terminal, computador (janela de editor com barra, régua e página) ou holograma.
- **Tipografia** (18 opções, com prévia na própria fonte): Fixedsys, Georgia, Garamond, Tahoma, Comic Sans, Arial, Times New Roman, Calibri, Courier New, Special Elite, Inter, Newsreader, Lora, Merriweather, Playfair Display, IBM Plex Mono, VT323 e Caveat. O tamanho vai de 14 a 32 px. Fontes de sistema que nem todo aparelho tem usam equivalentes livres de métrica igual (Arimo, Tinos, Carlito, Gelasio, Comic Neue). O Fixedsys é o Fixedsys Excelsior, servido localmente.
- **Som das teclas** (11): as quatro salas, máquina de escrever com sininho no Enter, lápis, teclado de membrana, bolhas, piano pentatônico, giz e silêncio.
- **Som ambiente** (9): lareira, nave, ventoinha, cafeteria, chuva, mar, floresta, biblioteca e silêncio.
- **Meta ou limite**: os mesmos da barra, com atalho no painel.

Tudo fica salvo no navegador.

## Recursos da v1

- Uma folha só (título e texto) que **cresce indefinidamente** a cada Enter. A página inteira rola, sem caixa de rolagem interna.
- **Estatísticas ao vivo**: palavras, caracteres com espaço, caracteres sem espaço, parágrafos e tempo de leitura (as duas últimas aparecem em telas largas).
- **Meta ou limite**, medidos em palavras, caracteres ou caracteres sem espaço, com atalhos de valor.
  - **Meta**: o indicador começa vazio e vai enchendo. Ao chegar lá, a sala comemora com som próprio.
  - **Limite**: o indicador começa cheio e vai esvaziando, mostrando quanto resta. Ao zerar, fica vermelho, toca um alerta e passa a contar o excesso em negativo (ex.: `−23`).
- **Copiar** título e texto com um clique (botão principal do menu).
- Exportação em `.txt` e `.md` (o título vira cabeçalho `#`).
- Salvamento automático no navegador (`localStorage`). Sem login.
- Controle de som (liga/desliga e volume), lembrado entre visitas.
- **Som ambiente** por sala, com volume próprio: lareira e vento (Pergaminho), motor da nave e telemetria (Órbita), ventoinha e HD (Retrô), burburinho, xícaras e espresso (Escritório). Abrir janelas, copiar e entrar numa sala também têm som.
- **Cenários ilustrados** em SVG feito à mão (`assets/art/`): janela gótica com luar, mapa de Arcadia, livros, ampulheta, frascos e carta presa por punhal; radar, painel de sistemas, satélite e galáxia; painéis do DOS, post-its e adesivos; widgets na tela do laptop, varal de luzes, lousa de cardápio e mesa posta.
- Opção **Reduzir movimento**, que já vem ativada se o sistema pedir.
- O menu se apaga enquanto você digita e volta ao passar o mouse.
- Layout pensado para celular.

## Rodar localmente

É um site estático, sem build. Rode na pasta do projeto:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

## Estrutura

```
index.html        páginas, ícones e ornamentos (SVG)
css/base.css      estrutura comum, menu, celular, movimento reduzido
css/home.css      página inicial e prévias das salas
css/pergaminho.css · css/orbita.css · css/retro.css · css/escritorio.css
css/meu.css       Meu Ambiente: plataformas e painel de personalização
assets/fonts/     Fixedsys Excelsior (licença em LICENSE-fixedsys.txt)
js/sound.js       famílias de som por sala
js/app.js         navegação, salvamento, folha que cresce, estatísticas, meta, copiar e exportar
```

## Próxima rodada

- Sala **Barroco**.
