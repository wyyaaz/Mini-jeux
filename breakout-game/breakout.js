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
// (same keys as the other games: player = paddle, obstacle = bricks)
// =====================
let colors = {
  player: "#FFFFFF",    // White by default
  obstacle: "#FF0000",  // Red by default
  background: "#000000" // Black by default
};

let customColors = false;

// =====================
// HIGH SCORE
// =====================
let highScore = localStorage.getItem("breakoutGameHighScore") || 0;

// =====================
// PADDLE
// =====================
const BASE_PADDLE_WIDTH = 80;
const MIN_PADDLE_WIDTH = 44;

const paddle = {
  width: BASE_PADDLE_WIDTH,
  height: 12,
  x: 160,
  y: 560,
  speed: 8
};

function paddleWidthForLevel(lvl) {
  return Math.max(MIN_PADDLE_WIDTH, BASE_PADDLE_WIDTH - (lvl - 1) * 4);
}

// =====================
// BALL
// =====================
const ball = {
  x: 200,
  y: 545,
  radius: 8,
  vx: 3,
  vy: -4,
  baseSpeed: 4
};

// =====================
// BRICKS
// =====================
const brickCols = 8;
const BASE_BRICK_ROWS = 4;
const MAX_BRICK_ROWS = 9;
const brickWidth = 44;
const brickHeight = 18;
const brickGap = 4;
const brickOffsetX = 10;
const brickOffsetY = 70;

const MAX_BALL_SPEED = 10.5;

let bricks = [];
let level = 1;
let score = 0;

function rowsForLevel(lvl) {
  return Math.min(MAX_BRICK_ROWS, BASE_BRICK_ROWS + (lvl - 1));
}

// Chance for a brick to require 2 hits instead of 1, starting level 3
function toughBrickChance(lvl) {
  if (lvl < 3) return 0;
  return Math.min(0.45, (lvl - 2) * 0.12);
}

function lightenColor(hex, percent) {
  const h = hex.replace("#", "");
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  const nr = Math.min(255, Math.floor(r + (255 - r) * percent));
  const ng = Math.min(255, Math.floor(g + (255 - g) * percent));
  const nb = Math.min(255, Math.floor(b + (255 - b) * percent));
  return `rgb(${nr}, ${ng}, ${nb})`;
}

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
// BRICKS SETUP
// =====================
function buildBricks(lvl) {
  bricks = [];
  const rows = rowsForLevel(lvl);
  const chance = toughBrickChance(lvl);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < brickCols; c++) {
      const tough = Math.random() < chance;
      bricks.push({
        x: brickOffsetX + c * (brickWidth + brickGap),
        y: brickOffsetY + r * (brickHeight + brickGap),
        width: brickWidth,
        height: brickHeight,
        hits: tough ? 2 : 1,
        alive: true
      });
    }
  }
}

function resetBallAndPaddle() {
  paddle.x = 160;
  ball.x = 200;
  ball.y = 545;
  const speed = ball.baseSpeed;
  const dir = Math.random() < 0.5 ? -1 : 1;
  ball.vx = dir * (speed * 0.7);
  ball.vy = -speed;
}

