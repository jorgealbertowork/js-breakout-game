const canvas = document.getElementById("canvas");
const closeBtn = document.getElementById("close-btn");
const rules = document.getElementById("rules");
const rulesBtn = document.getElementById("rules-btn");

const ctx = canvas.getContext("2d");

let score = 0;

const brickRowCount = 9;
const brickColumnCount = 5;

const ballProps = {
  xpos: canvas.width / 2,
  ypos: canvas.height / 2,
  xdir: 4,
  ydir: -4,
  startAngle: 0,
  endAngle: Math.PI * 2,
  size: 10,
  speed: 4,
};

const paddleProps = {
  xpos: canvas.width / 2 - 40,
  ypos: canvas.height - 40,
  xdir: 0,
  width: 80,
  height: 10,
  speed: 8,
};

const brickProps = {
  width: 70,
  height: 20,
  offsetX: 45,
  offsetY: 60,
  padding: 10,
  visible: true,
};

// Create bricks
const bricks = [];
for (let i = 0; i < brickRowCount; i++) {
  bricks[i] = [];
  for (let j = 0; j < brickColumnCount; j++) {
    const xpos =
      i * (brickProps.width + brickProps.padding) + brickProps.offsetX;
    const ypos =
      j * (brickProps.height + brickProps.padding) + brickProps.offsetY;
    bricks[i][j] = { xpos, ypos, ...brickProps };
  }
}

function drawBallOnCanvas() {
  ctx.beginPath();
  ctx.arc(
    ballProps.xpos,
    ballProps.ypos,
    ballProps.size,
    ballProps.startAngle,
    ballProps.endAngle,
  );
  ctx.fillStyle = "#0095dd";
  ctx.fill();
  ctx.closePath();
}

function drawPaddleOnCanvas() {
  ctx.beginPath();
  ctx.rect(
    paddleProps.xpos,
    paddleProps.ypos,
    paddleProps.width,
    paddleProps.height,
  );
  ctx.fillStyle = "#0095dd";
  ctx.fill();
  ctx.closePath();
}

function drawScoreOnCanvas() {
  ctx.font = "20px Arial";
  ctx.fillText(`Score: ${score}`, canvas.width - 100, 30);
}

function drawBricksOnCanvas() {
  bricks.forEach((column) => {
    column.forEach((brick) => {
      ctx.beginPath();
      ctx.rect(brick.xpos, brick.ypos, brick.width, brick.height);
      ctx.fillStyle = brick.visible ? "#0095dd" : "transparent";
      ctx.fill();
      ctx.closePath();
    });
  });
}

function movePaddle() {
  paddleProps.xpos += paddleProps.xdir;

  // handle wall collision
  if (paddleProps.xpos + paddleProps.width > canvas.width) {
    paddleProps.xpos = canvas.width - paddleProps.width;
  }

  if (paddleProps.xpos < 0) {
    paddleProps.xpos = 0;
  }
}

function moveBall() {
  ballProps.xpos += ballProps.xdir;
  ballProps.ypos += ballProps.ydir;

  // handle wall collision (right/left)
  if (
    ballProps.xpos + ballProps.size > canvas.width ||
    ballProps.xpos - ballProps.size < 0
  ) {
    ballProps.xdir *= -1;
  }

  // handle wall collision (top/bottom)
  if (
    ballProps.ypos + ballProps.size > canvas.height ||
    ballProps.ypos - ballProps.size < 0
  ) {
    ballProps.ydir *= -1;
  }

  // handle paddle collision
  if (
    ballProps.xpos - ballProps.size > paddleProps.xpos &&
    ballProps.xpos + ballProps.size < paddleProps.xpos + paddleProps.width &&
    ballProps.ypos + ballProps.size > paddleProps.ypos
  ) {
    ballProps.ydir = -ballProps.speed;
  }

  // handle brick collision
  bricks.forEach((column) => {
    column.forEach((brick) => {
      if (brick.visible) {
        if (
          ballProps.xpos - ballProps.size > brick.xpos && // brick left-side check
          ballProps.xpos + ballProps.size < brick.xpos + brick.width && // brick right-side check
          ballProps.ypos + ballProps.size > brick.ypos && //brick top-side check
          ballProps.ypos - ballProps.size < brick.ypos + brick.height // brick bottom-side check
        ) {
          ballProps.ydir *= -1;
          brick.visible = false;

          increaseScore();
        }
      }
    });
  });

  // handle lose on bottom wall
  if (ballProps.ypos + ballProps.size > canvas.height) {
    showAllBricks();
    score = 0;
  }
}

function increaseScore() {
  score++;

  if (score % (brickRowCount * brickRowCount) === 0) {
    showAllBricks();
  }
}

function showAllBricks() {
  bricks.forEach((column) => {
    column.forEach((brick) => (brick.visible = true));
  });
}

function drawCanvas() {
  // clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBallOnCanvas();
  drawPaddleOnCanvas();
  drawScoreOnCanvas();
  drawBricksOnCanvas();
}

function updateCanvas() {
  movePaddle();
  moveBall();

  drawCanvas();

  requestAnimationFrame(updateCanvas);
}

function keyDown(event) {
  if (event.key === "Right" || event.key === "ArrowRight") {
    paddleProps.xdir = paddleProps.speed;
    return;
  }

  paddleProps.xdir = -paddleProps.speed;
}

function keyUp(event) {
  if (
    event.key === "Right" ||
    event.key === "ArrowRight" ||
    event.key === "Left" ||
    event.key === "ArrowLeft"
  ) {
    paddleProps.xdir = 0;
  }
}

document.addEventListener("keydown", keyDown);
document.addEventListener("keyup", keyUp);

rulesBtn.addEventListener("click", () => rules.classList.add("show"));
closeBtn.addEventListener("click", () => rules.classList.remove("show"));

// Initialize game
updateCanvas();
