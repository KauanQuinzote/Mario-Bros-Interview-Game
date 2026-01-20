import map  from "./collisionMap";
import { CardSystem } from "./cardSystem";
import { FlagSystem } from "./flagSystem";
import { AudioSystem } from "./audioSystem";

// Configuração do canvas
const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

// Sistema de Cards
const cardSystem = new CardSystem();

// Sistema de Áudio
const audioSystem = new AudioSystem();

// Sistema de Bandeira (com callback para tocar música de conclusão)
const flagSystem = new FlagSystem(() => {
    audioSystem.playLevelComplete();
});

// Tamanho do canvas
canvas.width = 800;
canvas.height = 450;

// Carregar imagem do cenário
const scenarioImage = new Image();
scenarioImage.src = '/assets/scenario.png';

// Sistema de animação do Kauan
const animation = {
    frames: [] as HTMLImageElement[],
    currentFrame: 0,
    frameCounter: 0,
    frameDelay: 8, // Atualiza a cada 8 frames (ajuste para velocidade)
    loaded: false
};

// Carregar animação do Piskel
fetch('/assets/kauan.piskel')
    .then(response => response.json())
    .then(data => {
        const layer = JSON.parse(data.piskel.layers[0]);
        const base64PNG = layer.chunks[0].base64PNG;
        
        // Criar uma imagem temporária com todos os frames
        const spriteSheet = new Image();
        spriteSheet.onload = () => {
            const frameCount = layer.frameCount;
            const frameWidth = data.piskel.width;
            const frameHeight = data.piskel.height;
            
            // Extrair cada frame
            for (let i = 0; i < frameCount; i++) {
                const canvas = document.createElement('canvas');
                canvas.width = frameWidth;
                canvas.height = frameHeight;
                const ctx = canvas.getContext('2d')!;
                
                ctx.drawImage(
                    spriteSheet,
                    i * frameWidth, 0,
                    frameWidth, frameHeight,
                    0, 0,
                    frameWidth, frameHeight
                );
                
                const frameImage = new Image();
                frameImage.src = canvas.toDataURL();
                animation.frames.push(frameImage);
            }
            
            animation.loaded = true;
            console.log(`Animação carregada: ${frameCount} frames`);
            if (scenarioImage.complete) {
                startGame();
            }
        };
        spriteSheet.src = base64PNG;
    })
    .catch(err => {
        console.error('Erro ao carregar Piskel:', err);
        animation.loaded = true;
        if (scenarioImage.complete) {
            startGame();
        }
    });

scenarioImage.onload = () => {
    if (animation.loaded) {
        startGame();
    }
};

scenarioImage.onerror = () => {
    console.error('Erro ao carregar o cenário');
};

// Função para iniciar o jogo
function startGame() {
    // Iniciar música
    audioSystem.playMusic();
    console.log('🎵 Música de fundo iniciada!');
    
    // Iniciar game loop
    gameLoop();
}

// Posição para desenhar o cenário (você pode ajustar)
let scrollX = 0;
let scrollY = 0;

// Variáveis para redimensionar o cenário
let scenarioScale = 2.0;  // Escala geral (1.0 = tamanho original)
let scenarioWidth = 0;    // Largura personalizada (0 = usar escala)
let scenarioHeight = 0;   // Altura personalizada (0 = usar escala)

// Sistema de colisão baseado em tiles
const TILE_SIZE = 49// Tamanho de cada tile (ajuste conforme seu cenário)

const collisionMap = map;

// Verificar colisão com tiles
function getTileAt(worldX: number, worldY: number): number {
    // Converter coordenadas do mundo para índices do mapa
    const tileX = Math.floor(worldX / TILE_SIZE);
    const tileY = Math.floor(worldY / TILE_SIZE);
    
    // Verificar se está dentro dos limites
    if (tileY < 0 || tileY >= collisionMap.length) return 0;
    if (tileX < 0 || tileX >= collisionMap[0].length) return 0;
    
    return collisionMap[tileY][tileX];
}

// Verificar se o personagem está colidindo com algum tile sólido (verificação inferior)
function checkCollisionBottom(x: number, y: number, width: number, height: number): boolean {
    // Verificar os cantos inferiores do personagem
    const left = x;
    const right = x + width;
    const bottom = y + height;
    
    // Checar múltiplos pontos para colisão mais precisa
    return (
        getTileAt(left, bottom) === 1 ||
        getTileAt(right, bottom) === 1 ||
        getTileAt(left + width/2, bottom) === 1
    );
}

