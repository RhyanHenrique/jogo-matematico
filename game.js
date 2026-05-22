'use strict';

/* ═══════════════════════════════════════════════════════
   MATH BATTLE — game.js
   Toda a lógica do jogo em um único arquivo.
═══════════════════════════════════════════════════════ */

// ── CONFIGURAÇÃO ──────────────────────────────────────
const CFG = {
  QUESTION_TIME:   12,   // segundos por questão
  FAST_THRESHOLD:   4,   // segundos = resposta "rápida"
  SPEED_STREAK:     3,   // respostas rápidas seguidas → sabotagem
  WIN_STREAK:       5,   // acertos seguidos          → power-up
  TOTAL_Q:         15,   // questões por partida
  RESULT_PAUSE:  2100,   // ms entre resultado e próxima questão
  SAB_DUR:       4000,   // ms dos efeitos shake / ghost
  FREEZE_DUR:    2500,   // ms do efeito freeze
  COLORS: ['#00e5ff', '#ff6030', '#69ff2a', '#e040fb'],
  NAMES:  ['Jogador 1', 'Jogador 2', 'Jogador 3', 'Jogador 4'],
  PTS:    { BASE: 100, SPEED: 50, PENALTY: -20 },
};

const SABOTAGES = [
  { id: 'shake',  name: '🌀 Tremor',    desc: 'Respostas tremendo!',       cls: 'fx-shake',  dur: CFG.SAB_DUR   },
  { id: 'ghost',  name: '👻 Fantasma',  desc: 'Respostas desaparecendo!',  cls: 'fx-ghost',  dur: CFG.SAB_DUR   },
  { id: 'freeze', name: '❄️ Congelado', desc: 'Congelado por 2,5 s!',      cls: 'fx-freeze', dur: CFG.FREEZE_DUR},
];

