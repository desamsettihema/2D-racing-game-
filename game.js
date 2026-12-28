const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const road = {
    x: 50,
    width: 300
};

const lanes = [100, 200, 300];

let bike = {
    lane: 1,
    x: 200,
    y: 510,
    width: 35,
    height: 65
};

let enemies = [];
let coinsArray = [];

let score = 0;
let coins = 0;
let speed = 3;

let roadOffset = 0;
let gameRunning = false;

let enemyTimer = 0;
let coinTimer = 0;

function drawRoad() {

    ctx.fillStyle = "#286b3b";
    ctx.fillRect(0, 0, 400, 600);

    ctx.fillStyle = "#444";
    ctx.fillRect(road.x, 0, road.width, 600);

    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    ctx.setLineDash([30, 25]);
    ctx.lineDashOffset = -roadOffset;

    ctx.beginPath();
    ctx.moveTo(150, 0);
    ctx.lineTo(150, 600);

    ctx.moveTo(250, 0);
    ctx.lineTo(250, 600);

    ctx.stroke();
    ctx.setLineDash([]);

    roadOffset += speed;
}

function drawBike() {

    ctx.fillStyle = "#111";

    ctx.fillRect(
        bike.x - 13,
        bike.y - 25,
        26,
        65
    );

    ctx.fillStyle = "#ff3030";

    ctx.fillRect(
        bike.x - 10,
        bike.y - 15,
        20,
        45
    );

    ctx.fillStyle = "white";

    ctx.fillRect(
        bike.x - 5,
        bike.y - 20,
        10,
        10
    );
}

function drawEnemy(enemy) {

    ctx.fillStyle = enemy.color;

    ctx.fillRect(
        enemy.x - 17,
        enemy.y,
        34,
        60
    );

    ctx.fillStyle = "#bde6ff";

    ctx.fillRect(
        enemy.x - 12,
        enemy.y + 8,
        24,
        15
    );
}

function drawCoin(coin) {

    ctx.fillStyle = "gold";

    ctx.beginPath();

    ctx.arc(
        coin.x,
        coin.y,
        12,
        0,
        Math.PI * 2
    );

    ctx.fill();

    ctx.fillStyle = "#8a5a00";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("$", coin.x, coin.y + 4);
}

function createEnemy() {

    let lane = Math.floor(Math.random() * 3);

    enemies.push({
        lane: lane,
        x: lanes[lane],
        y: -70,
        color: ["blue", "yellow", "purple"][
            Math.floor(Math.random() * 3)
        ]
    });
}

function createCoin() {

    let lane = Math.floor(Math.random() * 3);

    coinsArray.push({
        lane: lane,
        x: lanes[lane],
        y: -20
    });
}

function updateEnemies() {

    enemyTimer++;

    if (enemyTimer > 65) {
        createEnemy();
        enemyTimer = 0;
    }

    enemies.forEach(enemy => {
        enemy.y += speed;
    });

    enemies = enemies.filter(enemy => enemy.y < 650);
}

function updateCoins() {

    coinTimer++;

    if (coinTimer > 100) {
        createCoin();
        coinTimer = 0;
    }

    coinsArray.forEach(coin => {
        coin.y += speed;
    });

    coinsArray = coinsArray.filter(coin => coin.y < 650);
}

function checkCollision() {

    for (let enemy of enemies) {

        if (
            enemy.lane === bike.lane &&
            enemy.y + 60 > bike.y &&
            enemy.y < bike.y + 40
        ) {
            endGame();
        }
    }

    for (let i = coinsArray.length - 1; i >= 0; i--) {

        let coin = coinsArray[i];

        if (
            coin.lane === bike.lane &&
            Math.abs(coin.y - bike.y) < 45
        ) {

            coins++;
            score += 10;

            coinsArray.splice(i, 1);

            document.getElementById("coins").innerText = coins;
        }
    }
}

function updateGame() {

    if (!gameRunning) return;

    score++;

    speed = Math.min(8, 3 + Math.floor(score / 500));

    document.getElementById("score").innerText = score;

    document.getElementById("speed").innerText =
        speed.toFixed(1);

    updateEnemies();
    updateCoins();
    checkCollision();
}

function drawGame() {

    drawRoad();

    enemies.forEach(drawEnemy);

    coinsArray.forEach(drawCoin);

    drawBike();
}

function gameLoop() {

    if (!gameRunning) return;

    updateGame();

    if (!gameRunning) return;

    drawGame();

    requestAnimationFrame(gameLoop);
}

function moveLeft() {

    if (!gameRunning) return;

    bike.lane = Math.max(0, bike.lane - 1);

    bike.x = lanes[bike.lane];
}

function moveRight() {

    if (!gameRunning) return;

    bike.lane = Math.min(2, bike.lane + 1);

    bike.x = lanes[bike.lane];
}

function accelerate() {

    if (gameRunning) {
        speed = Math.min(10, speed + 1);
    }
}

function brake() {

    if (gameRunning) {
        speed = Math.max(2, speed - 1);
    }
}

function startGame() {

    document.getElementById("startScreen").style.display = "none";

    score = 0;
    coins = 0;
    speed = 3;

    enemies = [];
    coinsArray = [];

    enemyTimer = 0;
    coinTimer = 0;
    roadOffset = 0;

    bike.lane = 1;
    bike.x = lanes[1];

    gameRunning = true;

    document.getElementById("score").innerText = 0;
    document.getElementById("coins").innerText = 0;
    document.getElementById("speed").innerText = 3;

    gameLoop();
}

function endGame() {

    gameRunning = false;

    document.getElementById("finalScore").innerText = score;

    document.getElementById("gameOver").style.display = "flex";
}

function restartGame() {

    document.getElementById("gameOver").style.display = "none";

    startGame();
}

document.addEventListener("keydown", function(event) {

    if (event.key === "ArrowLeft" || event.key === "a") {
        moveLeft();
    }

    if (event.key === "ArrowRight" || event.key === "d") {
        moveRight();
    }

    if (event.key === "ArrowUp") {
        accelerate();
    }

    if (event.key === "ArrowDown") {
        brake();
    }

});

drawGame();