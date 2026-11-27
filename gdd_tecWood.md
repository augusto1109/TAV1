# Game Design Document (GDD) — Especificação Técnica v2.0

**Título:** TecWood *(codinome: Wooden-Core)*  
**Gênero:** Plataforma 2D / Ação-Puzzle  
**Plataforma Target:** Web Browser (Desktop — Chrome, Firefox, Edge)  
**Stack:** Phaser 3 (Arcade Physics) + TypeScript + Vite  
**Editor de Mapas:** Tiled Map Editor (Exportação `.json`)  
**Objetivo do Documento:** Especificação técnica e funcional completa para desenvolvimento direto pelo time/Argon.

---

## 1. Visão Geral e Direção de Arte

### 1.1. Premissa
Em um ecossistema pós-industrial onde flora antiga e circuitos quânticos se fundiram, o jogador controla **Arbo-01**, um autômato construído em carvalho esculpido com núcleo de fibra óptica. Sua missão é atravessar setores corrompidos da floresta sintetizada, coletar **Chips Quânticos**, reativar mecanismos dormentes e purificar o **Nó de Núcleo Biotecnológico** de cada setor.

### 1.2. Resolução, Câmera e Escala
Para garantir estética nítida e boa legibilidade em navegadores desktop:
* **Resolução Base (Viewport):** `960x540` px (proporção `16:9`, múltiplo exato de `32px` na largura em 30 tiles e ~17 tiles na altura).
* **Tamanho do Tile Base:** `32x32` px.
* **Modo de Escala (Phaser Scale Manager):** `Phaser.Scale.FIT` com `autoCenter: Phaser.Scale.CENTER_BOTH`.
* **Renderização:** `pixelArt: true` e `roundPixels: true` (evita *tile bleeding* e borrões em pixel art).
* **Câmera:** Segue o jogador com suavização (`lerpX: 0.1`, `lerpY: 0.1`), deadzone central de `100x60` px e limites presos ao tamanho do tilemap (`setBounds`).

### 1.3. Paleta de Cores e Contraste Visual
* **Elementos Orgânicos / Sólidos (Madeira e Terra):**
  * Madeira Escura (chão/estrutura): `#3B2618`, `#5C3A21`
  * Madeira Polida (troncos deslizantes): `#8C5A32`, `#B87D4B`
  * Musgo / Folhagem: `#2D5A27`, `#4E8C3F`
* **Elementos Tecnológicos / Interativos (Neon):**
  * Energia Ativa / Chips / Arbo-01: Ciano Neon `#00F0FF`
  * Perigos / Lasers / Corrupção: Rosa/Vermelho Neon `#FF1E56`
  * Objetivos / Nós Restaurados / Checkpoints: Verde Fluorescente `#39FF14`
* **Regra de Leitura:** O plano de fundo (*background*) deve ter baixa saturação e menor contraste para que plataformas, coletáveis e perigos se destaquem imediatamente.

---

## 2. Mecânicas de Gameplay e Física (Game Feel)

### 2.1. Controles
| Ação | Teclas Primárias | Teclas Alternativas | Comportamento |
| :--- | :--- | :--- | :--- |
| Mover Esquerda | `A` | `Seta Esquerda` | Aceleração horizontal negativa |
| Mover Direita | `D` | `Seta Direita` | Aceleração horizontal positiva |
| Pular | `Espaço` | `W` / `Seta Cima` | Pulo variável (segurar = pula mais alto) |
| Interagir | `E` | `Enter` | Ativa painéis/sensores quando dentro da área |
| Dash Quântico *(Desbloqueável ou Padrão)* | `Shift` | `K` | Impulso rápido horizontal com cooldown |
| Pausar | `Esc` | `P` | Alterna `PauseScene` |
| Reiniciar Fase | `R` | — | Reinicia do início da fase atual |

### 2.2. Parâmetros de Física do Jogador (Arcade Physics)
Valores iniciais recomendados para calibração rápida no `src/config/physicsConfig.ts`:

