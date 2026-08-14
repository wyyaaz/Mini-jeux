const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// =====================
// GAME STATE
// =====================
let gameState = "menu"; // menu | playing | gameover | howtoplay | colors
let isPaused = false;
let gameLoopId = null;
let countdownInterval = null;

// =====================
// CUSTOMIZABLE COLORS
// =====================
let colors = {
  player: "#FFFFFF",    // White by default
  obstacle: "#FF0000",  // Red by default
  background: "#000000" // Black by default
};

let customColors = false; // Custom colors mode active

// =====================
// HIGH SCORE
// =====================
let highScore = localStorage.getItem("dodgeGameHighScore") || 0;

// =====================
// PLAYER
// =====================
const player = {
  x: 180,
  y: 550,
  width: 40,
  height: 40,
  speed: 8
};

// =====================
// CONTROLS
// =====================
let left = false;
let right = false;

document.addEventListener("keydown", e => {
  if (gameState === "playing" && !isPaused) {
    if (e.key === "ArrowLeft") left = true;
    if (e.key === "ArrowRight") right = true;
  }
});

document.addEventListener("keyup", e => {
  if (e.key === "ArrowLeft") left = false;
  if (e.key === "ArrowRight") right = false;
});

// =====================
// GAME
// =====================
let obstacles = [];
let score = 0;

// Difficulty
let obstacleSpeed = 4;
let spawnRate = 900;
let spawnInterval;

// =====================
// OBSTACLES
// =====================
function spawnObstacle() {
  const size = 40;
  obstacles.push({
    x: Math.random() * (canvas.width - size),
    y: -size,
    size: size,
    speed: obstacleSpeed
  });
}

// =====================
// COLLISION
// =====================
function collide(a, b) {
  return (
    a.x < b.x + b.size &&
    a.x + a.width > b.x &&
    a.y < b.y + b.size &&
    a.y + a.height > b.y
  );
}

// =====================
// MENU
// =====================
function drawMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = "white";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("DODGE GAME", canvas.width / 2, 140);

  // High score
  ctx.fillStyle = "#FFD700"; // Gold
  ctx.font = "bold 20px Arial";
  ctx.fillText("HIGH SCORE: " + highScore, canvas.width / 2, 180);

  // PLAY button
  ctx.fillStyle = "white";
  ctx.fillRect(120, 220, 160, 50);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 24px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PLAY", canvas.width / 2, 245);

  // COLORS button
  ctx.fillStyle = "white";
  ctx.fillRect(120, 290, 160, 50);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  ctx.fillText("COLORS", canvas.width / 2, 315);

  // HOW TO PLAY button
  ctx.fillStyle = "white";
  ctx.fillRect(120, 360, 160, 50);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  ctx.fillText("HOW TO PLAY", canvas.width / 2, 385);

  // HOME button (back to games homepage)
  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;
  ctx.strokeRect(120, 440, 160, 50);

  ctx.fillStyle = "white";
  ctx.font = "bold 18px Arial";
  ctx.fillText("HOME", canvas.width / 2, 465);
  
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

