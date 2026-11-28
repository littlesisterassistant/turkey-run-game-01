// Gobble Dash — everything the player reads: the HUD (score, distance,
// lives, stage, dash) and the title, pause and end screens.

var Render = (function () {
  var C = CONFIG.COLORS;

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = C.hudBg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 10);
    ctx.fill();
  }

  function hearts(ctx, lives, x, y) {
    for (var i = 0; i < CONFIG.START_LIVES; i++) {
      var hx = x + i * 30;
      ctx.fillStyle = i < lives ? '#ff5a6e' : 'rgba(255, 255, 255, 0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, y + 8);
      ctx.bezierCurveTo(hx - 10, y - 4, hx - 18, y + 6, hx, y + 16);
      ctx.bezierCurveTo(hx + 18, y + 6, hx + 10, y - 4, hx, y + 8);
      ctx.fill();
    }
  }

  function drawHud(ctx, game) {
    var W = CONFIG.VIEW_W;
    panel(ctx, 12, 10, 250, 64);
    ctx.fillStyle = C.hudText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('SCORE ' + game.turkey.score, 24, 36);
    ctx.font = '16px Georgia, serif';
    ctx.fillText(game.distance + ' m / ' + CONFIG.ESCAPE_DISTANCE + ' m', 24, 60);
    panel(ctx, W - 262, 10, 250, 64);
    hearts(ctx, game.turkey.lives, W - 246, 22);
    ctx.fillStyle = C.hudText;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(game.stage.name, W - 24, 60);
    // Dash cooldown bar, with its label beside it, never on top of it.
    var frac = 1 - Math.max(0, game.turkey.dashCooldown) / CONFIG.DASH_COOLDOWN;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(W - 246, 66, 90, 6);
    ctx.fillStyle = frac >= 1 ? C.ok : '#ffd94a';
    ctx.fillRect(W - 246, 66, 90 * frac, 6);
    ctx.fillStyle = C.hudText;
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('DASH', W - 148, 73);
    // Heat warning when the turkey is cooking.
    if (game.turkey.heat > 0.05) {
      panel(ctx, W / 2 - 130, 10, 260, 34);
      ctx.fillStyle = C.danger;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOO HOT! GET OUT OF THE OVEN!', W / 2, 33);
      ctx.fillStyle = '#ff7b2f';
      ctx.fillRect(W / 2 - 120, 40, 240 * game.turkey.heat, 6);
    }
    // "SPOTTED!" banner while the farmer has eyes on the turkey.
    if (game.farmer.spotted && game.state === 'playing') {
      ctx.fillStyle = C.danger;
      ctx.font = 'bold 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SPOTTED!', W / 2, 108);
    }
  }

  function title(ctx, game) {
    ctx.fillStyle = 'rgba(43, 26, 16, 0.55)';
    ctx.fillRect(0, 0, CONFIG.VIEW_W, CONFIG.VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText('GOBBLE DASH', CONFIG.VIEW_W / 2, 150);
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('The Great Turkey Escape', CONFIG.VIEW_W / 2, 192);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', CONFIG.VIEW_W / 2, 240);
    ctx.fillText('Run 1000 metres, dodge the carving knives,', CONFIG.VIEW_W / 2, 268);
    ctx.fillText('stay out of the oven — and whatever you do,', CONFIG.VIEW_W / 2, 292);
    ctx.fillText('do NOT let the farmer catch you.', CONFIG.VIEW_W / 2, 316);
    ctx.fillStyle = '#7ddc5f';
    ctx.font = 'bold 24px Georgia, serif';
    var blink = Math.floor(game.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press ENTER or CLICK to run!', CONFIG.VIEW_W / 2, 380);
    ctx.fillStyle = '#e8c98f';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('WASD / arrows to run · hold mouse to steer · SPACE / click to flap-dash', CONFIG.VIEW_W / 2, 428);
    ctx.fillText('Hide behind hay bales to lose the farmer · Corn +25 · Golden feather +100', CONFIG.VIEW_W / 2, 452);
  }

  function paused(ctx) {
    ctx.fillStyle = 'rgba(43, 26, 16, 0.6)';
    ctx.fillRect(0, 0, CONFIG.VIEW_W, CONFIG.VIEW_H);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', CONFIG.VIEW_W / 2, CONFIG.VIEW_H / 2);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Press P to keep running', CONFIG.VIEW_W / 2, CONFIG.VIEW_H / 2 + 40);
  }

  function endScreen(ctx, game) {
    var escaped = game.state === 'escaped';
    ctx.fillStyle = escaped ? 'rgba(30, 80, 30, 0.62)' : 'rgba(60, 16, 10, 0.66)';
    ctx.fillRect(0, 0, CONFIG.VIEW_W, CONFIG.VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#7ddc5f' : '#ff8a70';
    ctx.font = 'bold 58px Georgia, serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CONFIG.VIEW_W / 2, 170);
    ctx.fillStyle = '#fff3c4';
    ctx.font = '20px Georgia, serif';
    if (escaped) {
      ctx.fillText('You made it 1000 metres — free at last,', CONFIG.VIEW_W / 2, 220);
      ctx.fillText('and Thanksgiving dinner is officially cancelled.', CONFIG.VIEW_W / 2, 248);
    } else {
      ctx.fillText('The farmer got you. Dinner is served…', CONFIG.VIEW_W / 2, 220);
      ctx.fillText('well, almost. One more run?', CONFIG.VIEW_W / 2, 248);
    }
    panel(ctx, CONFIG.VIEW_W / 2 - 190, 280, 380, 96);
    ctx.fillStyle = C.hudText;
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('FINAL SCORE  ' + game.turkey.score, CONFIG.VIEW_W / 2, 314);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Distance  ' + game.distance + ' m   ·   Best  ' + game.best + ' m', CONFIG.VIEW_W / 2, 346);
    ctx.fillStyle = '#7ddc5f';
    ctx.font = 'bold 24px Georgia, serif';
    var blink = Math.floor(game.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press R or CLICK to run again', CONFIG.VIEW_W / 2, 424);
  }

  return {
    drawHud: drawHud,
    title: title,
    paused: paused,
    endScreen: endScreen,
  };
})();