// ── BANCO DE QUESTÕES ─────────────────────────────────
// Formato: { t: texto, a: resposta correta (string),
//            o: [4 opções], d: dificuldade }
const QBANK = [
  /* ── Potências fáceis ── */
  { t:'2² = ?',   a:'4',   o:['4','2','8','6'],       d:'easy' },
  { t:'3² = ?',   a:'9',   o:['9','6','12','27'],      d:'easy' },
  { t:'5² = ?',   a:'25',  o:['25','10','20','30'],    d:'easy' },
  { t:'4² = ?',   a:'16',  o:['16','8','12','20'],     d:'easy' },
  { t:'2³ = ?',   a:'8',   o:['8','6','4','12'],       d:'easy' },
  { t:'6² = ?',   a:'36',  o:['36','12','18','30'],    d:'easy' },
  { t:'7² = ?',   a:'49',  o:['49','14','21','35'],    d:'easy' },
  { t:'10² = ?',  a:'100', o:['100','20','200','50'],  d:'easy' },
  /* ── Potências médias ── */
  { t:'2⁴ = ?',              a:'16',  o:['16','8','24','32'],      d:'medium' },
  { t:'3³ = ?',              a:'27',  o:['27','9','18','36'],       d:'medium' },
  { t:'2⁵ = ?',              a:'32',  o:['32','16','24','64'],      d:'medium' },
  { t:'4³ = ?',              a:'64',  o:['64','12','32','48'],      d:'medium' },
  { t:'5³ = ?',              a:'125', o:['125','25','75','250'],    d:'medium' },
  { t:'Se x² = 25\nx = ?',   a:'5',   o:['5','10','15','3'],        d:'medium' },
  { t:'Se x² = 64\nx = ?',   a:'8',   o:['8','16','32','4'],        d:'medium' },
  { t:'Se x² = 81\nx = ?',   a:'9',   o:['9','18','27','7'],        d:'medium' },
  /* ── Potências difíceis ── */
  { t:'Se 2^x = 8\nx = ?',   a:'3',   o:['3','2','4','6'],          d:'hard' },
  { t:'Se 2^x = 16\nx = ?',  a:'4',   o:['4','2','8','3'],          d:'hard' },
  { t:'Se 3^x = 27\nx = ?',  a:'3',   o:['3','6','9','2'],          d:'hard' },
  { t:'Se x³ = 27\nx = ?',   a:'3',   o:['3','9','6','4'],          d:'hard' },
  { t:'Se x³ = 125\nx = ?',  a:'5',   o:['5','15','25','10'],       d:'hard' },
  { t:'2⁷ = ?',              a:'128', o:['128','64','256','49'],    d:'hard' },
  { t:'3⁴ = ?',              a:'81',  o:['81','27','36','64'],      d:'hard' },
  /* ── Equações fáceis ── */
  { t:'x + 5 = 10\nx = ?',   a:'5',   o:['5','3','7','15'],         d:'easy' },
  { t:'2x = 8\nx = ?',       a:'4',   o:['4','2','6','16'],         d:'easy' },
  { t:'x - 3 = 7\nx = ?',    a:'10',  o:['10','4','6','21'],        d:'easy' },
  { t:'3x = 12\nx = ?',      a:'4',   o:['4','3','6','9'],          d:'easy' },
  { t:'x + 8 = 15\nx = ?',   a:'7',   o:['7','5','9','23'],         d:'easy' },
  { t:'x / 2 = 6\nx = ?',    a:'12',  o:['12','3','8','4'],         d:'easy' },
  { t:'4x = 20\nx = ?',      a:'5',   o:['5','4','8','16'],         d:'easy' },
  /* ── Equações médias ── */
  { t:'2x + 3 = 11\nx = ?',  a:'4',   o:['4','2','7','5'],          d:'medium' },
  { t:'3x - 5 = 10\nx = ?',  a:'5',   o:['5','3','7','15'],         d:'medium' },
  { t:'4x + 2 = 18\nx = ?',  a:'4',   o:['4','5','3','8'],          d:'medium' },
  { t:'x/2 + 3 = 7\nx = ?',  a:'8',   o:['8','2','10','4'],         d:'medium' },
  { t:'2x - 4 = 8\nx = ?',   a:'6',   o:['6','2','4','12'],         d:'medium' },
  { t:'2(x+1) = 10\nx = ?',  a:'4',   o:['4','3','5','6'],          d:'medium' },
  { t:'6x - 3 = 21\nx = ?',  a:'4',   o:['4','3','6','18'],         d:'medium' },
  /* ── Equações difíceis ── */
  { t:'2x+5 = 3x-2\nx = ?',  a:'7',   o:['7','3','5','10'],         d:'hard' },
  { t:'3(x+2) = 15\nx = ?',  a:'3',   o:['3','5','7','4'],          d:'hard' },
  { t:'5x-3 = 2x+9\nx = ?',  a:'4',   o:['4','2','6','12'],         d:'hard' },
  { t:'4x-7 = 2x+5\nx = ?',  a:'6',   o:['6','2','4','12'],         d:'hard' },
  /* ── Misto difícil ── */
  { t:'x² + 3 = 12\nx = ?',  a:'3',   o:['3','4','9','6'],          d:'hard' },
  { t:'2x² = 18\nx = ?',     a:'3',   o:['3','9','6','4'],          d:'hard' },
  { t:'x² - 5 = 20\nx = ?',  a:'5',   o:['5','15','4','6'],         d:'hard' },
];

// ── CLASSE JOGADOR ────────────────────────────────────
class Player {
  constructor(id, name, color) {
    this.id    = id;
    this.name  = name;
    this.color = color;
    this.score        = 0;
    this.totalCorrect = 0;
    this.totalAnswered= 0;
    this.winStreak    = 0;
    this.speedStreak  = 0;
    this.answer       = null;   // resposta desta rodada
    this.answeredAt   = null;   // timestamp da resposta
    this.effects      = new Set();
    this.doubleDown   = false;  // flag do power-up
  }

  resetRound() {
    this.answer     = null;
    this.answeredAt = null;
  }

  isFrozen()    { return this.effects.has('freeze'); }
  hasAnswered() { return this.answer !== null; }

  /** Tenta registrar a resposta; retorna false se já respondeu ou estiver congelado. */
  submit(val) {
    if (this.hasAnswered() || this.isFrozen()) return false;
    this.answer     = val;
    this.answeredAt = Date.now();
    this.totalAnswered++;
    return true;
  }

