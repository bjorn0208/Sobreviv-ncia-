# DEAD ZONE: SURVIVAL

Protótipo jogável 3D de sobrevivência pós-apocalíptica em mundo aberto, inspirado na atmosfera de *The Walking Dead*. Construído com **Three.js** (WebGL), câmera **top-down 3D isométrica** inclinada, ciclo dia/noite, loot, zumbis, NPCs e veículos.

> **Status:** protótipo vertical slice. O objetivo deste repositório é entregar uma base jogável e extensível para a visão completa descrita no GDD.

## Como executar

Como o projeto usa ES Modules, rode com um servidor local (não abra o `index.html` direto via `file://`).

```bash
cd dead-zone-survival
python -m http.server 8080
```

Depois abra no navegador: `http://localhost:8080`

No Termux, você também pode usar:

```bash
npx serve .
```

## Android

O protótipo foi adaptado para Android (mobile web/PWA):

- **Controles touch**: joystick esquerdo para mover, joystick direito para mirar, botões de atirar, interagir (`E`), veículo (`F`), inventário (`INV`) e corrida (`RUN`).
- **PWA**: inclui `manifest.webmanifest` e `sw.js` para instalação como app ("Adicionar à tela inicial") quando servido via HTTP/HTTPS.
- **Responsivo**: HUD e controles ajustados para telas menores/orientação paisagem.

### Jogar no Android (Termux + Chrome)

```bash
cd /data/data/com.termux/files/home/dead-zone-survival
python -m http.server 8080
```

1. Abra o Chrome no Android e acesse `http://localhost:8080`.
2. No menu do Chrome, toque em **"Adicionar à tela inicial"** / **"Instalar app"** para usar como PWA.
3. Para melhor experiência, use o celular em **modo paisagem**.

> Observação: um APK nativo completo exigiria empacotamento WebView/Capacitor + Android SDK. Este projeto já entrega a versão jogável para Android via navegador/PWA; se quiser, posso também gerar um projeto wrapper Android (Gradle/WebView) para compilar APK.

## Controles

### Teclado/Mouse (PC)
| Ação | Tecla |
|---|---|
| Mover | `WASD` |
| Mirar | Mouse |
| Atacar / Atirar | Clique esquerdo |
| Interagir / Saquear | `E` |
| Inventário | `I` |
| Entrar/Sair/Gerenciar veículo | `F` |
| Correr | `Shift` |
| Agachar (furtivo) | `Ctrl` |
| Pausar | `Esc` |

### Touch (Android)
| Ação | Controle |
|---|---|
| Mover | Joystick esquerdo |
| Mirar | Joystick direito |
| Atacar / Atirar | Botão `ATIRAR` |
| Interagir / Saquear | Botão `E` |
| Entrar/Sair/Gerenciar veículo | Botão `F` |
| Inventário | Botão `INV` |
| Correr | Botão `RUN` (toggle) |

## O que está implementado no protótipo

### Mundo e ambientação
- [x] Mapa 3D aberto dividido em regiões: **Cidade de Ashfall**, **Bairro Vila Norte**, **Bairro Lago Sul**, **Floresta Negra**, **Floresta do Oeste**, **Base Militar Echo**.
- [x] Regiões conectadas por estradas/rodovias.
- [x] Construções representativas: casas, mercado, delegacia, hospital, oficina, posto, bunker, armazém militar.
- [x] Atmosfera de abandono com paleta desgastada, neblina, sombras e iluminação dinâmica.
- [x] Ciclo de dia/noite com mudança de cor do céu, neblina e intensidade de luz.
- [x] Clima dinâmico simplificado: céu limpo, chuva, neblina, tempestade (com partículas de chuva).
- [ ] Interiores detalhados com salas navegáveis. *Atual: loot externo/contêineres representativos.*

### Sobrevivência
- [x] Barras de vida, fome, sede, energia e temperatura.
- [x] Decaimento de fome/sede/sono ao longo do tempo.
- [x] Dano por fome/sede zeradas, hipotermia/calor.
- [x] Corrida consome energia; agachar reduz ruído.
- [x] Estados simplificados: sangramento, infecção, fratura, molhado, higiene, exaustão.
- [x] Clima afeta temperatura/molhamento.
- [ ] Sono/descanso completo em cama, doenças avançadas, higiene detalhada, roupas rasgando. *Planejado.*

### Loot e saqueamento
- [x] Contêineres de loot por tipo de local (casa, mercado, delegacia, hospital, oficina, posto, bunker, rua).
- [x] Tabelas de loot com itens temáticos.
- [x] Interação com `E` para saquear.
- [x] Itens físicos/visuais representados como caixas no mundo.
- [ ] Loot em gavetas/armários/prateleiras dentro de interiores navegáveis. *Planejado.*
- [ ] Respawn/balanceamento avançado de loot por região e tempo. *Planejado.*

