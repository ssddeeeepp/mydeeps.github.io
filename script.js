(() => {
  'use strict';

  /* ==========================================================================
     1. Soft Christmas Music Box Engine (Web Audio API)
     ========================================================================== */
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66
  };

  // [note, durationBeats, optionalBassChord]
  const TRACKS = [
    {
      name: 'Silent Night',
      bpm: 84,
      notes: [
        ['G4', 1.5, ['C3', 'G3', 'E4']], ['A4', 0.5], ['G4', 1], ['E4', 3],
        ['G4', 1.5, ['C3', 'G3', 'E4']], ['A4', 0.5], ['G4', 1], ['E4', 3],
        ['D5', 2, ['G3', 'B3', 'F4']], ['D5', 1], ['B4', 3, ['G3', 'D4']],
        ['C5', 2, ['C3', 'G3', 'E4']], ['C5', 1], ['G4', 3],
        ['A4', 2, ['F3', 'C4']], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1],
        ['G4', 1.5, ['C3', 'G3', 'E4']], ['A4', 0.5], ['G4', 1], ['E4', 3],
        ['A4', 2, ['F3', 'C4']], ['A4', 1], ['C5', 1.5], ['B4', 0.5], ['A4', 1],
        ['G4', 1.5, ['C3', 'G3', 'E4']], ['A4', 0.5], ['G4', 1], ['E4', 3],
        ['D5', 2, ['G3', 'B3', 'F4']], ['D5', 1], ['F5', 1.5], ['D5', 0.5], ['B4', 1],
        ['C5', 3, ['C3', 'G3', 'E4']], ['E5', 3],
        ['C5', 1.5, ['C3', 'G3']], ['G4', 0.5], ['E4', 1], ['G4', 1.5, ['G3', 'B3', 'D4']], ['F4', 0.5], ['D4', 1],
        ['C4', 4.5, ['C3', 'G3', 'E3']]
      ]
    },
    {
      name: 'We Wish You a Merry Christmas',
      bpm: 112,
      notes: [
        ['G4', 1],
        ['C5', 1, ['C3', 'G3', 'E4']], ['C5', 0.5], ['D5', 0.5], ['C5', 0.5], ['B4', 0.5],
        ['A4', 1, ['F3', 'C4']], ['A4', 1], ['A4', 1],
        ['D5', 1, ['G3', 'D4', 'B4']], ['D5', 0.5], ['E5', 0.5], ['D5', 0.5], ['C5', 0.5],
        ['B4', 1, ['E3', 'B3', 'G4']], ['G4', 1], ['G4', 1],
        ['E5', 1, ['A3', 'E4', 'C5']], ['E5', 0.5], ['F5', 0.5], ['E5', 0.5], ['D5', 0.5],
        ['C5', 1, ['D3', 'A3', 'F4']], ['A4', 1], ['G4', 0.5], ['G4', 0.5],
        ['A4', 1, ['F3', 'C4']], ['D5', 1, ['G3', 'B3']], ['B4', 1],
        ['C5', 2.5, ['C3', 'G3', 'E4']], ['G4', 1],
        ['C5', 1, ['C3', 'G3']], ['C5', 1], ['C5', 1],
        ['B4', 2, ['G3', 'D4']], ['B4', 1],
        ['C5', 1, ['A3', 'E4']], ['B4', 1], ['A4', 1],
        ['G4', 2.5, ['G3', 'B3', 'D4']], ['D5', 1],
        ['E5', 1, ['C3', 'G3', 'E4']], ['D5', 1], ['C5', 1],
        ['G5', 1, ['F3', 'C4']], ['G4', 1], ['G4', 0.5], ['G4', 0.5],
        ['A4', 1, ['F3', 'C4']], ['D5', 1, ['G3', 'B3']], ['B4', 1],
        ['C5', 3.5, ['C3', 'G3', 'E4']]
      ]
    },
    {
      name: 'Jingle Bells (Lullaby)',
      bpm: 96,
      notes: [
        ['E5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 2],
        ['E5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 2],
        ['E5', 1, ['C3', 'G3']], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
        ['E5', 4, ['C3', 'G3', 'E4']],
        ['F5', 1, ['F3', 'C4', 'A4']], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
        ['F5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
        ['E5', 1, ['G3', 'B3', 'D4']], ['D5', 1], ['D5', 1], ['E5', 1],
        ['D5', 2, ['G3', 'B3', 'D4']], ['G5', 2],
        ['E5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 2],
        ['E5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 2],
        ['E5', 1, ['C3', 'G3']], ['G5', 1], ['C5', 1.5], ['D5', 0.5],
        ['E5', 4, ['C3', 'G3', 'E4']],
        ['F5', 1, ['F3', 'C4', 'A4']], ['F5', 1], ['F5', 1.5], ['F5', 0.5],
        ['F5', 1, ['C3', 'G3', 'E4']], ['E5', 1], ['E5', 1], ['E5', 0.5], ['E5', 0.5],
        ['G5', 1, ['G3', 'B3', 'D4']], ['G5', 1], ['F5', 1], ['D5', 1],
        ['C5', 4, ['C3', 'G3', 'E4']]
      ]
    }
  ];

  class ChristmasMusicEngine {
    constructor(onTrackChange) {
      this.ctx = null;
      this.masterGain = null;
      this.delayNode = null;
      this.isPlaying = false;
      this.trackIndex = 0;
      this.noteIndex = 0;
      this.timerId = null;
      this.onTrackChange = onTrackChange;
    }

    initAudio() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;

      // Soft low-pass filter for warm cozy tone
      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = 3400;
      this.masterFilter.Q.value = 0.6;

      // Dreamy music-box echo / shimmer delay
      this.delayNode = this.ctx.createDelay(1.0);
      this.delayNode.delayTime.value = 0.34;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.32;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 2100;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.28;

      this.masterFilter.connect(this.masterGain);
      this.masterFilter.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(this.delayNode);
      delayFilter.connect(delayWet);
      delayWet.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
    }

    playBellNote(freq, startTime, durationSec, volume = 0.22) {
      if (!this.ctx || !freq) return;

      // Fundamental celesta tone
      const osc1 = this.ctx.createOscillator();
      const gain1 = this.ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, startTime);

      // Soft shimmering octave overtone
      const osc2 = this.ctx.createOscillator();
      const gain2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, startTime);

      // Gentle bell ping (3rd harmonic)
      const osc3 = this.ctx.createOscillator();
      const gain3 = this.ctx.createGain();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, startTime);

      const env1 = gain1.gain;
      env1.setValueAtTime(0.0001, startTime);
      env1.linearRampToValueAtTime(volume, startTime + 0.018);
      env1.exponentialRampToValueAtTime(volume * 0.42, startTime + 0.22);
      env1.exponentialRampToValueAtTime(0.0001, startTime + Math.max(durationSec * 2.1, 1.35));

      const env2 = gain2.gain;
      env2.setValueAtTime(0.0001, startTime);
      env2.linearRampToValueAtTime(volume * 0.16, startTime + 0.012);
      env2.exponentialRampToValueAtTime(0.0001, startTime + Math.max(durationSec * 1.15, 0.72));

      const env3 = gain3.gain;
      env3.setValueAtTime(0.0001, startTime);
      env3.linearRampToValueAtTime(volume * 0.055, startTime + 0.008);
      env3.exponentialRampToValueAtTime(0.0001, startTime + 0.36);

      osc1.connect(gain1).connect(this.masterFilter);
      osc2.connect(gain2).connect(this.masterFilter);
      osc3.connect(gain3).connect(this.masterFilter);

      const stopTime = startTime + Math.max(durationSec * 2.2, 1.5);
      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);
      osc1.stop(stopTime);
      osc2.stop(stopTime);
      osc3.stop(stopTime);
    }

    playWarmPad(chordNotes, startTime, durationSec) {
      if (!this.ctx || !chordNotes) return;
      chordNotes.forEach((n, idx) => {
        const freq = NOTE_FREQ[n];
        if (!freq) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, startTime);

        const vol = idx === 0 ? 0.065 : 0.032;
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.linearRampToValueAtTime(vol, startTime + 0.45);
        gain.gain.setValueAtTime(vol * 0.85, startTime + Math.max(0.5, durationSec * 0.7));
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec + 1.1);

        osc.connect(gain).connect(this.masterFilter);
        osc.start(startTime);
        osc.stop(startTime + durationSec + 1.25);
      });
    }

    scheduleNext() {
      if (!this.isPlaying) return;
      const track = TRACKS[this.trackIndex];
      const beatSec = 60 / track.bpm;
      const entry = track.notes[this.noteIndex];
      const [noteName, beats, chord] = entry;
      const durSec = beats * beatSec;
      const now = this.ctx.currentTime + 0.04;

      if (noteName && NOTE_FREQ[noteName]) {
        this.playBellNote(NOTE_FREQ[noteName], now, durSec, 0.21);
      }
      if (chord) {
        this.playWarmPad(chord, now, Math.max(durSec * 2.2, 2.2));
      }

      this.noteIndex++;
      let waitMs = durSec * 1000;
      if (this.noteIndex >= track.notes.length) {
        this.noteIndex = 0;
        this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
        waitMs += 1500; // Gentle pause between songs
        setTimeout(() => {
          if (this.isPlaying && this.onTrackChange) {
            this.onTrackChange(TRACKS[this.trackIndex].name);
          }
        }, waitMs - 200);
      }

      this.timerId = setTimeout(() => this.scheduleNext(), waitMs);
    }

    start() {
      this.initAudio();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      if (this.isPlaying) return;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.46, now + 0.9);
      if (this.onTrackChange) {
        this.onTrackChange(TRACKS[this.trackIndex].name);
      }
      this.scheduleNext();
    }

    stop() {
      if (!this.isPlaying) return;
      this.isPlaying = false;
      clearTimeout(this.timerId);
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      }
      this.start();
      return true;
    }

    nextTrack() {
      clearTimeout(this.timerId);
      this.trackIndex = (this.trackIndex + 1) % TRACKS.length;
      this.noteIndex = 0;
      if (!this.isPlaying) {
        this.start();
      } else {
        if (this.onTrackChange) {
          this.onTrackChange(TRACKS[this.trackIndex].name);
        }
        this.scheduleNext();
      }
    }
  }

  /* ==========================================================================
     2. Animated ASCII / Cross-Stitch Glowing Christmas Scene
     ========================================================================== */
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d');

  // Virtual grid dimensions matching the cozy retro cross-stitch photo vibe
  const GRID_W = 136;
  const GRID_H = 82;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = GRID_W;
  offCanvas.height = GRID_H;
  const octx = offCanvas.getContext('2d', { willReadFrequently: true });

  // ASCII character ramp from dark sparse dots to dense glowing cross-stitch
  const CHAR_RAMP = [' ', '·', ':', '-', '=', '+', '*', 'x', 'X', '#', '@'];

  // Deterministic pseudo-random helper
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Precomputed stars inside the window sky
  const windowStars = Array.from({ length: 34 }, (_, i) => ({
    x: 13 + hash(i * 3.1) * 32,
    y: 11 + hash(i * 5.7) * 26,
    phase: hash(i * 7.3) * Math.PI * 2,
    speed: 1.4 + hash(i * 11.1) * 2.2
  }));

  // Precomputed ambient background glowing stars
  const bgStars = Array.from({ length: 72 }, (_, i) => ({
    nx: hash(i * 2.3 + 1),
    ny: hash(i * 4.9 + 3) * 0.88,
    size: 0.9 + hash(i * 6.7) * 2.4,
    phase: hash(i * 8.1) * Math.PI * 2,
    speed: 1.1 + hash(i * 3.9) * 2.3,
    hue: hash(i * 9.5) > 0.72 ? '#ffd98e' : (hash(i * 9.5) > 0.45 ? '#fff6dc' : '#b7dcff')
  }));

  // Falling snow particles (mix of glowing dots and ASCII snow glyphs)
  const snowflakes = Array.from({ length: 68 }, (_, i) => ({
    x: hash(i * 1.7),
    y: hash(i * 2.9),
    speed: 0.018 + hash(i * 4.3) * 0.036,
    drift: (hash(i * 6.1) - 0.5) * 0.014,
    size: 1.1 + hash(i * 8.3) * 2.1,
    alpha: 0.25 + hash(i * 5.1) * 0.65,
    phase: hash(i * 3.7) * Math.PI * 2,
    isChar: hash(i * 12.1) > 0.66,
    char: hash(i * 14.3) > 0.5 ? '*' : '✦'
  }));

  // Interactive click/tap sparkles & hearts
  const bursts = [];
  // Occasional shooting star
  let shootingStar = null;
  let nextShootTime = 3.5;

  // Christmas tree ornaments (relative to tree center)
  const ornaments = [
    { x: 103, y: 21, c: '#ff4b5c', r: 1.7 },
    { x: 98, y: 26, c: '#ffd966', r: 1.5 },
    { x: 108, y: 28, c: '#ff5263', r: 1.8 },
    { x: 94, y: 34, c: '#67e8f9', r: 1.5 },
    { x: 102, y: 37, c: '#ff3b4e', r: 2.1 },
    { x: 112, y: 39, c: '#ffd166', r: 1.7 },
    { x: 91, y: 44, c: '#ff4f5e', r: 2.0 },
    { x: 100, y: 48, c: '#ffd966', r: 1.8 },
    { x: 110, y: 49, c: '#ff3e50', r: 2.2 },
    { x: 117, y: 51, c: '#72efdd', r: 1.6 },
    { x: 92, y: 56, c: '#ffd166', r: 1.9 },
    { x: 104, y: 58, c: '#ff4252', r: 2.3 },
    { x: 115, y: 59, c: '#ff9eb5', r: 1.7 },
    { x: 121, y: 61, c: '#ffd966', r: 1.6 }
  ];

  // Fairy lights spiraling across the tree
  const treeLights = [];
  const LIGHT_PALETTE = ['#ff5a6e', '#ffd966', '#6bf178', '#6ce5ff', '#ffb3c6', '#ffae42'];
  for (let i = 0; i < 42; i++) {
    const p = i / 41;
    const rowY = 17 + p * 47;
    const halfSpan = 2.5 + p * 21;
    const wave = Math.sin(p * Math.PI * 7.2);
    treeLights.push({
      x: 103 + wave * halfSpan,
      y: rowY + Math.cos(p * Math.PI * 7.2) * 1.1,
      color: LIGHT_PALETTE[i % LIGHT_PALETTE.length],
      phase: i * 0.65
    });
  }

  // Fairy lights draped playfully across BOTH cute cats
  const catFairyLights = [
    { x: 38, y: 63, color: '#6ce5ff', phase: 0.2 },
    { x: 43, y: 66, color: '#6bf178', phase: 0.9 },
    { x: 48, y: 68, color: '#ff5a6e', phase: 1.5 },
    { x: 54, y: 67, color: '#ffd966', phase: 2.2 },
    { x: 59, y: 65, color: '#ffb3c6', phase: 2.9 },
    { x: 64, y: 67, color: '#6ce5ff', phase: 3.6 },
    { x: 70, y: 69, color: '#ff5a6e', phase: 4.1 },
    { x: 76, y: 68, color: '#ffd966', phase: 4.8 },
    { x: 82, y: 66, color: '#6bf178', phase: 5.4 },
    { x: 88, y: 64, color: '#ffae42', phase: 6.0 }
  ];

  // City skyline buildings seen through the window
  const skyline = [
    { x: 11, w: 6, h: 17 },
    { x: 17, w: 5, h: 24 },
    { x: 22, w: 7, h: 19 },
    { x: 29, w: 6, h: 27 },
    { x: 35, w: 6, h: 20 },
    { x: 41, w: 7, h: 15 }
  ];

  // Warm floating bokeh orbs visible through the window
  const windowBokeh = [
    { x: 18, y: 20, r: 2.8, c: '#ffd166', phase: 0.4 },
    { x: 25, y: 31, r: 2.1, c: '#ffbe6b', phase: 1.9 },
    { x: 36, y: 23, r: 2.4, c: '#ffd984', phase: 3.1 },
    { x: 42, y: 35, r: 1.9, c: '#ffdf9a', phase: 4.5 },
    { x: 16, y: 38, r: 2.3, c: '#f5b961', phase: 2.6 }
  ];

  // Helper: Draw a 5-point star on offscreen buffer
  function drawStarShape(context, cx, cy, outerR, innerR, color) {
    context.save();
    context.beginPath();
    for (let i = 0; i < 10; i++) {
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) context.moveTo(px, py);
      else context.lineTo(px, py);
    }
    context.closePath();
    context.fillStyle = color;
    context.fill();
    context.restore();
  }

  // Draw one adorable cat in the offscreen buffer (smooth shapes -> gorgeous ASCII!)
  function drawCuteCat(c, opts) {
    const {
      cx, cy, scale, t,
      furDark, furMid, furLight, eyeColor, eyeDeep,
      accessory, // 'bow' | 'scarf'
      tailSide,  // 1 = right, -1 = left
      blinkOffset,
      headTilt
    } = opts;

    const breathe = Math.sin(t * 1.9 + blinkOffset) * 0.35;
    const earTwitch = Math.sin(t * 0.9 + blinkOffset * 2) > 0.96 ? 0.8 : 0;
    const blinkCycle = (t + blinkOffset) % 4.6;
    const isBlinking = blinkCycle > 4.42;

    c.save();
    c.translate(cx, cy);
    c.scale(scale, scale);

    // Gently swaying curled tail
    const tailWag = Math.sin(t * 2.1 + blinkOffset) * 1.6;
    c.save();
    c.strokeStyle = furDark;
    c.lineWidth = 3.2;
    c.lineCap = 'round';
    c.beginPath();
    if (tailSide > 0) {
      c.moveTo(7, 22);
      c.bezierCurveTo(18, 22, 23 + tailWag * 0.5, 16, 19 + tailWag, 11);
    } else {
      c.moveTo(-7, 22);
      c.bezierCurveTo(-18, 22, -23 + tailWag * 0.5, 16, -19 + tailWag, 11);
    }
    c.stroke();
    // Tail tip highlight
    c.fillStyle = furLight;
    c.beginPath();
    c.arc((tailSide > 0 ? 19 : -19) + tailWag, 11, 1.5, 0, Math.PI * 2);
    c.fill();
    c.restore();

    // Sitting Body
    c.fillStyle = furDark;
    c.beginPath();
    c.ellipse(0, 14 + breathe * 0.4, 11.8, 12.2, 0, 0, Math.PI * 2);
    c.fill();

    // Soft white belly / chest patch
    c.fillStyle = furLight;
    c.beginPath();
    c.ellipse(0, 15.2 + breathe * 0.4, 6.9, 9.6, 0, 0, Math.PI * 2);
    c.fill();

    // Subtle belly fur contour
    c.strokeStyle = furMid;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-2.5, 22.5);
    c.lineTo(-2.5, 18.2);
    c.moveTo(2.5, 22.5);
    c.lineTo(2.5, 18.2);
    c.stroke();

    // Cute sitting front paws
    c.fillStyle = furLight;
    c.beginPath();
    c.ellipse(-4.6, 23.6, 3.1, 2.0, 0, 0, Math.PI * 2);
    c.ellipse(4.6, 23.6, 3.1, 2.0, 0, 0, Math.PI * 2);
    c.fill();

    // Head (with tiny gentle tilt)
    c.save();
    c.translate(0, -4 + breathe * 0.5);
    c.rotate(headTilt + Math.sin(t * 1.1 + blinkOffset) * 0.025);

    // Left Ear
    c.fillStyle = furDark;
    c.beginPath();
    c.moveTo(-11.5, -2.5);
    c.lineTo(-10.2 - earTwitch * 0.6, -15.5 + earTwitch);
    c.lineTo(-2.6, -9.8);
    c.closePath();
    c.fill();
    // Left Inner Ear (pink)
    c.fillStyle = '#ff9fb8';
    c.beginPath();
    c.moveTo(-9.3, -4.4);
    c.lineTo(-8.8 - earTwitch * 0.4, -12.4 + earTwitch);
    c.lineTo(-4.3, -8.5);
    c.closePath();
    c.fill();

    // Right Ear
    c.fillStyle = furDark;
    c.beginPath();
    c.moveTo(11.5, -2.5);
    c.lineTo(10.2, -15.5);
    c.lineTo(2.6, -9.8);
    c.closePath();
    c.fill();
    // Right Inner Ear (pink)
    c.fillStyle = '#ff9fb8';
    c.beginPath();
    c.moveTo(9.3, -4.4);
    c.lineTo(8.8, -12.4);
    c.lineTo(4.3, -8.5);
    c.closePath();
    c.fill();

    // Fluffy Head Shape
    c.fillStyle = furDark;
    c.beginPath();
    c.ellipse(0, 0, 13.0, 10.7, 0, 0, Math.PI * 2);
    c.fill();

    // White cheek / muzzle mask (tuxedo & cute tabby pattern)
    c.fillStyle = furLight;
    c.beginPath();
    c.ellipse(0, 4.1, 8.8, 5.7, 0, 0, Math.PI * 2);
    c.fill();
    // Cute nose bridge blaze
    c.beginPath();
    c.moveTo(-2.4, 2.2);
    c.lineTo(0, -3.5);
    c.lineTo(2.4, 2.2);
    c.closePath();
    c.fill();

    // Cute forehead tabby stripes
    c.strokeStyle = furLight;
    c.lineWidth = 1.05;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-3.4, -8.2);
    c.lineTo(-2.2, -4.6);
    c.moveTo(0, -8.9);
    c.lineTo(0, -4.8);
    c.moveTo(3.4, -8.2);
    c.lineTo(2.2, -4.6);
    c.stroke();

    // Big glossy anime eyes (just like the photo!)
    [-5.0, 5.0].forEach((ex, idx) => {
      const ey = 0.2;
      if (isBlinking) {
        c.strokeStyle = '#18141c';
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(ex, ey + 0.5, 2.7, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
      } else {
        // Outer dark rim
        c.fillStyle = '#09090d';
        c.beginPath();
        c.ellipse(ex, ey, 3.6, 3.9, 0, 0, Math.PI * 2);
        c.fill();

        // Luminous iris glow (green for left cat, warm sky/amber for right cat)
        c.fillStyle = eyeDeep;
        c.beginPath();
        c.ellipse(ex, ey + 0.6, 3.0, 3.0, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = eyeColor;
        c.beginPath();
        c.ellipse(ex, ey + 1.4, 2.4, 1.8, 0, 0, Math.PI * 2);
        c.fill();

        // Dark pupil center
        c.fillStyle = '#080a0d';
        c.beginPath();
        c.ellipse(ex, ey - 0.1, 1.9, 2.2, 0, 0, Math.PI * 2);
        c.fill();

        // Sparkly specular highlights
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(ex - 1.15 + (idx === 1 ? 0.2 : 0), ey - 1.35, 1.25, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(ex + 1.1, ey + 1.2, 0.65, 0, Math.PI * 2);
        c.fill();
      }
    });

    // Rosy blushing cheeks
    c.fillStyle = 'rgba(255, 128, 162, 0.72)';
    c.beginPath();
    c.ellipse(-8.3, 3.8, 2.1, 1.2, 0, 0, Math.PI * 2);
    c.ellipse(8.3, 3.8, 2.1, 1.2, 0, 0, Math.PI * 2);
    c.fill();

    // Cute tiny pink triangle nose
    c.fillStyle = '#ff85a2';
    c.beginPath();
    c.moveTo(-1.1, 3.3);
    c.lineTo(1.1, 3.3);
    c.lineTo(0, 4.4);
    c.closePath();
    c.fill();

    // Sweet little smile ("w")
    c.strokeStyle = '#3b2e35';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-2.1, 5.1);
    c.quadraticCurveTo(-1.0, 6.2, 0, 4.7);
    c.quadraticCurveTo(1.0, 6.2, 2.1, 5.1);
    c.stroke();

    // Delicate whiskers
    c.strokeStyle = 'rgba(235, 232, 240, 0.65)';
    c.lineWidth = 0.65;
    c.beginPath();
    c.moveTo(-9.8, 3.0); c.lineTo(-14.6, 2.2);
    c.moveTo(-9.8, 4.7); c.lineTo(-14.4, 5.3);
    c.moveTo(9.8, 3.0); c.lineTo(14.6, 2.2);
    c.moveTo(9.8, 4.7); c.lineTo(14.4, 5.3);
    c.stroke();

    c.restore(); // End Head

    // Festive Neck Accessory
    if (accessory === 'bow') {
      // Bright crimson-red ribbon bow (just like the photo!)
      c.fillStyle = '#ff3849';
      // Left loop
      c.beginPath();
      c.moveTo(0, 6.2);
      c.lineTo(-5.8, 3.5);
      c.lineTo(-5.8, 8.8);
      c.closePath();
      c.fill();
      // Right loop
      c.beginPath();
      c.moveTo(0, 6.2);
      c.lineTo(5.8, 3.5);
      c.lineTo(5.8, 8.8);
      c.closePath();
      c.fill();
      // Ribbon tails
      c.strokeStyle = '#e62e3e';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-0.5, 7.0); c.lineTo(-3.2, 12.2);
      c.moveTo(0.5, 7.0); c.lineTo(3.2, 12.2);
      c.stroke();
      // Knot center
      c.fillStyle = '#ff6b78';
      c.beginPath();
      c.arc(0, 6.2, 1.8, 0, Math.PI * 2);
      c.fill();
    } else {
      // Cozy red-and-gold festive scarf for the second cat
      c.fillStyle = '#e83848';
      c.beginPath();
      c.roundRect(-8.4, 4.2, 16.8, 3.4, 1.6);
      c.fill();
      // Gold scarf stripes
      c.fillStyle = '#ffd66b';
      c.fillRect(-5.5, 4.5, 1.5, 2.8);
      c.fillRect(-1.0, 4.5, 1.5, 2.8);
      c.fillRect(3.5, 4.5, 1.5, 2.8);
      // Hanging scarf tail
      c.fillStyle = '#e83848';
      c.beginPath();
      c.roundRect(2.6, 7.0, 3.6, 6.2, 1.0);
      c.fill();
      c.fillStyle = '#ffd66b';
      c.fillRect(2.8, 10.6, 3.2, 1.1);
    }

    c.restore();
  }

  // Paint the complete living scene onto the offscreen pixel grid
  function renderVirtualScene(t) {
    octx.clearRect(0, 0, GRID_W, GRID_H);
    // Warm dark backdrop
    octx.fillStyle = '#07050b';
    octx.fillRect(0, 0, GRID_W, GRID_H);

    // 1. Cozy Window Frame (left-center)
    octx.fillStyle = '#3b1e22';
    octx.fillRect(9, 7, 40, 50);

    // Night sky inside window
    const skyGrad = octx.createLinearGradient(11, 9, 11, 55);
    skyGrad.addColorStop(0, '#182b5c');
    skyGrad.addColorStop(0.6, '#21356c');
    skyGrad.addColorStop(1, '#352642');
    octx.fillStyle = skyGrad;
    octx.fillRect(11, 9, 36, 46);

    // Twinkling stars inside window sky
    windowStars.forEach((s) => {
      const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      octx.fillStyle = `rgba(255, 246, 208, ${tw})`;
      octx.fillRect(Math.round(s.x), Math.round(s.y), 1.15, 1.15);
    });

    // Glowing Full Moon inside top right of window
    const moonGrad = octx.createRadialGradient(39, 16, 1, 39, 16, 8);
    moonGrad.addColorStop(0, '#fff9db');
    moonGrad.addColorStop(0.45, 'rgba(255, 224, 148, 0.78)');
    moonGrad.addColorStop(1, 'rgba(255, 210, 110, 0)');
    octx.fillStyle = moonGrad;
    octx.beginPath();
    octx.arc(39, 16, 8, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#fff8cf';
    octx.beginPath();
    octx.arc(39, 16, 3.2, 0, Math.PI * 2);
    octx.fill();

    // Warm bokeh orbs visible through the window glass
    windowBokeh.forEach((b) => {
      const pulse = 0.5 + 0.3 * Math.sin(t * 1.4 + b.phase);
      const bg = octx.createRadialGradient(b.x, b.y, 0.2, b.x, b.y, b.r);
      bg.addColorStop(0, `rgba(255, 222, 130, ${pulse})`);
      bg.addColorStop(1, 'rgba(255, 190, 90, 0)');
      octx.fillStyle = bg;
      octx.beginPath();
      octx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      octx.fill();
    });

    // Snowy night city skyline & flickering warm windows
    skyline.forEach((b, bi) => {
      octx.fillStyle = '#262b42';
      octx.fillRect(b.x, 55 - b.h, b.w, b.h);
      // Soft snowy rooftop rim
      octx.fillStyle = '#7e8eb0';
      octx.fillRect(b.x, 55 - b.h, b.w, 1);
      for (let wy = 55 - b.h + 2; wy < 53; wy += 3) {
        for (let wx = b.x + 1; wx < b.x + b.w - 1; wx += 2) {
          const lit = hash(bi * 31 + wx * 7 + wy * 13);
          if (lit > 0.32) {
            const flicker = 0.65 + 0.35 * Math.sin(t * (0.9 + lit) + wx + wy);
            octx.fillStyle = `rgba(255, 214, 118, ${flicker})`;
            octx.fillRect(wx, wy, 1.15, 1.4);
          }
        }
      }
    });

    // Cozy window wooden panes (muntins)
    octx.strokeStyle = '#73383e';
    octx.lineWidth = 1.8;
    octx.strokeRect(10.5, 8.5, 37, 47);
    octx.beginPath();
    octx.moveTo(29, 8.5); octx.lineTo(29, 55.5);
    octx.moveTo(10.5, 31); octx.lineTo(47.5, 31);
    octx.stroke();

    // Warm string lights draped along top of window
    for (let i = 0; i < 9; i++) {
      const lx = 12 + i * 4.2;
      const ly = 9.5 + Math.sin(i * 0.78) * 1.1;
      const glow = 0.68 + 0.32 * Math.sin(t * 2.5 + i * 0.9);
      octx.fillStyle = `rgba(255, 228, 148, ${glow})`;
      octx.beginPath();
      octx.arc(lx, ly, 1.0, 0, Math.PI * 2);
      octx.fill();
    }

    // 2. Lush Glowing Christmas Tree (right side)
    // Soft ambient halo behind tree
    const treeAura = octx.createRadialGradient(103, 40, 4, 103, 42, 32);
    treeAura.addColorStop(0, 'rgba(72, 195, 105, 0.34)');
    treeAura.addColorStop(0.6, 'rgba(255, 198, 92, 0.12)');
    treeAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    octx.fillStyle = treeAura;
    octx.beginPath();
    octx.arc(103, 42, 32, 0, Math.PI * 2);
    octx.fill();

    // Tree trunk
    octx.fillStyle = '#734230';
    octx.fillRect(100, 62, 6, 9);

    // Layered evergreen pine tiers
    const tiers = [
      { y: 15, h: 15, w: 12 },
      { y: 24, h: 17, w: 18 },
      { y: 34, h: 18, w: 23 },
      { y: 45, h: 20, w: 28 }
    ];
    tiers.forEach((tier, idx) => {
      const grad = octx.createLinearGradient(103 - tier.w, tier.y, 103 + tier.w, tier.y + tier.h);
      grad.addColorStop(0, '#2c8a52');
      grad.addColorStop(0.5, idx % 2 === 0 ? '#3aa862' : '#319657');
      grad.addColorStop(1, '#1e663a');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.moveTo(103, tier.y);
      octx.lineTo(103 - tier.w, tier.y + tier.h);
      octx.lineTo(103 + tier.w, tier.y + tier.h);
      octx.closePath();
      octx.fill();
    });

    // Tree ornaments (shiny red, gold, cyan, rose)
    ornaments.forEach((orn, i) => {
      const shimmer = 0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.1);
      octx.globalAlpha = shimmer;
      octx.fillStyle = orn.c;
      octx.beginPath();
      octx.arc(orn.x, orn.y, orn.r + 0.2, 0, Math.PI * 2);
      octx.fill();
      octx.fillStyle = '#fff9eb';
      octx.beginPath();
      octx.arc(orn.x - 0.5, orn.y - 0.5, 0.65, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalAlpha = 1;

    // Twinkling tree fairy lights
    treeLights.forEach((l) => {
      const tw = 0.5 + 0.5 * Math.sin(t * 3.1 + l.phase);
      octx.globalAlpha = tw;
      octx.fillStyle = l.color;
      octx.beginPath();
      octx.arc(l.x, l.y, 1.2, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalAlpha = 1;

    // Radiant golden tree topper star
    const starPulse = 1 + Math.sin(t * 2.6) * 0.14;
    const starGlow = octx.createRadialGradient(103, 12.5, 0.5, 103, 12.5, 9 * starPulse);
    starGlow.addColorStop(0, '#fff7cc');
    starGlow.addColorStop(0.35, 'rgba(255, 214, 102, 0.82)');
    starGlow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    octx.fillStyle = starGlow;
    octx.beginPath();
    octx.arc(103, 12.5, 9 * starPulse, 0, Math.PI * 2);
    octx.fill();
    drawStarShape(octx, 103, 12.5, 4.7 * starPulse, 2.0 * starPulse, '#ffec8c');

    // 3. Wrapped Gift Boxes (bottom left & bottom right)
    // Left gift box (crimson red with gold ribbon)
    octx.fillStyle = '#b83242';
    octx.fillRect(12, 60, 14, 13);
    octx.fillStyle = '#d43f50';
    octx.fillRect(11, 58, 16, 3.2);
    octx.fillStyle = '#ffd970';
    octx.fillRect(17.8, 58, 2.4, 15);
    octx.fillRect(12, 65, 14, 1.8);

    // Right gift box (emerald green with ruby ribbon)
    octx.fillStyle = '#2e8a60';
    octx.fillRect(111, 63, 14, 11);
    octx.fillStyle = '#3aa874';
    octx.fillRect(110, 61, 16, 3);
    octx.fillStyle = '#ff5c6c';
    octx.fillRect(116.8, 61, 2.4, 13);

    // Cozy warm floor glow line
    const floorGrad = octx.createLinearGradient(0, 70, 0, 82);
    floorGrad.addColorStop(0, 'rgba(255, 206, 128, 0.22)');
    floorGrad.addColorStop(1, 'rgba(4, 3, 8, 0.9)');
    octx.fillStyle = floorGrad;
    octx.fillRect(0, 70, GRID_W, 12);

    // 4. Two Adorable Cute Cats!
    // Right companion cat (warm cream/ginger-and-white with sky-blue sparkly eyes & red-gold scarf)
    drawCuteCat(octx, {
      cx: 77,
      cy: 50.5,
      scale: 0.94,
      t,
      furDark: '#e0a973',
      furMid: '#f2cfa8',
      furLight: '#fff7ec',
      eyeColor: '#8be8ff',
      eyeDeep: '#2aa7d1',
      accessory: 'scarf',
      tailSide: 1,
      blinkOffset: 1.9,
      headTilt: -0.07
    });

    // Left main cat (soft grey-charcoal & snowy white tabby with BIG green sparkly eyes & crimson bow — just like the photo!)
    drawCuteCat(octx, {
      cx: 51,
      cy: 48.2,
      scale: 1.07,
      t,
      furDark: '#868694',
      furMid: '#bdbdc9',
      furLight: '#ffffff',
      eyeColor: '#7aff99',
      eyeDeep: '#1fa353',
      accessory: 'bow',
      tailSide: -1,
      blinkOffset: 0.0,
      headTilt: 0.04
    });

    // 5. Glowing Fairy-Light Wire draped gently across both cats' laps
    octx.strokeStyle = 'rgba(225, 215, 235, 0.62)';
    octx.lineWidth = 0.7;
    octx.beginPath();
    catFairyLights.forEach((l, i) => {
      if (i === 0) octx.moveTo(l.x, l.y);
      else octx.lineTo(l.x, l.y);
    });
    octx.stroke();

    catFairyLights.forEach((l) => {
      const tw = 0.65 + 0.35 * Math.sin(t * 2.9 + l.phase);
      octx.globalAlpha = tw;
      octx.fillStyle = l.color;
      octx.beginPath();
      octx.arc(l.x, l.y, 1.45, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalAlpha = 1;
  }

  // Reveal state
  let revealProgress = 0;
  let revealStarted = false;
  let lastTime = performance.now();
  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function triggerBurst(clientX, clientY) {
    const count = 16;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 28 + Math.random() * 78;
      const isHeart = Math.random() > 0.72;
      bursts.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 24,
        life: 1.0,
        decay: 0.75 + Math.random() * 0.65,
        size: isHeart ? 11 + Math.random() * 6 : 2 + Math.random() * 3,
        isHeart,
        char: isHeart ? '♥' : (Math.random() > 0.45 ? '✦' : '*'),
        color: isHeart
          ? '#ff9cb5'
          : ['#ffe599', '#ffd166', '#ffffff', '#ffb3c6'][Math.floor(Math.random() * 4)]
      });
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    triggerBurst(e.clientX, e.clientY);
  });

  function drawFrame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const t = now * 0.001;

    if (revealStarted && revealProgress < 1) {
      revealProgress = Math.min(1, revealProgress + dt * 0.42);
    }

    // Smoothly clear fullscreen canvas
    ctx.fillStyle = '#040308';
    ctx.fillRect(0, 0, width, height);

    // 1. Background twinkling glowing stars across the whole screen
    bgStars.forEach((s) => {
      const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 1.6);
      const sx = s.nx * width;
      const sy = s.ny * height;
      ctx.save();
      ctx.globalAlpha = tw * 0.85;
      ctx.fillStyle = s.hue;
      ctx.shadowColor = s.hue;
      ctx.shadowBlur = s.size * 5;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cross sparkle rays on brighter stars
      if (s.size > 2.2 && tw > 0.68) {
        ctx.strokeStyle = s.hue;
        ctx.lineWidth = 0.8;
        const ray = s.size * 2.5 * tw;
        ctx.beginPath();
        ctx.moveTo(sx - ray, sy); ctx.lineTo(sx + ray, sy);
        ctx.moveTo(sx, sy - ray); ctx.lineTo(sx, sy + ray);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Occasional gentle shooting star
    if (revealStarted && !shootingStar && t > nextShootTime) {
      shootingStar = {
        x: Math.random() * width * 0.55,
        y: Math.random() * height * 0.28 + 20,
        vx: 340 + Math.random() * 140,
        vy: 110 + Math.random() * 60,
        life: 1.0
      };
      nextShootTime = t + 6.5 + Math.random() * 6;
    }
    if (shootingStar) {
      shootingStar.x += shootingStar.vx * dt;
      shootingStar.y += shootingStar.vy * dt;
      shootingStar.life -= dt * 1.1;
      if (shootingStar.life <= 0) {
        shootingStar = null;
      } else {
        const g = ctx.createLinearGradient(
          shootingStar.x, shootingStar.y,
          shootingStar.x - shootingStar.vx * 0.26, shootingStar.y - shootingStar.vy * 0.26
        );
        g.addColorStop(0, `rgba(255, 245, 204, ${shootingStar.life})`);
        g.addColorStop(1, 'rgba(255, 224, 150, 0)');
        ctx.save();
        ctx.strokeStyle = g;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 0.26, shootingStar.y - shootingStar.vy * 0.26);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Compute responsive ASCII matrix bounds centered gracefully between header & footer
    const topSafe = Math.max(82, height * 0.14);
    const botSafe = Math.max(66, height * 0.11);
    const availW = width * (width < 680 ? 0.96 : 0.88);
    const availH = Math.max(200, height - topSafe - botSafe);

    // Character aspect ratio ~0.62–0.68 for rich square-ish cross-stitch look
    const cellW = Math.min(availW / GRID_W, (availH / GRID_H) * 0.84);
    const cellH = cellW * 1.18;
    const totalW = cellW * GRID_W;
    const totalH = cellH * GRID_H;
    const offsetX = (width - totalW) * 0.5;
    const offsetY = topSafe + (availH - totalH) * 0.5;

    // 3. Render virtual scene & convert every cell into glowing ASCII/cross-stitch chars
    renderVirtualScene(t);
    const imgData = octx.getImageData(0, 0, GRID_W, GRID_H).data;

    // Soft ambient warm backdrop behind the ASCII card
    const stageGlow = ctx.createRadialGradient(
      width * 0.5, offsetY + totalH * 0.5, totalH * 0.08,
      width * 0.5, offsetY + totalH * 0.5, Math.max(totalW, totalH) * 0.62
    );
    stageGlow.addColorStop(0, 'rgba(38, 26, 36, 0.34)');
    stageGlow.addColorStop(1, 'rgba(4, 3, 8, 0)');
    ctx.fillStyle = stageGlow;
    ctx.fillRect(0, 0, width, height);

    const fontSize = Math.max(5.5, cellH * 1.06);
    ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Materialization reveal sweep
    const revealLine = revealProgress * 1.18;

    for (let y = 0; y < GRID_H; y++) {
      const rowNorm = y / GRID_H;
      const rowAlpha = revealProgress >= 1
        ? 1
        : Math.max(0, Math.min(1, (revealLine - (1 - rowNorm)) * 5.2));
      if (rowAlpha <= 0.01) continue;

      const py = offsetY + (y + 0.5) * cellH;
      for (let x = 0; x < GRID_W; x++) {
        const idx = (y * GRID_W + x) * 4;
        const r = imgData[idx];
        const g = imgData[idx + 1];
        const b = imgData[idx + 2];

        const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        if (rawLum < 0.045) continue;
        const lum = Math.pow(rawLum, 0.72);

        const charIdx = Math.min(
          CHAR_RAMP.length - 1,
          Math.max(1, Math.floor(lum * (CHAR_RAMP.length - 1)))
        );
        const ch = CHAR_RAMP[charIdx];
        const px = offsetX + (x + 0.5) * cellW;

        // Slight live matrix shimmer for high-luminance cells
        const shimmer = rawLum > 0.55 ? (0.88 + 0.12 * Math.sin(t * 4.2 + x * 0.7 + y * 0.5)) : 1;
        const alpha = Math.min(1, (0.34 + lum * 0.78) * rowAlpha * shimmer);

        // Boost vibrancy gently so characters pop against midnight velvet
        const cr = Math.min(255, Math.round(r * 1.28 + 18));
        const cg = Math.min(255, Math.round(g * 1.24 + 14));
        const cb = Math.min(255, Math.round(b * 1.26 + 18));

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.fillText(ch, px, py);
      }
    }

    // 4. Additive soft bloom glows over key magical points (star, moon, fairy lights, ornaments)
    if (revealProgress > 0.18) {
      const bloomAlpha = Math.min(1, (revealProgress - 0.18) / 0.65);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Star topper bloom
      const starX = offsetX + 103 * cellW;
      const starY = offsetY + 12.5 * cellH;
      const starR = cellW * (12 + Math.sin(t * 2.6) * 1.8);
      const sg = ctx.createRadialGradient(starX, starY, 1, starX, starY, starR);
      sg.addColorStop(0, `rgba(255, 240, 170, ${0.58 * bloomAlpha})`);
      sg.addColorStop(0.4, `rgba(255, 200, 90, ${0.22 * bloomAlpha})`);
      sg.addColorStop(1, 'rgba(255, 180, 60, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(starX, starY, starR, 0, Math.PI * 2);
      ctx.fill();

      // Delicate cross rays on the tree star
      ctx.strokeStyle = `rgba(255, 242, 186, ${0.55 * bloomAlpha})`;
      ctx.lineWidth = 1.4;
      const rayLen = cellW * (8.5 + Math.sin(t * 3.1) * 1.4);
      ctx.beginPath();
      ctx.moveTo(starX - rayLen, starY); ctx.lineTo(starX + rayLen, starY);
      ctx.moveTo(starX, starY - rayLen); ctx.lineTo(starX, starY + rayLen);
      ctx.stroke();

      // Moon bloom
      const moonX = offsetX + 39 * cellW;
      const moonY = offsetY + 16 * cellH;
      const moonR = cellW * 11;
      const mg = ctx.createRadialGradient(moonX, moonY, 1, moonX, moonY, moonR);
      mg.addColorStop(0, `rgba(255, 244, 198, ${0.32 * bloomAlpha})`);
      mg.addColorStop(1, 'rgba(255, 210, 130, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
      ctx.fill();

      // Fairy lights bloom (tree + both cats)
      const allLights = [...treeLights, ...catFairyLights];
      allLights.forEach((l, i) => {
        const tw = 0.45 + 0.55 * Math.sin(t * 2.9 + l.phase);
        const lx = offsetX + l.x * cellW;
        const ly = offsetY + l.y * cellH;
        const lr = cellW * (i >= treeLights.length ? 3.8 : 2.9);
        const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, lr);
        lg.addColorStop(0, l.color);
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.28 * tw * bloomAlpha;
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Soft warm bloom around left cat's red bow & sparkling eyes
      ctx.globalAlpha = 0.2 * bloomAlpha;
      const bowX = offsetX + 51 * cellW;
      const bowY = offsetY + 54.5 * cellH;
      const bg = ctx.createRadialGradient(bowX, bowY, 0.5, bowX, bowY, cellW * 8);
      bg.addColorStop(0, '#ff4b5c');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bowX, bowY, cellW * 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    // 5. Gentle falling snowflakes across the entire viewport
    snowflakes.forEach((sf) => {
      sf.y += sf.speed * dt;
      sf.x += (sf.drift + Math.sin(t * 0.9 + sf.phase) * 0.008) * dt;
      if (sf.y > 1.03) {
        sf.y = -0.03;
        sf.x = Math.random();
      }
      if (sf.x < -0.03) sf.x = 1.03;
      if (sf.x > 1.03) sf.x = -0.03;

      const fx = sf.x * width;
      const fy = sf.y * height;
      ctx.save();
      ctx.globalAlpha = sf.alpha * (0.7 + 0.3 * Math.sin(t * 2 + sf.phase));
      ctx.fillStyle = '#fff9ee';
      if (sf.isChar) {
        ctx.font = `${Math.round(sf.size * 5.2)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = '#ffe599';
        ctx.shadowBlur = 6;
        ctx.fillText(sf.char, fx, fy);
      } else {
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(fx, fy, sf.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 6. Interactive click/tap sparkle & heart bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const p = bursts[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 45 * dt;
      p.life -= p.decay * dt;
      if (p.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 10;
      ctx.font = `${Math.round(p.isHeart ? p.size : p.size * 4.5)}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.char, p.x, p.y);
      ctx.restore();
    }

    requestAnimationFrame(drawFrame);
  }

  /* ==========================================================================
     3. UI Controls & Opening Gift Flow
     ========================================================================== */
  const introOverlay = document.getElementById('introOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const greetingHeader = document.getElementById('greetingHeader');
  const greetingFooter = document.getElementById('greetingFooter');
  const controls = document.querySelector('.controls');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');
  const nextTrackBtn = document.getElementById('nextTrackBtn');
  const replayBtn = document.getElementById('replayBtn');
  const trackToast = document.getElementById('trackToast');

  let toastTimer = null;
  function showToast(text) {
    trackToast.textContent = `♪ ${text}`;
    trackToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      trackToast.classList.remove('show');
    }, 3200);
  }

  const musicEngine = new ChristmasMusicEngine((trackName) => {
    showToast(trackName);
  });

  function updateMusicUI(playing) {
    musicToggle.classList.toggle('playing', playing);
    musicLabel.textContent = playing ? 'Music On' : 'Music Off';
  }

  function startExperience() {
    introOverlay.classList.add('hidden');
    revealStarted = true;
    revealProgress = 0;

    greetingHeader.classList.add('visible');
    greetingFooter.classList.add('visible');
    controls.classList.add('visible');

    // Start soft Christmas music immediately on user gesture
    musicEngine.start();
    updateMusicUI(true);

    // Celebratory starlight burst in the center
    triggerBurst(width * 0.5, height * 0.48);
  }

  openGiftBtn.addEventListener('click', startExperience);

  musicToggle.addEventListener('click', () => {
    const playing = musicEngine.toggle();
    updateMusicUI(playing);
  });

  nextTrackBtn.addEventListener('click', () => {
    musicEngine.nextTrack();
    updateMusicUI(true);
  });

  replayBtn.addEventListener('click', () => {
    revealProgress = 0;
    revealStarted = true;
    triggerBurst(width * 0.5, height * 0.46);
  });

  // Start rendering loop immediately (visible softly behind intro blur)
  requestAnimationFrame(drawFrame);
})();