  /** Processa resultado da rodada e atualiza streaks/pontuação. */
  processResult(correctAnswer, qStart) {
    const isOk    = this.answer === correctAnswer;
    const answered = this.answer !== null;

    // Consome o double-down independente do resultado
    const useDouble  = this.doubleDown;
    this.doubleDown  = false;

    if (!answered) {
      this.winStreak   = 0;
      this.speedStreak = 0;
      return { isOk: false, answered: false, pts: 0 };
    }

    const secs = (this.answeredAt - qStart) / 1000;
    const fast = secs <= CFG.FAST_THRESHOLD;
    let pts;

    if (isOk) {
      this.totalCorrect++;
      this.winStreak++;
      const speedRatio = Math.max(0, (CFG.QUESTION_TIME - secs) / CFG.QUESTION_TIME);
      pts = CFG.PTS.BASE + Math.round(CFG.PTS.SPEED * speedRatio);
      if (useDouble) pts *= 2;
      this.speedStreak = fast ? this.speedStreak + 1 : 0;
    } else {
      this.winStreak   = 0;
      this.speedStreak = 0;
      pts = CFG.PTS.PENALTY;
    }

    this.score = Math.max(0, this.score + pts);
    return { isOk, answered: true, pts, fast };
  }

  /** Retorna quais power-ups foram desbloqueados nesta rodada. */
  getPowerUps() {
    const list = [];
    if (this.speedStreak > 0 && this.speedStreak % CFG.SPEED_STREAK === 0) list.push('speed');
    if (this.winStreak   > 0 && this.winStreak   % CFG.WIN_STREAK   === 0) list.push('win');
    return list;
  }
}

// ── UTILITÁRIOS ───────────────────────────────────────
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Converte notação ^n e caracteres Unicode para <sup>. */
function fmt(str) {
  return (str || '')
    .replace(/\^(\d+)/g, '<sup>$1</sup>')
    .replace(/\^x/g,     '<sup>x</sup>')
    .replace(/²/g, '<sup>2</sup>')
    .replace(/³/g, '<sup>3</sup>')
    .replace(/⁴/g, '<sup>4</sup>')
    .replace(/⁵/g, '<sup>5</sup>')
    .replace(/⁶/g, '<sup>6</sup>')
    .replace(/⁷/g, '<sup>7</sup>')
    .replace(/⁸/g, '<sup>8</sup>')
    .replace(/\n/g, '<br>');
}

function esc(s) {
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

let _toastTmr;
function showToast(msg, color = '#fff') {
  const el = document.getElementById('toast');
  clearTimeout(_toastTmr);
  el.textContent   = msg;
  el.style.color   = color;
  el.classList.add('show');
  _toastTmr = setTimeout(() => el.classList.remove('show'), 2600);
}

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + name).classList.add('active');
}

/** Monta as questões da partida com distribuição de dificuldade. */
function buildQuestions() {
  const easy   = shuffle(QBANK.filter(q => q.d === 'easy')).slice(0, 5);
  const medium = shuffle(QBANK.filter(q => q.d === 'medium')).slice(0, 6);
  const hard   = shuffle(QBANK.filter(q => q.d === 'hard')).slice(0, 4);
  return shuffle([...easy, ...medium, ...hard])
    .map(q => ({ ...q, o: shuffle(q.o) }));  // embaralha opções
}

// ── ESTADO GLOBAL ─────────────────────────────────────
let players   = [];
let questions = [];
let qIdx      = 0;
let currentQ  = null;
let qStart    = 0;
let timeLeft  = 0;
let timerTmr  = null;

// Fila de power-ups pendentes
let puQueue  = [];
let puIdx    = 0;
let puPlayer = null;   // jogador que ativou o power-up

// ── LÓGICA DO JOGO ────────────────────────────────────

function startGame() {
  // Reset de todos os jogadores
  players.forEach(p => {
    p.score = 0; p.totalCorrect = 0; p.totalAnswered = 0;
    p.winStreak = 0; p.speedStreak = 0;
    p.effects.clear(); p.doubleDown = false;
  });
  questions = buildQuestions();
  qIdx      = 0;
  showScreen('game');
  renderPlayersArea();
  nextQuestion();
}