// =====================
// COLOR SELECTION SCREEN
// =====================
function drawColorMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("COLOR SELECTION", canvas.width / 2, 80);

  // Player
  ctx.fillStyle = colors.player;
  ctx.fillRect(50, 120, 30, 30);
  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Player", 90, 140);
  
  // Player color palette
  const playerColors = ["#FFFFFF", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF"];
  for (let i = 0; i < playerColors.length; i++) {
    ctx.fillStyle = playerColors[i];
    ctx.fillRect(50 + (i * 50), 160, 40, 40);
    // Add white border
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(50 + (i * 50), 160, 40, 40);
  }

  // Obstacle
  ctx.fillStyle = colors.obstacle;
  ctx.fillRect(50, 220, 30, 30);
  ctx.fillStyle = "white";
  ctx.fillText("Obstacles", 90, 240);
  
  // Obstacle color palette
  const obstacleColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
  for (let i = 0; i < obstacleColors.length; i++) {
    ctx.fillStyle = obstacleColors[i];
    ctx.fillRect(50 + (i * 50), 260, 40, 40);
    // Add white border
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(50 + (i * 50), 260, 40, 40);
  }

  // Background
  ctx.fillStyle = colors.background;
  ctx.fillRect(50, 320, 30, 30);
  ctx.fillStyle = "white";
  ctx.fillText("Background", 90, 340);
  
  // Background color palette - ADD WHITE BORDERS
  const backgroundColors = ["#000000", "#111111", "#222222", "#002200", "#000022", "#220000"];
  for (let i = 0; i < backgroundColors.length; i++) {
    ctx.fillStyle = backgroundColors[i];
    ctx.fillRect(50 + (i * 50), 380, 40, 40);
    // Add THICK white border for background colors
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.strokeRect(50 + (i * 50), 380, 40, 40);
  }

  // APPLY button
  ctx.fillStyle = "white";
  ctx.fillRect(50, 450, 140, 40);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("APPLY", 120, 470);

  // RESET button
  ctx.fillStyle = "#888888";
  ctx.fillRect(210, 450, 140, 40);
  
  ctx.fillStyle = "white";
  ctx.fillText("DEFAULT", 280, 470);

  // BACK button
  ctx.fillStyle = "white";
  ctx.fillRect(150, 510, 100, 40);
  
  ctx.fillStyle = "black";
  ctx.fillText("BACK", canvas.width / 2, 530);
  
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

// =====================
// HOW TO PLAY SCREEN
// =====================
function drawHowToPlay() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("HOW TO PLAY", canvas.width / 2, 80);

  // Instructions
  ctx.textAlign = "left";
  ctx.font = "18px Arial";
  ctx.fillText("• Use LEFT and RIGHT arrows", 50, 140);
  ctx.fillText("  to move the square", 50, 165);
  
  ctx.fillText("• Avoid the red squares that", 50, 210);
  ctx.fillText("  fall from the top", 50, 235);
  
  ctx.fillText("• The longer you survive,", 50, 280);
  ctx.fillText("  the harder the game becomes", 50, 305);
  
  ctx.fillText("• Score increases with", 50, 350);
  ctx.fillText("  survival time", 50, 375);
  
  ctx.fillText("• Use the PAUSE button to", 50, 420);
  ctx.fillText("  take a break", 50, 445);

  // BACK button
  ctx.fillStyle = "white";
  ctx.fillRect(150, 500, 100, 40);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BACK", canvas.width / 2, 520);
  
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

// =====================
// MOUSE CLICK
// =====================
canvas.addEventListener("click", e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (gameState === "menu") {
    // PLAY button
    if (x >= 120 && x <= 280 && y >= 220 && y <= 270) {
      startGame();
    }
    // COLORS button
    else if (x >= 120 && x <= 280 && y >= 290 && y <= 340) {
      gameState = "colors";
      drawColorMenu();
    }
    // HOW TO PLAY button
    else if (x >= 120 && x <= 280 && y >= 360 && y <= 410) {
      gameState = "howtoplay";
      drawHowToPlay();
    }
    // HOME button
    else if (x >= 120 && x <= 280 && y >= 440 && y <= 490) {
      window.location.href = "../index.html";
    }
  } 
  else if (gameState === "colors") {
    // Player color palette (6 colors)
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 160 && y <= 200) {
        const playerColors = ["#FFFFFF", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF"];
        colors.player = playerColors[i];
        drawColorMenu();
      }
    }
    
    // Obstacle color palette (6 colors)
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 260 && y <= 300) {
        const obstacleColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
        colors.obstacle = obstacleColors[i];
        drawColorMenu();
      }
    }
    
    // Background color palette (6 colors)
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 380 && y <= 420) {
        const backgroundColors = ["#000000", "#111111", "#222222", "#002200", "#000022", "#220000"];
        colors.background = backgroundColors[i];
        drawColorMenu();
      }
    }
    
    // APPLY button
    if (x >= 50 && x <= 190 && y >= 450 && y <= 490) {
      customColors = true;
      // Apply background color to canvas
      canvas.style.backgroundColor = colors.background;
      // Return to menu
      gameState = "menu";
      drawMenu();
    }
    
    // RESET button
    if (x >= 210 && x <= 350 && y >= 450 && y <= 490) {
      colors = {
        player: "#FFFFFF",
        obstacle: "#FF0000",
        background: "#000000"
      };
      customColors = false;
      canvas.style.backgroundColor = "black";
      drawColorMenu();
    }
    
    // BACK button
    if (x >= 150 && x <= 250 && y >= 510 && y <= 550) {
      gameState = "menu";
      drawMenu();
    }
  }
  else if (gameState === "howtoplay") {
    // BACK button
    if (x >= 150 && x <= 250 && y >= 500 && y <= 540) {
      gameState = "menu";
      drawMenu();
    }
  }
  else if (gameState === "playing") {
    if (x >= 290 && x <= 390 && y >= 10 && y <= 45) {
      // To avoid delay, call the right function directly
      if (isPaused) {
        // If paused, start countdown immediately
        resumeGameWithCountdown();
      } else {
        // Otherwise, pause
        pauseGame();
      }
    }
  } 
  else if (gameState === "gameover") {
    // RESTART button
    if (x >= 50 && x <= 190 && y >= 320 && y <= 360) {
      startGame();
    }
    // MENU button
    else if (x >= 210 && x <= 350 && y >= 320 && y <= 360) {
      gameState = "menu";
      drawMenu();
    }
  }
});

