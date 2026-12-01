// Small interactions for Brownie's birthday page.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal each section as it enters the viewport.
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((item) => revealObserver.observe(item));

// A gentle pointer tilt gives the photo and keepsake cards a little depth.
if (!reduceMotion && window.matchMedia('(pointer:fine)').matches) {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      const base = card.classList.contains('gallery-tall') ? 'rotate(-2deg)' : card.classList.contains('gallery-small') ? 'rotate(2deg)' : '';
      card.style.transform = `${base} perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 8}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
}

// Open and close the birthday letter.
const letterCard = document.querySelector('#letter-card');
const openLetter = document.querySelector('#open-letter');
openLetter.addEventListener('click', () => {
  const isOpen = letterCard.classList.toggle('is-open');
  openLetter.setAttribute('aria-expanded', String(isOpen));
  openLetter.innerHTML = isOpen ? 'Close your letter <span>↗</span>' : 'Open your letter <span>↗</span>';
  document.querySelector('#letter-hidden').setAttribute('aria-hidden', String(!isOpen));
});

// Flip the hero portrait to reveal a personal little message.
const portraitCard = document.querySelector('#portrait-card');
const flipPhoto = document.querySelector('#flip-photo');
const barbieStage = document.querySelector('#barbie-stage');
let barbieTimers = [];
let flipBusy = false;

function launchBirthdayBloom() {
  document.querySelectorAll('.birthday-petal,.birthday-bloom-glow').forEach((item) => item.remove());
  const photo = document.querySelector('#portrait-card').getBoundingClientRect();
  const centerX = photo.left + photo.width / 2;
  const centerY = photo.top + photo.height * 0.42;
  const glow = document.createElement('div');
  glow.className = 'birthday-bloom-glow';
  glow.style.setProperty('--bloom-x', `${centerX}px`);
  glow.style.setProperty('--bloom-y', `${centerY}px`);
  document.body.append(glow);
  window.setTimeout(() => glow.remove(), 1500);

  const flowers = ['✿', '❀', '✽', '✧', '♥', '✦', '✳', '❁'];
  const palette = ['#f4a6b8', '#f6d181', '#d99ac9', '#fff0d5', '#e96c88', '#a9c78c'];
  const count = reduceMotion ? 24 : 110;
  for (let index = 0; index < count; index += 1) {
    const petal = document.createElement('span');
    petal.className = 'birthday-petal';
    petal.textContent = flowers[index % flowers.length];
    petal.style.setProperty('--petal-color', palette[index % palette.length]);
    petal.style.setProperty('--petal-size', `${12 + Math.random() * 20}px`);
    if (reduceMotion) {
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.top = `${Math.random() * 100}vh`;
      window.setTimeout(() => petal.remove(), 2200);
    } else {
      petal.style.setProperty('--petal-x', `${centerX}px`);
      petal.style.setProperty('--petal-y', `${centerY}px`);
      petal.style.setProperty('--petal-dx', `${Math.random() * window.innerWidth - centerX}px`);
      petal.style.setProperty('--petal-dy', `${Math.random() * window.innerHeight - centerY}px`);
      petal.style.setProperty('--petal-rotation', `${Math.random() * 900 - 450}deg`);
      petal.style.setProperty('--petal-life', `${2.5 + Math.random() * 2}s`);
      petal.style.setProperty('--petal-delay', `${Math.random() * 0.22}s`);
      window.setTimeout(() => petal.remove(), 5000);
    }
    document.body.append(petal);
  }
}

function runBarbieBouquet(targetFlipped, onComplete, delay = 0) {
  barbieTimers.forEach(window.clearTimeout);
  barbieTimers = [];
  barbieStage.classList.remove('is-arriving', 'is-at-photo', 'is-pushing', 'is-bursting', 'is-leaving');
  const timer = (callback, milliseconds) => {
    const id = window.setTimeout(callback, milliseconds);
    barbieTimers.push(id);
  };
  timer(() => {
    barbieStage.classList.add('is-arriving');
    timer(() => {
      barbieStage.classList.remove('is-arriving');
      barbieStage.classList.add('is-at-photo');
      timer(() => {
        barbieStage.classList.add('is-pushing');
        portraitCard.classList.toggle('is-flipped', targetFlipped);
        timer(() => {
          barbieStage.classList.remove('is-pushing');
          barbieStage.classList.add('is-bursting');
          launchBirthdayBloom();
          timer(() => {
            barbieStage.classList.remove('is-bursting');
            barbieStage.classList.add('is-leaving');
            timer(() => {
              barbieStage.classList.remove('is-at-photo', 'is-leaving');
              onComplete();
            }, reduceMotion ? 0 : 1200);
          }, reduceMotion ? 0 : 1600);
        }, reduceMotion ? 0 : 650);
      }, reduceMotion ? 0 : 350);
    }, reduceMotion ? 0 : 2500);
  }, delay);
}

flipPhoto.addEventListener('click', () => {
  if (flipBusy) return;
  flipBusy = true;
  const currentlyFlipped = portraitCard.classList.contains('is-flipped');
  const targetFlipped = !currentlyFlipped;
  flipPhoto.disabled = true;
  flipPhoto.setAttribute('aria-busy', 'true');
  flipPhoto.innerHTML = 'Barbie is on her way <span>✿</span>';
  runBarbieBouquet(targetFlipped, () => {
    flipPhoto.setAttribute('aria-pressed', String(targetFlipped));
    flipPhoto.removeAttribute('aria-busy');
    flipPhoto.disabled = false;
    flipPhoto.innerHTML = targetFlipped ? 'Back to Brownie <span>↻</span>' : 'Flip for a little note <span>↻</span>';
    flipBusy = false;
  });
});

// Scatter a few background sparkles without creating a large animation workload.
const sparkleField = document.querySelector('.sparkle-field');
['✦', '✧', '·', '✳', '✦', '✧', '·', '✦'].forEach((symbol, index) => {
  const sparkle = document.createElement('span');
  sparkle.className = 'sparkle';
  sparkle.textContent = symbol;
  sparkle.style.left = `${8 + ((index * 37) % 88)}%`;
  sparkle.style.top = `${12 + ((index * 53) % 78)}%`;
  sparkle.style.fontSize = `${9 + (index % 3) * 5}px`;
  sparkle.style.animationDelay = `${index * 0.43}s`;
  sparkleField.append(sparkle);
});

// Archery mini-game controls and birthday wish interactions.
const wishButton = document.querySelector('#wish-button');
const wishMessage = document.querySelector('#wish-message');
const catchHint = document.querySelector('#catch-hint');
const flyingKitkat = document.querySelector('#flying-kitkat');
const teddyStage = document.querySelector('#teddy-stage');
const teddySpeech = document.querySelector('#teddy-speech');
const teddyGift = document.querySelector('#teddy-gift');
const teddyArt = document.querySelector('#teddy-art');
const caughtOverlay = document.querySelector('#caught-overlay');
const closeCaught = document.querySelector('#close-caught');
const reasonConstellation = document.querySelector('#reason-constellation');
const reasonCount = document.querySelector('#reason-count');
const reasonMessage = document.querySelector('#reason-message');
const reasonButton = document.querySelector('#reason-button');
const timeCapsuleCard = document.querySelector('#time-capsule-card');
const capsuleStatus = document.querySelector('#capsule-status');
const capsuleOpen = document.querySelector('#capsule-open');
const capsuleOverlay = document.querySelector('#capsule-overlay');
const capsuleClose = document.querySelector('#capsule-close');
const capsuleSteps = [...document.querySelectorAll('[data-capsule-step]')];
const soundtrackToggle = document.querySelector('#soundtrack-toggle');
const soundtrackNext = document.querySelector('#soundtrack-next');
const soundtrackStatus = document.querySelector('#soundtrack-status');
let wishMade = false;
let kitkatMove;
let dismissTimer;
const balloonArchery = document.querySelector('#balloon-archery');
const huntPlayfield = document.querySelector('#hunt-playfield');
const balloonTargets = [...document.querySelectorAll('.hunt-balloon-target')];
const huntCount = document.querySelector('#hunt-count');
const huntProgress = [...document.querySelectorAll('#hunt-progress i')];
const huntStatus = document.querySelector('#hunt-status');
const huntStart = document.querySelector('#hunt-start');
const huntBow = document.querySelector('#hunt-bow');
const huntAimArrow = document.querySelector('#hunt-aim-arrow');
const huntProjectiles = document.querySelector('#hunt-projectiles');
let balloonsPopped = 0;
let huntHideTimers = [];
let balloonStates = [];
let arrowShots = [];
let huntFrame = 0;
let huntPreviousFrame = 0;
let huntActive = false;
let huntPointerIsAiming = false;
let huntAimAngle = 0;
let kitkatCaught = false;
let teddyHomeTimer;
let teddyReturnTimer;
let reasonsRevealed = 0;
let soundtrackContext = null;
let soundtrackTimer = 0;
let soundtrackPlaying = false;
let soundtrackTrackIndex = 0;
let soundtrackNoteIndex = 0;

const birthdayReasons = [
  'Your charm makes everyday moments feel a little more golden.',
  'You have a lovely way of making people feel welcome.',
  'Your support means more than you probably know.',
  'You are someone people can count on.',
  'Your smart mind notices the details that matter.',
  'Your brilliance deserves to be celebrated out loud.',
  'Your smile has its own kind of magic.',
  'You make kindness look effortless.',
  'You bring warmth wherever you go.',
  'Your ideas make the world more interesting.',
  'You have a bright spark that belongs only to you.',
  'You make the people around you feel a little more supported.',
  'Your thoughtful heart is one of your loveliest qualities.',
  'You are allowed to be proud of everything you are becoming.',
  'Your curiosity makes room for wonderful new things.',
  'Your presence can turn an ordinary day into a good one.',
  'You deserve the same care you give so freely to others.',
  'There is so much possibility in the way you think.',
  'Your next chapter has room for every dream you carry.',
  'And most of all, Brownie: you are loved exactly as you are.'
];

const birthdayTunes = [
  { title: 'Golden Hour', notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46] },
  { title: 'Soft Sparkles', notes: [392, 523.25, 659.25, 783.99, 659.25, 523.25, 587.33, 783.99] },
  { title: 'Chapter Twenty', notes: [493.88, 587.33, 659.25, 880, 783.99, 659.25, 587.33, 523.25] }
];

function updateTimeCapsule() {
  const complete = {
    reasons: reasonsRevealed >= birthdayReasons.length,
    balloons: balloonsPopped >= 5,
    kitkat: kitkatCaught
  };
  capsuleSteps.forEach((step) => {
    const isComplete = complete[step.dataset.capsuleStep];
    step.classList.toggle('is-complete', isComplete);
    step.querySelector('.capsule-check').textContent = isComplete ? '♥' : '○';
  });
  const unlocked = Object.values(complete).every(Boolean);
  capsuleOpen.disabled = !unlocked;
  timeCapsuleCard.classList.toggle('is-unlocked', unlocked);
  capsuleStatus.textContent = unlocked
    ? 'You did it, Brownie. Your little note is ready whenever you are. ♥'
    : 'Finish the little birthday challenges to open your time capsule.';
}

for (let index = 0; index < birthdayReasons.length; index += 1) {
  const star = document.createElement('span');
  star.className = 'reason-star';
  star.textContent = '✦';
  star.setAttribute('aria-hidden', 'true');
  reasonConstellation.append(star);
}

reasonButton.addEventListener('click', () => {
  if (reasonsRevealed >= birthdayReasons.length) return;
  reasonMessage.classList.remove('is-revealing');
  void reasonMessage.offsetWidth;
  reasonMessage.textContent = birthdayReasons[reasonsRevealed];
  reasonMessage.classList.add('is-revealing');
  reasonConstellation.children[reasonsRevealed].classList.add('is-lit');
  reasonsRevealed += 1;
  reasonCount.textContent = String(reasonsRevealed);
  reasonConstellation.setAttribute('aria-label', `${reasonsRevealed} of 20 stars lit`);
  if (reasonsRevealed === birthdayReasons.length) {
    reasonMessage.textContent = 'All twenty stars are yours, Brownie. You make a constellation all by yourself. ♥';
    reasonButton.disabled = true;
    reasonButton.innerHTML = 'All 20 stars are lit <span>♥</span>';
  } else {
    reasonButton.innerHTML = `Reveal reason ${reasonsRevealed + 1} <span>✦</span>`;
  }
  updateTimeCapsule();
});

function updateSoundtrackControls() {
  const currentTune = birthdayTunes[soundtrackTrackIndex];
  soundtrackStatus.textContent = soundtrackPlaying ? `Playing · ${currentTune.title}` : `Off · ${currentTune.title}`;
  soundtrackToggle.setAttribute('aria-pressed', String(soundtrackPlaying));
  soundtrackToggle.setAttribute('aria-label', `${soundtrackPlaying ? 'Pause' : 'Play'} the ${currentTune.title} birthday tune`);
  soundtrackNext.title = `Next tune · ${birthdayTunes[(soundtrackTrackIndex + 1) % birthdayTunes.length].title}`;
}

function playSoftTone(frequency, startTime, level) {
  const oscillator = soundtrackContext.createOscillator();
  const volume = soundtrackContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, startTime);
  volume.gain.setValueAtTime(0.0001, startTime);
  volume.gain.exponentialRampToValueAtTime(level, startTime + 0.035);
  volume.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.68);
  oscillator.connect(volume);
  volume.connect(soundtrackContext.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + 0.7);
}

function playSoundtrackNote() {
  if (!soundtrackContext || soundtrackContext.state !== 'running') return;
  const tune = birthdayTunes[soundtrackTrackIndex];
  const noteNumber = soundtrackNoteIndex;
  const frequency = tune.notes[noteNumber % tune.notes.length];
  const now = soundtrackContext.currentTime + 0.015;
  playSoftTone(frequency, now, 0.045);
  if (noteNumber % 4 === 0) playSoftTone(frequency / 2, now, 0.012);
  soundtrackNoteIndex += 1;
}

function queueSoundtrack() {
  window.clearInterval(soundtrackTimer);
  soundtrackTimer = 0;
  if (!soundtrackPlaying || !soundtrackContext) return;
  soundtrackContext.resume().then(() => {
    if (!soundtrackPlaying) return;
    playSoundtrackNote();
    soundtrackTimer = window.setInterval(playSoundtrackNote, 720);
  }).catch(() => {
    soundtrackPlaying = false;
    soundtrackStatus.textContent = 'Sound unavailable';
    updateSoundtrackControls();
  });
}

soundtrackToggle.addEventListener('click', () => {
  if (soundtrackPlaying) {
    soundtrackPlaying = false;
    window.clearInterval(soundtrackTimer);
    soundtrackTimer = 0;
    if (soundtrackContext && soundtrackContext.state === 'running') soundtrackContext.suspend();
  } else {
    const AudioContextType = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextType) {
      soundtrackStatus.textContent = 'Sound unavailable';
      return;
    }
    if (!soundtrackContext) soundtrackContext = new AudioContextType();
    soundtrackPlaying = true;
    soundtrackNoteIndex = 0;
    queueSoundtrack();
  }
  updateSoundtrackControls();
});

soundtrackNext.addEventListener('click', () => {
  soundtrackTrackIndex = (soundtrackTrackIndex + 1) % birthdayTunes.length;
  soundtrackNoteIndex = 0;
  updateSoundtrackControls();
  if (soundtrackPlaying) queueSoundtrack();
});

document.addEventListener('visibilitychange', () => {
  if (!soundtrackContext) return;
  if (document.hidden && soundtrackContext.state === 'running') soundtrackContext.suspend();
  else if (!document.hidden && soundtrackPlaying && soundtrackContext.state === 'suspended') soundtrackContext.resume();
});

capsuleOpen.addEventListener('click', () => {
  if (capsuleOpen.disabled) return;
  capsuleOverlay.hidden = false;
  capsuleClose.focus();
});

function closeTimeCapsule() {
  capsuleOverlay.hidden = true;
  capsuleOpen.focus();
}

capsuleClose.addEventListener('click', closeTimeCapsule);
capsuleOverlay.addEventListener('click', (event) => {
  if (event.target === capsuleOverlay) closeTimeCapsule();
});
updateTimeCapsule();
updateSoundtrackControls();

function showWaitingBalloons() {
  const startingPoints = [
    { x: 57, y: 25 },
    { x: 72, y: 70 },
    { x: 81, y: 37 },
    { x: 93, y: 62 },
    { x: 96, y: 21 }
  ];
  balloonTargets.forEach((target, index) => {
    const point = startingPoints[index];
    if (!point) return;
    target.hidden = false;
    target.style.left = point.x + '%';
    target.style.top = point.y + '%';
  });
}

showWaitingBalloons();

function updateBalloonProgress() {
  huntCount.innerHTML = balloonsPopped + ' <span>/ 5 popped</span>';
  huntProgress.forEach((pip, index) => pip.classList.toggle('is-popped', index < balloonsPopped));
}

function bowOrigin() {
  return { x: 24, y: huntPlayfield.clientHeight / 2 };
}

function updateHuntAim(x, y) {
  const origin = bowOrigin();
  const aimX = Math.max(origin.x + 45, x);
  huntAimAngle = Math.max(-0.95, Math.min(0.95, Math.atan2(y - origin.y, aimX - origin.x)));
  huntAimArrow.style.left = origin.x + 'px';
  huntAimArrow.style.top = (origin.y - 10) + 'px';
  huntAimArrow.style.transform = 'rotate(' + huntAimAngle + 'rad)';
}

function popBalloon(balloon) {
  if (!balloon.active || balloonsPopped >= 5) return;
  balloon.active = false;
  balloon.element.classList.add('is-popping');
  const hideTimer = window.setTimeout(() => { balloon.element.hidden = true; }, reduceMotion ? 0 : 240);
  huntHideTimers.push(hideTimer);
  balloonsPopped += 1;
  updateBalloonProgress();
  updateTimeCapsule();
  if (balloonsPopped === 5) {
    huntActive = false;
    balloonArchery.classList.add('is-complete');
    huntStart.innerHTML = 'Play again <span>↻</span>';
    huntStatus.textContent = 'Bullseye! You popped all five balloons, Brownie — your smile is the sweetest prize. ♥';
  } else {
    huntStatus.textContent = 'Pop! ' + balloonsPopped + ' of 5 balloons popped. Keep aiming, Brownie!';
  }
}

function startBalloonArchery() {
  if (huntFrame) window.cancelAnimationFrame(huntFrame);
  huntHideTimers.forEach(window.clearTimeout);
  huntHideTimers = [];
  arrowShots.forEach((shot) => shot.element.remove());
  arrowShots = [];
  balloonsPopped = 0;
  huntActive = true;
  huntPointerIsAiming = false;
  huntPreviousFrame = 0;
  updateBalloonProgress();
  balloonArchery.classList.remove('is-complete');
  huntPlayfield.classList.add('is-active');
  huntAimArrow.hidden = false;
  huntStatus.textContent = 'Move or drag to aim; click or tap the playfield to pop a balloon.';
  huntStart.innerHTML = 'Restart game <span>↻</span>';
  const width = huntPlayfield.clientWidth;
  const height = huntPlayfield.clientHeight;
  balloonStates = balloonTargets.map((target, index) => {
    const x = width * (0.58 + index * 0.105);
    const baseY = height * (0.2 + Math.random() * 0.6);
    target.classList.remove('is-popping');
    target.hidden = false;
    target.style.left = x + 'px';
    target.style.top = baseY + 'px';
    return {
      element: target,
      x,
      y: baseY,
      baseY,
      phase: Math.random() * Math.PI * 2,
      speed: reduceMotion ? 0 : 58 + Math.random() * 34,
      active: true
    };
  });
  updateHuntAim(width * 0.62, height / 2);
  huntPlayfield.focus({ preventScroll: true });
  huntFrame = window.requestAnimationFrame(animateBalloonArchery);
}

function shootArrow() {
  if (!huntActive) return;
  const origin = bowOrigin();
  const element = document.createElement('span');
  element.className = 'hunt-shot';
  element.innerHTML = huntAimArrow.innerHTML;
  huntProjectiles.append(element);
  arrowShots.push({
    element,
    x: origin.x,
    y: origin.y,
    directionX: Math.cos(huntAimAngle),
    directionY: Math.sin(huntAimAngle),
    angle: huntAimAngle,
    speed: 880,
    length: 58
  });
  huntBow.classList.remove('is-firing');
  void huntBow.offsetWidth;
  huntBow.classList.add('is-firing');
  window.setTimeout(() => huntBow.classList.remove('is-firing'), 180);
}

function aimFromPointer(event) {
  const bounds = huntPlayfield.getBoundingClientRect();
  updateHuntAim(event.clientX - bounds.left, event.clientY - bounds.top);
}

function nudgeHuntAim(amount) {
  huntAimAngle = Math.max(-0.95, Math.min(0.95, huntAimAngle + amount));
  const origin = bowOrigin();
  const reach = huntPlayfield.clientWidth;
  updateHuntAim(origin.x + reach, origin.y + Math.tan(huntAimAngle) * reach);
}

huntStart.addEventListener('click', startBalloonArchery);
huntPlayfield.addEventListener('pointermove', (event) => {
  if (huntActive) aimFromPointer(event);
});
huntPlayfield.addEventListener('pointerdown', (event) => {
  if (!huntActive || !event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
  event.preventDefault();
  huntPointerIsAiming = true;
  aimFromPointer(event);
  if (huntPlayfield.setPointerCapture) huntPlayfield.setPointerCapture(event.pointerId);
});
huntPlayfield.addEventListener('pointerup', (event) => {
  if (!huntPointerIsAiming || !huntActive) return;
  huntPointerIsAiming = false;
  aimFromPointer(event);
  shootArrow();
});
huntPlayfield.addEventListener('pointercancel', () => {
  huntPointerIsAiming = false;
});
huntPlayfield.addEventListener('keydown', (event) => {
  if (!huntActive) return;
  if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    event.preventDefault();
    nudgeHuntAim(-0.1);
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    event.preventDefault();
    nudgeHuntAim(0.1);
  } else if (event.key === 'Enter' || event.code === 'Space') {
    event.preventDefault();
    shootArrow();
  }
});

function animateBalloonArchery(now) {
  if (!huntActive) return;
  const width = huntPlayfield.clientWidth;
  const height = huntPlayfield.clientHeight;
  const delta = huntPreviousFrame ? Math.min((now - huntPreviousFrame) / 1000, 0.045) : 0;
  huntPreviousFrame = now;

  balloonStates.forEach((balloon) => {
    if (!balloon.active) return;
    balloon.x -= balloon.speed * delta;
    if (balloon.x < -70) {
      balloon.x = width + 35 + Math.random() * 90;
      balloon.baseY = height * (0.16 + Math.random() * 0.68);
    }
    balloon.y = balloon.baseY + (reduceMotion ? 0 : Math.sin(now / 540 + balloon.phase) * 13);
    balloon.element.style.left = balloon.x + 'px';
    balloon.element.style.top = balloon.y + 'px';
  });

  arrowShots = arrowShots.filter((shot) => {
    const oldTipX = shot.x + shot.length * shot.directionX;
    const oldTipY = shot.y + shot.length * shot.directionY;
    shot.x += shot.directionX * shot.speed * delta;
    shot.y += shot.directionY * shot.speed * delta;
    const newTipX = shot.x + shot.length * shot.directionX;
    const newTipY = shot.y + shot.length * shot.directionY;
    shot.element.style.left = shot.x + 'px';
    shot.element.style.top = (shot.y - 10) + 'px';
    shot.element.style.transform = 'rotate(' + shot.angle + 'rad)';

    let caught = false;
    for (const balloon of balloonStates) {
      if (!huntActive || !balloon.active) continue;
      const segmentX = newTipX - oldTipX;
      const segmentY = newTipY - oldTipY;
      const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
      const balloonCenterY = balloon.y - balloon.element.clientHeight * 0.14;
      const projection = segmentLengthSquared
        ? Math.max(0, Math.min(1, ((balloon.x - oldTipX) * segmentX + (balloonCenterY - oldTipY) * segmentY) / segmentLengthSquared))
        : 0;
      const closestX = oldTipX + projection * segmentX;
      const closestY = oldTipY + projection * segmentY;
      const radiusX = balloon.element.clientWidth * 0.36;
      const radiusY = balloon.element.clientHeight * 0.31;
      const hitDistance = ((closestX - balloon.x) / radiusX) ** 2 + ((closestY - balloonCenterY) / radiusY) ** 2;
      if (hitDistance <= 1) {
        popBalloon(balloon);
        caught = true;
        break;
      }
    }
    if (caught || shot.x > width + 65 || shot.y < -65 || shot.y > height + 65) {
      shot.element.remove();
      return false;
    }
    return true;
  });

  if (!huntActive) {
    arrowShots.forEach((shot) => shot.element.remove());
    arrowShots = [];
    return;
  }
  huntFrame = window.requestAnimationFrame(animateBalloonArchery);
}

function deliverTeddy() {
  teddyStage.classList.add('is-offering');
  teddySpeech.textContent = 'A little teddy for you!';
  teddyGift.classList.remove('is-accepted', 'gift-arrived', 'gift-presenting');
  teddyGift.hidden = false;
  if (!reduceMotion) teddyGift.classList.add('gift-presenting');
  window.setTimeout(() => {
    teddyGift.classList.remove('gift-presenting');
    teddyGift.classList.add('gift-arrived');
    teddyGift.setAttribute('aria-label', 'A little teddy offered to you — tap to accept');
  }, reduceMotion ? 0 : 800);
}

function startTeddyVisit() {
  teddyStage.classList.add('is-peeking');
  teddySpeech.textContent = 'Psst... Brownie!';
  window.setTimeout(() => {
    teddyStage.classList.remove('is-peeking');
    teddyStage.classList.add('is-walking');
    teddySpeech.textContent = 'I brought you something!';
    window.setTimeout(() => {
      teddyStage.classList.remove('is-walking');
      teddyStage.classList.add('is-facing');
      teddySpeech.textContent = 'Look what I brought you!';
      window.setTimeout(deliverTeddy, reduceMotion ? 100 : 500);
    }, reduceMotion ? 100 : 1500);
  }, reduceMotion ? 350 : 1050);
}

teddyGift.addEventListener('click', () => {
  if (teddyGift.classList.contains('is-accepted')) return;
  teddyGift.classList.remove('gift-arrived', 'gift-presenting');
  teddyGift.classList.add('is-accepted');
  teddyStage.classList.remove('is-offering');
  teddyStage.classList.add('is-gifted');
  teddySpeech.textContent = 'A tiny friend, just for you! ♥';
  teddyArt.classList.add('can-boop');
  teddyArt.setAttribute('role', 'button');
  teddyArt.setAttribute('tabindex', '0');
  teddyArt.setAttribute('aria-label', 'Click or tap to make the teddy shy');
  const box = teddyGift.getBoundingClientRect();
  ['♥', '♡', '♥', '✧', '♥'].forEach((symbol) => {
    const heart = document.createElement('span');
    heart.className = 'heart-burst';
    heart.textContent = symbol;
    heart.style.setProperty('--heart-x', `${box.left + box.width / 2 + Math.random() * 54 - 27}px`);
    heart.style.setProperty('--heart-y', `${box.top + box.height / 2}px`);
    heart.style.setProperty('--heart-size', `${14 + Math.random() * 12}px`);
    heart.style.setProperty('--heart-drift', `${Math.random() * 50 - 25}px`);
    document.body.append(heart);
    window.setTimeout(() => heart.remove(), 1100);
  });
  window.setTimeout(() => { teddyGift.hidden = true; }, reduceMotion ? 0 : 500);
  window.setTimeout(() => {
    teddyStage.classList.remove('is-offering', 'is-facing', 'is-gifted');
    teddyStage.classList.add('is-going-home');
    teddySpeech.textContent = 'I will peek in from the corner!';
    teddyHomeTimer = window.setTimeout(() => {
      teddyStage.classList.remove('is-going-home');
      teddyStage.classList.add('is-resting');
      teddySpeech.textContent = 'Peekaboo! Tap me!';
    }, reduceMotion ? 50 : 2650);
  }, reduceMotion ? 0 : 450);
});

function shyAndPeek() {
  if (!teddyArt.classList.contains('can-boop') || teddyStage.classList.contains('is-shy')) return;
  window.clearTimeout(teddyHomeTimer);
  window.clearTimeout(teddyReturnTimer);
  teddyStage.classList.remove('is-offering', 'is-facing', 'is-gifted', 'is-going-home', 'is-resting', 'is-walking');
  teddyStage.classList.add('is-shy');
  teddySpeech.textContent = 'Eep! You saw me!';
  teddyReturnTimer = window.setTimeout(() => {
    teddyStage.classList.remove('is-shy');
    teddyStage.classList.add('is-resting');
    teddySpeech.textContent = 'Peekaboo! Tap me!';
  }, reduceMotion ? 900 : 2200);
}

teddyArt.addEventListener('click', shyAndPeek);
teddyArt.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    shyAndPeek();
  }
});

window.setTimeout(startTeddyVisit, 1900);

function moveKitkat() {
  const margin = 28;
  const maxX = Math.max(margin, window.innerWidth - flyingKitkat.offsetWidth - margin);
  const maxY = Math.max(margin, window.innerHeight - flyingKitkat.offsetHeight - margin);
  flyingKitkat.style.left = `${margin + Math.random() * (maxX - margin)}px`;
  flyingKitkat.style.top = `${margin + Math.random() * (maxY - margin)}px`;
  flyingKitkat.style.rotate = `${Math.random() * 24 - 12}deg`;
}

function catchKitkat() {
  if (kitkatCaught) return;
  kitkatCaught = true;
  updateTimeCapsule();
  window.clearInterval(kitkatMove);
  catchHint.textContent = 'You caught the KitKat! Your surprise is inside. ♥';
  flyingKitkat.classList.add('is-catching');
  window.setTimeout(() => {
    flyingKitkat.hidden = true;
    flyingKitkat.classList.remove('is-catching');
    caughtOverlay.hidden = false;
    closeCaught.focus();
  }, reduceMotion ? 0 : 420);
}

function dismissCaught() {
  if (caughtOverlay.hidden || caughtOverlay.classList.contains('is-closing')) return;
  if (dismissTimer) window.clearTimeout(dismissTimer);
  if (!reduceMotion) {
    const box = document.querySelector('.caught-note').getBoundingClientRect();
    ['♥', '♡', '♥', '✧', '♡', '♥', '♡', '♥'].forEach((symbol, index) => {
      const heart = document.createElement('span');
      heart.className = 'heart-burst';
      heart.textContent = symbol;
      heart.style.setProperty('--heart-x', `${box.left + box.width / 2 + Math.random() * 80 - 40}px`);
      heart.style.setProperty('--heart-y', `${box.top + box.height / 2 + Math.random() * 35 - 17}px`);
      heart.style.setProperty('--heart-size', `${15 + Math.random() * 16}px`);
      heart.style.setProperty('--heart-drift', `${Math.random() * 80 - 40}px`);
      heart.style.animationDelay = `${index * 35}ms`;
      document.body.append(heart);
      window.setTimeout(() => heart.remove(), 1100);
    });
    caughtOverlay.classList.add('is-closing');
    dismissTimer = window.setTimeout(() => {
      caughtOverlay.hidden = true;
      caughtOverlay.classList.remove('is-closing');
      wishButton.focus();
    }, 560);
    return;
  }
  caughtOverlay.hidden = true;
  wishButton.focus();
}

flyingKitkat.addEventListener('click', catchKitkat);
// Freeze the candy bar while it is being pressed so movement cannot cancel a click/tap.
flyingKitkat.addEventListener('pointerdown', () => window.clearInterval(kitkatMove));
flyingKitkat.addEventListener('pointerleave', () => {
  if (!flyingKitkat.hidden && !reduceMotion && !kitkatCaught) {
    window.clearInterval(kitkatMove);
    kitkatMove = window.setInterval(moveKitkat, 1050);
  }
});
closeCaught.addEventListener('click', dismissCaught);
caughtOverlay.addEventListener('click', (event) => {
  if (event.target === caughtOverlay) dismissCaught();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!capsuleOverlay.hidden) closeTimeCapsule();
  else if (!caughtOverlay.hidden) dismissCaught();
});

function celebrate() {
  if (wishMade) return;
  wishMade = true;
  wishMessage.textContent = 'May this year be as wonderful as you are. ✨';
  wishButton.innerHTML = '<span>♥</span> Wish sent <span>♥</span>';
  catchHint.textContent = 'A KitKat is on the loose—catch it, Brownie!';
  flyingKitkat.hidden = false;
  if (!reduceMotion) {
    moveKitkat();
    kitkatMove = window.setInterval(moveKitkat, 1050);
  } else {
    flyingKitkat.style.left = `${(window.innerWidth - flyingKitkat.offsetWidth) / 2}px`;
    flyingKitkat.style.top = '34%';
  }
  if (reduceMotion) return;
  const colors = ['#d99583', '#f3c7a9', '#fff0da', '#a84d58', '#e8b6bb'];
  for (let i = 0; i < 95; i += 1) {
    const piece = document.createElement('i');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}vw`;
    piece.style.backgroundColor = colors[i % colors.length];
    piece.style.animationDuration = `${2.5 + Math.random() * 2.5}s`;
    piece.style.animationDelay = `${Math.random() * 0.7}s`;
    piece.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '1px';
    document.body.append(piece);
    window.setTimeout(() => piece.remove(), 6000);
  }
}
wishButton.addEventListener('click', celebrate);
