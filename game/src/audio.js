// Gobble Dash — every sound is synthesized with WebAudio, so the game
// ships no audio files and makes no network request. Muted until the
// player first interacts (browsers block audio before a gesture).

var AudioBox = (function () {
  var ctx = null;
  var muted = false;
  var master = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  // One short tone: frequency slides from `from` to `to` over `dur`.
  function blip(from, to, dur, type, vol, when) {
    if (muted) return;
    var c = ensure();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    var t0 = c.currentTime + (when || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    gain.gain.setValueAtTime(vol || 0.5, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock: function () { ensure(); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; },

    // The turkey's gobble: two quick descending clucks.
    gobble: function () {
      blip(520, 300, 0.09, 'square', 0.4, 0);
      blip(460, 260, 0.11, 'square', 0.4, 0.1);
    },
    pickup: function () {
      blip(880, 1320, 0.12, 'sine', 0.5, 0);
    },
    feather: function () {
      blip(660, 990, 0.1, 'sine', 0.5, 0);
      blip(990, 1320, 0.14, 'sine', 0.5, 0.09);
    },
    dash: function () {
      blip(300, 900, 0.16, 'sawtooth', 0.25, 0);
    },
    // The farmer spots the turkey: a low "HEY!" buzz.
    spotted: function () {
      blip(140, 90, 0.28, 'sawtooth', 0.55, 0);
      blip(180, 110, 0.2, 'sawtooth', 0.4, 0.05);
    },
    hit: function () {
      blip(220, 55, 0.3, 'sawtooth', 0.6, 0);
    },
    // Caught: three descending notes, pure cartoon sadness.
    caught: function () {
      blip(392, 392, 0.22, 'triangle', 0.5, 0);
      blip(370, 370, 0.22, 'triangle', 0.5, 0.24);
      blip(349, 330, 0.45, 'triangle', 0.5, 0.48);
    },
    // Escaped: a little rising fanfare.
    escaped: function () {
      var notes = [523, 659, 784, 1047];
      for (var i = 0; i < notes.length; i++) {
        blip(notes[i], notes[i], 0.18, 'triangle', 0.5, i * 0.13);
      }
    },
  };
})();
