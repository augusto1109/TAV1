# 🎮 Skills & Diretrizes Técnicas Aprendidas no Projeto GameTest (Phaser 3)

Este documento consolida todas as habilidades de desenvolvimento de jogos 2D, engenharia de software com **Phaser 3**, integração com **Tiled Map Editor**, calibração de física no **Arcade Physics**, arquitetura de **Cenas (Scenes)** e boas práticas de **UI/UX em Pixel Art** desenvolvidas e aplicadas durante o projeto **gametest**.

---

## 📑 Índice de Habilidades

1. [Arquitetura Modular em Cenas do Phaser (ES6 Classes & Scene Management)](#1-arquitetura-modular-em-cenas-do-phaser-es6-classes--scene-management)
2. [Calibração de Física Plataforma 2D (Arcade Physics & Gravidade Realista)](#2-calibração-de-física-plataforma-2d-arcade-physics--gravidade-realista)
3. [Integração Avançada com Tiled Map Editor (Tilemaps, Camadas & Embedded Tilesets)](#3-integração-avançada-com-tiled-map-editor-tilemaps-camadas--embedded-tilesets)
4. [Mecânica de Plataformas Unidirecionais (One-Way Platforms / Semissólidos)](#4-mecânica-de-plataformas-unidirecionais-one-way-platforms--semissólidos)
5. [Sistema de Interação Espacial e Objetos Não-Físicos (Zonas de Placas & Gatilhos)](#5-sistema-de-interação-espacial-e-objetos-não-físicos-zonas-de-placas--gatilhos)
6. [Mecânica de Escalada de Escadas (Detecção por Tile & Supressão de Gravidade)](#6-mecânica-de-escalada-de-escadas-detecção-por-tile--supressão-de-gravidade)
7. [Câmera Dinâmica, Resolução Widescreen (16:9) e Bounds do Cenário](#7-câmera-dinâmica-resolução-widescreen-169-e-bounds-do-cenário)
8. [Diagnóstico de Conflitos de Layout e Centralização do Canvas (CSS vs Phaser Scale)](#8-diagnóstico-de-conflitos-de-layout-e-centralização-do-canvas-css-vs-phaser-scale)
9. [Arquitetura de UI/UX para Jogos: Cenas Paralelas, Ancoragem e HUD Desacoplado](#9-arquitetura-de-uiux-para-jogos-cenas-paralelas-ancoragem-e-hud-desacoplado)
10. [Progressão Metroidvania e Máquina de Estados de Animação do Jogador](#10-progressão-metroidvania-e-máquina-de-estados-de-animação-do-jogador)

---

## 1. Arquitetura Modular em Cenas do Phaser (ES6 Classes & Scene Management)

### ⚠️ O Problema (Monólito Não-Escalável)
Inicialmente, o jogo concentrava lógica de menu, carregamento de assets, física, mapa e HUD em um único arquivo procedural (`main.js`). Conforme novas funcionalidades eram introduzidas (pulo duplo, placas, escadas, HUD), o arquivo tornava-se suscetível a colisões de variáveis de escopo global, dificultando testes e manutenção.

### ⚙️ Mecânica da Solução Canônica
O Phaser 3 adota uma máquina de estados orientada a classes baseadas em `Phaser.Scene`. A responsabilidade de cada cena é isolada em seu ciclo de vida (`preload`, `create`, `update`):

```
       ┌────────────────┐
       │   MenuScene    │ (Tela inicial, seleção de opções e configurações)
       └───────┬────────┘
               │ this.scene.start('PlayScene')
               ▼
       ┌────────────────┐    this.scene.launch('UIScene')    ┌────────────────┐
       │   PlayScene    │ ─────────────────────────────────► │    UIScene     │
       │ (Mundo, Física)│                                    │ (HUD / Barras) │
       └────────────────┘ ◄───────────────────────────────── └────────────────┘
                            Comunicação desacoplada via Eventos
```

### ✅ Padrão de Implementação
1. **Configuração enxuta no `main.js`**:
   ```javascript
   import MenuScene from './scenes/MenuScene.js';
   import PlayScene from './scenes/PlayScene.js';
   import UIScene from './scenes/UIScene.js';

   const config = {
       type: Phaser.AUTO,
       width: 1280,
       height: 720,
       render: { pixelArt: true },
       physics: {
           default: 'arcade',
           arcade: { gravity: { y: 1200 }, debug: false }
       },
       scale: {
           mode: Phaser.Scale.FIT,
           autoCenter: Phaser.Scale.CENTER_BOTH
       },
       scene: [MenuScene, PlayScene, UIScene]
   };

   new Phaser.Game(config);
   ```
2. **Cena de Menu com Transição Assíncrona**:
   - `this.scene.start('PlayScene')` encerra a cena atual e inicializa a cena do jogo.

---

## 2. Calibração de Física Plataforma 2D (Arcade Physics & Gravidade Realista)

### ⚠️ O Problema (Efeito "Na Lua" & Bounding Box Imprecisa)
- Com gravidade baixa (`gravity.y = 600`) e impulsos lentos, o pulo aparentava estar flutuando no espaço, eliminando o ritmo ágil esperado em um jogo de plataforma/Metroidvania.
- A sprite original de 32x32 pixels possuía espaços vazios transparentes ao redor do personagem, fazendo-o flutuar acima dos blocos e colidir com paredes antes do contato visual.

### ⚙️ Mecânica da Calibração
A física de pulo convincente em 2D requer:
- **Alta gravidade** combinada com **alta velocidade inicial de salto** (tempo menor no ar e resposta instantânea aos comandos).
- **Redimensionamento da caixa de colisão (Hitbox)** com deslocamento (`offset`) para casar rigorosamente com a silhueta visível dos pés e do tronco.

### ✅ Padrão de Implementação
```javascript
// Ajuste de parâmetros físicos do Player
this.player = this.physics.add.sprite(220, 370, 'player_idle');
this.player.setBounce(0.0);
this.player.setCollideWorldBounds(true);
this.player.setScale(1.5);

// Redução da hitbox de 32x32 para 14x26 e centralização
this.player.setSize(14, 26);
this.player.setOffset(9, 6);

// Pulo Responsivo:
// No chão: impulso firme (-500)
// No ar (pulo duplo): impulso corretivo (-400)
```

---

## 3. Integração Avançada com Tiled Map Editor (Tilemaps, Camadas & Embedded Tilesets)

### ⚠️ O Problema (Tilesets Externos & Nomes Inconsistentes)
1. **Erro de Carregamento**: O Phaser 3 acusa falha com `External tilesets unsupported` caso os tilesets sejam salvos como arquivos externos `.tsx` ou `.tsj`.
2. **Key Mismatch**: Chamar `map.addTilesetImage('Terreno', 'ground_tiles')` falha silenciosamente ou quebra o carregamento se `'Terreno'` não for rigorosamente o nome atribuído ao tileset **dentro do Tiled**.

### ⚙️ Regras Obrigatórias para Tiled com Phaser 3
1. **Embutir Tilesets (Embed Tileset)**: Antes de exportar para `.tmj` ou `.json`, selecionar a opção **"Embed Tileset"** no Tiled para consolidar definições de tiles dentro do arquivo de mapa.
2. **Ordem de Carregamento dos Tilesets**:
   ```javascript
   const tileset = map.addTilesetImage('Terreno', 'ground_tiles');
   const objset = map.addTilesetImage('escada', 'escada_1');
   const objset2 = map.addTilesetImage('placa-1', 'placa_1');
   const objset3 = map.addTilesetImage('placa-seta', 'placa_seta');

   // Camadas recebem array de tilesets associados
   this.camadaBlocos = map.createLayer('Camada de Blocos 1', [tileset, objset2, objset3], 0, 0);
   this.camadaEscada = map.createLayer('Camada de Escadas', objset, 0, 0);
   ```

---

## 4. Mecânica de Plataformas Unidirecionais (One-Way Platforms / Semissólidos)

### ⚠️ O Problema (Bug de Ignorar Colisão Parcial)
Tentar setar manualmente `tile.collideDown = false` em um laço não surte efeito se o Arcade Physics não registrou o tile como colidível previamente. O motor de física ignora tiles que não tenham flags de colisão ativas no mapa.

### ⚙️ Mecânica da Solução
1. Marcar a propriedade customizada `flutuante: true` nas plataformas do Tiled.
2. Chamar **obrigatoriamente** `this.camadaBlocos.setCollisionByProperty({ flutuante: true })`.
3. Iterar sobre todos os tiles da camada com `forEachTile()`, desabilitando a colisão inferior e lateral, mantendo apenas o topo (`collideUp = true`):

```javascript
this.camadaBlocos.setCollisionByProperty({ solido: true });
this.camadaBlocos.setCollisionByProperty({ flutuante: true });

this.camadaBlocos.forEachTile(tile => {
    if (tile.properties && tile.properties.flutuante) {
        tile.collideDown = false;
        tile.collideLeft = false;
        tile.collideRight = false;
    }
});
```

---

## 5. Sistema de Interação Espacial e Objetos Não-Físicos (Zonas de Placas & Gatilhos)

### ⚠️ O Problema (Poluição de Física & Timers Concorrentes)
- Usar sprites com corpos físicos dinâmicos para placas consome processamento desnecessário e pode gerar empurrões indevidos no jogador.
- Abrir e fechar mensagens por proximidade imediata causava o fechamento instantâneo do texto ao menor movimento do jogador.

### ⚙️ Mecânica da Solução Canônica
1. **Camada de Objetos do Tiled (`Object Layer`)**: As placas são posicionadas como pontos no Tiled com propriedades customizadas (ex: `mensagem: "Cuidado com os espinhos!"`).
2. **Zonas Estáticas Invisíveis (`Phaser.GameObjects.Zone`)**:
   ```javascript
   const placaBox = this.add.zone(x, y, 80, 80);
   this.physics.add.existing(placaBox, true); // true = corpo estático
   placaBox.mensagem = propMensagem ? propMensagem.value : "...";
   this.placasGroup.add(placaBox);
   ```
3. **Temporizador com Cancelamento Resiliente**:
   Ao pressionar a tecla `E`, um timer de 3 segundos fecha o texto. Caso o jogador aperte novamente, o timer anterior é cancelado (`remove()`) antes de alocar um novo, impedindo fechamentos precoces.

---

## 6. Mecânica de Escalada de Escadas (Detecção por Tile & Supressão de Gravidade)

### ⚠️ O Problema (Conflito entre Gravidade, Pulo e Posição Vertical)
Em plataformas 2D, subir escadas entra em conflito direto com o vetor de gravidade e o controle vertical tradicional de pulo.

### ⚙️ Mecânica da Solução
1. **Detecção em Tempo Real no Mapa**:
   Utiliza-se `getTileAtWorldXY` sobre a camada de escadas com base na coordenada central do personagem.
2. **Supressão Temporária da Gravidade**:
   ```javascript
   const tileEscada = this.camadaEscada.getTileAtWorldXY(this.player.x, this.player.y);

   if (tileEscada && tileEscada.properties && tileEscada.properties.escada) {
       if (this.cursors.up.isDown || this.cursors.down.isDown) {
           this.isClimbing = true;
       }
   } else {
       this.isClimbing = false;
   }

   if (this.isClimbing) {
       this.player.body.setAllowGravity(false);
       if (this.cursors.up.isDown) {
           this.player.setVelocityY(-150);
       } else if (this.cursors.down.isDown) {
           this.player.setVelocityY(150);
       } else {
           this.player.setVelocityY(0); // Fica parado pendurado na escada
       }
   } else {
       this.player.body.setAllowGravity(true);
   }
   ```

---

## 7. Câmera Dinâmica, Resolução Widescreen (16:9) e Bounds do Cenário

### ⚠️ O Problema (Bordas Esticadas & Cenário Fora de Centro)
Em resoluções modernas (1280x720), mapas pequenos (ex: 20x15 tiles a 16px) deixam áreas vazias ou quebram o seguimento da câmera. Se a imagem de background cobrir a tela inteira arbitrariamente, ela transborda os limites desenhados pelo level designer.

### ⚙️ Algoritmo de Centralização Adaptativa
1. **Cálculo de Escala e Offset**:
   Calcula-se se a dimensão em pixels do mapa é menor que a janela de visualização da câmera:
   ```javascript
   const isMapSmallerX = mapPixelWidth < screenWidth;
   const isMapSmallerY = mapPixelHeight < screenHeight;

   const offsetX = isMapSmallerX ? (screenWidth - mapPixelWidth) / 2 : 0;
   const offsetY = isMapSmallerY ? (screenHeight - mapPixelHeight) / 2 : 0;
   ```
2. **Background Delimitado ao Mundo do Jogo**:
   O background deixa de ocupar a janela do navegador e passa a ser ancorado rigorosamente nas dimensões do mapa (`mapPixelWidth` e `mapPixelHeight`), mantendo a borda externa escura e elegante (`#1a1a1a`).
3. **Limites Físicos Sincronizados**:
   `this.physics.world.setBounds(offsetX, offsetY, mapPixelWidth, mapPixelHeight)`.

---

## 8. Diagnóstico de Conflitos de Layout e Centralização do Canvas (CSS vs Phaser Scale)

### ⚠️ O Problema (Double-Offset / Canvas Deslocado para Direita)
Ao rodar a aplicação, o canvas renderizava com um deslocamento duplicado para a direita e para baixo, criando uma barra cinza excessiva na esquerda.

### ⚙️ Causa Raiz
- No arquivo `index.html`, o `body` aplicava flexbox com `display: flex; justify-content: center; align-items: center;`.
- Simultaneamente, a configuração do Phaser no `main.js` continha `autoCenter: Phaser.Scale.CENTER_BOTH`.
- **Efeito**: O navegador centralizava o elemento `<canvas>` via CSS e, em seguida, o script de redimensionamento do Phaser calculava a margem esquerda novamente e injetava propriedades de estilo inline (`margin-left`), gerando deslocamento cumulativo.

### ✅ Solução Canônica
Padronizar a responsabilidade de centralização:
- Manter o CSS com `margin: 0; padding: 0; background-color: #333;` e delegar o cálculo proporcional de aspect ratio e centralização exclusivamente ao motor do Phaser via `scale.mode: Phaser.Scale.FIT` e `scale.autoCenter: Phaser.Scale.CENTER_BOTH`.

---

## 9. Arquitetura de UI/UX para Jogos: Cenas Paralelas, Ancoragem e HUD Desacoplado

### ⚠️ O Problema (Interface se Movendo com a Câmera)
Criar elementos de interface (`character_panel`, barra de ações) diretamente na `PlayScene` faz com que textos e painéis se desloquem pelo mundo quando a câmera acompanha o jogador (`startFollow`), ou exige cálculos complexos de `setScrollFactor(0)` para dezenas de elementos.

### ⚙️ Arquitetura Canônica de HUD com `UIScene`
1. **Execução Paralela**: A `PlayScene` executa `this.scene.launch('UIScene')`, que renderiza uma camada de interface independente por cima do mundo físico.
2. **Ancoragem Matemática com `setOrigin`**:
   - Barra de Vida / Status do Jogador: `setOrigin(0, 0)` no canto superior esquerdo `(20, 20)`.
   - Painel de Ações / Hotbar: `setOrigin(0.5, 1)` no centro inferior `(largura / 2, altura - 20)`.
3. **Comunicação por Eventos Desacoplados**:
   A `PlayScene` emite eventos (`this.events.emit('tomou_dano', novaVida)`), e a `UIScene` apenas escuta e atualiza os sprites, preservando o princípio da responsabilidade única.
4. **Estados Interativos dos Botões**:
   Uso de spritesheets de botões mapeando eventos de ponteiro:
   ```javascript
   btnJogar.on('pointerover', () => btnJogar.setFrame(1));
   btnJogar.on('pointerout', () => btnJogar.setFrame(0));
   btnJogar.on('pointerdown', () => this.scene.start('PlayScene'));
   ```

---

## 10. Progressão Metroidvania e Máquina de Estados de Animação do Jogador

### ⚠️ O Problema (Conflito de Animações Concorrentes)
Em jogos de plataforma, animações de `idle`, `run`, `jump`, `fall` e `doublejump` frequentemente conflitam caso não haja uma hierarquia clara de prioridade baseada na velocidade vetorial e contato com o solo (`blocked.down`).

### ⚙️ Lógica de Estados Canônica
1. **Prioridade de Pulo Duplo**:
   Se o jogador está executando a animação de pulo duplo (`repeat: 0`), ela prevalece até o fim de seus frames.
2. **Diferenciação Ascendente vs Descendente**:
   - `velocity.y < 0`: Executa frame de `jump`.
   - `velocity.y > 0`: Executa frame de `fall`.
3. **Coleta de Habilidades (Upgrade de Pulo Duplo)**:
   Itens coletáveis emitem feedback visual (tint cyan `0x00ffff`), desativam seu corpo com `disableBody(true, true)` e desbloqueiam a flag booleana `doubleJumpUnlocked` no jogador, permitindo novo salto no ar após o primeiro pico de velocidade.

---

## 🏆 Resumo das Melhores Práticas Consolidadas

| Componente | Prática Recomendada | Prática Evitada |
|---|---|---|
| **Cenas** | Separar Gameplay (`PlayScene`) e Interface (`UIScene`) | Criar botões e HUD dentro do loop de física |
| **Tilesets** | Sempre usar **Embedded Tileset** nos arquivos `.tmj` | Utilizar arquivos externos `.tsx` / `.tsj` |
| **Plataformas** | `setCollisionByProperty` + `forEachTile` zerando direções | Modificar tiles individuais sem registrar colisão na camada |
| **Física do Jogador** | Gravidade forte (1200) + Hitbox reduzida com offset | Gravidade fraca (efeito lua) e hitbox cobrindo transparência |
| **UI/UX** | Ancoragem proporcional com `setOrigin` e eventos | Coordenadas absolutas fixadas em posições arbitrárias |
| **Interação** | `Zone` estática de detecção com timeout cancelável | Sprites pesados com corpos físicos para simples gatilhos |