// =====================
// MENU
// =====================
function drawMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "bold 34px Arial";
  ctx.textAlign = "center";
  ctx.fillText("BREAKOUT", canvas.width / 2, 140);

  ctx.fillStyle = "#FFD700";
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

  // HOME button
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

  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("COLOR SELECTION", canvas.width / 2, 80);

  // Paddle preview
  ctx.fillStyle = colors.player;
  ctx.fillRect(50, 120, 30, 30);
  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Paddle", 90, 140);

  const playerColors = ["#FFFFFF", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF"];
  for (let i = 0; i < playerColors.length; i++) {
    ctx.fillStyle = playerColors[i];
    ctx.fillRect(50 + (i * 50), 160, 40, 40);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(50 + (i * 50), 160, 40, 40);
  }

  // Bricks preview
  ctx.fillStyle = colors.obstacle;
  ctx.fillRect(50, 220, 30, 30);
  ctx.fillStyle = "white";
  ctx.fillText("Bricks", 90, 240);

  const obstacleColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
  for (let i = 0; i < obstacleColors.length; i++) {
    ctx.fillStyle = obstacleColors[i];
    ctx.fillRect(50 + (i * 50), 260, 40, 40);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(50 + (i * 50), 260, 40, 40);
  }

  // Background preview
  ctx.fillStyle = colors.background;
  ctx.fillRect(50, 320, 30, 30);
  ctx.fillStyle = "white";
  ctx.fillText("Background", 90, 340);

  const backgroundColors = ["#000000", "#111111", "#222222", "#002200", "#000022", "#220000"];
  for (let i = 0; i < backgroundColors.length; i++) {
    ctx.fillStyle = backgroundColors[i];
    ctx.fillRect(50 + (i * 50), 380, 40, 40);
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

  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("HOW TO PLAY", canvas.width / 2, 80);

  ctx.textAlign = "left";
  ctx.font = "18px Arial";
  ctx.fillText("• Use LEFT and RIGHT arrows", 50, 140);
  ctx.fillText("  to move the paddle", 50, 165);

  ctx.fillText("• Bounce the ball to break", 50, 210);
  ctx.fillText("  all the red bricks", 50, 235);

  ctx.fillText("• Don't let the ball fall", 50, 280);
  ctx.fillText("  below your paddle", 50, 305);

  ctx.fillText("• Clear all bricks to reach", 50, 350);
  ctx.fillText("  the next level (faster ball)", 50, 375);

  ctx.fillText("• Use the PAUSE button to", 50, 420);
  ctx.fillText("  take a break", 50, 445);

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
    if (x >= 120 && x <= 280 && y >= 220 && y <= 270) {
      startGame();
    } else if (x >= 120 && x <= 280 && y >= 290 && y <= 340) {
      gameState = "colors";
      drawColorMenu();
    } else if (x >= 120 && x <= 280 && y >= 360 && y <= 410) {
      gameState = "howtoplay";
      drawHowToPlay();
    } else if (x >= 120 && x <= 280 && y >= 440 && y <= 490) {
      window.location.href = "../index.html";
    }
  }

  else if (gameState === "colors") {
    const playerColors = ["#FFFFFF", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF"];
    const obstacleColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
    const backgroundColors = ["#000000", "#111111", "#222222", "#002200", "#000022", "#220000"];

    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 160 && y <= 200) {
        colors.player = playerColors[i];
        drawColorMenu();
      }
    }
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 260 && y <= 300) {
        colors.obstacle = obstacleColors[i];
        drawColorMenu();
      }
    }
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 380 && y <= 420) {
        colors.background = backgroundColors[i];
        drawColorMenu();
      }
    }

    // APPLY
    if (x >= 50 && x <= 190 && y >= 450 && y <= 490) {
      customColors = true;
      gameState = "menu";
      drawMenu();
    }
    // DEFAULT
    else if (x >= 210 && x <= 350 && y >= 450 && y <= 490) {
      colors = { player: "#FFFFFF", obstacle: "#FF0000", background: "#000000" };
      customColors = false;
      drawColorMenu();
    }
    // BACK
    else if (x >= 150 && x <= 250 && y >= 510 && y <= 550) {
      gameState = "menu";
      drawMenu();
    }
  }

  else if (gameState === "howtoplay") {
    if (x >= 150 && x <= 250 && y >= 500 && y <= 540) {
      gameState = "menu";
      drawMenu();
    }
  }

  else if (gameState === "playing") {
    // PAUSE/RESUME button
    if (x >= 290 && x <= 390 && y >= 10 && y <= 45) {
      togglePause();
    }
  }

  else if (gameState === "gameover") {
    if (x >= 50 && x <= 190 && y >= 320 && y <= 360) {
      startGame();
    } else if (x >= 210 && x <= 350 && y >= 320 && y <= 360) {
      gameState = "menu";
      drawMenu();
    }
  }
});

// =====================
// START / PAUSE / RESUME
// =====================
function startGame() {
  clearAllIntervals();

  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }

  gameState = "playing";
  score = 0;
  level = 1;
  isPaused = false;
  left = false;
  right = false;
  ball.baseSpeed = 4;
  paddle.width = paddleWidthForLevel(level);

  buildBricks(level);
  resetBallAndPaddle();

  gameLoopId = requestAnimationFrame(gameLoop);
}

function clearAllIntervals() {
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

    if (gameLoopId) {
      cancelAnimationFrame(gameLoopId);
      gameLoopId = null;
    }

    drawEverything();
  }
}

function resumeGameWithCountdown() {
  if (gameState !== "playing" || !isPaused) return;
  if (countdownInterval) return;

  let countdown = 3;

  drawEverything();
  drawCountdownNumber(countdown);

  countdownInterval = setInterval(() => {
    countdown--;

    if (countdown < 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;

      isPaused = false;
      gameLoopId = requestAnimationFrame(gameLoop);
    } else {
      drawCountdownNumber(countdown);
    }
  }, 1000);
}

