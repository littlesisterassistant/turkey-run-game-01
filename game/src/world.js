// Gobble Dash — the world the turkey runs through: the scrolling farm,
// its stages, the hay bales to hide behind, and the little helpers the
// other files share (distance, clamping, line-of-sight).

var World = (function () {
  var C = CONFIG.COLORS;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function dist(ax, ay, bx, by) {
    var dx = ax - bx, dy = ay - by;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function stageFor(distance) {
    var stage = CONFIG.STAGES[0];
    for (var i = 0; i < CONFIG.STAGES.length; i++) {
      if (distance >= CONFIG.STAGES[i].from) stage = CONFIG.STAGES[i];
    }
    return stage;
  }

  // Hay bales, spread across the yard. A bale between turkey and farmer
  // breaks the farmer's line of sight (see farmer.js).
  function makeHay() {
    var bales = [];
    var spots = [
      { x: 240, y: 150 }, { x: 700, y: 120 },
      { x: 180, y: 400 }, { x: 620, y: 420 },
    ];
    for (var i = 0; i < CONFIG.HAY_COUNT; i++) {
      bales.push({ x: spots[i].x, y: spots[i].y, r: 42 });
    }
    return bales;
  }

  // Does the segment (ax,ay)-(bx,by) pass within `r` of the circle (cx,cy)?
  function segmentNearCircle(ax, ay, bx, by, cx, cy, r) {
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = len2 === 0 ? 0 : ((cx - ax) * dx + (cy - ay) * dy) / len2;
    t = clamp(t, 0, 1);
    var px = ax + t * dx, py = ay + t * dy;
    return dist(px, py, cx, cy) < r;
  }

  function hayBlocksSight(bales, ax, ay, bx, by) {
    for (var i = 0; i < bales.length; i++) {
      if (segmentNearCircle(ax, ay, bx, by, bales[i].x, bales[i].y, bales[i].r)) return true;
    }
    return false;
  }

  // Draw the scrolling farm: sky, sun, farmhouse, fence, pumpkin patch,
  // and the ground the run scrolls over. `scroll` is the distance in px.
  function drawBackground(ctx, scroll, stage) {
    var W = CONFIG.VIEW_W, H = CONFIG.VIEW_H;
    var sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    if (stage.name === 'KITCHEN') {
      sky.addColorStop(0, '#e8a34c');
      sky.addColorStop(1, '#c96a3a');
    } else {
      sky.addColorStop(0, C.skyTop);
      sky.addColorStop(1, C.skyBottom);
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.62);

    // Sun.
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(W - 120, 70, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(W - 120, 70, 52, 0, Math.PI * 2);
    ctx.fill();

    // Farmhouse on the horizon, drifting slowly with the scroll.
    var houseX = W - 260 - ((scroll * 0.12) % (W + 400));
    drawFarmhouse(ctx, houseX, H * 0.62 - 96);

    // Ground.
    ctx.fillStyle = C.ground;
    ctx.fillRect(0, H * 0.62, W, H * 0.38);
    ctx.fillStyle = C.groundDark;
    ctx.fillRect(0, H * 0.62, W, 6);

    // Fence posts scrolling past, faster than the house: parallax.
    ctx.fillStyle = C.fence;
    var off = scroll % 90;
    for (var x = -off; x < W + 90; x += 90) {
      ctx.fillRect(x, H * 0.62 + 8, 10, 46);
    }
    ctx.fillRect(0, H * 0.62 + 16, W, 6);
    ctx.fillRect(0, H * 0.62 + 38, W, 6);

    // Pumpkin patch, bottom corners.
    drawPumpkin(ctx, 70, H - 60, 26);
    drawPumpkin(ctx, 118, H - 42, 20);
    drawPumpkin(ctx, W - 80, H - 58, 24);

    // Kitchen stage: red-checked floor tiles creep in at the bottom.
    if (stage.name === 'KITCHEN') {
      ctx.fillStyle = 'rgba(178, 44, 32, 0.25)';
      for (var tx = 0; tx < W; tx += 64) {
        ctx.fillRect(tx, H - 26, 32, 26);
      }
      ctx.fillStyle = 'rgba(255, 240, 210, 0.25)';
      for (var tx2 = 32; tx2 < W; tx2 += 64) {
        ctx.fillRect(tx2, H - 26, 32, 26);
      }
    }
  }

  function drawFarmhouse(ctx, x, y) {
    ctx.fillStyle = '#8c3b2e';
    ctx.fillRect(x, y + 34, 150, 62);
    ctx.fillStyle = '#5e2a20';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 38);
    ctx.lineTo(x + 75, y - 6);
    ctx.lineTo(x + 158, y + 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillRect(x + 18, y + 52, 22, 22);
    ctx.fillRect(x + 110, y + 52, 22, 22);
    ctx.fillStyle = '#3a1c12';
    ctx.fillRect(x + 64, y + 58, 24, 38);
  }

  function drawPumpkin(ctx, x, y, r) {
    ctx.fillStyle = '#e8762a';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.8);
    ctx.quadraticCurveTo(x - r * 0.4, y, x, y + r * 0.8);
    ctx.moveTo(x, y - r * 0.8);
    ctx.quadraticCurveTo(x + r * 0.4, y, x, y + r * 0.8);
    ctx.stroke();
    ctx.strokeStyle = '#4a7a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.8);
    ctx.quadraticCurveTo(x + 4, y - r * 1.2, x + 12, y - r * 1.15);
    ctx.stroke();
  }

  function drawHay(ctx, bales) {
    for (var i = 0; i < bales.length; i++) {
      var b = bales[i];
      ctx.fillStyle = C.hay;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98f2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r - 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r - 18, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return {
    clamp: clamp,
    dist: dist,
    stageFor: stageFor,
    makeHay: makeHay,
    hayBlocksSight: hayBlocksSight,
    drawBackground: drawBackground,
    drawHay: drawHay,
  };
})();
