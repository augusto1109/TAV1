# Roteiro de Apresentação Acadêmica & Guia do Código — TecWood (*Wooden-Core*)

Este documento foi preparado para guiar sua apresentação acadêmica (TAV1), contendo:
1. **Roteiro de Fala e Demonstração ao Vivo (5 a 10 minutos)**
2. **Explicação Técnica Arquivo por Arquivo (`.ts`)**
3. **Perguntas Clássicas de Professores/Banca (com Respostas Técnicas Prontas)**

---

## Parte 1: Roteiro de Apresentação (Passo a Passo)

### 1. Introdução (1 a 2 minutos)
- **O que dizer:** *"Apresento o **TecWood (Wooden-Core)**, um jogo de plataforma 2D de ação e puzzle desenvolvido em **TypeScript**, utilizando o motor **Phaser 3 (Arcade Physics)**, empacotado com **Vite** e com mapas baseados no padrão JSON do **Tiled Map Editor**."*
- **Conceito e Direção de Arte:** *"O jogador controla o **Arbo-01**, um autômato de carvalho ancestral com núcleo de fibra óptica que precisa purificar 9 setores corrompidos da floresta sintetizada. O jogo trabalha uma progressão estruturada em 3 Atos (9 fases), onde a cada 3 setores o jogador desbloqueia um novo upgrade mecânico: **Dash Quântico** na Fase 3, **Pulo Duplo** na Fase 6 e **Wall-Jump + Turbo-Core** na Fase 9."*

### 2. Demonstração ao Vivo no Navegador (3 a 4 minutos)
1. **Menu Estruturado:** Mostre a tela inicial, entre em **Ajuda & Controles**, depois em **Modelos do Autômato (Skins)** e troque entre as 4 variantes de madeira (`Carvalho`, `Sequoia`, `Salgueiro`, `Ébano`).
2. **Setor 01 (Fundamentos e Puzzle):** Mostre o pulo variável, colete os Chips Quânticos, acione o **Painel `[E]`** para ligar a **Plataforma Energizada** e purifique o **Nó de Núcleo**, destacando a tela de resumo com **Medalha de Ranking (`S / A / B / C`)**.
3. **Setor 02 ou 03 (Inércia e 1º Upgrade):** Mostre os **Troncos Deslizantes** (redução de atrito `drag.x`), o pré-aviso de `400 ms` dos **Lasers** e a coleta da cápsula do **Dash Quântico (`[Q]`)** na Fase 3.
4. **Setor 04, 06 ou 09 (Novas Mecânicas):** Use o botão de *Desbloqueio de Avaliador* nas Opções para mostrar rapidamente os **Trampolins**, **Caixas Destrutíveis** (que só quebram ao pular em cima), **Serras de Patrulha**, **Plataformas que Caem** e a escalada de parede (**Wall-Jump**) na Fase 9.

---

## Parte 2: Explicação do Código — Arquivo por Arquivo (`.ts`)

Abaixo está o mapa de todos os **25 arquivos TypeScript** da pasta `src/`, organizados por camada arquitetural para quando o professor pedir para abrir o código:

### 1. Ponto de Entrada (`src/main.ts`)
- **`src/main.ts`:**
  - Inicializa a instância principal `new Phaser.Game(gameConfig)` quando o DOM carrega.
  - **Destaque Técnico:** Sobrescreve o método `Phaser.GameObjects.Text.prototype.updateText` para forçar resolução `2x` (HiDPI) e filtro `LINEAR` exclusivamente nas texturas de texto, mantendo o filtro `NEAREST` (`pixelArt: true`) apenas nos sprites e tilesets. Isso garante textos nítidos em alta definição sem borrar a pixel art.

### 2. Camada de Configuração (`src/config/`)
Separa todas as constantes numéricas e metadados da lógica de jogo (*Data-Driven Design*):
- **`src/config/gameConfig.ts`:** Define a resolução base `960x540` (`16:9`, múltiplo de tiles `32x32`), `Phaser.Scale.FIT` com centralização automática, `pixelArt: true`, `roundPixels: true` (evita *tile bleeding* entre blocos do mapa), motor `arcade` com gravidade vertical e a lista ordenada das 7 cenas do jogo.
- **`src/config/physicsConfig.ts`:** Centraliza todos os parâmetros de física e *Game Feel*: gravidade (`1200 px/s²`), velocidade máxima (`175 px/s`), aceleração e atrito no chão normal (`1100` / `1400`) vs. tronco deslizante (`450` / `110`), velocidades de pulo (`-520`), trampolim (`-760`), tempos de *Coyote Time* (`100 ms`), *Jump Buffering* (`120 ms`), *Dash Quântico* (`550 px/s` por `150 ms`), *Wall-Slide* e *i-frames* (`1500 ms`).
- **`src/config/levelsConfig.ts`:** Catálogo dos **9 Setores (`level_01` a `level_09`)** divididos em 3 Atos, contendo título, quantidade de chips exigidos, próxima fase, cores de parallax, qual upgrade é desbloqueado naquela fase e os tempos-meta para cálculo da nota final (`calculateLevelRank`: Rank `S`, `A`, `B` ou `C`). Também define os metadados das **4 Skins do Arbo-01**.