* **Hitbox (Body) do Arbo-01:** Sprite de `32x48` px, com caixa de colisão reduzida para `20x42` px (offset `x: 6, y: 6`) para evitar que o jogador "enrosque" em quinas.
* **Gravidade Global (`gravity.y`):** `1200` px/s².
* **Velocidade Horizontal Máxima (`maxVelocity.x`):** `240` px/s.
* **Aceleração no Chão:** `1800` px/s² | **Atrito/Drag no Chão (`drag.x`):** `1600` px/s².
* **Aceleração no Tronco Deslizante:** `600` px/s² | **Drag no Tronco Deslizante:** `120` px/s² (efeito de derrapagem controlada).
* **Velocidade de Pulo (`jumpVelocity`):** `-520` px/s.
* **Velocidade Máxima de Queda (`maxVelocity.y`):** `750` px/s.

### 2.3. Mecânicas de Refinamento (*Game Feel*)
Essenciais para um jogo de plataforma responsivo:
1. **Pulo Variável (Variable Jump Height):** Se o jogador soltar a tecla de pulo enquanto `body.velocity.y < -150`, multiplicar `body.velocity.y` por `0.5` para encerrar a subida suavemente.
2. **Coyote Time (`100 ms`):** Permite que o jogador ainda consiga pular até `100 ms` após sair andando da borda de uma plataforma.
3. **Jump Buffering (`120 ms`):** Se o jogador apertar Pulo até `120 ms` antes de tocar o chão, o pulo é executado automaticamente no frame em que aterrissar.
4. **Dash Quântico (Opcional / Recomendado):**
   * Duração: `150 ms` | Velocidade: `550` px/s (sem gravidade durante o dash).
   * Cooldown: `1200 ms` (indicado por brilho no núcleo do personagem ou ícone na HUD).
   * Gera rastro visual (*afterimage* ciano).
5. **Invencibilidade Pós-Dano (i-frames):** Ao receber dano não letal, o jogador sofre leve *knockback* (`vx: ±180, vy: -250`), pisca em alfa por `1500 ms` e ignora novas colisões de dano nesse intervalo.

### 2.4. Máquina de Estados do Jogador (`PlayerState`)
O comportamento e as animações do `Player.ts` devem ser regidos por uma máquina de estados finita:
* `IDLE`: No chão, velocidade X próxima de 0.
* `RUN`: No chão, velocidade X > 10.
* `JUMP`: No ar, `velocity.y < 0`.
* `FALL`: No ar, `velocity.y >= 0`.
* `DASH`: Durante o impulso quântico (ignora input direcional e gravidade).
* `INTERACT`: Animação curta (`250 ms`) ao acionar um painel.
* `HURT`: Durante o *knockback* inicial (`300 ms`).
* `DEAD`: HP chegou a 0 ou caiu em perigo letal; trava inputs e dispara transição de respawn.

### 2.5. Sistema de Vida, Checkpoints e Morte
* **HP Máximo:** `3` unidades de integridade (exibidas na HUD como células de energia).
* **Dano Comum (`-1 HP`):** Espinhos de metal, lasers intermitentes, contato com drones/serras.
* **Dano Letal (Morte Instantânea / Respawn):** Cair fora dos limites inferiores do mapa (*pitfall*) ou em poços de lixo cibernético.
* **Checkpoints (Totens de Fibra):** Ao encostar, o totem muda de apagado para verde neon, salva a coordenada `(x, y)` de respawn e restaura `1 HP` (se não estiver cheio).
* **Ao morrer com vidas restantes / Ao zerar HP:** Se zerar HP, recarrega do último checkpoint (ou reinicia a fase na `GameOverScene` se optar por sistema clássico sem vidas infinitas — **Recomendação para protótipo acadêmico:** Respawn infinito no último checkpoint com HP restaurado, mantendo o contador de mortes para pontuação final).

---

## 3. Elementos do Cenário, Objetos e Inimigos

