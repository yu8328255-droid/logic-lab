(function (global) {
  'use strict';
  const LogicLab = (global.LogicLab = global.LogicLab || {});

  let ctx = null;

  function ensureCtx() {
    if (LogicLab.Storage && LogicLab.Storage.isMuted()) return null;
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (e) {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function tone(freq, dur, type, gainVal, delay) {
    const ac = ensureCtx();
    if (!ac) return;
    const start = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(gainVal || 0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + dur + 0.01);
  }

  LogicLab.Audio = {
    play(kind) {
      switch (kind) {
        case 'tap':
          tone(520, 0.045, 'triangle', 0.055);
          break;
        case 'mark':
          tone(380, 0.055, 'sine', 0.05);
          break;
        case 'clear':
          tone(300, 0.05, 'sine', 0.04);
          break;
        case 'hint':
          tone(660, 0.08, 'sine', 0.06, 0);
          tone(880, 0.11, 'sine', 0.05, 0.06);
          break;
        case 'error':
          tone(210, 0.12, 'sawtooth', 0.05, 0);
          tone(175, 0.14, 'sawtooth', 0.045, 0.07);
          break;
        case 'win':
          tone(523.25, 0.11, 'triangle', 0.08, 0);
          tone(659.25, 0.11, 'triangle', 0.08, 0.09);
          tone(783.99, 0.12, 'triangle', 0.08, 0.18);
          tone(1046.5, 0.28, 'triangle', 0.09, 0.27);
          break;
        default:
          tone(440, 0.04, 'sine', 0.04);
      }
    }
  };
})(window);