### 3. Camada de Núcleo e Tipagens (`src/core/` e `src/types/`)
Garante desacoplamento e persistência de dados:
- **`src/core/EventBus.ts`:** Implementa o padrão de projeto **Observer / Publish-Subscribe** usando uma instância global de `Phaser.Events.EventEmitter`. A `GameScene` (física) e a `UIScene` (interface HUD) não se conhecem diretamente; elas se comunicam emitindo e escutando eventos tipados (`player:healthChanged`, `level:chipCollected`, `level:mechanismActivated`).
- **`src/core/SaveManager.ts`:** Gerencia a persistência no `localStorage` do navegador (`bioligne_save_v1`). Salva fases desbloqueadas, melhores tempos, melhor Rank (`S/A/B/C`) por fase, upgrades conquistados, modelo de skin escolhido e estado de áudio (mudo/volume).
- **`src/types/tiled.d.ts`:** Define interfaces TypeScript para ler o JSON exportado pelo editor **Tiled** e a função utilitária genérica `getTiledProp<T>(obj, key, defaultValue)` que extrai propriedades customizadas com segurança de tipos.

### 4. Camada de Sistemas (`src/systems/`)
Serviços transversais de carregamento de nível e síntese de áudio:
- **`src/systems/LevelLoader.ts`:** Implementa o padrão **Factory / Builder** para construir qualquer fase a partir do seu arquivo `.json` do Tiled. Instancia as camadas de tiles (`decor`, `ground`, `slippery`, `oneway`, `hazards`) e percorre a camada `objects` instanciando automaticamente todas as entidades da fase.
- **`src/systems/AudioManager.ts`:** Sintetizador sonoro procedural construído diretamente sobre a **Web Audio API** nativa do navegador (`AudioContext`, `OscillatorNode`, `GainNode`), gerando todos os efeitos sonoros e música ambiente em tempo real sem arquivos externos pesados.

### 5. Camada de Entidades (`src/entities/`)
Classes orientadas a objetos que herdam dos objetos físicos do Phaser:
- **`src/entities/Player.ts`:** Classe principal do **Arbo-01**, regida por uma **Máquina de Estados Finita (`PlayerState`)** com 10 estados (`IDLE`, `RUN`, `JUMP`, `DOUBLE_JUMP`, `FALL`, `WALL_SLIDE`, `DASH`, `INTERACT`, `HURT`, `DEAD`). Implementa *Coyote Time*, *Jump Buffering*, *Pulo Variável*, *Dash Quântico* (`Q`) com rastro fantasma, *Pulo Duplo*, *Wall-Jump*, *knockback* e *i-frames*.
- **`src/entities/UpgradeModule.ts`:** Cápsula de upgrade presente nas Fases 3 (`dash`), 6 (`double_jump`) e 9 (`wall_jump`).
- **`src/entities/Collectible.ts`:** Chip Quântico coletável com animação senoidal e partículas.
- **`src/entities/InteractivePanel.ts`:** Painel acionável com `[E]` que dispara `level:mechanismActivated` para o `targetId` correspondente.
- **`src/entities/MovingPlatform.ts`:** Plataforma móvel que calcula `(deltaX, deltaY)` a cada frame para transportar o jogador junto consigo.
- **`src/entities/LaserHazard.ts`:** Laser com ciclo temporizado (`INACTIVE` -> `WARNING` de 400ms -> `ACTIVE`) e desativação permanente via painel.
- **`src/entities/Trampoline.ts`:** Impulsor vertical (`-760 px/s`) que reseta o Pulo Duplo do jogador.
- **`src/entities/SawDrone.ts`:** Serra circular de patrulha que desenha seu próprio trilho guia no mapa.
- **`src/entities/FallingPlatform.ts`:** Plataforma instável (`IDLE` -> `SHAKING` 520ms -> `FALLING` -> `RESPAWNING` 2000ms).
- **`src/entities/BreakableBox.ts`:** Caixa de madeira `48x48 px` que bloqueia passagem lateral e só quebra quando os pés do jogador pousam em sua face superior.
- **`src/entities/Checkpoint.ts`:** Totem de salvamento que atualiza o ponto de respawn e restaura `+1 HP`.
- **`src/entities/CoreNode.ts`:** Altar do Nó de Núcleo final que valida os chips coletados e conclui o setor.