| Entidade | Categoria | Comportamento Técnico | Feedback Visual/Sonoro |
| :--- | :--- | :--- | :--- |
| **Chip Quântico** | Coletável | Flutua suavemente (tween senoidal). Ao colidir, incrementa contador da fase e é destruído. | Partículas ciano + som digital agudo. |
| **Painel / Sensor (`E`)** | Interativo | Exibe ícone flutuante `[E]` quando o jogador está no overlap. Ao pressionar `E`, emite evento ativando objetos com o mesmo `targetId`. | Luz muda de laranja/apagado para ciano + clique mecânico. |
| **Plataforma Energizada** | Plataforma Móvel | Move-se entre `(x, y)` inicial e `(x + moveX, y + moveY)` usando `Tweens` ou velocidade constante. Pode iniciar `active: true` ou aguardar ativação via `id`. Carrega o jogador consigo (ajuste de delta X). | Circuitos neon acendem quando energizada + zumbido elétrico leve. |
| **Tronco Deslizante** | Terreno Especial | Camada de tiles específica. Quando o jogador está sobre ela, reduz `drag.x` e `acceleration.x`. | Textura de madeira polida/úmida + partículas discretas ao frear. |
| **Laser de Contenção** | Perigo | Alterna entre ligado e desligado conforme `activeTime` e `inactiveTime` (ou permanece ligado até ser desativado por um Painel com `targetId`). Causa `-1 HP`. | Aviso de pré-disparo (`400 ms` piscando fino) antes de ativar o feixe letal. |
| **Espinhos Enferrujados** | Perigo Estático | Causa `-1 HP` e *knockback*. Hitbox ligeiramente menor que o sprite visual para ser justa. | Som metálico de impacto + screen shake leve. |
| **Poço de Lixo Cibernético** | Perigo Letal | Zona no fundo de abismos. Mata instantaneamente e retorna ao checkpoint. | Faíscas + efeito de estática. |
| **Drone Corrompido** *(Opcional)* | Inimigo Patrulha | Patrulha horizontalmente entre dois pontos (`patrolRange`). Contato causa `-1 HP`. | Olho vermelho neon + som de hélice/motor. |
| **Nó de Núcleo** | Objetivo Final | Verifica se `collectedChips >= requiredChips`. Se sim, ao pressionar `E` (ou encostar), conclui a fase. Se não, exibe alerta na UI informando quantos chips faltam. | Explosão de partículas verdes + purificação da iluminação. |

---

## 4. Configuração de Mapas (Tiled Map Editor)

Esta seção define o contrato obrigatório entre o **Tiled** e o **Phaser 3**. Todos os mapas devem ser salvos em `src/assets/maps/level_0X.json` usando formato **Orthogonal**, **CSV** ou **Base64 (uncompressed)** e **Tileset incorporado (Embed Tileset)** ou referenciado corretamente no preload.

### 4.1. Padrão de Camadas (Layers)
A ordem das camadas no Tiled (de baixo para cima) deve seguir exatamente esta nomenclatura:

1. **`bg_far`** *(Tile Layer / Image Layer)*: Fundo distante (floresta tecnológica em silhueta). Fator de scroll no Phaser: `0.2`.
2. **`bg_mid`** *(Tile Layer)*: Estruturas médias e cabos de fundo. Fator de scroll: `0.5`.
3. **`decor`** *(Tile Layer)*: Folhas, raízes, placas e tubos sem colisão.
4. **`ground`** *(Tile Layer — Colisão Sólida)*: Chão e paredes principais. Todos os tiles sólidos devem possuir a Custom Property `collides: true` no Tileset.
5. **`slippery`** *(Tile Layer — Colisão Especial)*: Troncos deslizantes. Tiles possuem `collides: true` e `slippery: true`.
6. **`oneway`** *(Tile Layer — Opcional)*: Plataformas atravessáveis por baixo (colisão apenas no topo: `checkCollision.up = true`, demais `false`).
7. **`hazards`** *(Tile Layer)*: Espinhos estáticos. Tiles possuem `damage: 1`.
8. **`objects`** *(Object Layer)*: Camada única (ou separada em `spawns`, `interactables`, `collectibles`) contendo todas as instâncias dinâmicas.

