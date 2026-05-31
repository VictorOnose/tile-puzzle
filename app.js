const board = document.getElementById('board');
const sizeSelect = document.getElementById('sizeSelect');
const shuffleBtn = document.getElementById('shuffleBtn');
const resetBestBtn = document.getElementById('resetBestBtn');
const timerEl = document.getElementById('timer');
const movesEl = document.getElementById('moves');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');

let n = 4,
    tiles = [],
    timer = 0,
    moves = 0,
    bestKey = '',
    interval = null,
    playing = false;

const keyFor = size => `tilePuzzleBest_${size}`;
const solved = () => [...Array(n * n - 1)].map((_, i) => i + 1).concat(0);

const updateBest = () => {
    bestEl.textContent = localStorage.getItem(bestKey) ?? '—';
};

const startTimer = () => {
    clearInterval(interval);
    interval = setInterval(() => {
        if (playing) timerEl.textContent = ++timer;
    }, 1000);
};

const resetStats = () => {
    timer = 0;
    moves = 0;
    timerEl.textContent = '0';
    movesEl.textContent = '0';
    messageEl.textContent = '';
};

function shuffle() {
    tiles = solved();

    for (let i = 0; i < 1000; i++) {
        const z = tiles.indexOf(0);
        const r = Math.floor(z / n);
        const c = z % n;
        const opts = [];

        if (r > 0) opts.push(z - n);
        if (r < n - 1) opts.push(z + n);
        if (c > 0) opts.push(z - 1);
        if (c < n - 1) opts.push(z + 1);

        const q = opts[Math.floor(Math.random() * opts.length)];
        [tiles[z], tiles[q]] = [tiles[q], tiles[z]];
    }

    playing = true;
    resetStats();
    draw();
    startTimer();
}

function draw() {
    board.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    board.innerHTML = '';

    tiles.forEach((v, i) => {
        const btn = document.createElement('button');
        btn.className =
            'tile' +
            (v === 0 ? ' empty' : v === i + 1 ? ' correct' : '');
        btn.textContent = v || '';
        btn.disabled = v === 0 || !playing;
        btn.setAttribute('aria-label', v ? `Tile ${v}` : 'Empty');
        btn.addEventListener('click', () => move(i));
        board.appendChild(btn);
    });
}

function move(i) {
    const z = tiles.indexOf(0);
    const r1 = Math.floor(i / n);
    const c1 = i % n;
    const r2 = Math.floor(z / n);
    const c2 = z % n;

    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;

    [tiles[i], tiles[z]] = [tiles[z], tiles[i]];
    moves++;
    movesEl.textContent = moves;
    draw();

    if (tiles.every((v, i) => v === 0 || v === i + 1)) win();
}

function win() {
    playing = false;
    clearInterval(interval);
    messageEl.textContent = `You won in ${timer}s and ${moves} moves!`;

    const prev = Number(localStorage.getItem(bestKey));
    if (!prev || timer < prev) {
        localStorage.setItem(bestKey, String(timer));
    }

    updateBest();
    draw();
}

sizeSelect.addEventListener('change', () => {
    n = Number(sizeSelect.value);
    bestKey = keyFor(n);
    updateBest();
    shuffle();
});

shuffleBtn.addEventListener('click', shuffle);

resetBestBtn.addEventListener('click', () => {
    localStorage.removeItem(bestKey);
    updateBest();
});

bestKey = keyFor(n);
updateBest();
shuffle();