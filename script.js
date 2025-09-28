// Configuração do jogo
let gameState = 'menu'; // menu, playing, gameOver, victory, progressMap
let currentPhase = 1;
let selectedCharacter = 'girl';
let timerCurrent = 180;
let lifesCurrent = 5;
let pointsCurrent = 0;
let position = 50;
let direction = 0;
let isJumping = false;
let isRunning = false;
let bossHits = 0;
let bossDefeated = false;

// Elementos do DOM
const mainMenu = document.getElementById('mainMenu');
const progressMap = document.getElementById('progressMap');
const gameArea = document.getElementById('gameArea');
const gameWorld = document.getElementById('gameWorld');
const background = document.getElementById('background');
const player = document.getElementById('player');
const enemy = document.getElementById('enemy');
const boss = document.getElementById('boss');
const timer = document.getElementById('timer');
const lifes = document.getElementById('lifes');
const points = document.getElementById('points');
const phaseName = document.getElementById('phaseName');
const gameOver = document.getElementById('gameOver');
const victory = document.getElementById('victory');

// Emojis de inimigos
const enemyEmojis = ['💀', '😡', '👹', '💢', '🔥', '⚡', '💣', '☠️', '👺', '🤬'];
const bossEmojis = ['👹', '👺', '💀', '👻', '🤖'];

// Configurações das fases
const phases = {
    1: { name: 'Sala de Aula', background: 'classroom', duration: 180, hasBoss: false },
    2: { name: 'Mata', background: 'forest', duration: 180, hasBoss: false },
    3: { name: 'Castelo', background: 'castel', duration: 180, hasBoss: true }
};

// Inicializar jogo
function initGame() {
    lifesCurrent = 5;
    pointsCurrent = 0;
    currentPhase = 1;
    updateUI();
    showMainMenu();
}

// Mostrar menu principal
function showMainMenu() {
    gameState = 'menu';
    mainMenu.style.display = 'flex';
    progressMap.style.display = 'none';
    gameArea.style.display = 'none';
}

// Mostrar mapa de progresso
function showProgressMap() {
    gameState = 'progressMap';
    mainMenu.style.display = 'none';
    progressMap.style.display = 'flex';
    gameArea.style.display = 'none';
    
    // Atualizar fases no mapa
    document.querySelectorAll('.phase').forEach((phase, index) => {
        phase.classList.remove('completed', 'current');
        if (index < currentPhase) {
            phase.classList.add('completed');
        } else if (index === currentPhase - 1) {
            phase.classList.add('current');
        }
    });
}

// Iniciar fase
function startPhase(phaseNumber) {
    gameState = 'playing';
    currentPhase = phaseNumber;
    const phase = phases[phaseNumber];
    
    mainMenu.style.display = 'none';
    progressMap.style.display = 'none';
    gameArea.style.display = 'block';
    
    // Configurar background
    background.className = `background ${phase.background}`;
    phaseName.textContent = phase.name;
    
    // Mostrar/ocultar móveis da sala de aula
    const classroomFurniture = document.getElementById('classroomFurniture');
    if (phaseNumber === 1) {
        classroomFurniture.style.display = 'block';
    } else {
        classroomFurniture.style.display = 'none';
    }
    
    // Resetar posições
    position = 50;
    player.style.left = position + 'px';
    player.style.bottom = '100px';
    player.classList.remove('lost');
    
    // Configurar timer
    timerCurrent = phase.duration;
    timer.textContent = timerCurrent;
    
    // Mostrar/ocultar boss
    if (phase.hasBoss) {
        boss.style.display = 'block';
        boss.textContent = bossEmojis[Math.floor(Math.random() * bossEmojis.length)];
        bossHits = 0;
        bossDefeated = false;
    } else {
        boss.style.display = 'none';
    }
    
    // Iniciar animações
    enemy.classList.add('animeEnemy');
    if (phase.hasBoss) {
        boss.classList.add('animeBoss');
    }
    
    // Iniciar controles
    isRunning = true;
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('keyup', handleKeyup);
    
    // Iniciar loops
    gameLoop = setInterval(updateGame, 16);
    collisionLoop = setInterval(checkCollisions, 16);
    timerLoop = setInterval(updateTimer, 1000);
}

// Atualizar jogo
function updateGame() {
    if (gameState !== 'playing') return;
    
    // Mover jogador
    position += direction;
    if (position < 0) position = 0;
    if (position > window.innerWidth - 120) position = window.innerWidth - 120;
    player.style.left = position + 'px';
    
    // Mover inimigo
    const enemyRect = enemy.getBoundingClientRect();
    if (enemyRect.right < 0) {
        // Reposicionar inimigo
        enemy.style.right = '-100px';
        enemy.textContent = enemyEmojis[Math.floor(Math.random() * enemyEmojis.length)];
    }
    
    // Mover boss
    if (boss.style.display !== 'none') {
        const bossRect = boss.getBoundingClientRect();
        if (bossRect.right < 0) {
            boss.style.right = '-100px';
            boss.textContent = bossEmojis[Math.floor(Math.random() * bossEmojis.length)];
        }
    }
}