### 4.2. Contrato de Objetos e Custom Properties no Tiled
Ao criar retângulos ou pontos na camada `objects` do Tiled, utilizar o campo **`Type` (ou `Class`)** e as seguintes **Custom Properties**:

| `Class / Type` no Tiled | Propriedades Customizadas (Chave : Tipo : Padrão) | Descrição |
| :--- | :--- | :--- |
| `PlayerSpawn` | *(nenhuma)* | Ponto inicial `(x, y)` de Arbo-01 na fase. |
| `Checkpoint` | `id` (string) | Ponto de salvamento intermediário. |
| `Chip` | `value` (int: `1`) | Chip Quântico coletável. |
| `Panel` | `targetId` (string), `oneShot` (bool: `true`) | Painel ativável com `E`. Aciona plataformas ou desliga lasers com o mesmo `id`. |
| `MovingPlatform` | `id` (string), `active` (bool: `true`), `moveX` (int: `0`), `moveY` (int: `0`), `duration` (int: `2000`) | Plataforma que se desloca `(moveX, moveY)` pixels em `duration` ms e retorna. |
| `Laser` | `id` (string), `orientation` (string: `"vertical"` \| `"horizontal"`), `activeTime` (int: `2000`), `inactiveTime` (int: `2000`), `alwaysOn` (bool: `false`) | Feixe de laser. Se `id` for acionado por um `Panel`, o laser é desativado permanentemente. |
| `KillZone` | *(usar largura/altura do retângulo)* | Área invisível de morte instantânea (poços/abismos). |
| `Drone` | `patrolDistance` (int: `160`), `speed` (int: `80`) | Inimigo patrulheiro horizontal. |
| `CoreNode` | `requiredChips` (int: `3`), `nextLevel` (string: `"level_02"`) | Objetivo final da fase. |

### 4.3. Estrutura de Progressão Sugerida (3 Fases para o Protótipo)
* **Fase 1 — Setor Raiz (`level_01.json`):** Introduz movimentação, pulo variável, coleta de 3 Chips Quânticos, 1 Painel que ativa uma Plataforma Energizada e o Nó de Núcleo. Sem inimigos; poucos espinhos.
* **Fase 2 — Setor Tronco (`level_02.json`):** Introduz Troncos Deslizantes, Lasers intermitentes, Checkpoints e puzzles simples onde 1 Painel desliga um Laser bloqueando um Chip. (5 Chips).
* **Fase 3 — Setor Núcleo (`level_03.json`):** Combina plataformas móveis encadeadas, troncos deslizantes com saltos precisos, lasers e Drones Corrompidos. (7 Chips).

---

## 5. Arquitetura Técnica (Phaser 3 + TypeScript + Vite)

