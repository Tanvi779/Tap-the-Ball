// ==== Setup ====
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');

let animationId; 

startBtn.addEventListener('click', () => {
  if (!isGameOver) {
    cancelAnimationFrame(animationId); 
    animate();
  }
});

stopBtn.addEventListener('click', () => {
  cancelAnimationFrame(animationId);
});

canvas.width = window.innerWidth;
canvas.height = window.innerHeight - 100;

const players = ["gold", "Crimson"];
let currentPlayer = 0;
let isGameOver = false;
const circles = [], explosions = [];

// ==== Utilities ====
function getRandomOffset(range = 100) {
  return (Math.random() - 0.5) * range;
}

function getRandomDirection() {
  return (Math.random() - 0.5) * 2;
}

function getRandomColor() {
  return players[Math.floor(Math.random() * 2)];
}

function createCircle(x, y, r = 40, clr = getRandomColor()) {
  return {
    x, y, r, clr,
    dx: getRandomDirection(),
    dy: getRandomDirection(),
    active: true
  };
}

// ==== Initialize Circles ====
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
for (let i = 0; i < 10; i++) {
  const clr = players[i % 2];
  circles.push(createCircle(centerX + getRandomOffset(), centerY + getRandomOffset(), 40, clr));
}

// ==== Explosion Logic ====
function updateExplosions() {
  for (let i = explosions.length - 1; i >= 0; i--) {
    const e = explosions[i];
    e.radius += 2;
    e.alpha -= 0.03;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.radius, 0, 2 * Math.PI);
    ctx.fillStyle = `rgba(255, 255, 0, ${e.alpha})`;
    ctx.fill();
    ctx.closePath();
    if (e.alpha <= 0) explosions.splice(i, 1);
  }
}  

// ==== Game Over Check ====
function checkForWinner() {
  const active = circles.filter(c => c.active);
  if (!active.length) return;
  const color = active[0].clr;
  const allSame = active.every(c => c.clr === color);
  if (allSame) gameOver(`${color === 'gold' ? 'Player gold' : 'Player Crimson'} Wins!`);
}

function gameOver(msg) {
  isGameOver = true;
  const status = document.getElementById("status");
  status.textContent = msg;
  status.style.display = "block";  
}

// ==== Draw and Animate ====
function drawCircle(c) {
  ctx.beginPath();
  ctx.arc(c.x, c.y, c.r, 0, 2 * Math.PI);
  ctx.fillStyle = c.clr;
  ctx.fill();
  ctx.closePath();
}

function animate() {
  if (isGameOver) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  updateExplosions();

  circles.forEach(c => {
    if (!c.active) return;
    c.x += c.dx;
    c.y += c.dy;

    // bounce off walls
    if (c.x - c.r < 0 || c.x + c.r > canvas.width) c.dx *= -1;
    if (c.y - c.r < 0 || c.y + c.r > canvas.height) c.dy *= -1;

    drawCircle(c);
  });
    animationId = requestAnimationFrame(animate); 
}

canvas.addEventListener("click", (e) => {
  if (isGameOver) return; 

  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  circles.some((c) => {
    const dist = Math.hypot(c.x - x, c.y - y);
    if (dist <= c.r + 5 && c.active) {
      splitCircle(c);
      checkForWinner();   
      currentPlayer = 1 - currentPlayer;
      return true;
    }
    return false;
  });
});


function splitCircle(c) {
  c.active = false;
  explosions.push({ x: c.x, y: c.y, radius: 0, alpha: 1 });
  const splitCount = [0, 1][Math.floor(Math.random() * 2)];
  for (let i = 0; i < splitCount; i++) {
    circles.push(createCircle(c.x, c.y, c.r, players[currentPlayer]));
  }
  
}

// ==== Start ====
animate();