// Verificar colisão superior (quando pula e bate a cabeça)
function checkCollisionTop(x: number, y: number, width: number): boolean {
    const left = x;
    const right = x + width;
    const top = y;
    
    return (
        getTileAt(left, top) === 1 ||
        getTileAt(right, top) === 1 ||
        getTileAt(left + width/2, top) === 1
    );
}

// Verificar colisão lateral
function checkCollisionSide(x: number, y: number, width: number, height: number): boolean {
    const left = x;
    const right = x + width;
    const top = y;
    const middle = y + height/2;
    const bottom = y + height;
    
    return (
        getTileAt(left, top) === 1 ||
        getTileAt(left, middle) === 1 ||
        getTileAt(left, bottom - 2) === 1 ||
        getTileAt(right, top) === 1 ||
        getTileAt(right, middle) === 1 ||
        getTileAt(right, bottom - 2) === 1
    );
}

// Encontrar a posição Y do chão abaixo do personagem
function findGroundY(x: number, startY: number, width: number): number {
    for (let y = startY; y < canvas.height + 500; y += 2) {
        if (checkCollisionBottom(x, y, width, 1)) {
            return y - player.height;
        }
    }
    return canvas.height; // Se não encontrar chão, retorna fora da tela
}

// Personagem Kauan
const player = {
    x: 350,           // Posição X fixa na tela
    y: 0,             // Posição Y inicial
    worldX: 350,      // Posição X no mundo (considerando scroll)
    width: 52,        // Largura do sprite
    height: 52,       // Altura do sprite
    velocityY: 0,     // Velocidade vertical
    gravity: 0.5,     // Gravidade
    jumpForce: -12,   // Força do pulo
    isJumping: false, // Está pulando?
    facingRight: true, // Direção que está olhando
};

// Controles do teclado
const keys: { [key: string]: boolean } = {};
let debugMode = false; // Pressione 'D' para ativar/desativar

