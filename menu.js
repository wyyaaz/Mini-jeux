const canvas = document.getElementById("menu");
const ctx = canvas.getContext("2d");

// =====================
// GAMES LIST
// (add a new game here later: just push a new object, the layout adapts automatically)
// =====================
const games = [
  {
    name: "DODGE GAME",
    tagline: "Avoid the falling blocks",
    path: "dodge-game/index.html",
    highScoreKey: "dodgeGameHighScore",
    accent: "#FF0000"
  },
  {
    name: "SNAKE GAME",
    tagline: "Eat, grow, don't crash",
    path: "snake-game/index.html",
    highScoreKey: "snakeGameHighScore",
    accent: "#00FF00"
  },
  {
    name: "BREAKOUT GAME",
    tagline: "Break every brick",
    path: "breakout-game/index.html",
    highScoreKey: "breakoutGameHighScore",
    accent: "#2f00ff"
  }
];

// =====================
// DYNAMIC CARD LAYOUT
// (recalculated so any number of games fits the 400x600 canvas)
// =====================
const titleAreaHeight = 130; // space reserved for the title block
const footerHeight = 30;     // space reserved for the footer text
const cardGap = 15;
const cardWidth = 320;

let cardHeight, startY;

function computeLayout() {
  const availableHeight = canvas.height - titleAreaHeight - footerHeight;
  const rawHeight = (availableHeight - cardGap * (games.length - 1)) / games.length;
  cardHeight = Math.max(80, Math.min(140, rawHeight));

  const totalHeight = cardHeight * games.length + cardGap * (games.length - 1);
  startY = titleAreaHeight + (availableHeight - totalHeight) / 2;
}

function getCardX() {
  return (canvas.width - cardWidth) / 2;
}

function getCardY(index) {
  return startY + index * (cardHeight + cardGap);
}

let hoveredIndex = -1;

// =====================
// DRAW
// =====================
function drawMenu() {
  computeLayout();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = "white";
  ctx.font = "bold 32px Arial";
  ctx.textAlign = "center";
  ctx.fillText("MINI GAMES", canvas.width / 2, 80);

  ctx.fillStyle = "#AAAAAA";
  ctx.font = "16px Arial";
  ctx.fillText("Choose a game to play", canvas.width / 2, 110);

  // Cards
  games.forEach((game, i) => {
    const x = getCardX();
    const y = getCardY(i);
    const isHovered = hoveredIndex === i;

    // Card background
    ctx.fillStyle = isHovered ? "#1a1a1a" : "#000000";
    ctx.fillRect(x, y, cardWidth, cardHeight);

    // Card border
    ctx.strokeStyle = isHovered ? game.accent : "#FFFFFF";
    ctx.lineWidth = isHovered ? 3 : 2;
    ctx.strokeRect(x, y, cardWidth, cardHeight);

    // Accent square (small icon block)
    const iconSize = Math.min(30, cardHeight - 60);
    ctx.fillStyle = game.accent;
    ctx.fillRect(x + 20, y + 15, iconSize, iconSize);

    // Game name
    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "left";
    ctx.fillText(game.name, x + 20 + iconSize + 15, y + 32);

    // Tagline
    ctx.fillStyle = "#AAAAAA";
    ctx.font = "13px Arial";
    ctx.fillText(game.tagline, x + 20 + iconSize + 15, y + 52);

    // High score
    const hs = localStorage.getItem(game.highScoreKey) || 0;
    ctx.fillStyle = "#FFD700";
    ctx.font = "bold 13px Arial";
    ctx.fillText("HIGH SCORE: " + hs, x + 20, y + cardHeight - 14);

    // Arrow / play hint
    ctx.fillStyle = isHovered ? game.accent : "#FFFFFF";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "right";
    ctx.fillText("▶", x + cardWidth - 20, y + cardHeight / 2 + 7);
  });

  ctx.textAlign = "left";

  // Footer
  ctx.fillStyle = "#555555";
  ctx.font = "12px Arial";
  ctx.textAlign = "center";
  ctx.fillText("More games coming soon", canvas.width / 2, canvas.height - 12);
  ctx.textAlign = "left";
}

// =====================
// HOVER DETECTION
// =====================
canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  let newHovered = -1;
  games.forEach((game, i) => {
    const cx = getCardX();
    const cy = getCardY(i);
    if (x >= cx && x <= cx + cardWidth && y >= cy && y <= cy + cardHeight) {
      newHovered = i;
    }
  });

  if (newHovered !== hoveredIndex) {
    hoveredIndex = newHovered;
    drawMenu();
  }
});

// =====================
// CLICK -> NAVIGATE
// =====================
canvas.addEventListener("click", e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  games.forEach((game, i) => {
    const cx = getCardX();
    const cy = getCardY(i);
    if (x >= cx && x <= cx + cardWidth && y >= cy && y <= cy + cardHeight) {
      window.location.href = game.path;
    }
  });
});

// =====================
// LAUNCH
// =====================
drawMenu();