// Verificar colisões
function checkCollisions() {
    if (gameState !== 'playing') return;
    
    const playerRect = player.getBoundingClientRect();
    
    // Colisão com inimigo
    const enemyRect = enemy.getBoundingClientRect();
    if (isColliding(playerRect, enemyRect)) {
        handlePlayerHit();
        return;
    }
    
    // Colisão com boss
    if (boss.style.display !== 'none') {
        const bossRect = boss.getBoundingClientRect();
        if (isColliding(playerRect, bossRect)) {
            if (isJumping) {
                // Pular em cima do boss
                bossHits++;
                if (bossHits >= 5) {
                    defeatBoss();
                } else {
                    // Efeito visual de hit
                    boss.style.transform = 'scale(0.8)';
                    setTimeout(() => {
                        boss.style.transform = 'scale(1)';
                    }, 200);
                }
            } else {
                handlePlayerHit();
            }
        }
    }
}

// Verificar se dois elementos estão colidindo
function isColliding(rect1, rect2) {
    return rect1.left < rect2.right &&
           rect1.right > rect2.left &&
           rect1.top < rect2.bottom &&
           rect1.bottom > rect2.top;
}

// Jogador foi atingido
function handlePlayerHit() {
    lifesCurrent--;
    lifes.textContent = lifesCurrent;
    
    // Efeito visual
    player.classList.add('lost');
    
    if (lifesCurrent <= 0) {
        gameOver.style.display = 'flex';
        gameState = 'gameOver';
        clearInterval(gameLoop);
        clearInterval(collisionLoop);
        clearInterval(timerLoop);
    } else {
        // Resetar posição
        setTimeout(() => {
            position = 50;
            player.style.left = position + 'px';
            player.classList.remove('lost');
        }, 2000);
    }
}

// Derrotar boss
function defeatBoss() {
    bossDefeated = true;
    boss.classList.add('defeated');
    
    setTimeout(() => {
        victory.style.display = 'flex';
        gameState = 'victory';
        clearInterval(gameLoop);
        clearInterval(collisionLoop);
        clearInterval(timerLoop);
    }, 2000);
}

// Atualizar timer
function updateTimer() {
    if (gameState !== 'playing') return;
    
    timerCurrent--;
    timer.textContent = timerCurrent;
    
    if (timerCurrent <= 30) {
        timer.style.color = '#ff4444';
    }
    
    if (timerCurrent <= 0) {
        // Fase concluída
        if (currentPhase < 3) {
            currentPhase++;
            showProgressMap();
        } else {
            // Jogo completo
            alert('Parabéns! Você completou todas as fases!');
            initGame();
        }
    }
}

// Atualizar UI
function updateUI() {
    lifes.textContent = lifesCurrent;
    points.textContent = pointsCurrent;
}

// Controles de teclado
function handleKeydown(event) {
    if (gameState !== 'playing') return;
    
    switch(event.key) {
        case 'ArrowRight':
            direction = 5;
            player.style.transform = 'scaleX(1)';
            break;
        case 'ArrowLeft':
            direction = -5;
            player.style.transform = 'scaleX(-1)';
            break;
        case ' ':
            if (!isJumping) {
                isJumping = true;
                player.classList.add('jumping');
                setTimeout(() => {
                    isJumping = false;
                    player.classList.remove('jumping');
                }, 600);
            }
            break;
    }
}

function handleKeyup(event) {
    if (gameState !== 'playing') return;
    
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        direction = 0;
    }
}

// Controles touch
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchend', function(e) {
    if (gameState !== 'playing') return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    if (Math.abs(deltaX) < 50 && Math.abs(deltaY) < 50) {
        // Pular
        if (!isJumping) {
            isJumping = true;
            player.classList.add('jumping');
            setTimeout(() => {
                isJumping = false;
                player.classList.remove('jumping');
            }, 600);
        }
    } else if (deltaX > 50) {
        // Mover direita
        direction = 5;
        player.style.transform = 'scaleX(1)';
    } else if (deltaX < -50) {
        // Mover esquerda
        direction = -5;
        player.style.transform = 'scaleX(-1)';
    }
});

// Event listeners
document.getElementById('startButton').addEventListener('click', () => {
    showProgressMap();
});

document.getElementById('continueButton').addEventListener('click', () => {
    startPhase(currentPhase);
});

document.getElementById('restartButton').addEventListener('click', () => {
    initGame();
});

document.getElementById('nextPhaseButton').addEventListener('click', () => {
    victory.style.display = 'none';
    if (currentPhase < 3) {
        currentPhase++;
        showProgressMap();
    } else {
        initGame();
    }
});

// Seleção de personagem
document.querySelectorAll('.character').forEach(char => {
    char.addEventListener('click', () => {
        document.querySelectorAll('.character').forEach(c => c.classList.remove('selected'));
        char.classList.add('selected');
        selectedCharacter = char.dataset.char;
    });
});

// Inicializar jogo
initGame();