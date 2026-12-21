const socket = io();
const armOverlay = document.getElementById('armOverlay');
const armBtn = document.getElementById('armBtn');

const layers = {
  cover: document.getElementById('layer-cover'),
  intro: document.getElementById('layer-intro'),
  thank_you: document.getElementById('layer-thank_you'),
};

const videos = {
  cover: document.getElementById('vid-cover'),
  intro: document.getElementById('vid-intro'),
};

let sequenceToken = 0;
let isRunning = false;

// Arm audio/video playback via a single stage-side gesture before showtime
armBtn.addEventListener('click', async () => {
  armOverlay.classList.add('hidden');
  for (const vid of Object.values(videos)) {
    if (!vid) continue;
    try {
      vid.muted = true;
      await vid.play();
      vid.pause();
      vid.currentTime = 0;
      vid.muted = false;
    } catch (_) {
      vid.muted = false;
    }
  }
});

function showStep(stepName) {
  Object.entries(layers).forEach(([key, el]) => {
    el.classList.toggle('active', key === stepName);
  });

  Object.entries(videos).forEach(([key, vid]) => {
    if (!vid) return;
    if (key !== stepName) {
      vid.pause();
      vid.currentTime = 0;
    }
  });
}

function waitForVideoEnd(vid, token) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      vid.removeEventListener('ended', onEnded);
      vid.removeEventListener('error', onError);
    };
    const onEnded = () => {
      cleanup();
      resolve();
    };
    const onError = (err) => {
      cleanup();
      reject(err);
    };

    if (token !== sequenceToken) {
      cleanup();
      resolve();
      return;
    }

    vid.addEventListener('ended', onEnded, { once: true });
    vid.addEventListener('error', onError, { once: true });
  });
}

async function playVideoStep(stepName) {
  const vid = videos[stepName];
  showStep(stepName);
  socket.emit('stage:step_changed', { step: stepName, status: 'playing' });

  if (!vid) return;

  vid.currentTime = 0;
  try {
    await vid.play();
  } catch (_) {
    // Fallback to muted autoplay if browser blocks unmuted audio
    vid.muted = true;
    await vid.play().catch(() => {});
  }

  await waitForVideoEnd(vid, sequenceToken);
}

async function runSequence() {
  const token = ++sequenceToken;
  isRunning = true;

  try {
    // 1. Animated Cover MP4
    await playVideoStep('cover');
    if (token !== sequenceToken) return;

    // 2. Brief Marvel-style Intro MP4
    await playVideoStep('intro');
    if (token !== sequenceToken) return;

    // 3. Halt at Thank You screen
    showStep('thank_you');
    isRunning = false;
    socket.emit('stage:step_changed', { step: 'thank_you', status: 'halted' });
  } catch (_) {
    if (token !== sequenceToken) return;
    showStep('thank_you');
    isRunning = false;
    socket.emit('stage:step_changed', { step: 'thank_you', status: 'halted' });
  }
}

function resetStage() {
  sequenceToken += 1;
  isRunning = false;
  showStep('cover');
  socket.emit('stage:step_changed', { step: 'cover', status: 'idle' });
}

socket.on('stage:command', ({ action }) => {
  if (action === 'PLAY_SEQUENCE') runSequence();
  if (action === 'RESET') resetStage();
});

socket.on('stage:sync', (state) => {
  if (!isRunning && layers[state.step]) {
    showStep(state.step);
  }
});