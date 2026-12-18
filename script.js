
// Follow the Color game + final fireworks surprise.

const canvas = document.getElementById('fireworks');
const ctx = canvas.getContext('2d');

let width = 0;
let height = 0;
let dpr = 1;

let particles = [];
let rockets = [];
let lastLaunch = 0;
let fireworksActive = false;

const colors = [
  '#ff9fc8',
  '#ffd1e5',
  '#f8c76b',
  '#c9a7ff',
  '#ffffff',
  '#ff78a9'
];

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);

  width = window.innerWidth;
  height = window.innerHeight;

  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();

function launchRocket() {
  const x = width * (.12 + Math.random() * .76);

  rockets.push({
    x,
    y: height + 10,
    targetY: height * (.13 + Math.random() * .43),
    vx: (Math.random() - .5) * 1.2,
    speed: 5 + Math.random() * 2,
    color: colors[Math.floor(Math.random() * colors.length)]
  });
}

function explode(rocket) {
  const count = 65 + Math.floor(Math.random() * 35);

  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * i / count;
    const speed = 1.1 + Math.random() * 4.2;

    particles.push({
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: .008 + Math.random() * .009,
      radius: 1 + Math.random() * 2.1,
      color: rocket.color,
      gravity: .025 + Math.random() * .025
    });
  }

  for (let i = 0; i < 18; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2.2;

    particles.push({
      x: rocket.x,
      y: rocket.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      decay: .018,
      radius: .8 + Math.random(),
      color: '#fff4fa',
      gravity: .015
    });
  }
}

function frame(time) {
  ctx.clearRect(0, 0, width, height);

  if (
    fireworksActive &&
    time - lastLaunch > 330 + Math.random() * 320
  ) {
    launchRocket();
    lastLaunch = time;
  }

  const moving = [];

  for (const r of rockets) {
    r.x += r.vx;
    r.y -= r.speed;

    ctx.beginPath();
    ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
    ctx.fillStyle = r.color;
    ctx.fill();

    if (r.y <= r.targetY) {
      explode(r);
    } else {
      moving.push(r);
    }
  }

  rockets = moving;

  particles = particles.filter(p => p.alpha > 0);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;

    p.vy += p.gravity;
    p.vx *= .992;
    p.vy *= .992;

    p.alpha -= p.decay;

    ctx.globalAlpha = Math.max(0, p.alpha);

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    ctx.fillStyle = p.color;
    ctx.shadowBlur = 12;
    ctx.shadowColor = p.color;

    ctx.fill();
  }

  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;

  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);


// GAME ELEMENTS

const colorNames = ['RED', 'BLUE', 'GREEN', 'YELLOW'];

const colorHex = {
  RED: '#ed5a69',
  BLUE: '#70b8ff',
  GREEN: '#65dda7',
  YELLOW: '#f3d16b'
};

const gameCard = document.getElementById('gameCard');
const prompt = document.getElementById('prompt');
const feedback = document.getElementById('feedback');

const roundLabel = document.getElementById('roundLabel');
const scoreLabel = document.getElementById('scoreLabel');
const progressBar = document.getElementById('progressBar');

const startButton = document.getElementById('startButton');
const choices = [...document.querySelectorAll('.color-choice')];

const loveMessage = document.getElementById('loveMessage');
const finalSong = document.getElementById('finalSong');

const passwordScreen = document.getElementById('passwordScreen');
const passwordInput = document.getElementById('passwordInput');
const unlockButton = document.getElementById('unlockButton');
const passwordError = document.getElementById('passwordError');

let round = 0;
let score = 0;
let target = '';
let locked = true;


// GAME FUNCTIONS

function nextRound() {
  if (round >= 10) {
    finishGame();
    return;
  }

  round++;

  target = colorNames[
    Math.floor(Math.random() * colorNames.length)
  ];

  roundLabel.textContent = `ROUND ${round} / 10`;
  scoreLabel.textContent = `SCORE: ${score}`;

  progressBar.style.width = `${(round - 1) * 10}%`;

  prompt.textContent = target;
  prompt.style.color = colorHex[target];

  choices.forEach(button => {
    button.disabled = false;
  });

  feedback.textContent = 'Tap the matching color!';

  locked = false;
}

function startGame() {
  round = 0;
  score = 0;
  locked = true;

  startButton.hidden = true;

  nextRound();
}


// ANSWER BUTTONS

choices.forEach(button => {
  button.addEventListener('click', () => {
    if (locked) return;

    locked = true;

    choices.forEach(choice => {
      choice.disabled = true;
    });

    if (button.dataset.color.toUpperCase() === target) {
      score++;
      feedback.textContent = 'Correct! Nice one ✨';
    } else {
      feedback.textContent = `Not quite! It was ${target}.`;
    }

    scoreLabel.textContent = `SCORE: ${score}`;
    progressBar.style.width = `${round * 10}%`;

    window.setTimeout(nextRound, 420);
  });
});

startButton.addEventListener('click', startGame);


// FINISH GAME: SHOW PASSWORD

function finishGame() {
  gameCard.classList.add('hide');

  window.setTimeout(() => {
    gameCard.hidden = true;

    passwordScreen.hidden = false;
    passwordInput.value = '';
    passwordError.textContent = '';

  }, 650);
}


// CHECK PASSWORD

function checkPassword() {
  if (passwordInput.value.trim() === '23/9/2008') {

    unlockButton.disabled = true;

    passwordScreen.classList.add('hide');

    window.setTimeout(() => {
      passwordScreen.hidden = true;

      startFinalSurprise();

    }, 650);

  } else {
    passwordError.textContent = 'Wrong date! Try again.';

    passwordInput.value = '';
    passwordInput.focus();
  }
}

unlockButton.addEventListener('click', checkPassword);

passwordInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    checkPassword();
  }
});


// FINAL SURPRISE: FIREWORKS + SONG + MESSAGE

function startFinalSurprise() {

  // Start fireworks
  fireworksActive = true;
  lastLaunch = 0;

  // Start song at the same time
  finalSong.volume = 0.75;
  finalSong.currentTime = 0;

  finalSong.play().catch(() => {
    document.getElementById('songNote').textContent =
      'Please check the MP3 file.';
  });

  // Show final message after 5 seconds
  window.setTimeout(() => {
    loveMessage.classList.add('show');
  }, 5000);
}