function nextQuestion() {
  if (qIdx >= questions.length) { endGame(); return; }

  currentQ = questions[qIdx];
  players.forEach(p => p.resetRound());
  timeLeft = CFG.QUESTION_TIME;
  qStart   = Date.now();

  renderQuestion();
  startTimer();
}

function startTimer() {
  clearInterval(timerTmr);
  timerTmr = setInterval(() => {
    timeLeft = Math.max(0, timeLeft - 0.1);
    const ratio = timeLeft / CFG.QUESTION_TIME;

    // Barra de timer
    const bar = document.getElementById('timer-bar');
    bar.style.width = (ratio * 100) + '%';
    bar.style.background =
      ratio > .5  ? 'linear-gradient(90deg,#00e5ff,#9900ff)' :
      ratio > .25 ? 'linear-gradient(90deg,#ffcc00,#ff6600)' :
                    'linear-gradient(90deg,#ff1744,#ff6600)';

    // Texto do tempo
    const qt = document.getElementById('q-time');
    qt.textContent = Math.ceil(timeLeft) + 's';
    qt.style.color = ratio < .25 ? '#ff1744' : '#00e5ff';

    if (timeLeft <= 0) { clearInterval(timerTmr); processResults(); }
  }, 100);
}

/** Registra a resposta de um jogador ao tocar em um botão. */
function onAnswer(pid, answer) {
  const player = players.find(p => p.id === pid);
  if (!player || !player.submit(answer)) return;

  // Trava os botões deste jogador imediatamente
  lockPlayerButtons(pid);

  // Todos responderam? Finaliza a rodada mais cedo
  if (players.every(p => p.hasAnswered())) {
    clearInterval(timerTmr);
    setTimeout(processResults, 350);
  }
}

function lockPlayerButtons(pid) {
  const grid = document.getElementById('ans-' + pid);
  if (grid) [...grid.children].forEach(b => b.classList.add('locked'));
}

function processResults() {
  clearInterval(timerTmr);
  document.getElementById('timer-bar').style.width = '0%';
  document.getElementById('q-time').textContent    = '0s';

  const results = players.map(p => ({
    p,
    r: p.processResult(currentQ.a, qStart),
  }));

  // Destaca botões (certo / errado / resposta correta)
  players.forEach(player => {
    const res  = results.find(x => x.p.id === player.id).r;
    const grid = document.getElementById('ans-' + player.id);
    if (!grid) return;

    [...grid.children].forEach(btn => {
      btn.classList.add('locked');
      if (btn.dataset.ans === currentQ.a)     btn.classList.add('show-ok');
      if (btn.dataset.ans === player.answer)  {
        btn.classList.add(res.isOk ? 'picked-ok' : 'picked-fail');
      }
    });

    if (res.answered) showScorePopup(player.id, res.pts, res.isOk);
  });

  updateHUD();   // pontuação e streaks

  // Coleta power-ups desbloqueados nesta rodada
  puQueue = [];
  players.forEach(p => p.getPowerUps().forEach(type => puQueue.push({ p, type })));

  qIdx++;
  setTimeout(() => puQueue.length ? runPU(0) : nextQuestion(), CFG.RESULT_PAUSE);
}

// ── POWER-UPS ─────────────────────────────────────────

function runPU(idx) {
  puIdx = idx;
  if (idx >= puQueue.length) { nextQuestion(); return; }

  const { p, type } = puQueue[idx];
  puPlayer = p;

  // Monta tela de escolha
  document.getElementById('pu-icon').textContent = type === 'speed' ? '⚡' : '🔥';
  document.getElementById('pu-player').textContent = p.name;
  document.getElementById('pu-player').style.color = p.color;
  document.getElementById('pu-reason').textContent = type === 'speed'
    ? `${CFG.SPEED_STREAK} respostas rápidas seguidas!`
    : `${CFG.WIN_STREAK} acertos consecutivos!`;

  document.getElementById('powerup-options').innerHTML = `
    <button class="opt-btn" data-choice="double">
      <span class="opt-icon">🎯</span>
      <div>
        <div class="opt-title">Dobrar Pontos!</div>
        <div class="opt-desc">Próxima questão é difícil e vale o dobro.</div>
      </div>
    </button>
    <button class="opt-btn" data-choice="sabotage">
      <span class="opt-icon">💥</span>
      <div>
        <div class="opt-title">Sabotar Adversário!</div>
        <div class="opt-desc">Aplique um efeito perturbador num oponente.</div>
      </div>
    </button>
  `;

  showScreen('powerup');
}