// =====================
// START / PAUSE / RESUME
// =====================
function startGame() {
  // Clear EVERYTHING before restarting
  clearAllIntervals();
  
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }
  
  // Reset all game variables
  gameState = "playing";
  score = 0;
  obstacles = [];
  isPaused = false;
  left = false;
  right = false;

  obstacleSpeed = 4;
  spawnRate = 900;

  // Reset player position
  player.x = 180;
  player.y = 550;

  // Start intervals
  spawnInterval = setInterval(spawnObstacle, spawnRate);
  
  // Start game loop
  gameLoop();
}

function clearAllIntervals() {
  if (spawnInterval) {
    clearInterval(spawnInterval);
    spawnInterval = null;
  }
  
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function togglePause() {
  if (isPaused) {
    resumeGameWithCountdown();
  } else {
    pauseGame();
  }
}

function pauseGame() {
  if (gameState === "playing" && !isPaused) {
    isPaused = true;
    
    // Stop obstacle generation
    if (spawnInterval) {
      clearInterval(spawnInterval);
    }
    
    // Stop game loop
    if (gameLoopId) {
      cancelAnimationFrame(gameLoopId);
      gameLoopId = null;
    }
    
    // Redraw to show pause state
    drawEverything();
  }
}

function resumeGameWithCountdown() {
  // Check if we can resume
  if (gameState !== "playing" || !isPaused) {
    return;
  }
  
  // If countdown already in progress, do nothing
  if (countdownInterval) {
    return;
  }
  
  // Start countdown IMMEDIATELY
  let countdown = 3;
  
  // Draw the paused game state ONCE
  drawEverything();
  
  // Draw first countdown
  drawCountdownNumber(countdown);
  
  // Start interval
  countdownInterval = setInterval(() => {
    countdown--;
    
    if (countdown < 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      
      // Resume game
      isPaused = false;
      spawnInterval = setInterval(spawnObstacle, spawnRate);
      
      // Restart game loop
      gameLoop();
    } else {
      // Just update the countdown number
      drawCountdownNumber(countdown);
    }
  }, 1000);
}

function drawCountdownNumber(number) {
  // Clear just the area where the countdown appears
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const clearSize = 80;
  
  // Clear the countdown area
  ctx.fillStyle = customColors ? colors.background : "black";
  ctx.fillRect(centerX - clearSize/2, centerY - clearSize/2, clearSize, clearSize);
  
  // Draw the countdown number
  ctx.fillStyle = "yellow";
  ctx.font = "bold 60px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(number, centerX, centerY);
}

// =====================
// DRAW GAME
// =====================
function drawEverything() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // If custom colors are enabled, apply background
  if (customColors) {
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Player with custom color
  ctx.fillStyle = customColors ? colors.player : "white";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Obstacles with custom color
  ctx.fillStyle = customColors ? colors.obstacle : "red";
  obstacles.forEach(o => {
    ctx.fillRect(o.x, o.y, o.size, o.size);
  });

  // Score
  ctx.fillStyle = "white";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Score: " + score, 10, 20);

  // PAUSE/RESUME button
  if (gameState === "playing") {
    ctx.fillStyle = "white";
    ctx.fillRect(290, 10, 100, 35);
    
    ctx.fillStyle = "black";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(isPaused ? "RESUME" : "PAUSE", 340, 28);
    
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
}

// =====================
// GAME LOOP
// =====================
function gameLoop() {
  // Check if we can play
  if (gameState !== "playing" || isPaused) {
    return;
  }

  // Player movement
  if (left) player.x -= player.speed;
  if (right) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width)
    player.x = canvas.width - player.width;

  // Move obstacles
  for (let i = 0; i < obstacles.length; i++) {
    let o = obstacles[i];
    o.y += o.speed;
    
    if (collide(player, o)) {
      gameOver();
      return;
    }
  }

  obstacles = obstacles.filter(o => o.y < canvas.height);

  // Score
  score++;

  drawEverything();

  // Progressive difficulty
  if (score % 200 === 0) {
    obstacleSpeed += 0.4;
    if (spawnRate > 250) {
      spawnRate -= 40;
      clearInterval(spawnInterval);
      spawnInterval = setInterval(spawnObstacle, spawnRate);
    }
  }

  // Continue loop
  gameLoopId = requestAnimationFrame(gameLoop);
}

function gameOver() {
  // Check for new record
  const oldHighScore = parseInt(localStorage.getItem("dodgeGameHighScore") || 0);
  let isNewRecord = false;
  
  if (score > oldHighScore) {
    highScore = score;
    localStorage.setItem("dodgeGameHighScore", highScore);
    isNewRecord = true;
  }
  
  // Stop everything first
  clearAllIntervals();
  
  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }
  
  // Change game state
  gameState = "gameover";
  isPaused = false;
  
  // Draw game over screen
  drawGameOverScreen(isNewRecord);
}

function drawGameOverScreen(isNewRecord) {
  // Draw last game state
  drawEverything();
  
  // Overlay dark background
  ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Game Over text
  ctx.fillStyle = "red";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, 200);
  
  // Final score
  ctx.fillStyle = "white";
  ctx.font = "bold 24px Arial";
  ctx.fillText("Score: " + score, canvas.width / 2, 250);
  
  // Show "NEW RECORD !" if record beaten
  if (isNewRecord) {
    ctx.fillStyle = "#FFD700"; // Gold
    ctx.font = "bold 22px Arial";
    ctx.fillText("NEW RECORD !", canvas.width / 2, 290);
  }
  
  // RESTART button
  ctx.fillStyle = "white";
  ctx.fillRect(50, 320, 140, 40);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RESTART", 120, 340);
  
  // MENU button
  ctx.fillStyle = "white";
  ctx.fillRect(210, 320, 140, 40);
  
  ctx.fillStyle = "black";
  ctx.font = "bold 18px Arial";
  ctx.fillText("MENU", 280, 340);
  
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

// =====================
// LAUNCH
// =====================
drawMenu();