### 5.1. Estrutura de Pastas Expandida
```text
bioligne/
├── public/
│   └── assets/
│       ├── audio/
│       │   ├── bgm/             # bgm_menu.mp3, bgm_forest.mp3
│       │   └── sfx/             # jump.wav, chip.wav, hurt.wav, switch.wav, dash.wav
│       ├── images/
│       │   ├── sprites/         # arbo01.png, chips.png, objects.png, drone.png
│       │   ├── tilesets/        # wood_tech_tileset.png
│       │   ├── backgrounds/     # bg_far.png, bg_mid.png
│       │   └── ui/              # hud_icons.png, key_e.png
│       └── maps/
│           ├── level_01.json
│           ├── level_02.json
│           └── level_03.json
├── src/
│   ├── config/
│   │   ├── gameConfig.ts        # Phaser.Types.Core.GameConfig
│   │   ├── physicsConfig.ts     # Constantes de movimentação, coyote time, etc.
│   │   └── levelsConfig.ts      # Metadados das fases (título, chave do mapa, música)
│   ├── core/
│   │   ├── EventBus.ts          # Instância global Phaser.Events.EventEmitter
│   │   └── SaveManager.ts       # Persistência em localStorage (progresso, volume, tempo)
│   ├── entities/
│   │   ├── Player.ts            # Lógica do Arbo-01 + State Machine
│   │   ├── Collectible.ts       # Chips Quânticos
│   │   ├── MovingPlatform.ts    # Plataformas energizadas
│   │   ├── InteractivePanel.ts  # Sensores acionáveis por 'E'
│   │   ├── LaserHazard.ts       # Lasers com ciclo e pré-aviso
│   │   ├── Checkpoint.ts        # Totens de fibra
│   │   ├── CoreNode.ts          # Objetivo final da fase
│   │   └── DroneEnemy.ts        # Inimigo patrulheiro (opcional)
│   ├── systems/
│   │   ├── LevelLoader.ts       # Parser do Tiled JSON -> instancia camadas e entidades
│   │   └── AudioManager.ts      # Controle de BGM, SFX e mute global
│   ├── scenes/
│   │   ├── BootScene.ts         # Setup mínimo e barra de loading
│   │   ├── PreloadScene.ts      # Carregamento de todos os sprites, mapas e áudios
│   │   ├── MenuScene.ts         # Tela inicial, seleção de fase e controles
│   │   ├── GameScene.ts         # Loop principal de gameplay
│   │   ├── UIScene.ts           # HUD rodando em paralelo (scene.launch('UIScene'))
│   │   ├── PauseScene.ts        # Overlay de pausa e volume
│   │   └── EndScene.ts          # Tela de Vitória da Fase / Game Over / Créditos
│   ├── types/
│   │   └── tiled.d.ts           # Interfaces TypeScript para propriedades do Tiled
│   └── main.ts                  # Entry point
├── index.html
├── package.json
└── tsconfig.json
```

### 5.2. Comunicação Desacoplada (`EventBus` e `UIScene`)
Para evitar misturar código de interface com a física do jogo, a `UIScene` deve rodar **em paralelo** com a `GameScene` usando `this.scene.launch('UIScene')`. A comunicação ocorre exclusivamente via `EventBus`:

* `player:healthChanged` -> `{ current: number, max: number }`
* `level:chipCollected` -> `{ collected: number, required: number }`
* `level:mechanismActivated` -> `{ targetId: string }` (escutado por `MovingPlatform` e `LaserHazard`)
* `level:checkpointReached` -> `{ x: number, y: number }`
* `ui:showToast` -> `{ message: string, color?: string }` (ex: *"Faltam 2 Chips Quânticos para ativar o Núcleo!"*)
* `level:completed` -> `{ levelKey: string, timeMs: number, deaths: number }`

### 5.3. Persistência (`SaveManager.ts`)
Armazenar no `localStorage` sob a chave `bioligne_save_v1`:
```json
{
  "unlockedLevels": ["level_01"],
  "bestTimes": { "level_01": 45200 },
  "settings": { "bgmVolume": 0.5, "sfxVolume": 0.7, "muted": false }
}
```

---

## 6. UI/UX, Feedback Visual e Áudio

### 6.1. Fluxo de Telas
`BootScene` $\rightarrow$ `PreloadScene` (com barra de progresso) $\rightarrow$ `MenuScene` (Jogar / Selecionar Setor / Controles) $\rightarrow$ `GameScene` + `UIScene` $\rightarrow$ `EndScene` (Resumo de tempo, chips, mortes e botão "Próximo Setor").

### 6.2. Elementos da HUD (`UIScene`)
* **Canto Superior Esquerdo:** 3 barras/células de integridade (HP) + ícone de recarga do Dash.
* **Canto Superior Central:** Nome do setor atual e cronômetro (`MM:SS`).
* **Canto Superior Direito:** Ícone do Chip Quântico com contador `X / Y` + botão rápido de Mute/Pausa.
* **Prompts Contextuais no Mundo:** Pequena placa flutuante `[E]` sobre painéis e sobre o Nó de Núcleo quando o jogador entra no raio de interação.

