// Gobble Dash — the turkey. A runaway bird with a flap-dash, three
// lives, and a very good reason to keep moving: Thanksgiving is coming.

function makeTurkey() {
  var C = CONFIG.COLORS;
  return {
    x: CONFIG.VIEW_W * 0.3,
    y: CONFIG.VIEW_H * 0.55,
    vx: 0,
    vy: 0,
    r: CONFIG.TURKEY_RADIUS,
    lives: CONFIG.START_LIVES,
    heat: 0,
    invincible: 0,
    dashTime: 0,
    dashCooldown: 0,
    facing: 1,
    waddle: 0,
    score: 0,

    reset: function () {
      this.x = CONFIG.VIEW_W * 0.3;
      this.y = CONFIG.VIEW_H * 0.55;
      this.vx = 0;
      this.vy = 0;
      this.lives = CONFIG.START_LIVES;
      this.heat = 0;
      this.invincible = 0;
      this.dashTime = 0;
      this.dashCooldown = 0;
      this.score = 0;
      this.waddle = 0;
    },

    // Move by keyboard, or steer toward the held mouse pointer.
    update: function (dt, running) {
      if (!running) return;
      var mv = Input.moveVector();
      var speed = CONFIG.TURKEY_SPEED;
      var mx = mv.x, my = mv.y;
      if (mx === 0 && my === 0 && Input.mouseDown()) {
        var p = Input.mousePos();
        var dx = p.x - this.x, dy = p.y - this.y;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d > 12) {
          mx = dx / d;
          my = dy / d;
        }
      }
      if (this.dashTime > 0) {
        this.dashTime -= dt;
        speed = CONFIG.DASH_SPEED;
      }
      if (this.dashCooldown > 0) this.dashCooldown -= dt;
      if (this.invincible > 0) this.invincible -= dt;

      this.vx = mx * speed;
      this.vy = my * speed;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.x = World.clamp(this.x, this.r + 6, CONFIG.VIEW_W - this.r - 6);
      this.y = World.clamp(this.y, this.r + 6, CONFIG.VIEW_H - this.r - 6);
      if (Math.abs(this.vx) > 4) this.facing = this.vx > 0 ? 1 : -1;
      if (mx !== 0 || my !== 0) this.waddle += dt * 14;
    },

    dash: function () {
      if (this.dashCooldown > 0 || this.dashTime > 0) return false;
      this.dashTime = CONFIG.DASH_TIME;
      this.dashCooldown = CONFIG.DASH_COOLDOWN;
      AudioBox.dash();
      return true;
    },

    hurt: function () {
      if (this.invincible > 0) return false;
      this.lives -= 1;
      this.invincible = CONFIG.INVINCIBLE_TIME;
      AudioBox.hit();
      return true;
    },

    // Drawn with canvas shapes only: body, fanned tail, wing, head,
    // beak, wattle, and a very worried eye.
    draw: function (ctx) {
      var bob = Math.sin(this.waddle) * 2;
      var blink = this.invincible > 0 && Math.floor(this.invincible * 12) % 2 === 0;
      ctx.save();
      ctx.translate(this.x, this.y + bob * 0.4);
      if (blink) ctx.globalAlpha = 0.35;

      // Tail feathers, fanned.
      ctx.fillStyle = '#a0662c';
      for (var i = -2; i <= 2; i++) {
        ctx.save();
        ctx.rotate(i * 0.28 - Math.PI / 2 + (this.facing < 0 ? 0 : 0));
        ctx.beginPath();
        ctx.ellipse(0, -this.r - 12, 9, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Body.
      ctx.fillStyle = C.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(0, 0, this.r, this.r * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wing.
      ctx.fillStyle = C.turkeyWing;
      ctx.beginPath();
      ctx.ellipse(-this.facing * 4, 2, 13, 9, -0.3 * this.facing, 0, Math.PI * 2);
      ctx.fill();
      // Head.
      var hx = this.facing * (this.r - 2);
      ctx.fillStyle = C.turkeyHead;
      ctx.beginPath();
      ctx.arc(hx, -this.r + 2, 11, 0, Math.PI * 2);
      ctx.fill();
      // Beak + wattle.
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.moveTo(hx + this.facing * 8, -this.r + 2);
      ctx.lineTo(hx + this.facing * 20, -this.r + 5);
      ctx.lineTo(hx + this.facing * 8, -this.r + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d23c2e';
      ctx.beginPath();
      ctx.ellipse(hx + this.facing * 10, -this.r + 12, 4, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Worried eye.
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(hx + this.facing * 3, -this.r - 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1c1c1c';
      ctx.beginPath();
      ctx.arc(hx + this.facing * 4, -this.r - 1, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  };
}
