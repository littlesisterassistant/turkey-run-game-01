// Gobble Dash — keyboard and mouse input. One shared state object the
// player code reads every frame; the game never listens to keys itself.

var Input = (function () {
  var keys = {};
  var mouse = { x: 0, y: 0, down: false, clicked: false };
  var pressed = {};
  var canvas = null;

  function keyName(e) {
    var k = e.key;
    if (k === ' ') return 'space';
    return (k || '').toLowerCase();
  }

  function onKeyDown(e) {
    var k = keyName(e);
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].indexOf(k) >= 0 || k === 'space') {
      e.preventDefault();
    }
    if (!keys[k]) pressed[k] = true;
    keys[k] = true;
    AudioBox.unlock();
  }

  function onKeyUp(e) {
    keys[e.key ? keyName(e) : ''] = false;
  }

  function toCanvas(clientX, clientY) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (clientX - r.left) * (CONFIG.VIEW_W / r.width),
      y: (clientY - r.top) * (CONFIG.VIEW_H / r.height),
    };
  }

  return {
    init: function (c) {
      canvas = c;
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      window.addEventListener('blur', function () { keys = {}; mouse.down = false; });
      canvas.addEventListener('mousemove', function (e) {
        var p = toCanvas(e.clientX, e.clientY);
        mouse.x = p.x;
        mouse.y = p.y;
      });
      canvas.addEventListener('mousedown', function (e) {
        var p = toCanvas(e.clientX, e.clientY);
        mouse.x = p.x;
        mouse.y = p.y;
        mouse.down = true;
        mouse.clicked = true;
        AudioBox.unlock();
      });
      window.addEventListener('mouseup', function () { mouse.down = false; });
      canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    },

    // Held-down movement keys, as a unit-ish vector (zero when idle).
    moveVector: function () {
      var x = 0, y = 0;
      if (keys['arrowleft'] || keys['a']) x -= 1;
      if (keys['arrowright'] || keys['d']) x += 1;
      if (keys['arrowup'] || keys['w']) y -= 1;
      if (keys['arrowdown'] || keys['s']) y += 1;
      if (x !== 0 && y !== 0) {
        var inv = 1 / Math.sqrt(2);
        x *= inv;
        y *= inv;
      }
      return { x: x, y: y };
    },

    // True once per physical press of the named key (consumed by reading).
    wasPressed: function (name) {
      if (pressed[name]) {
        pressed[name] = false;
        return true;
      }
      return false;
    },
    isDown: function (name) { return !!keys[name]; },
    dashPressed: function () {
      return this.wasPressed('space') || mouse.clicked;
    },
    mouseDown: function () { return mouse.down; },
    mousePos: function () { return { x: mouse.x, y: mouse.y }; },
    consumeClick: function () {
      var c = mouse.clicked;
      mouse.clicked = false;
      return c;
    },
    // Call at the end of each frame so one press never fires twice.
    endFrame: function () {
      pressed = {};
      mouse.clicked = false;
    },
  };
})();
