(() => {
  const arena = document.querySelector('#arena');
  const basket = document.querySelector('#basket');
  const overlay = document.querySelector('#overlay');
  const startButton = document.querySelector('#startButton');
  const scoreNode = document.querySelector('#score');
  const livesNode = document.querySelector('#lives');
  const roundText = document.querySelector('#roundText');
  const bestNode = document.querySelector('#bestScore');
  const soundButton = document.querySelector('#soundButton');
  const keys = new Set();
  let score = 0, lives = 3, best = Number(localStorage.getItem('catchTheDayBest') || 0);
  let running = false, lastFrame = 0, elapsed = 0, spawnTimer = 0, animation = 0, pointerDown = false, targetX = null;
  let items = [], audioOn = false, audioContext = null;
  const goodItems = ['🍓', '🍋', '🍊', '🍐', '🍒', '🍑', '🍎'];
  bestNode.textContent = best;

  function updateHud() {
    scoreNode.textContent = String(score).padStart(3, '0');
    livesNode.textContent = '❤️'.repeat(lives) + '🩶'.repeat(3 - lives);
  }
  function playTone(freq = 580) {
    if (!audioOn) return;
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioContext.createOscillator(), gain = audioContext.createGain();
      osc.frequency.value = freq; gain.gain.setValueAtTime(.06, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + .13);
      osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime + .14);
    } catch (_) { /* Audio is an optional enhancement. */ }
  }
  // The basket uses translateX(-50%), so its CSS left value is its center.
  function basketX() { return basket.offsetLeft; }
  function moveBasket(x) {
    const half = basket.offsetWidth / 2;
    const clamped = Math.max(half + 4, Math.min(arena.clientWidth - half - 4, x));
    basket.style.left = `${clamped}px`;
  }
  function spawnItem() {
    const el = document.createElement('div');
    const isCloud = Math.random() < .19;
    el.className = 'item'; el.textContent = isCloud ? '🌧️' : goodItems[Math.floor(Math.random() * goodItems.length)];
    const size = 31;
    const x = 14 + Math.random() * Math.max(1, arena.clientWidth - size - 28);
    el.style.left = `${x}px`; el.style.top = '-38px'; arena.append(el);
    items.push({ el, x, y: -38, speed: 115 + Math.random() * 65 + Math.min(score * .3, 80), cloud: isCloud });
  }
  function finish() {
    running = false; cancelAnimationFrame(animation);
    roundText.textContent = '这一局结束啦';
    if (score > best) { best = score; localStorage.setItem('catchTheDayBest', String(best)); bestNode.textContent = best; }
    document.querySelector('#overlayTitle').textContent = score >= 100 ? '你接住了好多快乐！' : '再来一小局？';
    document.querySelector('#overlayText').textContent = `这次收集到 ${score} 分。每一次接住，都是一点好心情。`;
    startButton.innerHTML = '再玩一次 <span>→</span>';
    overlay.classList.remove('hidden');
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - lastFrame) / 1000 || 0, .04); lastFrame = now;
    elapsed += dt; spawnTimer += dt;
    const speed = 390;
    if (targetX !== null) moveBasket(basketX() + Math.sign(targetX - basketX()) * Math.min(Math.abs(targetX - basketX()), speed * dt));
    else if (keys.has('ArrowLeft') || keys.has('a')) moveBasket(basketX() - speed * dt);
    else if (keys.has('ArrowRight') || keys.has('d')) moveBasket(basketX() + speed * dt);
    if (spawnTimer > Math.max(.42, .86 - elapsed * .006)) { spawnTimer = 0; spawnItem(); }
    const basketRect = { left: basketX() - basket.offsetWidth / 2 + 5, right: basketX() + basket.offsetWidth / 2 - 5, top: arena.clientHeight - basket.offsetHeight - 18 };
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i]; item.y += item.speed * dt; item.el.style.transform = `translateY(${item.y}px)`;
      if (item.y + 26 >= basketRect.top && item.y <= basketRect.top + 42 && item.x + 28 >= basketRect.left && item.x <= basketRect.right) {
        if (item.cloud) { lives--; playTone(180); }
        else { score += 10; playTone(620 + Math.random() * 220); }
        item.el.remove(); items.splice(i, 1); updateHud();
        if (lives <= 0) { finish(); return; }
      } else if (item.y > arena.clientHeight + 40) { item.el.remove(); items.splice(i, 1); }
    }
    roundText.textContent = `${Math.max(0, 45 - Math.floor(elapsed))} 秒快乐收集中`;
    if (elapsed >= 45) { finish(); return; }
    animation = requestAnimationFrame(frame);
  }
  function start() {
    items.forEach(item => item.el.remove()); items = [];
    score = 0; lives = 3; elapsed = 0; spawnTimer = .25; running = true;
    updateHud(); roundText.textContent = '45 秒快乐收集中';
    basket.style.left = '50%'; overlay.classList.add('hidden');
    lastFrame = performance.now(); animation = requestAnimationFrame(frame);
  }
  startButton.addEventListener('click', start);
  window.addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys.add(key);
  });
  window.addEventListener('keyup', e => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
  window.addEventListener('blur', () => { keys.clear(); pointerDown = false; targetX = null; });
  function pointerAt(event) { const rect = arena.getBoundingClientRect(); targetX = event.clientX - rect.left; }
  arena.addEventListener('pointerdown', e => { if (!running || e.target.closest('button')) return; pointerDown = true; pointerAt(e); arena.setPointerCapture(e.pointerId); });
  arena.addEventListener('pointermove', e => { if (pointerDown) pointerAt(e); });
  arena.addEventListener('pointerup', () => { pointerDown = false; targetX = null; });
  arena.addEventListener('pointercancel', () => { pointerDown = false; targetX = null; });
  function holdButton(button, direction) {
    const down = e => { e.preventDefault(); keys.add(direction); };
    const up = () => keys.delete(direction);
    button.addEventListener('pointerdown', down); button.addEventListener('pointerup', up);
    button.addEventListener('pointerleave', up); button.addEventListener('pointercancel', up);
  }
  holdButton(document.querySelector('#leftButton'), 'ArrowLeft');
  holdButton(document.querySelector('#rightButton'), 'ArrowRight');
  soundButton.addEventListener('click', () => {
    audioOn = !audioOn; soundButton.textContent = audioOn ? '♫' : '♪';
    soundButton.setAttribute('aria-label', audioOn ? '关闭音效' : '开启音效');
    if (audioOn) playTone(700);
  });
  updateHud();
})();