function drawCountdownNumber(number) {
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const clearSize = 80;

  ctx.fillStyle = customColors ? colors.background : "black";
  ctx.fillRect(centerX - clearSize / 2, centerY - clearSize / 2, clearSize, clearSize);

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
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (customColors) {
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Bricks
  const brickBaseColor = customColors ? colors.obstacle : "#FF0000";
  bricks.forEach(b => {
    if (!b.alive) return;
    ctx.fillStyle = b.hits > 1 ? lightenColor(brickBaseColor, 0.55) : brickBaseColor;
    ctx.fillRect(b.x, b.y, b.width, b.height);
  });

  // Paddle
  ctx.fillStyle = customColors ? colors.player : "white";
  ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);

  // Ball
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  // Score / Level
  ctx.fillStyle = "white";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Score: " + score, 10, 20);
  ctx.fillText("Level: " + level, 10, 40);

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
  if (gameState !== "playing" || isPaused) return;

  // Paddle movement
  if (left) paddle.x -= paddle.speed;
  if (right) paddle.x += paddle.speed;

  if (paddle.x < 0) paddle.x = 0;
  if (paddle.x + paddle.width > canvas.width) paddle.x = canvas.width - paddle.width;

  // Ball movement
  ball.x += ball.vx;
  ball.y += ball.vy;

  // Wall collisions
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    ball.vx *= -1;
  } else if (ball.x + ball.radius > canvas.width) {
    ball.x = canvas.width - ball.radius;
    ball.vx *= -1;
  }
  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.vy *= -1;
  }

  // Paddle collision
  if (
    ball.vy > 0 &&
    ball.y + ball.radius >= paddle.y &&
    ball.y + ball.radius <= paddle.y + paddle.height &&
    ball.x >= paddle.x &&
    ball.x <= paddle.x + paddle.width
  ) {
    const hitPos = (ball.x - paddle.x) / paddle.width; // 0 to 1
    const speed = Math.hypot(ball.vx, ball.vy);
    ball.vx = (hitPos - 0.5) * speed * 2;
    ball.vy = -Math.abs(ball.vy);
    ball.y = paddle.y - ball.radius;
  }

  // Brick collisions
  for (let i = 0; i < bricks.length; i++) {
    const b = bricks[i];
    if (!b.alive) continue;

    if (
      ball.x + ball.radius > b.x &&
      ball.x - ball.radius < b.x + b.width &&
      ball.y + ball.radius > b.y &&
      ball.y - ball.radius < b.y + b.height
    ) {
      b.hits--;
      ball.vy *= -1;

      if (b.hits <= 0) {
        b.alive = false;
        score += 10;
      } else {
        score += 5;
      }
      break;
    }
  }

  // Ball falls below paddle -> game over
  if (ball.y - ball.radius > canvas.height) {
    gameOver();
    return;
  }

  // Level clear -> next level, everything gets harder
  if (bricks.every(b => !b.alive)) {
    level++;
    ball.baseSpeed = Math.min(MAX_BALL_SPEED, ball.baseSpeed + 0.7);

    paddle.width = paddleWidthForLevel(level);
    paddle.x = Math.min(paddle.x, canvas.width - paddle.width);

    buildBricks(level);
    resetBallAndPaddle();
  }

  drawEverything();

  gameLoopId = requestAnimationFrame(gameLoop);
}

function gameOver() {
  const oldHighScore = parseInt(localStorage.getItem("breakoutGameHighScore") || 0);
  let isNewRecord = false;

  if (score > oldHighScore) {
    highScore = score;
    localStorage.setItem("breakoutGameHighScore", highScore);
    isNewRecord = true;
  }

  clearAllIntervals();

  if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
  }

  gameState = "gameover";
  isPaused = false;

  drawGameOverScreen(isNewRecord);
}

function drawGameOverScreen(isNewRecord) {
  drawEverything();

  ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "red";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("GAME OVER", canvas.width / 2, 200);

  ctx.fillStyle = "white";
  ctx.font = "bold 24px Arial";
  ctx.fillText("Score: " + score, canvas.width / 2, 250);

  if (isNewRecord) {
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 22px Arial";
    ctx.fillText("NEW RECORD !", canvas.width / 2, 290);
  }

  ctx.fillStyle = "white";
  ctx.fillRect(50, 320, 140, 40);
  ctx.fillStyle = "black";
  ctx.font = "bold 16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("RESTART", 120, 340);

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