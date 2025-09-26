// script.js

// 獲取 HTML 元素
const statusDisplay = document.getElementById("status-display");
const gameBoard = document.getElementById("game-board");
const cells = document.querySelectorAll(".cell");
const restartButton = document.getElementById("restart-button");
const scoreXDisplay = document.getElementById("score-x");
const scoreODisplay = document.getElementById("score-o");

// 遊戲變數
let score = { X: 0, O: 0 };
const PLAYER_HUMAN = 'X';
const PLAYER_COMPUTER = 'O';
let gameActive = true;
let currentPlayer = PLAYER_HUMAN;
let gameState = ["", "", "", "", "", "", "", "", ""];

// 訊息文字
const winningMessage = () => {
    if (currentPlayer === PLAYER_HUMAN) {
        return "恭喜！您獲勝了！";
    } else {
        return "很遺憾，電腦獲勝了。";
    }
};
const drawMessage = () => `遊戲平手！`;
const currentPlayerTurn = () => currentPlayer === PLAYER_HUMAN ? "輪到您了" : "電腦思考中...";

// 所有可能的獲勝組合 (索引)
const winConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// 處理格子被點擊的事件
function handleCellClick(event) {
    const clickedCell = event.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-cell-index'));

    // 如果格子已經被下過、遊戲已結束，或現在不是玩家的回合，則不執行任何操作
    if (gameState[clickedCellIndex] !== "" || !gameActive || currentPlayer !== PLAYER_HUMAN) {
        return;
    }

    // 處理下棋
    handleCellPlayed(clickedCell, clickedCellIndex);
    // 檢查遊戲結果
    handleResultValidation();
}

function triggerComputerMove() {
    // 檢查遊戲結果
    handleResultValidation();
}

// 更新遊戲狀態和 UI
function handleCellPlayed(clickedCell, clickedCellIndex) {
    gameState[clickedCellIndex] = currentPlayer;
    clickedCell.textContent = currentPlayer;
    clickedCell.classList.add(currentPlayer.toLowerCase()); // 加上 'x' 或 'o' 的 class 來上色
}

// 檢查勝負或平手
function handleResultValidation() {
    let roundWon = false;
    for (let i = 0; i < winConditions.length; i++) {
        const winCondition = winConditions[i];
        const a = gameState[winCondition[0]];
        const b = gameState[winCondition[1]];
        const c = gameState[winCondition[2]];

        if (a === '' || b === '' || c === '') {
            continue; // 如果有任何一個格子是空的，就跳過這個組合
        }
        if (a === b && b === c) {
            roundWon = true;
            break;
        }
    }

    if (roundWon) {
        statusDisplay.textContent = winningMessage();
        score[currentPlayer]++;
        updateScoreDisplay();
        gameActive = false;
        return;
    }

    // 檢查是否平手 (所有格子都填滿了)
    const roundDraw = !gameState.includes("");
    if (roundDraw) {
        statusDisplay.textContent = drawMessage();
        gameActive = false;
        return;
    }

    // 如果遊戲還沒結束，切換玩家
    handlePlayerChange();
}

// 切換玩家
function handlePlayerChange() {
    currentPlayer = currentPlayer === PLAYER_HUMAN ? PLAYER_COMPUTER : PLAYER_HUMAN;
    statusDisplay.textContent = currentPlayerTurn();

    // 如果是電腦的回合，觸發電腦下棋
    if (gameActive && currentPlayer === PLAYER_COMPUTER) {
        // 鎖定棋盤，防止玩家在電腦下棋時點擊
        gameBoard.style.pointerEvents = 'none';
        // 延遲 1 秒，模擬電腦思考
        setTimeout(computerMove, 1000);
    }
}

// 電腦下棋的邏輯
function findBestMove() {
    // 1. 檢查電腦自己是否有下一步可以獲勝
    for (const condition of winConditions) {
        const [a, b, c] = condition;
        if (gameState[a] === PLAYER_COMPUTER && gameState[b] === PLAYER_COMPUTER && gameState[c] === "") return c;
        if (gameState[a] === PLAYER_COMPUTER && gameState[c] === PLAYER_COMPUTER && gameState[b] === "") return b;
        if (gameState[b] === PLAYER_COMPUTER && gameState[c] === PLAYER_COMPUTER && gameState[a] === "") return a;
    }

    // 2. 檢查玩家下一步是否會獲勝，並進行阻擋
    for (const condition of winConditions) {
        const [a, b, c] = condition;
        if (gameState[a] === PLAYER_HUMAN && gameState[b] === PLAYER_HUMAN && gameState[c] === "") return c;
        if (gameState[a] === PLAYER_HUMAN && gameState[c] === PLAYER_HUMAN && gameState[b] === "") return b;
        if (gameState[b] === PLAYER_HUMAN && gameState[c] === PLAYER_HUMAN && gameState[a] === "") return a;
    }

    // 3. 如果以上都不是，則隨機選擇一個可下的位置
    const availableCells = [];
    gameState.forEach((cell, index) => {
        if (cell === "") availableCells.push(index);
    });

    if (availableCells.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableCells.length);
        return availableCells[randomIndex];
    }

    return -1; // Should not happen in a normal game
}

function computerMove() {
    const moveIndex = findBestMove();

    if (moveIndex === -1) return; // No moves left

    const cellToPlay = document.querySelector(`.cell[data-cell-index='${moveIndex}']`);

    handleCellPlayed(cellToPlay, moveIndex);
    handleResultValidation();
    gameBoard.style.pointerEvents = 'auto'; // 下完棋後解鎖棋盤
}

// 更新分數顯示
function updateScoreDisplay() {
    scoreXDisplay.textContent = score.X;
    scoreODisplay.textContent = score.O;
}
// 重新開始遊戲
function handleRestartGame() {
    gameActive = true;
    currentPlayer = PLAYER_HUMAN;
    gameState = ["", "", "", "", "", "", "", "", ""];
    statusDisplay.textContent = currentPlayerTurn();
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('x', 'o');
    });
}


// 監聽事件
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
restartButton.addEventListener('click', handleRestartGame);

// 遊戲開始時顯示初始訊息
statusDisplay.textContent = currentPlayerTurn();