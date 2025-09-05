const allCards = [
  "🍎", "🍌", "🍇", "🍉", "🍓", "🍒", "🥝", "🍍",
  "🥑", "🍑", "🍋", "🍊", "🍈", "🍐", "🥥", "🥭", "🍔", "🍟", "🍕"
];

let gameCards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let timer;
let seconds = 0;
let minutes = 0;
let currentLevel = 3; // default level

const gameBoard = document.getElementById('game-board');
const movesCounter = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const restartBtn = document.getElementById('restart');
const levelSelect = document.getElementById('level-select');
const popup = document.getElementById('winner-popup');
const finalStats = document.getElementById('final-stats');
const playAgainBtn = document.getElementById('play-again');

/* Shuffle helper */
function shuffle(array) {
  return array.sort(() => Math.random() - 0.5);
}

/* Timer */
function startTimer() {
  timer = setInterval(() => {
    seconds++;
    if (seconds === 60) {
      minutes++;
      seconds = 0;
    }
    timerDisplay.textContent = `${minutes}:${seconds < 10 ? '0' + seconds : seconds}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
}

/* Level settings */
function getLevelSettings(level) {
  switch (level) {
    case 1: return { rows: 4, cols: 4 };   // 16 cards
    case 2: return { rows: 4, cols: 5 };   // 20 cards
    case 3: return { rows: 5, cols: 5 };   // 25 cards
    case 4: return { rows: 6, cols: 6 };   // 36 cards
    default: return { rows: 4, cols: 4 };
  }
}

/* Generate cards based on level */
function generateCards(level) {
  const { rows, cols } = getLevelSettings(level);
  const totalCards = rows * cols;
  const numberOfPairs = Math.floor(totalCards / 2);
  let selectedCards = shuffle(allCards).slice(0, numberOfPairs);
  let cards = [...selectedCards, ...selectedCards];

  // Add filler if odd total
  if (cards.length < totalCards) {
    cards.push("⭐");
  }

  return { cards: shuffle(cards), rows, cols };
}

/* Create the board */
function createBoard() {
  gameBoard.innerHTML = '';
  const { cards, rows, cols } = generateCards(currentLevel);

  // update grid
  gameBoard.style.gridTemplateColumns = `repeat(${cols}, 100px)`;
  gameBoard.style.gridTemplateRows = `repeat(${rows}, 100px)`;

  gameCards = cards;

  gameCards.forEach(symbol => {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.symbol = symbol;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-front">?</div>
        <div class="card-back">${symbol}</div>
      </div>
    `;
    card.addEventListener('click', flipCard);
    gameBoard.appendChild(card);
  });

  document.body.className = `level-${currentLevel}`;
}

/* Flip logic */
function flipCard() {
  if (lockBoard) return;
  if (this === firstCard) return;

  this.classList.add('flipped');

  if (!firstCard) {
    firstCard = this;
    if (moves === 0 && seconds === 0 && minutes === 0) {
      startTimer();
    }
    return;
  }

  secondCard = this;
  moves++;
  movesCounter.textContent = moves;

  checkMatch();
}

function checkMatch() {
  if (firstCard.dataset.symbol === secondCard.dataset.symbol) {
    firstCard.removeEventListener('click', flipCard);
    secondCard.removeEventListener('click', flipCard);
    resetBoard();

    // Check if all matched
    if (document.querySelectorAll('.card:not(.flipped)').length === 0) {
      gameWon();
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.classList.remove('flipped');
      secondCard.classList.remove('flipped');
      resetBoard();
    }, 1000);
  }
}

function resetBoard() {
  [firstCard, secondCard, lockBoard] = [null, null, false];
}

/* Show Winner Popup */
function gameWon() {
  stopTimer();
  popup.style.display = "flex";
  finalStats.textContent = `You finished in ${moves} moves and ${minutes}:${seconds < 10 ? '0' + seconds : seconds} time.`;
}

/* Restart */
function resetGame() {
  stopTimer();
  seconds = 0;
  minutes = 0;
  timerDisplay.textContent = "0:00";
  moves = 0;
  movesCounter.textContent = moves;
  popup.style.display = "none";
  createBoard();
}

restartBtn.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', resetGame);

/* Level change */
levelSelect.addEventListener('change', (e) => {
  currentLevel = parseInt(e.target.value);
  resetGame();
});

createBoard();
