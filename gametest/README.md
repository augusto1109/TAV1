# 🎮 GameTest (TAV1) — Plataforma 2D & Metroidvania

Projeto de jogo de plataforma 2D no estilo **Metroidvania** desenvolvido para a disciplina de **TAV1**, combinando estética retrô em Pixel Art, movimentação fluida, mecânicas progressivas e arquitetura moderna com **Phaser 3** e **Vite**.

---

## 🛠️ Tecnologias Utilizadas

- **Engine de Jogo**: [Phaser 3](https://phaser.io/) (`^4.2.1` / Phaser 3 Core)
- **Bundler & Dev Server**: [Vite](https://vitejs.dev/) (`^8.3.0`)
- **Linguagem**: JavaScript (ES6 Modules & Classes)
- **Editor de Mapas**: [Tiled Map Editor](https://www.mapeditor.org/) (JSON / `.tmj`)
- **Física**: Arcade Physics Engine
- **Renderização**: WebGL / Canvas com escalonamento nítido (`pixelArt: true`)

---

## 🕹️ Controles do Jogo

| Tecla / Comando | Ação | Descrição |
|---|---|---|
| **`←` / `→` (Setas)** | Movimentação Lateral | Move o personagem para a esquerda ou direita |
| **`↑` (Seta Cima)** | Pular / Subir Escada | Salto vertical ou sobe enquanto estiver em contato com escadas |
| **`↑` (No Ar)** | Pulo Duplo | Executa um segundo impulso aéreo *(após coletar o upgrade)* |
| **`↓` (Seta Baixo)** | Descer Escada | Desce enquanto estiver em contato com escadas |
| **`E`** | Interagir | Lê placas de sinalização quando estiver próximo à zona de interação |
| **`D`** | Teste de Dano | Dispara evento de perda de vida para validação do HUD/UI |

---

## 🚀 Principais Mecânicas & Funcionalidades

### 1. Física e Movimentação Plataforma Refinada
- **Gravidade Responsiva (`1200`)**: Ajustada para evitar flutuação excessiva, conferindo peso natural e precisão aos saltos.
- **Hitbox Otimizada**: Bounding box calibrada (`14x26px` com offset `(9, 6)`) para eliminar contato com espaços vazios transparentes da sprite de 32x32.
- **Máquina de Estados de Animação**: Transições orgânicas entre `idle`, `run`, `jump`, `fall` e `doublejump`.

### 2. Progressão de Habilidades (Metroidvania)
- **Desbloqueio de Pulo Duplo**: Coleta de item tecnológico que concede a flag de pulo duplo com efeito de iluminação (*tint cyan*), abrindo acesso a novas áreas do mapa.

### 3. Cenários Ricos & Tiled Map Editor
- **Camadas de Terreno e Escadas**: Separação física de camadas (`Camada de Blocos 1` e `Camada de Escadas`).
- **Plataformas Semissólidas (One-Way)**: Plataformas com a propriedade `flutuante: true`, permitindo que o jogador salte por baixo e aterrisse no topo (`collideUp: true`).
- **Escadas com Supressão de Gravidade**: Detecção em tempo real via coordenadas mundiais (`getTileAtWorldXY`), desativando o vetor de gravidade durante a escalada.
- **Zonas de Gatilho de Placas**: Leitura de objetos de ponto da camada `Camada de Placas` no Tiled, instanciando zonas invisíveis com mensagens dinâmicas e cancelamento de timers concorrentes.

### 4. Câmera Adaptativa & Widescreen HD
- **Resolução Nativa**: 1280x720 (16:9).
- **Centralização Dinâmica**: Caso a fase seja menor que a janela de visualização, o jogo calcula offsets matemáticos automáticos e centraliza a área jogável com fundo contido e bordas cinematográficas escuras (`#1a1a1a`).

### 5. Arquitetura Modular de UI/UX
- **HUD Desacoplado (`UIScene`)**: Interface do usuário renderizada em cena paralela e sobreposta, mantendo a barra de vida (`character_panel`) e a barra de ações (`action_panel`) fixas na tela, imunes à rolagem de câmera.
- **Comunicação por Eventos**: Troca de dados entre a física do jogo e a interface através de emissores de eventos (`events.emit('tomou_dano')`).
- **Menu Inicial Interativo (`MenuScene`)**: Botões com spritesheets reativos aos estados de ponteiro (`pointerover`, `pointerout`, `pointerdown`).

---

## 📁 Estrutura do Projeto

```
gametest/
├── public/
│   └── assets/
│       ├── backgrounds/          # Imagens de fundo e parallax
│       ├── characters/           # Spritesheets do jogador e NPCs
│       │   └── player/
│       ├── maps/                 # Mapas exportados do Tiled (.tmj)
│       ├── objects/              # Moedas, escadas, placas e itens
│       ├── tiles/                # Tilesets de terreno e colisão
│       └── UI/                   # Elementos de interface (botões, painéis, ícones)
│           └── uiAssets/
├── src/
│   ├── entities/                 # Classes de entidades (Player, Inimigos)
│   │   └── Player.js
│   ├── scenes/                   # Cenas do jogo (Arquitetura Phaser)
│   │   ├── MenuScene.js          # Menu principal interativo
│   │   ├── PlayScene.js          # Cena central com física, mapa e câmera
│   │   └── UIScene.js            # HUD, barra de vida e inventário rápido
│   └── main.js                   # Configuração e inicialização do Phaser
├── index.html                    # Ponto de montagem do Canvas WebGL
├── package.json                  # Dependências e scripts npm
├── README.md                     # Visão geral e manual do projeto
└── SKILLS_APRENDIDAS.md          # Consolidação técnica de aprendizados e padrões
```

---

## 📦 Como Instalar e Executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 18 ou superior)
- Gerenciador de pacotes `npm`

### Instalação
Clone ou acesse a pasta do projeto e instale as dependências:
```bash
npm install
```

### Executar em Modo de Desenvolvimento
Inicie o servidor Vite local:
```bash
npm run dev
```
O terminal exibirá a URL local (geralmente `http://localhost:5173`). Abra o endereço no navegador.

### Gerar Build para Produção
Para compilar e minificar os assets para publicação:
```bash
npm run build
```
Os arquivos otimizados serão gerados no diretório `dist/`.

---

## 🗺️ Diretrizes para Level Design no Tiled

Ao criar novas fases no Tiled Map Editor, certifique-se de seguir as regras do motor:

1. **Embedded Tilesets**: Sempre marque a opção de **embutir tilesets** ao salvar o arquivo `.tmj`. O Phaser não carrega referências externas para arquivos `.tsx` / `.tsj`.
2. **Propriedades Customizadas dos Blocos**:
   - `solido: true` (Tipo: `bool`) — Blocos de chão e paredes padrão (colisão total).
   - `flutuante: true` (Tipo: `bool`) — Plataformas semissólidas (colisão apenas no topo).
   - `escada: true` (Tipo: `bool`) — Tiles que permitem subida vertical ao pressionar cima/baixo.
3. **Camada de Placas (`Object Layer`)**:
   - Crie uma camada de objetos chamada exatamente `Camada de Placas`.
   - Adicione objetos de ponto e atribua a propriedade personalizada `mensagem` (Tipo: `string`) com o texto a ser exibido.

---

## 📖 Documentação Técnica & Aprendizados

Para uma análise detalhada dos problemas de engenharia solucionados durante o desenvolvimento (resolução de conflitos de CSS, calibração física, otimização de renderização e boas práticas), consulte o documento complementar:
👉 **[SKILLS_APRENDIDAS.md](./SKILLS_APRENDIDAS.md)**