### 6. Camada de Cenas (`src/scenes/`)
- **`src/scenes/BootScene.ts`:** Setup inicial e transição para o Preload.
- **`src/scenes/PreloadScene.ts`:** Carregamento de todos os assets, mapas JSON e registro das animações globais.
- **`src/scenes/MenuScene.ts`:** Menu estruturado em 5 telas (`HOME`, `LEVELS` por Ato, `HELP`, `SKINS` e `SETTINGS`).
- **`src/scenes/GameScene.ts`:** Loop principal de gameplay, parallax florestal, Vagalumes Quânticos, colisões do Arcade Physics, câmera e *hitstop*.
- **`src/scenes/UIScene.ts`:** HUD paralela conectada via `EventBus` (HP, barra de recarga do Dash, cronômetro, chips e Toasts).
- **`src/scenes/PauseScene.ts`:** Overlay modal de pausa.
- **`src/scenes/EndScene.ts`:** Tela de resumo da fase com cálculo e exibição da medalha de Ranking (`S`, `A`, `B`, `C`).

---

## Parte 3: Possíveis Perguntas dos Professores (e Como Responder)

1. **"Como a interface (HUD) conversa com o jogo sem criar acoplamento forte?"**
   - *Resposta:* Usamos duas cenas rodando em paralelo (`GameScene` e `UIScene`) que se comunicam exclusivamente pelo padrão **Observer / EventBus** (`src/core/EventBus.ts`). A física não conhece a UI; ela apenas emite eventos como `player:healthChanged` e `level:chipCollected`.
2. **"Como funciona a ativação de uma plataforma ou desativação de um laser quando o jogador aperta `[E]` em um painel?"**
   - *Resposta:* No JSON do mapa, o `Panel` possui um `targetId` e a `MovingPlatform` ou `LaserHazard` possui um `id`. Ao pressionar `[E]`, o painel emite `level:mechanismActivated` no `EventBus` com esse `targetId`, e todos os mecanismos com aquele `id` reagem automaticamente.
3. **"Como vocês controlam os estados e animações do personagem sem dezenas de `if/else` conflitantes?"**
   - *Resposta:* Com uma **Máquina de Estados Finita (`enum PlayerState`)** em `Player.ts` contendo 10 estados (`IDLE`, `RUN`, `JUMP`, `DOUBLE_JUMP`, `FALL`, `WALL_SLIDE`, `DASH`, `INTERACT`, `HURT`, `DEAD`).
4. **"Como funciona o efeito de escorregão nos Troncos Deslizantes?"**
   - *Resposta:* Reduzindo dinamicamente o atrito horizontal (`drag.x` cai de `1400` para `110 px/s²`) e a aceleração (`1100` para `450 px/s²`) quando o `collider` detecta contato com a camada `slippery`, gerando conservação de momento (inércia).
5. **"Por que o jogador acompanha a plataforma móvel em vez de ela escorregar por baixo dele?"**
   - *Resposta:* A `MovingPlatform` calcula seu deslocamento `(deltaX, deltaY)` a cada frame e, quando o jogador está apoiado sobre ela, transfere esse delta diretamente para a posição do jogador no início do `preUpdate`.
6. **"O que são Coyote Time, Jump Buffering e Pulo Variável?"**
   - *Resposta:* Técnicas de *Game Feel*: *Coyote Time* (`100 ms`) permite pular logo após sair da borda; *Jump Buffering* (`120 ms`) memoriza o clique de pulo momentos antes de tocar o chão; e *Pulo Variável* reduz a velocidade vertical de subida se o botão for solto cedo.
7. **"Como a Caixa Destrutível sabe que o jogador pulou em cima dela e não bateu de lado?"**
   - *Resposta:* Validando na colisão AABB se `boxBody.touching.up` é verdadeiro e se a base dos pés do jogador (`pBody.bottom`) está alinhada com o topo da caixa (`boxBody.top`).
8. **"Se eu quiser adicionar uma Fase 10, o que preciso mudar no código?"**
   - *Resposta:* A arquitetura é *Data-Driven*. O `LevelLoader.ts` lê qualquer JSON do Tiled que siga o contrato de camadas. Basta criar `level_10.json` e adicioná-lo no catálogo `levelsConfig.ts`, sem mexer na `GameScene`.
9. **"Como os efeitos sonoros funcionam sem arquivos `.mp3` ou `.wav`?"**
   - *Resposta:* Usamos síntese procedural em tempo real com a **Web Audio API** nativa do navegador (`AudioContext`, osciladores e envelopes de ganho/frequência) no `AudioManager.ts`.
10. **"Como foi pensada a progressão de dificuldade das 9 fases?"**
    - *Resposta:* Seguimos o conceito de *Scaffolding* em 3 Atos: a cada 3 fases o jogador domina um conjunto de obstáculos e recebe um novo upgrade de movimentação (Fase 3: Dash $\rightarrow$ Fase 6: Pulo Duplo $\rightarrow$ Fase 9: Wall-Jump), que passa a ser exigido no Ato seguinte.
