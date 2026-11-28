// Gobble Dash — the farmer. He chases the turkey, lunges when close,
// and loses the trail when the turkey hides behind a hay bale: then he
// wanders to the last place he saw it, grumbling.

function makeFarmer() {
  var C = CONFIG.COLORS;
  return {
    x: 120,
    y: 120,
    r: CONFIG.FARMER_RADIUS,
    speed: CONFIG.STAGES[0].farmerSpeed,
    state: 'chase', // chase | windup | lunge | search
    stateTime: 0,
    lastSeen: { x: 0, y: 0 },
    spotted: false,
    lungeDx: 0,
    lungeDy: 0,
    stride: 0,

    reset: function (turkey) {
      this.x = 90;
      this.y = 90;
      this.state = 'chase';
      this.stateTime = 0;
      this.spotted = false;
      this.lastSeen = { x: turkey.x, y: turkey.y };
    },

    update: function (dt, turkey, bales, stage) {
      this.speed = stage.farmerSpeed;
      this.stateTime += dt;
      var d = World.dist(this.x, this.y, turkey.x, turkey.y);
      var sees = d < CONFIG.FARMER_SPOT_RANGE &&
        !World.hayBlocksSight(bales, this.x, this.y, turkey.x, turkey.y);

      if (sees) {
        this.lastSeen = { x: turkey.x, y: turkey.y };
        if (!this.spotted) {
          this.spotted = true;
          AudioBox.spotted();
        }
      } else {
        this.spotted = false;
      }

      if (this.state === 'chase') {
        var tx = sees ? turkey.x : this.lastSeen.x;
        var ty = sees ? turkey.y : this.lastSeen.y;
        var dx = tx - this.x, dy = ty - this.y;
        var dd = Math.sqrt(dx * dx + dy * dy);
        // The further behind he is, the harder he runs.
        var sp = this.speed + Math.min(60, dd * 0.25);
        if (dd > 6) {
          this.x += (dx / dd) * sp * dt;
          this.y += (dy / dd) * sp * dt;
        }
        this.stride += dt * 10;
        if (sees && d < CONFIG.FARMER_LUNGE_RANGE && this.stateTime > 1.2) {
          this.state = 'windup';
          this.stateTime = 0;
        }
        if (!sees && dd < 10) {
          // Lost the trail: look around, then give up the chase for a beat.
          this.state = 'search';
          this.stateTime = 0;
        }
      } else if (this.state === 'windup') {
        // Telegraph the lunge: he rears back, "!" over his hat.
        if (this.stateTime >= CONFIG.FARMER_LUNGE_WINDUP) {
          var lx = turkey.x - this.x, ly = turkey.y - this.y;
          var ld = Math.sqrt(lx * lx + ly * ly) || 1;
          this.lungeDx = lx / ld;
          this.lungeDy = ly / ld;
          this.state = 'lunge';
          this.stateTime = 0;
        }
      } else if (this.state === 'lunge') {
        this.x += this.lungeDx * CONFIG.FARMER_LUNGE_SPEED * dt;
        this.y += this.lungeDy * CONFIG.FARMER_LUNGE_SPEED * dt;
        this.stride += dt * 22;
        if (this.stateTime > 0.35) {
          this.state = 'chase';
          this.stateTime = 0;
        }
      } else if (this.state === 'search') {
        // Wander in a small circle, scanning for the turkey.
        this.x += Math.cos(this.stateTime * 2.2) * 26 * dt;
        this.y += Math.sin(this.stateTime * 1.7) * 26 * dt;
        if (this.stateTime > 1.6 || sees) {
          this.state = 'chase';
          this.stateTime = 0;
        }
      }

      this.x = World.clamp(this.x, this.r, CONFIG.VIEW_W - this.r);
      this.y = World.clamp(this.y, this.r, CONFIG.VIEW_H - this.r);
    },

    catches: function (turkey) {
      return World.dist(this.x, this.y, turkey.x, turkey.y) < this.r + turkey.r - 8;
    },

    draw: function (ctx) {
      var bob = Math.sin(this.stride) * 2;
      ctx.save();
      ctx.translate(this.x, this.y + bob * 0.3);
      // Legs.
      ctx.strokeStyle = C.farmerPants;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-7, 8);
      ctx.lineTo(-7 + Math.sin(this.stride) * 5, 26);
      ctx.moveTo(7, 8);
      ctx.lineTo(7 - Math.sin(this.stride) * 5, 26);
      ctx.stroke();
      // Body: blue shirt, brown overalls.
      ctx.fillStyle = C.farmerShirt;
      ctx.fillRect(-16, -12, 32, 30);
      ctx.fillStyle = C.farmerPants;
      ctx.fillRect(-16, 4, 32, 14);
      // Arms, reaching forward.
      ctx.strokeStyle = C.farmerShirt;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-14, -6);
      ctx.lineTo(-24, 6);
      ctx.moveTo(14, -6);
      ctx.lineTo(24, 6);
      ctx.stroke();
      // Head + straw hat.
      ctx.fillStyle = C.farmerSkin;
      ctx.beginPath();
      ctx.arc(0, -22, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = C.farmerHat;
      ctx.beginPath();
      ctx.ellipse(0, -30, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-11, -44, 22, 14);
      // Moustache + angry eyes.
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-8, -18, 16, 4);
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(-8, -26, 4, 3);
      ctx.fillRect(4, -26, 4, 3);
      ctx.restore();

      // "!" when winding up a lunge; "?" while searching.
      if (this.state === 'windup') {
        ctx.fillStyle = CONFIG.COLORS.danger;
        ctx.font = 'bold 30px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', this.x, this.y - 52);
      } else if (this.state === 'search') {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 24px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', this.x, this.y - 52);
      }
    },
  };
}