document.addEventListener('keydown', (e) => {
    // Fechar card com ESC
    if (e.key === 'Escape') {
        cardSystem.hideCard();
        return;
    }
    
    keys[e.key] = true;
    
    // Pular com espaço (não pode pular se card estiver visível)
    if (e.key === ' ' && !player.isJumping && !cardSystem.isVisible()) {
        player.velocityY = player.jumpForce;
        player.isJumping = true;
    }
    
    // Toggle debug mode
    if (e.key === 'd' || e.key === 'D') {
        debugMode = !debugMode;
        console.log('Debug mode:', debugMode ? 'ON' : 'OFF');
    }
    
    // Toggle mute (tecla M)
    if (e.key === 'm' || e.key === 'M') {
        const muted = audioSystem.toggleMute();
        console.log('Música:', muted ? 'Mutada' : 'Ativa');
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Atualizar física do personagem
function updatePlayer() {
    // Não atualizar movimento se card estiver visível
    if (cardSystem.isVisible()) {
        return;
    }
    
    // Movimento horizontal do cenário
    const speed = 5;
    let isMoving = false;
    
    if (keys['ArrowLeft']) {
        scrollX += speed;
        player.worldX -= speed;
        player.facingRight = true;
        isMoving = true;
        cardSystem.resetTrigger(); // Reset trigger ao mover
    }
    if (keys['ArrowRight']) {
        scrollX -= speed;
        player.worldX += speed;
        player.facingRight = false;
        isMoving = true;
        cardSystem.resetTrigger(); // Reset trigger ao mover
    }
    
    // Atualizar animação apenas quando estiver andando
    if (isMoving && animation.frames.length > 0) {
        animation.frameCounter++;
        if (animation.frameCounter >= animation.frameDelay) {
            animation.frameCounter = 0;
            animation.currentFrame = (animation.currentFrame + 1) % animation.frames.length;
        }
    } else {
        animation.currentFrame = 0; // Frame parado
    }
    
    // Física vertical (gravidade e pulo)
    player.velocityY += player.gravity;
    
    // Tentar mover verticalmente
    const newY = player.y + player.velocityY;
    
    // Verificar colisão com teto (quando pula)
    if (player.velocityY < 0) {
        const willHitCeiling = checkCollisionTop(player.worldX, newY, player.width);
        if (willHitCeiling) {
            player.velocityY = 0; // Para de subir
            // Ajustar posição para não atravessar
            const tileY = Math.floor(newY / TILE_SIZE);
            player.y = (tileY + 1) * TILE_SIZE;
        } else {
            player.y = newY;
        }
    } else {
        // Caindo ou parado
        player.y = newY;
    }
    
    // Verificar colisão com o chão/plataformas (quando cai)
    const playerBottomY = player.y + player.height;
    const isOnGround = checkCollisionBottom(player.worldX, playerBottomY, player.width, 1);
    
    if (isOnGround && player.velocityY >= 0) {
        // Ajustar posição para ficar exatamente em cima da plataforma
        const groundY = findGroundY(player.worldX, player.y, player.width);
        player.y = groundY;
        player.velocityY = 0;
        player.isJumping = false;
    }
    
    // Verificar colisão com tile tipo 2 (trigger de card)
    const centerX = player.worldX + player.width / 2;
    const centerY = player.y + player.height / 2;
    const triggerTile = getTileAt(centerX, centerY);
    
    if (triggerTile === 2) {
        cardSystem.triggerCard(player.worldX);
    }
    
    // Verificar trigger da bandeira
    flagSystem.checkTrigger(player.worldX);
    
    // Verificar se caiu em um buraco (game over simples)
    if (player.y > canvas.height + 100) {
        console.log('Caiu no buraco! Resetando posição...');
        player.y = 0;
        player.worldX = 350;
        scrollX = 0;
        player.velocityY = 0;
    }
}

// Desenhar o personagem
function drawPlayer() {
    ctx.save();
    
    // Espelhar sprite se estiver olhando para esquerda
    if (!player.facingRight) {
        ctx.translate(player.x + player.width, player.y);
        ctx.scale(-1, 1);
        ctx.translate(-player.x, -player.y);
    }
    
    // Desenhar frame atual da animação
    if (animation.frames.length > 0) {
        const currentFrameImage = animation.frames[animation.currentFrame];
        ctx.drawImage(currentFrameImage, player.x, player.y, player.width, player.height);
    } else {
        // Placeholder visual
        ctx.fillStyle = '#ff6b6b';
        ctx.fillRect(player.x, player.y, player.width, player.height);
        ctx.fillStyle = '#fff';
        ctx.fillRect(player.x + 8, player.y + 8, 16, 8); // Olhos
    }
    
    ctx.restore();
}

// Game loop
function gameLoop() {
    // Atualizar física
    updatePlayer();
    
    // Atualizar animação da bandeira
    flagSystem.update();
    
    // Limpar canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Calcular dimensões do cenário
    const width = scenarioWidth > 0 ? scenarioWidth : scenarioImage.width * scenarioScale;
    const height = scenarioHeight > 0 ? scenarioHeight : scenarioImage.height * scenarioScale;
    
    // Desenhar o cenário com dimensões personalizadas
    ctx.drawImage(scenarioImage, scrollX, scrollY, width, height);
    
    // Desenhar mapa de colisão (modo debug)
    if (debugMode) {
        ctx.globalAlpha = 0.5;
        for (let row = 0; row < collisionMap.length; row++) {
            for (let col = 0; col < collisionMap[row].length; col++) {
                const tile = collisionMap[row][col];
                if (tile === 1) {
                    ctx.fillStyle = '#00ff00';
                } else if (tile === 2) {
                    ctx.fillStyle = '#ffff00'; // Amarelo para triggers de card
                }
                
                if (tile > 0) {
                    ctx.fillRect(
                        scrollX + col * TILE_SIZE,
                        scrollY + row * TILE_SIZE,
                        TILE_SIZE,
                        TILE_SIZE
                    );
                }
            }
        }
        ctx.globalAlpha = 1.0;
        
        // Mostrar info do player
        ctx.fillStyle = '#fff';
        ctx.font = '14px monospace';
        ctx.fillText(`WorldX: ${Math.floor(player.worldX)} Y: ${Math.floor(player.y)}`, 10, 20);
        ctx.fillText(`OnGround: ${!player.isJumping}`, 10, 40);
        ctx.fillText(`Flag: ${flagSystem.isPlaying() ? 'Animando' : flagSystem.isComplete() ? 'Completa' : 'Aguardando'}`, 10, 60);
        ctx.fillText(`Music: ${audioSystem.isMusicMuted() ? 'Muted' : 'Playing'}`, 10, 80);
    }
    
    // Placar de cards (sempre visível)
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Cards: ${cardSystem.getCurrentIndex()}/${cardSystem.getTotalCards()}`, 10, 25);
    
    // Indicador de música (canto superior direito)
    ctx.fillStyle = audioSystem.isMusicMuted() ? '#666' : '#fff';
    ctx.font = '20px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(audioSystem.isMusicMuted() ? '🔇' : '🎵', canvas.width - 10, 25);
    ctx.textAlign = 'left';
    
    // Desenhar o personagem
    drawPlayer();
    
    // Desenhar bandeira
    flagSystem.draw(ctx, scrollX, scrollY);
    
    // Desenhar card (sobreposto ao cenário)
    cardSystem.draw(ctx, canvas.width, canvas.height);
    
    requestAnimationFrame(gameLoop);
}