### Veículos
- [x] Veículos abandonados espalhados pelo mapa (sedan, caminhonete, viatura, ambulância, SUV).
- [x] Estados: funcional, sem gasolina, danificado, trancado.
- [x] Entrar/sair com `F`.
- [x] Consumo de combustível ao dirigir.
- [x] Abastecer com galão e reparar com peças mecânicas (fluxo simplificado).
- [ ] Sistema de chaves, pneus, bateria, porta-malas, dano por colisão detalhado. *Planejado.*
- [ ] Física veicular completa e modelo de danos visuais. *Planejado.*

### Zumbis
- [x] Tipos: comum, corredor, resistente (tank).
- [x] IA básica: vagar, perseguir, atacar.
- [x] Reação a ruído (tiros/veículo/corrida) por raio de alerta.
- [x] Combate corpo a corpo e com armas de fogo.
- [ ] Zumbis escondidos em construções, hordas migratórias, sentidos avançados. *Planejado.*

### Outros sobreviventes
- [x] NPCs sobreviventes com comportamento amigável/hostil.
- [x] Interação básica: troca, dica, hostilidade.
- [x] Hostis podem atacar o jogador e gerar ruído.
- [ ] Facções, acampamentos, missões, confiança, comércio completo, roubo. *Planejado.*

### Construção
- [ ] Sistema de construção de abrigo (barricadas, muros, hortas, geradores). *Planejado para próxima iteração.*

### Inventário
- [x] Inventário visual com lista de itens e detalhes.
- [x] Peso/capacidade da mochila.
- [x] Usar, equipar e descartar itens.
- [x] Slots de arma primária/secundária, roupa e mochila.
- [ ] Arrastar/soltar, empilhamento avançado, armazenamento em base, crafting. *Planejado.*

### Câmera e gráficos
- [x] Câmera 3D top-down inclinada (~45°), seguindo o jogador suavemente.
- [x] Iluminação dinâmica, sombras, neblina e ciclo dia/noite.
- [ ] Zoom de câmera, clima, pós-processamento, modelos/texture PBR realistas. *Planejado.*

### Jogabilidade
- [x] Exploração em mapa aberto por regiões.
- [x] Combate corpo a corpo e armas de fogo.
- [x] Furtividade básica (agachar reduz ruído).
- [x] Fome/sede/energia/temperatura/condições.
- [x] Veículos básicos.
- [x] Eventos aleatórios simplificados (rádio/horda/comboio/sobreviventes).
- [x] Missão inicial e progressão básica.
- [x] Habilidades do jogador (estrutura base).
- [x] Salvamento/carregamento local (localStorage).
- [x] Nevoeiro de exploração no minimapa (fog-of-war simplificado).
- [ ] Missões completas, árvore de habilidades profunda, crafting avançado, base building. *Planejado.*

### Interface
- [x] HUD: vida, fome, sede, energia.
- [x] Indicador de arma, munição, ruído e veículo.
- [x] Mini mapa.
- [x] Inventário.
- [x] Prompt de interação.
- [x] Notificações.

## Arquitetura do código

```text
dead-zone-survival/
├── index.html        # Estrutura da página, HUD, inventário, menus
├── css/
│   └── style.css     # Visual da UI/HUD
├── js/
│   └── main.js       # Loop do jogo, mundo, entidades, IA, inventário, combate
└── README.md
```

### Principais classes em `js/main.js`
- `Input`: teclado/mouse.
- `UI`: HUD, inventário, notificações, prompts.
- `World`: terreno, prédios, props, veículos, contêineres de loot, colisões.
- `Player`: stats, movimento, combate, inventário, ruído, uso de veículos.
- `Zombie`: variantes, IA de patrulha/perseguição/ataque, reação a som.
- `NPC`: sobreviventes amigáveis/hostis e interação básica.
- `Game`: orquestração, ciclo dia/noite, spawn, câmera, minimapa, loop principal.

## Roadmap recomendado

1. **Mundo**: chunking/streaming, interiores, pontos de interesse, clima.
2. **Sobrevivência**: sono, ferimentos, doenças, crafting, peso realista.
3. **Combate**: balística, recuo, stealth real, animações, hit feedback.
4. **IA**: hordas, pathfinding (navmesh), NPCs com rotinas e facções.
5. **Veículos**: física, dano, manutenção detalhada, inventário do porta-malas.
6. **Base building**: placement grid, recursos, defesa, upgrades.
7. **Conteúdo**: missões, narrativa, eventos dinâmicos, áudio.
8. **Tech**: migrar para motor dedicado (Unreal/Godot/Unity) para gráficos realistas e mundo grande.

## Observações

- Este protótipo usa geometrias primitivas para rodar facilmente no navegador. Para visual realista AAA, o próximo passo natural é migrar para um motor 3D com assets PBR, animações, navmesh e pipeline de iluminação avançada.
- O balanceamento (spawn, dano, loot) é inicial e deve ser ajustado por playtests.