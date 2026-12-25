(() => {
  'use strict';

  /* ==========================================================================
     Fancy Animated ASCII / Cross-Stitch Glowing Christmas Scene (No Music)
     ========================================================================== */
  const canvas = document.getElementById('sceneCanvas');
  const ctx = canvas.getContext('2d');

  // Higher-resolution virtual grid for finer ornaments, gifts, wreath, candle, and cats
  const GRID_W = 148;
  const GRID_H = 88;
  const offCanvas = document.createElement('canvas');
  offCanvas.width = GRID_W;
  offCanvas.height = GRID_H;
  const octx = offCanvas.getContext('2d', { willReadFrequently: true });

  const CHAR_RAMP = [' ', '·', ':', '-', '=', '+', '*', 'x', 'X', '#', '@'];

  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  // Stars inside the window night sky
  const windowStars = Array.from({ length: 42 }, (_, i) => ({
    x: 13 + hash(i * 3.1) * 35,
    y: 12 + hash(i * 5.7) * 28,
    phase: hash(i * 7.3) * Math.PI * 2,
    speed: 1.4 + hash(i * 11.1) * 2.2
  }));

  // Twinkling glowing stars across the full screen
  const bgStars = Array.from({ length: 92 }, (_, i) => ({
    nx: hash(i * 2.3 + 1),
    ny: hash(i * 4.9 + 3) * 0.9,
    size: 0.9 + hash(i * 6.7) * 2.5,
    phase: hash(i * 8.1) * Math.PI * 2,
    speed: 1.0 + hash(i * 3.9) * 2.4,
    hue: hash(i * 9.5) > 0.68 ? '#ffd98e' : (hash(i * 9.5) > 0.36 ? '#fff6dc' : '#b7dcff')
  }));

  // Ambient drifting soft bokeh orbs for depth & luxury warmth
  const ambientBokeh = Array.from({ length: 18 }, (_, i) => ({
    nx: hash(i * 7.7 + 4),
    ny: 0.14 + hash(i * 5.3 + 9) * 0.72,
    r: 18 + hash(i * 3.3) * 44,
    speed: 0.35 + hash(i * 4.1) * 0.45,
    phase: hash(i * 9.9) * Math.PI * 2,
    color: ['#ffd57e', '#ff9eb5', '#ffbe6b', '#8be8ff'][i % 4]
  }));

  // Gentle falling snow & golden stardust
  const snowflakes = Array.from({ length: 82 }, (_, i) => ({
    x: hash(i * 1.7),
    y: hash(i * 2.9),
    speed: 0.015 + hash(i * 4.3) * 0.036,
    drift: (hash(i * 6.1) - 0.5) * 0.015,
    size: 1.0 + hash(i * 8.3) * 2.1,
    alpha: 0.24 + hash(i * 5.1) * 0.65,
    phase: hash(i * 3.7) * Math.PI * 2,
    isChar: hash(i * 12.1) > 0.62,
    isGold: hash(i * 15.7) > 0.76,
    char: hash(i * 14.3) > 0.5 ? '*' : '✦'
  }));

  const bursts = [];
  let shootingStar = null;
  let nextShootTime = 3.2;

  // Jewel-toned Christmas tree ornaments
  const ornaments = [
    { x: 112, y: 19, c: '#ff4b5c', r: 1.6 },
    { x: 108, y: 24, c: '#ffd966', r: 1.6 },
    { x: 117, y: 26, c: '#6ce5ff', r: 1.6 },
    { x: 104, y: 31, c: '#ff4f5e', r: 1.8 },
    { x: 112, y: 33, c: '#ffd166', r: 1.9 },
    { x: 121, y: 34, c: '#ff9eb5', r: 1.7 },
    { x: 100, y: 39, c: '#72efdd', r: 1.6 },
    { x: 108, y: 41, c: '#ff3b4e', r: 2.1 },
    { x: 117, y: 42, c: '#ffd966', r: 1.8 },
    { x: 125, y: 43, c: '#ff5263', r: 1.7 },
    { x: 96, y: 48, c: '#ffd166', r: 1.9 },
    { x: 105, y: 49, c: '#ff9eb5', r: 1.8 },
    { x: 114, y: 50, c: '#ff3e50', r: 2.2 },
    { x: 123, y: 51, c: '#6ce5ff', r: 1.8 },
    { x: 130, y: 52, c: '#ffd966', r: 1.6 },
    { x: 95, y: 58, c: '#ff4f5e', r: 2.0 },
    { x: 104, y: 59, c: '#ffd966', r: 2.0 },
    { x: 114, y: 60, c: '#72efdd', r: 1.9 },
    { x: 124, y: 61, c: '#ff4252', r: 2.1 },
    { x: 132, y: 62, c: '#ff9eb5', r: 1.7 }
  ];

  // Denser spiraling tree fairy lights
  const LIGHT_PALETTE = ['#ff5a6e', '#ffd966', '#6bf178', '#6ce5ff', '#ffb3c6', '#ffae42', '#fff4b8'];
  const treeLights = [];
  for (let i = 0; i < 56; i++) {
    const p = i / 55;
    const rowY = 15 + p * 50;
    const halfSpan = 2.8 + p * 23.5;
    const wave = Math.sin(p * Math.PI * 8.6);
    treeLights.push({
      x: 112 + wave * halfSpan,
      y: rowY + Math.cos(p * Math.PI * 8.6) * 1.15,
      color: LIGHT_PALETTE[i % LIGHT_PALETTE.length],
      phase: i * 0.58
    });
  }

  // Lush multicolor fairy-light strand draped across BOTH cute cats
  const catFairyLights = [
    { x: 39, y: 65, color: '#6ce5ff', phase: 0.2 },
    { x: 44, y: 68, color: '#6bf178', phase: 0.8 },
    { x: 50, y: 70, color: '#ff5a6e', phase: 1.4 },
    { x: 56, y: 69, color: '#ffd966', phase: 2.0 },
    { x: 61, y: 67, color: '#ffb3c6', phase: 2.6 },
    { x: 67, y: 69, color: '#6ce5ff', phase: 3.2 },
    { x: 73, y: 71, color: '#ff5a6e', phase: 3.8 },
    { x: 79, y: 70, color: '#ffd966', phase: 4.4 },
    { x: 85, y: 68, color: '#6bf178', phase: 5.0 },
    { x: 91, y: 66, color: '#ffae42', phase: 5.6 }
  ];

  // City skyline buildings inside window
  const skyline = [
    { x: 11, w: 6, h: 17 },
    { x: 17, w: 6, h: 25 },
    { x: 23, w: 7, h: 19 },
    { x: 30, w: 6, h: 28 },
    { x: 36, w: 6, h: 21 },
    { x: 42, w: 8, h: 16 }
  ];

  // Floating warm bokeh orbs seen through the window
  const windowBokeh = [
    { x: 18, y: 21, r: 3.0, phase: 0.4 },
    { x: 25, y: 31, r: 2.2, phase: 1.9 },
    { x: 37, y: 23, r: 2.5, phase: 3.1 },
    { x: 44, y: 35, r: 2.0, phase: 4.5 },
    { x: 16, y: 39, r: 2.4, phase: 2.6 }
  ];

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

  // Fancy wrapped gift box with crisp lid, cross ribbon & cute looped bow topper
  function drawGiftBox(c, x, y, w, h, boxColor, lidColor, ribbonColor, stripeColor) {
    // Box body
    c.fillStyle = boxColor;
    c.fillRect(x, y + 2.6, w, h - 2.6);

    // Optional subtle vertical stripes for fancy wrapping paper
    if (stripeColor) {
      c.fillStyle = stripeColor;
      for (let sx = x + 2; sx < x + w - 1; sx += 3.2) {
        c.fillRect(sx, y + 2.8, 1.0, h - 3.0);
      }
    }

    // Overhanging lid
    c.fillStyle = lidColor;
    c.fillRect(x - 0.8, y, w + 1.6, 3.0);

    // Ribbons
    c.fillStyle = ribbonColor;
    const midX = x + w * 0.5;
    c.fillRect(midX - 1.1, y, 2.2, h);
    c.fillRect(x, y + h * 0.52, w, 1.6);

    // Looped bow on top
    c.fillStyle = ribbonColor;
    c.beginPath();
    c.ellipse(midX - 2.3, y - 1.1, 2.2, 1.2, -0.35, 0, Math.PI * 2);
    c.ellipse(midX + 2.3, y - 1.1, 2.2, 1.2, 0.35, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff8dc';
    c.beginPath();
    c.arc(midX, y - 0.6, 0.8, 0, Math.PI * 2);
    c.fill();
  }

  // Cute hanging Christmas stocking
  function drawStocking(c, x, y, bodyColor, trimColor) {
    c.save();
    c.fillStyle = bodyColor;
    // Leg
    c.beginPath();
    c.roundRect(x, y + 2, 4.8, 9.5, 1.8);
    c.fill();
    // Foot
    c.beginPath();
    c.roundRect(x, y + 8.5, 8.2, 4.2, 2.0);
    c.fill();
    // Fluffy white cuff
    c.fillStyle = trimColor;
    c.beginPath();
    c.roundRect(x - 0.7, y, 6.2, 2.8, 1.2);
    c.fill();
    // Cute heel accent
    c.fillStyle = '#ffd970';
    c.beginPath();
    c.arc(x + 1.4, y + 11, 1.1, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Cute frosted pine wreath with red bow & berries
  function drawWreath(c, cx, cy, r, t) {
    c.save();
    c.strokeStyle = '#2d9454';
    c.lineWidth = 2.6;
    c.beginPath();
    c.arc(cx, cy, r, 0, Math.PI * 2);
    c.stroke();

    // Little red holly berries & golden lights around wreath
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + 0.3;
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      const isLight = i % 2 === 0;
      const tw = isLight ? 0.65 + 0.35 * Math.sin(t * 3 + i) : 1;
      c.globalAlpha = tw;
      c.fillStyle = isLight ? '#ffe07d' : '#ff4b5c';
      c.beginPath();
      c.arc(bx, by, 0.9, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // Tiny crimson bow at top of wreath
    c.fillStyle = '#ff3849';
    c.beginPath();
    c.ellipse(cx - 1.8, cy - r + 0.3, 1.8, 1.0, -0.3, 0, Math.PI * 2);
    c.ellipse(cx + 1.8, cy - r + 0.3, 1.8, 1.0, 0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  // Warm flickering wax candle on the windowsill
  function drawCandle(c, x, y, t) {
    const flicker = Math.sin(t * 9.5) * 0.35 + Math.cos(t * 14.2) * 0.2;
    // Soft golden candle halo
    const cg = c.createRadialGradient(x + 1.4, y - 2.6, 0.3, x + 1.4, y - 2.6, 7.5 + flicker);
    cg.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
    cg.addColorStop(0.4, 'rgba(255, 195, 85, 0.45)');
    cg.addColorStop(1, 'rgba(255, 160, 50, 0)');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(x + 1.4, y - 2.6, 7.5 + flicker, 0, Math.PI * 2);
    c.fill();

    // Brass holder
    c.fillStyle = '#d4a24c';
    c.fillRect(x - 0.9, y + 6.0, 4.6, 1.3);
    // Cream wax body
    c.fillStyle = '#fff0d4';
    c.fillRect(x, y, 2.8, 6.2);
    // Flame
    c.fillStyle = '#ffdc6b';
    c.beginPath();
    c.ellipse(x + 1.4 + flicker * 0.3, y - 2.1, 1.15, 2.2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fffdf0';
    c.beginPath();
    c.arc(x + 1.4 + flicker * 0.2, y - 1.6, 0.65, 0, Math.PI * 2);
    c.fill();
  }

  // Adorable cat generator
  function drawCuteCat(c, opts) {
    const {
      cx, cy, scale, t,
      furDark, furMid, furLight, eyeColor, eyeDeep,
      accessory,
      tailSide,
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
    c.fillStyle = furLight;
    c.beginPath();
    c.arc((tailSide > 0 ? 19 : -19) + tailWag, 11, 1.55, 0, Math.PI * 2);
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

    c.strokeStyle = furMid;
    c.lineWidth = 0.8;
    c.beginPath();
    c.moveTo(-2.5, 22.5);
    c.lineTo(-2.5, 18.2);
    c.moveTo(2.5, 22.5);
    c.lineTo(2.5, 18.2);
    c.stroke();

    // Front paws
    c.fillStyle = furLight;
    c.beginPath();
    c.ellipse(-4.6, 23.6, 3.1, 2.0, 0, 0, Math.PI * 2);
    c.ellipse(4.6, 23.6, 3.1, 2.0, 0, 0, Math.PI * 2);
    c.fill();

    // Head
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
    c.fillStyle = '#ffa4bc';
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
    c.fillStyle = '#ffa4bc';
    c.beginPath();
    c.moveTo(9.3, -4.4);
    c.lineTo(8.8, -12.4);
    c.lineTo(4.3, -8.5);
    c.closePath();
    c.fill();

    // Fluffy Head
    c.fillStyle = furDark;
    c.beginPath();
    c.ellipse(0, 0, 13.0, 10.7, 0, 0, Math.PI * 2);
    c.fill();

    // Muzzle mask
    c.fillStyle = furLight;
    c.beginPath();
    c.ellipse(0, 4.1, 8.8, 5.7, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-2.4, 2.2);
    c.lineTo(0, -3.5);
    c.lineTo(2.4, 2.2);
    c.closePath();
    c.fill();

    // Forehead stripes
    c.strokeStyle = furLight;
    c.lineWidth = 1.05;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-3.4, -8.2); c.lineTo(-2.2, -4.6);
    c.moveTo(0, -8.9); c.lineTo(0, -4.8);
    c.moveTo(3.4, -8.2); c.lineTo(2.2, -4.6);
    c.stroke();

    // Big glossy anime eyes
    [-5.0, 5.0].forEach((ex, idx) => {
      const ey = 0.2;
      if (isBlinking) {
        c.strokeStyle = '#18141c';
        c.lineWidth = 1.4;
        c.beginPath();
        c.arc(ex, ey + 0.5, 2.7, 0.15 * Math.PI, 0.85 * Math.PI);
        c.stroke();
      } else {
        c.fillStyle = '#09090d';
        c.beginPath();
        c.ellipse(ex, ey, 3.6, 3.9, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = eyeDeep;
        c.beginPath();
        c.ellipse(ex, ey + 0.6, 3.05, 3.05, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = eyeColor;
        c.beginPath();
        c.ellipse(ex, ey + 1.4, 2.45, 1.85, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#080a0d';
        c.beginPath();
        c.ellipse(ex, ey - 0.1, 1.85, 2.15, 0, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(ex - 1.15 + (idx === 1 ? 0.2 : 0), ey - 1.35, 1.3, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(ex + 1.1, ey + 1.2, 0.7, 0, Math.PI * 2);
        c.fill();
      }
    });

    // Rosy blushing cheeks
    c.fillStyle = 'rgba(255, 128, 162, 0.78)';
    c.beginPath();
    c.ellipse(-8.3, 3.8, 2.1, 1.2, 0, 0, Math.PI * 2);
    c.ellipse(8.3, 3.8, 2.1, 1.2, 0, 0, Math.PI * 2);
    c.fill();

    // Cute pink nose
    c.fillStyle = '#ff85a2';
    c.beginPath();
    c.moveTo(-1.1, 3.3);
    c.lineTo(1.1, 3.3);
    c.lineTo(0, 4.4);
    c.closePath();
    c.fill();

    // Sweet smile
    c.strokeStyle = '#3b2e35';
    c.lineWidth = 0.85;
    c.beginPath();
    c.moveTo(-2.1, 5.1);
    c.quadraticCurveTo(-1.0, 6.2, 0, 4.7);
    c.quadraticCurveTo(1.0, 6.2, 2.1, 5.1);
    c.stroke();

    // Whiskers
    c.strokeStyle = 'rgba(240, 236, 246, 0.7)';
    c.lineWidth = 0.65;
    c.beginPath();
    c.moveTo(-9.8, 3.0); c.lineTo(-14.6, 2.2);
    c.moveTo(-9.8, 4.7); c.lineTo(-14.4, 5.3);
    c.moveTo(9.8, 3.0); c.lineTo(14.6, 2.2);
    c.moveTo(9.8, 4.7); c.lineTo(14.4, 5.3);
    c.stroke();

    c.restore();

    // Festive neck accessory
    if (accessory === 'bow') {
      c.fillStyle = '#ff3849';
      c.beginPath();
      c.moveTo(0, 6.2); c.lineTo(-5.8, 3.5); c.lineTo(-5.8, 8.8); c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(0, 6.2); c.lineTo(5.8, 3.5); c.lineTo(5.8, 8.8); c.closePath();
      c.fill();
      c.strokeStyle = '#e62e3e';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(-0.5, 7.0); c.lineTo(-3.2, 12.2);
      c.moveTo(0.5, 7.0); c.lineTo(3.2, 12.2);
      c.stroke();
      c.fillStyle = '#ff7280';
      c.beginPath();
      c.arc(0, 6.2, 1.85, 0, Math.PI * 2);
      c.fill();
    } else {
      c.fillStyle = '#e83848';
      c.beginPath();
      c.roundRect(-8.4, 4.2, 16.8, 3.4, 1.6);
      c.fill();
      c.fillStyle = '#ffd970';
      c.fillRect(-5.5, 4.5, 1.5, 2.8);
      c.fillRect(-1.0, 4.5, 1.5, 2.8);
      c.fillRect(3.5, 4.5, 1.5, 2.8);
      c.fillStyle = '#e83848';
      c.beginPath();
      c.roundRect(2.6, 7.0, 3.6, 6.2, 1.0);
      c.fill();
      c.fillStyle = '#ffd970';
      c.fillRect(2.8, 10.6, 3.2, 1.1);
    }

    c.restore();
  }

  // Paint the full upgraded luxury Christmas scene onto the offscreen pixel grid
  function renderVirtualScene(t) {
    octx.clearRect(0, 0, GRID_W, GRID_H);

    // Warm candlelit living-room wall backdrop
    const wallGrad = octx.createLinearGradient(0, 0, 0, 72);
    wallGrad.addColorStop(0, '#1e1424');
    wallGrad.addColorStop(0.55, '#2b1b26');
    wallGrad.addColorStop(1, '#3a2224');
    octx.fillStyle = wallGrad;
    octx.fillRect(0, 0, GRID_W, 72);

    // Subtle warm wainscoting / wood wall paneling
    octx.fillStyle = 'rgba(110, 62, 48, 0.35)';
    octx.fillRect(0, 56, GRID_W, 16);
    octx.strokeStyle = 'rgba(185, 118, 76, 0.38)';
    octx.lineWidth = 1.0;
    octx.beginPath();
    octx.moveTo(0, 56);
    octx.lineTo(GRID_W, 56);
    octx.stroke();

    // Soft warm amber light radiating across the room wall
    const wallWarm = octx.createRadialGradient(84, 42, 8, 84, 46, 72);
    wallWarm.addColorStop(0, 'rgba(255, 198, 112, 0.24)');
    wallWarm.addColorStop(0.55, 'rgba(235, 130, 88, 0.12)');
    wallWarm.addColorStop(1, 'rgba(0, 0, 0, 0)');
    octx.fillStyle = wallWarm;
    octx.fillRect(0, 0, GRID_W, 72);

    // Cozy candlelit wooden floor base
    const woodGrad = octx.createLinearGradient(0, 70, 0, GRID_H);
    woodGrad.addColorStop(0, '#5a3228');
    woodGrad.addColorStop(0.45, '#42241f');
    woodGrad.addColorStop(1, '#221315');
    octx.fillStyle = woodGrad;
    octx.fillRect(0, 70, GRID_W, GRID_H - 70);

    // 1. Cozy Window Frame (left-center)
    octx.fillStyle = '#472227';
    octx.fillRect(9, 7, 43, 52);

    // Starry midnight sky inside window
    const skyGrad = octx.createLinearGradient(11, 9, 11, 57);
    skyGrad.addColorStop(0, '#1a2e64');
    skyGrad.addColorStop(0.55, '#243a76');
    skyGrad.addColorStop(1, '#3b2848');
    octx.fillStyle = skyGrad;
    octx.fillRect(11, 9, 39, 48);

    // Twinkling stars inside window sky
    windowStars.forEach((s) => {
      const tw = 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      octx.fillStyle = `rgba(255, 246, 208, ${tw})`;
      octx.fillRect(Math.round(s.x), Math.round(s.y), 1.15, 1.15);
    });

    // Glowing Full Moon inside top-right pane
    const moonGrad = octx.createRadialGradient(41, 16.5, 1, 41, 16.5, 8.5);
    moonGrad.addColorStop(0, '#fffade');
    moonGrad.addColorStop(0.45, 'rgba(255, 224, 148, 0.8)');
    moonGrad.addColorStop(1, 'rgba(255, 210, 110, 0)');
    octx.fillStyle = moonGrad;
    octx.beginPath();
    octx.arc(41, 16.5, 8.5, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#fff9d1';
    octx.beginPath();
    octx.arc(41, 16.5, 3.3, 0, Math.PI * 2);
    octx.fill();

    // Warm city bokeh orbs through window glass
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

    // Snowy city skyline & warm flickering windows
    skyline.forEach((b, bi) => {
      octx.fillStyle = '#282e4a';
      octx.fillRect(b.x, 57 - b.h, b.w, b.h);
      octx.fillStyle = '#8fa0c7';
      octx.fillRect(b.x, 57 - b.h, b.w, 1.0);
      for (let wy = 57 - b.h + 2; wy < 55; wy += 3) {
        for (let wx = b.x + 1; wx < b.x + b.w - 1; wx += 2) {
          const lit = hash(bi * 31 + wx * 7 + wy * 13);
          if (lit > 0.3) {
            const flicker = 0.65 + 0.35 * Math.sin(t * (0.9 + lit) + wx + wy);
            octx.fillStyle = `rgba(255, 214, 118, ${flicker})`;
            octx.fillRect(wx, wy, 1.15, 1.4);
          }
        }
      }
    });

    // Wooden window frame & muntin dividers
    octx.strokeStyle = '#803d44';
    octx.lineWidth = 1.8;
    octx.strokeRect(10.5, 8.5, 40, 49);
    octx.beginPath();
    octx.moveTo(30.5, 8.5); octx.lineTo(30.5, 57.5);
    octx.moveTo(10.5, 32.5); octx.lineTo(50.5, 32.5);
    octx.stroke();

    // Wooden windowsill ledge
    octx.fillStyle = '#73383e';
    octx.fillRect(7.5, 57.2, 46, 2.2);

    // Warm string lights draped along top of window
    for (let i = 0; i < 10; i++) {
      const lx = 12 + i * 4.1;
      const ly = 9.5 + Math.sin(i * 0.72) * 1.1;
      const glow = 0.68 + 0.32 * Math.sin(t * 2.5 + i * 0.9);
      octx.fillStyle = `rgba(255, 228, 148, ${glow})`;
      octx.beginPath();
      octx.arc(lx, ly, 1.05, 0, Math.PI * 2);
      octx.fill();
    }

    // Festive Christmas wreath centered on upper window pane
    drawWreath(octx, 21, 18.5, 5.2, t);

    // Glowing flickering candle on the left windowsill
    drawCandle(octx, 13.5, 50.2, t);

    // Cute hanging Christmas stockings on the left edge
    drawStocking(octx, 1.8, 34, '#c93342', '#fff7ed');
    drawStocking(octx, 56, 15, '#2b8a58', '#fff7ed');

    // 2. Grand Fuller Christmas Tree (right side)
    const treeAura = octx.createRadialGradient(112, 41, 4, 112, 43, 36);
    treeAura.addColorStop(0, 'rgba(72, 204, 112, 0.36)');
    treeAura.addColorStop(0.6, 'rgba(255, 198, 92, 0.14)');
    treeAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    octx.fillStyle = treeAura;
    octx.beginPath();
    octx.arc(112, 43, 36, 0, Math.PI * 2);
    octx.fill();

    // Tree trunk
    octx.fillStyle = '#7c4732';
    octx.fillRect(108.5, 65, 7, 10);

    // 5 lush layered evergreen pine tiers with subtle snowy rims
    const tiers = [
      { y: 13, h: 14, w: 11 },
      { y: 21, h: 15, w: 17 },
      { y: 30, h: 16, w: 22 },
      { y: 40, h: 17, w: 27 },
      { y: 50, h: 18, w: 32 }
    ];
    tiers.forEach((tier, idx) => {
      const grad = octx.createLinearGradient(112 - tier.w, tier.y, 112 + tier.w, tier.y + tier.h);
      grad.addColorStop(0, '#2e9156');
      grad.addColorStop(0.5, idx % 2 === 0 ? '#3db368' : '#319c5a');
      grad.addColorStop(1, '#1e6b3d');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.moveTo(112, tier.y);
      octx.lineTo(112 - tier.w, tier.y + tier.h);
      octx.lineTo(112 + tier.w, tier.y + tier.h);
      octx.closePath();
      octx.fill();

      // Delicate golden tinsel garland curving across each tier
      octx.strokeStyle = 'rgba(255, 224, 130, 0.72)';
      octx.lineWidth = 0.85;
      octx.beginPath();
      octx.moveTo(112 - tier.w * 0.62, tier.y + tier.h * 0.56);
      octx.quadraticCurveTo(112, tier.y + tier.h * 0.92, 112 + tier.w * 0.62, tier.y + tier.h * 0.56);
      octx.stroke();
    });

    // Jewel-toned ornaments
    ornaments.forEach((orn, i) => {
      const shimmer = 0.8 + 0.2 * Math.sin(t * 2.1 + i * 1.1);
      octx.globalAlpha = shimmer;
      octx.fillStyle = orn.c;
      octx.beginPath();
      octx.arc(orn.x, orn.y, orn.r + 0.15, 0, Math.PI * 2);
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
      octx.arc(l.x, l.y, 1.25, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalAlpha = 1;

    // Radiant golden star topper
    const starPulse = 1 + Math.sin(t * 2.6) * 0.14;
    const starGlow = octx.createRadialGradient(112, 11, 0.5, 112, 11, 10 * starPulse);
    starGlow.addColorStop(0, '#fff9d6');
    starGlow.addColorStop(0.35, 'rgba(255, 214, 102, 0.85)');
    starGlow.addColorStop(1, 'rgba(255, 180, 60, 0)');
    octx.fillStyle = starGlow;
    octx.beginPath();
    octx.arc(112, 11, 10 * starPulse, 0, Math.PI * 2);
    octx.fill();
    drawStarShape(octx, 112, 11, 4.9 * starPulse, 2.1 * starPulse, '#ffee94');

    // Warm golden floor light pool under gifts, tree & cats
    const floorGrad = octx.createLinearGradient(0, 72, 0, 88);
    floorGrad.addColorStop(0, 'rgba(255, 210, 130, 0.28)');
    floorGrad.addColorStop(0.55, 'rgba(255, 180, 100, 0.08)');
    floorGrad.addColorStop(1, 'rgba(4, 3, 8, 0.94)');
    octx.fillStyle = floorGrad;
    octx.fillRect(0, 72, GRID_W, 16);

    // 3. Abundant Stacked Wrapped Gift Boxes (7 fancy gifts with bows!)
    // Left Gift Cluster
    drawGiftBox(octx, 3.5, 62, 14, 16, '#b82d40', '#d93f54', '#ffd970', null);           // Tall royal burgundy
    drawGiftBox(octx, 18.5, 65, 13, 13, '#d9b26f', '#f0cf8c', '#c93342', '#fff4d4');      // Cream & gold striped
    drawGiftBox(octx, 9.5, 51, 10, 10.5, '#2b8a5e', '#3ab079', '#ffe082', null);          // Stacked emerald box on top!

    // Right Gift Cluster (under the grand Christmas tree)
    drawGiftBox(octx, 101, 66, 12, 12, '#d49d46', '#f2bd63', '#d93848', null);            // Golden amber w/ crimson bow
    drawGiftBox(octx, 114, 64, 15, 14, '#247d56', '#32a372', '#ff5468', null);            // Rich emerald w/ ruby bow
    drawGiftBox(octx, 130, 67, 13, 11, '#b84c78', '#de6696', '#fff2d9', '#f7b2cd');       // Rose pink striped w/ ivory bow
    drawGiftBox(octx, 121, 56, 10.5, 10, '#2c4f8a', '#3f6eb8', '#a8e6ff', null);          // Stacked midnight blue box!

    // 4. Two Adorable Cute Cats!
    drawCuteCat(octx, {
      cx: 79,
      cy: 52.5,
      scale: 0.96,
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

    drawCuteCat(octx, {
      cx: 52,
      cy: 50.2,
      scale: 1.09,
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

    // 5. Lush Multicolor Fairy Lights draped across both cats
    octx.strokeStyle = 'rgba(235, 225, 245, 0.7)';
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
      octx.arc(l.x, l.y, 1.5, 0, Math.PI * 2);
      octx.fill();
    });
    octx.globalAlpha = 1;
  }

  // Draw graceful festoon fairy-light garlands along the top left & right edges
  function drawCornerGarland(t, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    const swags = [
      { x0: 0, y0: 4, cx: width * 0.16, cy: height * 0.16, x1: width * 0.31, y1: 0 },
      { x0: width, y0: 4, cx: width * 0.84, cy: height * 0.16, x1: width * 0.69, y1: 0 }
    ];

    swags.forEach((s, si) => {
      ctx.strokeStyle = 'rgba(255, 220, 140, 0.24)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(s.x0, s.y0);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x1, s.y1);
      ctx.stroke();

      const bulbs = 11;
      for (let i = 1; i < bulbs; i++) {
        const u = i / bulbs;
        const bx = (1 - u) * (1 - u) * s.x0 + 2 * (1 - u) * u * s.cx + u * u * s.x1;
        const by = (1 - u) * (1 - u) * s.y0 + 2 * (1 - u) * u * s.cy + u * u * s.y1;
        const tw = 0.52 + 0.48 * Math.sin(t * 2.6 + i * 0.85 + si * 2.2);
        const col = LIGHT_PALETTE[(i + si * 2) % LIGHT_PALETTE.length];

        // Hanging drop filament
        const dropLen = i % 2 === 0 ? 10 : 6;
        ctx.strokeStyle = 'rgba(255, 228, 160, 0.18)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx, by + dropLen);
        ctx.stroke();

        // Warm glowing bulb
        const bg = ctx.createRadialGradient(bx, by + dropLen, 0.5, bx, by + dropLen, 10 + tw * 5);
        bg.addColorStop(0, col);
        bg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.34 * tw * alpha;
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by + dropLen, 10 + tw * 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.92 * tw * alpha;
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(bx, by + dropLen, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  }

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
    const count = 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 32 + Math.random() * 88;
      const isHeart = Math.random() > 0.72;
      bursts.push({
        x: clientX,
        y: clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 26,
        life: 1.0,
        decay: 0.72 + Math.random() * 0.62,
        size: isHeart ? 12 + Math.random() * 6 : 2.2 + Math.random() * 3,
        isHeart,
        char: isHeart ? '♥' : (Math.random() > 0.45 ? '✦' : '*'),
        color: isHeart
          ? '#ff9cb5'
          : ['#ffe599', '#ffd166', '#ffffff', '#ffb3c6', '#8be8ff'][Math.floor(Math.random() * 5)]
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
      revealProgress = Math.min(1, revealProgress + dt * 0.44);
    }

    // Warm candlelit midnight-amber room backdrop
    const roomBg = ctx.createRadialGradient(
      width * 0.52, height * 0.52, Math.min(width, height) * 0.06,
      width * 0.5, height * 0.5, Math.max(width, height) * 0.78
    );
    roomBg.addColorStop(0, '#321e2e');
    roomBg.addColorStop(0.45, '#1d1222');
    roomBg.addColorStop(1, '#0b0711');
    ctx.fillStyle = roomBg;
    ctx.fillRect(0, 0, width, height);

    // 1. Soft drifting ambient golden/rose bokeh depth orbs
    ctx.save();
    ambientBokeh.forEach((b) => {
      const bx = b.nx * width + Math.sin(t * b.speed + b.phase) * 18;
      const by = b.ny * height + Math.cos(t * b.speed * 0.8 + b.phase) * 12;
      const bg = ctx.createRadialGradient(bx, by, 1, bx, by, b.r);
      bg.addColorStop(0, b.color);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.09 + 0.04 * Math.sin(t * 1.1 + b.phase);
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 2. Background twinkling glowing stars
    bgStars.forEach((s) => {
      const tw = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 1.5);
      const sx = s.nx * width;
      const sy = s.ny * height;
      ctx.save();
      ctx.globalAlpha = tw * 0.9;
      ctx.fillStyle = s.hue;
      ctx.shadowColor = s.hue;
      ctx.shadowBlur = s.size * 5;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size * 0.65, 0, Math.PI * 2);
      ctx.fill();
      if (s.size > 2.2 && tw > 0.66) {
        ctx.strokeStyle = s.hue;
        ctx.lineWidth = 0.85;
        const ray = s.size * 2.8 * tw;
        ctx.beginPath();
        ctx.moveTo(sx - ray, sy); ctx.lineTo(sx + ray, sy);
        ctx.moveTo(sx, sy - ray); ctx.lineTo(sx, sy + ray);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Occasional shooting star
    if (revealStarted && !shootingStar && t > nextShootTime) {
      shootingStar = {
        x: Math.random() * width * 0.55,
        y: Math.random() * height * 0.26 + 18,
        vx: 360 + Math.random() * 140,
        vy: 112 + Math.random() * 60,
        life: 1.0
      };
      nextShootTime = t + 6 + Math.random() * 5.5;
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
        ctx.lineWidth = 2.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 0.26, shootingStar.y - shootingStar.vy * 0.26);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 3. Responsive centered layout bounds
    const topSafe = Math.max(96, height * 0.16);
    const botSafe = Math.max(66, height * 0.11);
    const availW = width * (width < 680 ? 0.96 : 0.9);
    const availH = Math.max(200, height - topSafe - botSafe);

    const cellW = Math.min(availW / GRID_W, (availH / GRID_H) * 0.85);
    const cellH = cellW * 1.17;
    const totalW = cellW * GRID_W;
    const totalH = cellH * GRID_H;
    const offsetX = (width - totalW) * 0.5;
    const offsetY = topSafe + (availH - totalH) * 0.5;

    // 4. Render virtual scene & convert every cell into glowing cross-stitch ASCII
    renderVirtualScene(t);
    const imgData = octx.getImageData(0, 0, GRID_W, GRID_H).data;

    const stageGlow = ctx.createRadialGradient(
      width * 0.5, offsetY + totalH * 0.5, totalH * 0.08,
      width * 0.5, offsetY + totalH * 0.5, Math.max(totalW, totalH) * 0.64
    );
    stageGlow.addColorStop(0, 'rgba(46, 30, 42, 0.36)');
    stageGlow.addColorStop(1, 'rgba(4, 3, 8, 0)');
    ctx.fillStyle = stageGlow;
    ctx.fillRect(0, 0, width, height);

    const fontSize = Math.max(5.2, cellH * 1.07);
    ctx.font = `600 ${fontSize.toFixed(2)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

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
        const lum = Math.pow(rawLum, 0.7);

        const charIdx = Math.min(
          CHAR_RAMP.length - 1,
          Math.max(1, Math.floor(lum * (CHAR_RAMP.length - 1)))
        );
        const ch = CHAR_RAMP[charIdx];
        const px = offsetX + (x + 0.5) * cellW;

        const shimmer = rawLum > 0.55 ? (0.88 + 0.12 * Math.sin(t * 4.2 + x * 0.7 + y * 0.5)) : 1;
        const alpha = Math.min(1, (0.35 + lum * 0.78) * rowAlpha * shimmer);

        const cr = Math.min(255, Math.round(r * 1.28 + 18));
        const cg = Math.min(255, Math.round(g * 1.24 + 14));
        const cb = Math.min(255, Math.round(b * 1.26 + 18));

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        ctx.fillText(ch, px, py);
      }
    }

    // 5. Additive soft bloom glows on star topper, moon, candle, ornaments & fairy lights
    if (revealProgress > 0.18) {
      const bloomAlpha = Math.min(1, (revealProgress - 0.18) / 0.65);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Star topper bloom & radiant cross/diagonal rays
      const starX = offsetX + 112 * cellW;
      const starY = offsetY + 11 * cellH;
      const starR = cellW * (14 + Math.sin(t * 2.6) * 2.1);
      const sg = ctx.createRadialGradient(starX, starY, 1, starX, starY, starR);
      sg.addColorStop(0, `rgba(255, 244, 180, ${0.68 * bloomAlpha})`);
      sg.addColorStop(0.4, `rgba(255, 200, 90, ${0.26 * bloomAlpha})`);
      sg.addColorStop(1, 'rgba(255, 180, 60, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(starX, starY, starR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 244, 194, ${0.65 * bloomAlpha})`;
      ctx.lineWidth = 1.5;
      const rayLen = cellW * (8.2 + Math.sin(t * 3.1) * 1.3);
      const diagLen = rayLen * 0.6;
      ctx.beginPath();
      ctx.moveTo(starX - rayLen, starY); ctx.lineTo(starX + rayLen, starY);
      ctx.moveTo(starX, starY - rayLen); ctx.lineTo(starX, starY + rayLen);
      ctx.moveTo(starX - diagLen, starY - diagLen); ctx.lineTo(starX + diagLen, starY + diagLen);
      ctx.moveTo(starX + diagLen, starY - diagLen); ctx.lineTo(starX - diagLen, starY + diagLen);
      ctx.stroke();

      // Moon bloom
      const moonX = offsetX + 41 * cellW;
      const moonY = offsetY + 16.5 * cellH;
      const mg = ctx.createRadialGradient(moonX, moonY, 1, moonX, moonY, cellW * 12);
      mg.addColorStop(0, `rgba(255, 244, 198, ${0.36 * bloomAlpha})`);
      mg.addColorStop(1, 'rgba(255, 210, 130, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(moonX, moonY, cellW * 12, 0, Math.PI * 2);
      ctx.fill();

      // Windowsill candle warm flicker bloom
      const candleX = offsetX + 14.9 * cellW;
      const candleY = offsetY + 48.2 * cellH;
      const flickerR = cellW * (8.5 + Math.sin(t * 10) * 1.1);
      const cg = ctx.createRadialGradient(candleX, candleY, 1, candleX, candleY, flickerR);
      cg.addColorStop(0, `rgba(255, 224, 128, ${0.52 * bloomAlpha})`);
      cg.addColorStop(0.5, `rgba(255, 168, 70, ${0.18 * bloomAlpha})`);
      cg.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(candleX, candleY, flickerR, 0, Math.PI * 2);
      ctx.fill();

      // Fairy lights bloom (tree + both cats)
      const allLights = [...treeLights, ...catFairyLights];
      allLights.forEach((l, i) => {
        const tw = 0.48 + 0.52 * Math.sin(t * 2.9 + l.phase);
        const lx = offsetX + l.x * cellW;
        const ly = offsetY + l.y * cellH;
        const lr = cellW * (i >= treeLights.length ? 4.2 : 3.2);
        const lg = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, lr);
        lg.addColorStop(0, l.color);
        lg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.34 * tw * bloomAlpha;
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lx, ly, lr, 0, Math.PI * 2);
        ctx.fill();
      });

      // Soft warm glow on left cat's red bow
      ctx.globalAlpha = 0.22 * bloomAlpha;
      const bowX = offsetX + 52 * cellW;
      const bowY = offsetY + 56.5 * cellH;
      const bg = ctx.createRadialGradient(bowX, bowY, 0.5, bowX, bowY, cellW * 8.5);
      bg.addColorStop(0, '#ff4b5c');
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bowX, bowY, cellW * 8.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Graceful top-corner festoon fairy-light garlands
      drawCornerGarland(t, bloomAlpha);
    }

    // 6. Gentle falling snowflakes & golden stardust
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
      ctx.fillStyle = sf.isGold ? '#ffe599' : '#fff9ee';
      if (sf.isChar) {
        ctx.font = `${Math.round(sf.size * 5.2)}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = sf.isGold ? '#ffd166' : '#ffe599';
        ctx.shadowBlur = 7;
        ctx.fillText(sf.char, fx, fy);
      } else {
        ctx.shadowColor = sf.isGold ? '#ffd984' : '#ffffff';
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(fx, fy, sf.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 7. Interactive sparkle & heart bursts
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
     UI Reveal & Controls
     ========================================================================== */
  const introOverlay = document.getElementById('introOverlay');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const greetingHeader = document.getElementById('greetingHeader');
  const greetingFooter = document.getElementById('greetingFooter');
  const controls = document.querySelector('.controls');
  const replayBtn = document.getElementById('replayBtn');

  function startExperience() {
    introOverlay.classList.add('hidden');
    document.body.classList.add('revealed');
    revealStarted = true;
    revealProgress = 0;

    greetingHeader.classList.add('visible');
    greetingFooter.classList.add('visible');
    controls.classList.add('visible');

    triggerBurst(width * 0.5, height * 0.46);
  }

  openGiftBtn.addEventListener('click', startExperience);

  replayBtn.addEventListener('click', () => {
    revealProgress = 0;
    revealStarted = true;
    triggerBurst(width * 0.5, height * 0.46);
  });

  requestAnimationFrame(drawFrame);
})();
