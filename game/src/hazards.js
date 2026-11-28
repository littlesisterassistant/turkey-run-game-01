// Gobble Dash — the hazards and the rewards: carving knives that fall
// from the sky, the hot oven waiting in the kitchen, and the corn and
// golden feathers worth running for.

function makeHazards() {
  return {
    knives: [],
    ovens: [],
    corn: [],
    feathers: [],
    knifeTimer: 1.2,
    cornTimer: 0.5,
    featherTimer: 9,

    reset: function () {
      this.knives = [];
      this.ovens = [];
      this.corn = [];
      this.feathers = [];
      this.knifeTimer = 1.2;
      this.cornTimer = 0.5;
      this.featherTimer = 9;
    },

    update: function (dt, stage, distance, turkey) {
      var W = CONFIG.VIEW_W, H = CONFIG.VIEW_H;

      // Knives rain down, faster as the stages get harder. Each one
      // telegraphs with a warning flash before it falls.
      this.knifeTimer -= dt;
      if (this.knifeTimer <= 0) {
        this.knifeTimer = 1 / stage.knifeRate;
        this.knives.push({
          x: 60 + Math.random() * (W - 120),
          y: -30,
          vy: CONFIG.KNIFE_SPEED * (0.9 + Math.random() * 0.4),
          warn: 0.5,
          spin: Math.random() * Math.PI,
        });
      }
      for (var i = this.knives.length - 1; i >= 0; i--) {
        var k = this.knives[i];
        if (k.warn > 0) {
          k.warn -= dt;
        } else {
          k.y += k.vy * dt;
          k.spin += dt * 6;
        }
        if (k.y > H + 40) this.knives.splice(i, 1);
      }

      // Ovens appear in the kitchen stage: hot circles that cook the
      // turkey's heat meter while it stands inside one.
      if (stage.name === 'KITCHEN' && this.ovens.length < 2) {
        this.ovens.push({
          x: 200 + Math.random() * (W - 400),
          y: 180 + Math.random() * (H - 300),
          r: CONFIG.OVEN_RADIUS,
        });
      }

      // Corn kernels: easy points, scattered ahead of the turkey.
      this.cornTimer -= dt;
      if (this.cornTimer <= 0) {
        this.cornTimer = 1 / stage.cornRate;
        this.corn.push({
          x: 60 + Math.random() * (W - 120),
          y: 60 + Math.random() * (H - 120),
          taken: false,
          bob: Math.random() * 6,
        });
      }
      // Golden feathers are rare and worth a lot.
      this.featherTimer -= dt;
      if (this.featherTimer <= 0) {
        this.featherTimer = 11 + Math.random() * 6;
        this.feathers.push({
          x: 80 + Math.random() * (W - 160),
          y: 80 + Math.random() * (H - 160),
          taken: false,
        });
      }
      if (this.corn.length > 14) this.corn.splice(0, this.corn.length - 14);
    },

    // Knife hits and pickups. Returns 'knife' when a knife struck.
    checkHits: function (turkey) {
      for (var i = this.knives.length - 1; i >= 0; i--) {
        var k = this.knives[i];
        if (k.warn <= 0 && World.dist(k.x, k.y, turkey.x, turkey.y) < CONFIG.KNIFE_RADIUS + turkey.r - 6) {
          this.knives.splice(i, 1);
          return 'knife';
        }
      }
      for (var j = this.corn.length - 1; j >= 0; j--) {
        var c = this.corn[j];
        if (!c.taken && World.dist(c.x, c.y, turkey.x, turkey.y) < 26 + turkey.r - 10) {
          c.taken = true;
          this.corn.splice(j, 1);
          turkey.score += CONFIG.CORN_SCORE;
          AudioBox.pickup();
        }
      }
      for (var f = this.feathers.length - 1; f >= 0; f--) {
        var fe = this.feathers[f];
        if (!fe.taken && World.dist(fe.x, fe.y, turkey.x, turkey.y) < 30 + turkey.r - 10) {
          fe.taken = true;
          this.feathers.splice(f, 1);
          turkey.score += CONFIG.FEATHER_SCORE;
          AudioBox.feather();
        }
      }
      return null;
    },

    // True while the turkey stands inside an oven's glow.
    inOven: function (turkey) {
      for (var i = 0; i < this.ovens.length; i++) {
        if (World.dist(this.ovens[i].x, this.ovens[i].y, turkey.x, turkey.y) < this.ovens[i].r) return true;
      }
      return false;
    },

    draw: function (ctx, time) {
      var C = CONFIG.COLORS;
      // Ovens first (under everything else).
      for (var o = 0; o < this.ovens.length; o++) {
        var ov = this.ovens[o];
        var pulse = 0.5 + Math.sin(time * 4 + o) * 0.15;
        ctx.fillStyle = 'rgba(255, 123, 47, ' + pulse.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(ov.x, ov.y, ov.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = C.oven;
        ctx.fillRect(ov.x - 52, ov.y - 40, 104, 80);
        ctx.fillStyle = '#2e2e36';
        ctx.fillRect(ov.x - 40, ov.y - 26, 80, 52);
        ctx.fillStyle = '#ff9b3d';
        ctx.beginPath();
        ctx.moveTo(ov.x - 28, ov.y + 20);
        ctx.lineTo(ov.x, ov.y - 6);
        ctx.lineTo(ov.x + 28, ov.y + 20);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('OVEN!', ov.x, ov.y - 50);
      }
      // Corn.
      for (var c = 0; c < this.corn.length; c++) {
        var cn = this.corn[c];
        var bob = Math.sin(time * 3 + cn.bob) * 3;
        ctx.fillStyle = '#f7c948';
        ctx.beginPath();
        ctx.ellipse(cn.x, cn.y + bob, 10, 14, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#c89a1e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cn.x - 5, cn.y + bob - 8);
        ctx.lineTo(cn.x - 5, cn.y + bob + 8);
        ctx.moveTo(cn.x + 1, cn.y + bob - 10);
        ctx.lineTo(cn.x + 1, cn.y + bob + 10);
        ctx.moveTo(cn.x + 6, cn.y + bob - 7);
        ctx.lineTo(cn.x + 6, cn.y + bob + 7);
        ctx.stroke();
      }
      // Golden feathers.
      for (var f = 0; f < this.feathers.length; f++) {
        var fe = this.feathers[f];
        var sway = Math.sin(time * 2 + f) * 6;
        ctx.save();
        ctx.translate(fe.x + sway, fe.y);
        ctx.rotate(-0.5 + Math.sin(time * 2) * 0.15);
        ctx.fillStyle = '#ffd94a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.ellipse(0, -4, 3, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Knives: a warning flash, then a spinning blade.
      for (var k = 0; k < this.knives.length; k++) {
        var kn = this.knives[k];
        if (kn.warn > 0) {
          ctx.fillStyle = Math.floor(time * 10) % 2 === 0 ? 'rgba(255, 90, 60, 0.85)' : 'rgba(255, 90, 60, 0.25)';
          ctx.beginPath();
          ctx.arc(kn.x, 24, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 16px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', kn.x, 30);
        } else {
          ctx.save();
          ctx.translate(kn.x, kn.y);
          ctx.rotate(kn.spin);
          ctx.fillStyle = C.knife;
          ctx.beginPath();
          ctx.moveTo(0, -22);
          ctx.lineTo(7, 6);
          ctx.lineTo(0, 14);
          ctx.lineTo(-7, 6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#5a3a1a';
          ctx.fillRect(-4, 12, 8, 12);
          ctx.restore();
        }
      }
    },
  };
}