function handlePUChoice(choice) {
  if (choice === 'double') {
    // Ativa o flag e injeta uma questão difícil
    puPlayer.doubleDown = true;
    const hardPool = QBANK.filter(q => q.d === 'hard');
    const src      = hardPool[Math.floor(Math.random() * hardPool.length)];
    questions.splice(qIdx, 0, { ...src, o: shuffle(src.o) });

    showToast(`${puPlayer.name}: próxima questão vale o DOBRO! 🔥`, puPlayer.color);
    showScreen('game');
    updateHUD();
    runPU(puIdx + 1);

  } else {
    // Exibe tela de seleção de alvo
    const opponents = players.filter(p => p.id !== puPlayer.id);
    document.getElementById('sab-sub').textContent = `Jogada de ${puPlayer.name}`;
    document.getElementById('sabotage-targets').innerHTML = opponents.map(opp => `
      <button class="opt-btn" data-tid="${opp.id}">
        <span style="
          display:inline-block;width:14px;height:14px;
          border-radius:50%;background:${opp.color};flex-shrink:0
        "></span>
        <div>
          <div class="opt-title" style="color:${opp.color}">${esc(opp.name)}</div>
          <div class="opt-desc">${opp.score} pontos</div>
        </div>
      </button>
    `).join('');
    showScreen('sabotage');
  }
}

function handleSabotageTarget(tid) {
  const target  = players.find(p => p.id === tid);
  const sab     = SABOTAGES[Math.floor(Math.random() * SABOTAGES.length)];
  applySabotage(target, sab);
  showScreen('game');
  runPU(puIdx + 1);
}

function applySabotage(target, sab) {
  const zone = document.querySelector(`.p-zone[data-pid="${target.id}"]`);
  if (!zone) return;

  // Remove e re-aplica para reiniciar a animação
  zone.classList.remove(sab.cls);
  void zone.offsetWidth;
  zone.classList.add(sab.cls);
  target.effects.add(sab.id);

  setTimeout(() => {
    zone.classList.remove(sab.cls);
    target.effects.delete(sab.id);
  }, sab.dur);

  showToast(`${target.name} sabotado! ${sab.name}`, '#ff1744');
}

function endGame() {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const medals = ['🥇','🥈','🥉','4️⃣'];

  document.getElementById('go-winner').textContent = sorted[0].name;
  document.getElementById('go-winner').style.color = sorted[0].color;

  document.getElementById('go-scores').innerHTML = sorted.map((p, i) => `
    <div class="sc-row ${i === 0 ? 'first' : ''}">
      <span class="sc-rank">${medals[i]}</span>
      <div class="sc-dot" style="background:${p.color}"></div>
      <span class="sc-name">${esc(p.name)}</span>
      <span class="sc-pts" style="color:${p.color}">${p.score}</span>
      <span class="sc-stat">${p.totalCorrect}/${p.totalAnswered} ✓</span>
    </div>
  `).join('');

  showScreen('gameover');
}

// ── RENDERIZAÇÃO ──────────────────────────────────────

function renderPlayersArea() {
  const n      = players.length;
  const basis  = n <= 3 ? `${100 / n}%` : '50%';
  const height = n <= 3 ? '100%' : '50%';

  document.getElementById('players-area').innerHTML = players.map(p => `
    <div class="p-zone" data-pid="${p.id}"
         style="flex:0 0 ${basis};height:${height}">
      <div class="zone-head" style="border-color:${p.color}">
        <span class="zone-name" style="color:${p.color}">${esc(p.name)}</span>
        <span class="zone-score" id="sc-${p.id}" style="color:${p.color}">0</span>
      </div>
      <div class="zone-streaks">
        <div class="s-pill" id="ws-${p.id}">🔥 0</div>
        <div class="s-pill" id="ss-${p.id}">⚡ 0</div>
      </div>
      <div class="answers" id="ans-${p.id}"></div>
    </div>
  `).join('');
}