### 6.3. Polimento Visual (*Juice*)
* **Partículas:** Poeira de madeira ao aterrissar; faíscas ciano ao coletar chip ou usar dash; folhas/energia verde ao ativar checkpoint ou núcleo.
* **Camera Effects:** `cameras.main.shake(120, 0.006)` ao sofrer dano; `fadeIn(300)` / `fadeOut(300)` nas transições de fase.
* **Hitstop:** Congelamento curtíssimo (`40 ms`) no impacto de dano para aumentar a sensação de peso.

### 6.4. Especificação de Animações do Jogador (`arbo01.png`)
Spritesheet sugerida em grid `32x48` px:
* `idle`: 4 frames (6 FPS, loop) — núcleo pulsando levemente.
* `run`: 6 frames (12 FPS, loop) — corrida mecânica/orgânica.
* `jump`: 2 frames (8 FPS) — impulso vertical.
* `fall`: 2 frames (8 FPS) — queda com braços erguidos.
* `dash`: 2 frames (12 FPS) — corpo inclinado com brilho ciano.
* `hurt`: 2 frames (10 FPS) — recuo com faíscas.

---

## 7. Roteiro de Desenvolvimento (Sprints para o Argon)

### Sprint 1: Fundação e Movimentação (*Vertical Slice Técnico*)
* [ ] Inicializar projeto Vite + TypeScript + Phaser 3.
* [ ] Configurar `gameConfig.ts` (`960x540`, `pixelArt: true`, Arcade Physics).
* [ ] Implementar `Player.ts` com sprites placeholder (retângulos coloridos/shapes), movimentação básica, pulo variável, Coyote Time e Jump Buffering.
* [ ] Criar mapa de teste simples no Tiled com camadas `ground` e `slippery` e validar colisão e atrito reduzido.
* **Critério de Aceite:** Arbo-01 se move, pula com responsividade e desliza nos troncos em um mapa carregado via JSON do Tiled.

### Sprint 2: Parser de Mapas e Entidades Interativas
* [ ] Implementar `EventBus.ts` e `LevelLoader.ts` lendo a camada `objects` do Tiled.
* [ ] Implementar `Collectible.ts` (Chips), `InteractivePanel.ts` (tecla `E`), `MovingPlatform.ts` e `CoreNode.ts`.
* [ ] Implementar `LaserHazard.ts`, espinhos, `KillZone`, `Checkpoint.ts` e sistema de HP/Respawn.
* **Critério de Aceite:** É possível jogar do `PlayerSpawn` até o `CoreNode`, ativando plataformas via painel, coletando chips e morrendo/renascendo corretamente.

### Sprint 3: Cenas, HUD e Level Design Completo
* [ ] Criar `UIScene.ts` conectada ao `EventBus`, `MenuScene.ts`, `PauseScene.ts` e `EndScene.ts`.
* [ ] Implementar `SaveManager.ts` para desbloqueio de fases.
* [ ] Construir as 3 fases completas no Tiled (`level_01.json`, `level_02.json`, `level_03.json`).
* **Critério de Aceite:** Ciclo completo de jogo (Menu $\rightarrow$ 3 Fases $\rightarrow$ Tela Final) funcionando sem erros no console.

### Sprint 4: Arte, Áudio e Polimento (*Juice*)
* [ ] Substituir placeholders por spritesheets definitivos, tilesets de madeira/neon e fundos com parallax.
* [ ] Integrar `AudioManager.ts` com BGM e efeitos sonoros.
* [ ] Adicionar partículas, *screen shake*, transições de fade e revisão final de balanceamento/bugs.
* **Critério de Aceite:** Build de produção (`npm run build`) gerada sem warnings críticos e testada em navegador desktop.