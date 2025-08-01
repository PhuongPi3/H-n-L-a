// Maze Game with Oil-Lamp Style Lighting
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 600;
canvas.height = 600;

const COLS = 21, ROWS = 21;
const CELL_SIZE = canvas.width / COLS;
let maze = [];
let player = { x: 1, y: 1 };
let mousePos = { x: 0, y: 0 };
let flickerTime = 0;

function generateMaze() {
  maze = Array.from({ length: ROWS }, () => Array(COLS).fill(1));
  function carve(x, y) {
    const dirs = shuffle([[2,0], [-2,0], [0,2], [0,-2]]);
    maze[y][x] = 0;
    for (let [dx, dy] of dirs) {
      const nx = x + dx, ny = y + dy;
      if (ny >= 0 && ny < ROWS && nx >= 0 && nx < COLS && maze[ny][nx] === 1) {
        maze[y + dy/2][x + dx/2] = 0;
        carve(nx, ny);
      }
    }
  }
  carve(1, 1);
  maze[ROWS-2][COLS-2] = 0;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const px = player.x * CELL_SIZE + CELL_SIZE / 2;
  const py = player.y * CELL_SIZE + CELL_SIZE / 2;
  const dx = mousePos.x - px;
const dy = mousePos.y - py;
const distance = Math.sqrt(dx * dx + dy * dy);
const baseAngle = distance > 5 ? Math.atan2(dy, dx) : 0;
  const flickerAmount = (Math.random() - 0.5) * 0.06;
  const angle = baseAngle + flickerAmount;

  const coneAngle = Math.PI / 6;
  const rayLength = 160;
  const rayCount = 80;
  flickerTime += 0.1;
  const flickerRadius = rayLength + Math.sin(flickerTime * 2 + Math.random()) * 10;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px, py);
  const visiblePoints = [];
  for (let i = 0; i < rayCount; i++) {
    const a = angle - coneAngle + (i / (rayCount - 1)) * (2 * coneAngle);
    let length = 0;
    let hitWall = false;
    while (length < rayLength && !hitWall) {
      const testX = Math.floor((px + Math.cos(a) * length) / CELL_SIZE);
      const testY = Math.floor((py + Math.sin(a) * length) / CELL_SIZE);
      if (testX < 0 || testX >= COLS || testY < 0 || testY >= ROWS || maze[testY][testX] === 1) {
        hitWall = true;
        break;
      }
      length += 2;
    }
    const endX = px + Math.cos(a) * length;
    const endY = py + Math.sin(a) * length;
    visiblePoints.push({ x: endX, y: endY });
    ctx.lineTo(endX, endY);
  }
  ctx.closePath();
  ctx.clip();

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const cx = x * CELL_SIZE;
      const cy = y * CELL_SIZE;
      if (maze[y][x] === 0) {
        ctx.fillStyle = "#3a3a3a";
        ctx.fillRect(cx, cy, CELL_SIZE, CELL_SIZE);
      }
    }
  }

  const grad = ctx.createRadialGradient(px, py, 10, px, py, flickerRadius);
  grad.addColorStop(0, "rgba(255,240,180,0.9)");
  grad.addColorStop(0.3, "rgba(255,220,120,0.3)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(px - flickerRadius, py - flickerRadius, flickerRadius * 2, flickerRadius * 2);
  ctx.restore();

  // Shadow effect for walls
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (maze[y][x] === 1) {
        const cx = x * CELL_SIZE + CELL_SIZE / 2;
        const cy = y * CELL_SIZE + CELL_SIZE / 2;
        const dx = cx - px;
        const dy = cy - py;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < rayLength) {
          const normX = dx / dist;
          const normY = dy / dist;
          const shadowLength = 20;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + normX * shadowLength + 5, cy + normY * shadowLength + 5);
          ctx.lineTo(cx + normX * shadowLength - 5, cy + normY * shadowLength - 5);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  // Green glow at the goal if not blocked
  const goalX = COLS - 2;
  const goalY = ROWS - 2;
  const gx = goalX * CELL_SIZE + CELL_SIZE / 2;
  const gy = goalY * CELL_SIZE + CELL_SIZE / 2;
  const goalAngle = Math.atan2(gy - py, gx - px);
  let lengthToGoal = 0;
 let blocked = false;
let lengthToGoalCheck = 0;
while (lengthToGoalCheck < rayLength && !blocked) {
  const tx = Math.floor((px + Math.cos(goalAngle) * lengthToGoalCheck) / CELL_SIZE);
  const ty = Math.floor((py + Math.sin(goalAngle) * lengthToGoalCheck) / CELL_SIZE);
  if (tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS || maze[ty][tx] === 1) {
    blocked = true;
    break;
  }
  lengthToGoalCheck += 2;
}
let goalVisible = isLineOfSightClear(px, py, gx, gy) &&
                  isPointInCone(gx, gy, px, py, angle, coneAngle, rayLength);


function isLineOfSightClear(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distance = Math.sqrt(dx * dx + dy * dy);
  const steps = distance / 2;
  for (let i = 0; i < steps; i++) {
    const t = i / steps;
    const ix = x1 + dx * t;
    const iy = y1 + dy * t;
    const cx = Math.floor(ix / CELL_SIZE);
    const cy = Math.floor(iy / CELL_SIZE);
    if (maze[cy]?.[cx] === 1) {
      return false; // có tường chắn
    }
  }
  return true;
}

function isPointInCone(px, py, ox, oy, direction, coneAngle, maxDist) {
  const dx = px - ox;
  const dy = py - oy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist > maxDist) return false;
  const angleToPoint = Math.atan2(dy, dx);
  let diff = angleToPoint - direction;
  // Normalize angle between -PI to PI
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;
  return Math.abs(diff) <= coneAngle;
}


if (goalVisible) {
  // Ô màu trắng
  ctx.fillStyle = "white";
  ctx.fillRect(goalX * CELL_SIZE, goalY * CELL_SIZE, CELL_SIZE, CELL_SIZE);

  // Hào quang xanh lá nhạt
  const halo = ctx.createRadialGradient(gx, gy, 5, gx, gy, 30);
  halo.addColorStop(0, "rgba(120,255,120,0.6)");
  halo.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(gx, gy, 30, 0, Math.PI * 2);
  ctx.fill();
}

  // Draw player
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(px, py, CELL_SIZE / 3, 0, Math.PI * 2);
  ctx.fill();
}

function move(dx, dy) {
  const nx = player.x + dx, ny = player.y + dy;
  if (maze[ny]?.[nx] === 0) {
    player.x = nx;
    player.y = ny;
  }
  if (player.x === COLS - 2 && player.y === ROWS - 2) {
    alert("Bạn đã tới điểm chỉ huy!");
    generateMaze();
    player = { x: 1, y: 1 };
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowUp" || e.key === "w") move(0, -1);
  if (e.key === "ArrowDown" || e.key === "s") move(0, 1);
  if (e.key === "ArrowLeft" || e.key === "a") move(-1, 0);
  if (e.key === "ArrowRight" || e.key === "d") move(1, 0);
});

canvas.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mousePos.x = e.clientX - rect.left;
  mousePos.y = e.clientY - rect.top;
});

function gameLoop() {
  draw();
  requestAnimationFrame(gameLoop);
}

generateMaze();
gameLoop();