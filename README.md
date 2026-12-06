# Skrinta

**Skin + escrita.** Um site para escrever com imersão: você escolhe uma sala, e o visual e o som da escrita mudam. O texto continua o mesmo de sala em sala.

## Salas

| Sala | Visual | Som das teclas |
| --- | --- | --- |
| **Pergaminho** | Pergaminho envelhecido com bordas irregulares, manchas, molduras ornamentadas, selo de cera, vela e tinteiro sobre a mesa. | Pena riscando o papel. O espaço é um traço longo e o Enter, um floreio com a pena tocando o tinteiro. |
| **Órbita** | Painel holográfico no espaço, com neon, varredura, farol pulsante, HUD e planeta. Os cantos pulsam a cada tecla. | Bipes digitais numa escala musical. O espaço é um pulso grave e o Enter, um chirp com eco. |
| **Retrô** | Monitor CRT bege dos anos 90, com tela curva, fósforo verde, linhas de varredura e cintilação. | Teclado mecânico. O espaço tem o chacoalho do estabilizador e o Enter é a tecla mais pesada. |

Todos os sons são **sintetizados no navegador** (Web Audio). Não há arquivos de áudio, cada tecla soa um pouco diferente e não há questão de licença.

## Recursos da v1

- Uma folha só (título e texto) que **cresce indefinidamente** a cada Enter. A página inteira rola, sem caixa de rolagem interna.
- **Estatísticas ao vivo**: palavras, caracteres com espaço, caracteres sem espaço, parágrafos e tempo de leitura (as duas últimas aparecem em telas largas).
- **Meta** de palavras, caracteres ou caracteres sem espaço, com anel de progresso, atalhos de valor e uma comemoração com som próprio de cada sala ao cruzar a meta.
- **Copiar** título e texto com um clique (botão principal do menu).
- Exportação em `.txt` e `.md` (o título vira cabeçalho `#`).
- Salvamento automático no navegador (`localStorage`). Sem login.
- Controle de som (liga/desliga e volume), lembrado entre visitas.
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
css/pergaminho.css · css/orbita.css · css/retro.css
js/sound.js       famílias de som por sala
js/app.js         navegação, salvamento, folha que cresce, estatísticas, meta, copiar e exportar
```

## Próxima rodada

- Salas **Barroco** e **Escritório moderno**.
