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
// (same keys as Dodge Game: player = snake, obstacle = food)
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
let highScore = localStorage.getItem("snakeGameHighScore") || 0;

// =====================
// GRID
// =====================
const CELL = 20;
const COLS = canvas.width / CELL;   // 20
const ROWS = canvas.height / CELL;  // 30

// =====================
// SNAKE / FOOD
// =====================
let snake = [];
let direction = { dx: 1, dy: 0 };
let nextDirection = { dx: 1, dy: 0 };
let food = { x: 0, y: 0 };

let score = 0;
let moveDelay = 150;   // ms between moves (lower = faster)
let lastMoveTime = 0;

// =====================
// CONTROLS
// =====================
document.addEventListener("keydown", e => {
  if (gameState !== "playing" || isPaused) return;

  if (e.key === "ArrowLeft" && direction.dx === 0) {
    nextDirection = { dx: -1, dy: 0 };
  } else if (e.key === "ArrowRight" && direction.dx === 0) {
    nextDirection = { dx: 1, dy: 0 };
  } else if (e.key === "ArrowUp" && direction.dy === 0) {
    nextDirection = { dx: 0, dy: -1 };
  } else if (e.key === "ArrowDown" && direction.dy === 0) {
    nextDirection = { dx: 0, dy: 1 };
  }
});

// =====================
// SNAKE LOGIC
// =====================
function resetSnake() {
  snake = [
    { x: 10, y: 15 },
    { x: 9, y: 15 },
    { x: 8, y: 15 }
  ];
  direction = { dx: 1, dy: 0 };
  nextDirection = { dx: 1, dy: 0 };
}

function placeFood() {
  let valid = false;
  let fx, fy;
  while (!valid) {
    fx = Math.floor(Math.random() * COLS);
    fy = Math.floor(Math.random() * ROWS);
    valid = !snake.some(s => s.x === fx && s.y === fy);
  }
  food = { x: fx, y: fy };
}

function updateSnake() {
  direction = nextDirection;
  const head = { x: snake[0].x + direction.dx, y: snake[0].y + direction.dy };

  // Wall collision
  if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS) {
    gameOver();
    return;
  }

  // Self collision
  if (snake.some(s => s.x === head.x && s.y === head.y)) {
    gameOver();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    placeFood();
    // Progressive difficulty
    if (moveDelay > 60) moveDelay -= 3;
  } else {
    snake.pop();
  }
}

// =====================
// MENU
// =====================
function drawMenu() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "bold 36px Arial";
  ctx.textAlign = "center";
  ctx.fillText("SNAKE GAME", canvas.width / 2, 140);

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

  ctx.fillStyle = "white";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText("COLOR SELECTION", canvas.width / 2, 80);

  // Snake preview
  ctx.fillStyle = colors.player;
  ctx.fillRect(50, 120, 30, 30);
  ctx.fillStyle = "white";
  ctx.font = "18px Arial";
  ctx.textAlign = "left";
  ctx.fillText("Snake", 90, 140);

  const playerColors = ["#FFFFFF", "#00FF00", "#0000FF", "#FFFF00", "#FF00FF", "#00FFFF"];
  for (let i = 0; i < playerColors.length; i++) {
    ctx.fillStyle = playerColors[i];
    ctx.fillRect(50 + (i * 50), 160, 40, 40);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(50 + (i * 50), 160, 40, 40);
  }

  // Food preview
  ctx.fillStyle = colors.obstacle;
  ctx.fillRect(50, 220, 30, 30);
  ctx.fillStyle = "white";
  ctx.fillText("Food", 90, 240);

  const foodColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
  for (let i = 0; i < foodColors.length; i++) {
    ctx.fillStyle = foodColors[i];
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
  ctx.fillText("• Use the ARROW keys to", 50, 140);
  ctx.fillText("  steer the snake", 50, 165);

  ctx.fillText("• Eat the red squares to", 50, 210);
  ctx.fillText("  grow and score points", 50, 235);

  ctx.fillText("• Don't hit the walls or", 50, 280);
  ctx.fillText("  your own tail", 50, 305);

  ctx.fillText("• The snake speeds up as", 50, 350);
  ctx.fillText("  you eat more food", 50, 375);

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
    const foodColors = ["#FF0000", "#FF8800", "#FF0088", "#8800FF", "#0088FF", "#FF4444"];
    const backgroundColors = ["#000000", "#111111", "#222222", "#002200", "#000022", "#220000"];

    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 160 && y <= 200) {
        colors.player = playerColors[i];
        drawColorMenu();
      }
    }
    for (let i = 0; i < 6; i++) {
      if (x >= 50 + (i * 50) && x <= 90 + (i * 50) && y >= 260 && y <= 300) {
        colors.obstacle = foodColors[i];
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
  isPaused = false;
  moveDelay = 150;
  lastMoveTime = 0;

  resetSnake();
  placeFood();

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
      lastMoveTime = 0;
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

  // Snake
  ctx.fillStyle = customColors ? colors.player : "white";
  snake.forEach(s => {
    ctx.fillRect(s.x * CELL, s.y * CELL, CELL - 2, CELL - 2);
  });

  // Food
  ctx.fillStyle = customColors ? colors.obstacle : "red";
  ctx.fillRect(food.x * CELL, food.y * CELL, CELL - 2, CELL - 2);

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
function gameLoop(timestamp) {
  if (gameState !== "playing" || isPaused) return;

  if (timestamp - lastMoveTime > moveDelay) {
    updateSnake();
    lastMoveTime = timestamp;
  }

  if (gameState === "playing") {
    drawEverything();
    gameLoopId = requestAnimationFrame(gameLoop);
  }
}

function gameOver() {
  const oldHighScore = parseInt(localStorage.getItem("snakeGameHighScore") || 0);
  let isNewRecord = false;

  if (score > oldHighScore) {
    highScore = score;
    localStorage.setItem("snakeGameHighScore", highScore);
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