function renderQuestion() {
  document.getElementById('q-num').textContent = `Questão ${qIdx + 1} / ${questions.length}`;
  document.getElementById('q-text').innerHTML  = fmt(currentQ.t);

  players.forEach(p => {
    document.getElementById('ans-' + p.id).innerHTML = currentQ.o.map(opt => `
      <button class="ans-btn" data-pid="${p.id}" data-ans="${opt}">
        ${fmt(opt)}
      </button>
    `).join('');
  });
}

function updateHUD() {
  players.forEach(p => {
    const sc   = document.getElementById('sc-'  + p.id);
    const ws   = document.getElementById('ws-'  + p.id);
    const ss   = document.getElementById('ss-'  + p.id);
    const zone = document.querySelector(`.p-zone[data-pid="${p.id}"]`);

    if (sc) sc.textContent = p.score;
    if (ws) {
      ws.textContent = `🔥 ${p.winStreak}`;
      ws.className   = 's-pill' + (p.winStreak   > 0 ? ' on-win' : '');
    }
    if (ss) {
      ss.textContent = `⚡ ${p.speedStreak}`;
      ss.className   = 's-pill' + (p.speedStreak > 0 ? ' on-spd' : '');
    }
    // Indicador visual de double-down
    if (zone) zone.classList.toggle('dbl', p.doubleDown);
  });
}

function showScorePopup(pid, pts, isOk) {
  const zone = document.querySelector(`.p-zone[data-pid="${pid}"]`);
  if (!zone) return;
  const el = document.createElement('div');
  el.className   = 'score-pop';
  el.textContent = pts >= 0 ? `+${pts}` : String(pts);
  el.style.color = isOk ? '#00e676' : '#ff1744';
  zone.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// ── SETUP (tela de configuração) ──────────────────────
let playerCount = 2;

function renderPlayerInputs(n) {
  playerCount = n;
  document.getElementById('player-inputs').innerHTML =
    `<p class="label">NOMES DOS JOGADORES</p>` +
    Array.from({ length: n }, (_, i) => `
      <div class="p-row">
        <div class="p-dot" style="background:${CFG.COLORS[i]}"></div>
        <span class="p-lbl">P${i + 1}</span>
        <input id="pn-${i}" type="text"
               placeholder="${CFG.NAMES[i]}"
               maxlength="12" autocomplete="off">
      </div>
    `).join('');
}

// ── INICIALIZAÇÃO ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {

  // Tela inicial
  renderPlayerInputs(2);

  // ── Menu ──
  document.getElementById('btn-start').onclick = () => showScreen('setup');

  // ── Setup ──
  document.getElementById('btn-back').onclick = () => showScreen('menu');

  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderPlayerInputs(parseInt(btn.dataset.count));
    };
  });

  document.getElementById('btn-play').onclick = () => {
    players = Array.from({ length: playerCount }, (_, i) => {
      const inp  = document.getElementById('pn-' + i);
      const name = inp?.value.trim() || CFG.NAMES[i];
      return new Player(i, name, CFG.COLORS[i]);
    });
    startGame();
  };

  // ── Jogo: delegação de cliques nas respostas ──
  document.getElementById('players-area').addEventListener('click', e => {
    const btn = e.target.closest('.ans-btn');
    if (!btn || btn.classList.contains('locked')) return;
    onAnswer(parseInt(btn.dataset.pid), btn.dataset.ans);
  });

  // ── Power-up: escolha ──
  document.getElementById('powerup-options').addEventListener('click', e => {
    const btn = e.target.closest('[data-choice]');
    if (btn) handlePUChoice(btn.dataset.choice);
  });

  // ── Sabotagem: escolha do alvo ──
  document.getElementById('sabotage-targets').addEventListener('click', e => {
    const btn = e.target.closest('[data-tid]');
    if (btn) handleSabotageTarget(parseInt(btn.dataset.tid));
  });

  // ── Game over ──
  document.getElementById('btn-restart').onclick = startGame;
  document.getElementById('btn-menu').onclick    = () => showScreen('menu');
});