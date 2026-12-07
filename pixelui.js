(() => {
  const CELL = 3;

  const STYLES = {
    btn: {
      radius: 30,
      spread: 13,
      drop: 5,
      states: {
        up: { edge: '#9ea4ab', top: '#f4f7fa', bottom: '#e0e5ea', shadow: [20, 26, 36, 0.27] },
        over: { edge: '#19d4eb', top: '#ffffff', bottom: '#d7f3f8', shadow: [10, 107, 125, 0.27] },
        down: { edge: '#19d4eb', top: '#c8eaf0', bottom: '#def4f7', shadow: [10, 107, 125, 0.27] },
      },
    },
    'btn-steam': {
      radius: 30,
      spread: 13,
      drop: 5,
      states: {
        up: { edge: '#a9d94f', top: '#7db52c', bottom: '#5a8e1e', shadow: [41, 77, 10, 0.35] },
        over: { edge: '#cdf27e', top: '#92cc3a', bottom: '#6ba526', shadow: [41, 77, 10, 0.35] },
        down: { edge: '#a9d94f', top: '#5a8e1e', bottom: '#74ad28', shadow: [41, 77, 10, 0.35] },
      },
    },
    panel: {
      radius: 24,
      spread: 26,
      drop: 8,
      states: {
        up: { edge: '#737373', top: '#f4f7fa', bottom: '#e0e5ea', shadow: [13, 26, 31, 0.34] },
      },
    },
    shot: {
      radius: 15,
      spread: 13,
      drop: 5,
      states: {
        up: { edge: '#9ea4ab', top: '#f4f7fa', bottom: '#e0e5ea', shadow: [20, 26, 36, 0.27] },
        over: { edge: '#19d4eb', top: '#ffffff', bottom: '#d7f3f8', shadow: [10, 107, 125, 0.27] },
      },
    },
  };

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lerp = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const toCells = (px) => Math.max(1, Math.round(px / CELL));

  function paintCells(cols, rows, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = cols * CELL;
    canvas.height = rows * CELL;
    const ctx = canvas.getContext('2d');
    paint((i, j, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(i * CELL, j * CELL, CELL, CELL);
    });
    return canvas.toDataURL();
  }

  function drawFace(cols, rows, radius, colors) {
    const inside = (i, j) => {
      if (i < 0 || j < 0 || i >= cols || j >= rows) {
        return false;
      }
      const cx = clamp(i + 0.5, radius, cols - radius);
      const cy = clamp(j + 0.5, radius, rows - radius);
      return Math.hypot(i + 0.5 - cx, j + 0.5 - cy) <= radius + 0.1;
    };

    const kind = [];
    for (let j = 0; j < rows; j++) {
      kind[j] = [];
      for (let i = 0; i < cols; i++) {
        if (!inside(i, j)) {
          kind[j][i] = 0;
        } else if (!inside(i + 1, j) || !inside(i - 1, j) || !inside(i, j + 1) || !inside(i, j - 1)) {
          kind[j][i] = 2;
        } else {
          kind[j][i] = 1;
        }
      }
    }

    const isEdge = (i, j) => j >= 0 && j < rows && i >= 0 && i < cols && kind[j][i] === 2;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        if (!isEdge(i, j)) {
          continue;
        }
        const horizontal = isEdge(i - 1, j) || isEdge(i + 1, j);
        const vertical = isEdge(i, j - 1) || isEdge(i, j + 1);
        if (horizontal && vertical) {
          kind[j][i] = 0;
        }
      }
    }

    const top = hex(colors.top);
    const bottom = hex(colors.bottom);
    return paintCells(cols, rows, (put) => {
      for (let j = 0; j < rows; j++) {
        const fill = `rgb(${lerp(top, bottom, rows > 1 ? j / (rows - 1) : 0)})`;
        for (let i = 0; i < cols; i++) {
          if (kind[j][i] === 2) {
            put(i, j, colors.edge);
          } else if (kind[j][i] === 1) {
            put(i, j, fill);
          }
        }
      }
    });
  }

  function drawShadow(cols, rows, radius, spread, color) {
    const [r, g, b, a] = color;
    return paintCells(cols + spread * 2, rows + spread * 2, (put) => {
      for (let j = 0; j < rows + spread * 2; j++) {
        for (let i = 0; i < cols + spread * 2; i++) {
          const x = i - spread + 0.5;
          const y = j - spread + 0.5;
          const cx = clamp(x, radius, cols - radius);
          const cy = clamp(y, radius, rows - radius);
          const distance = Math.hypot(x - cx, y - cy) - radius;
          const fade = clamp((distance + spread * 0.25) / (spread * 1.25), 0, 1);
          const alpha = a * (1 - fade) * (1 - fade);
          if (alpha > 0.004) {
            put(i, j, `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`);
          }
        }
      }
    });
  }

  function styleOf(el) {
    if (el.classList.contains('btn-steam')) {
      return STYLES['btn-steam'];
    }
    if (el.classList.contains('btn')) {
      return STYLES.btn;
    }
    if (el.classList.contains('panel')) {
      return STYLES.panel;
    }
    if (el.classList.contains('shot')) {
      return STYLES.shot;
    }
    return null;
  }

  function render() {
    const dpr = window.devicePixelRatio || 1;
    const boxes = [...document.querySelectorAll('.pix')].filter((el) => el.offsetParent);

    boxes.forEach((el) => {
      el.style.removeProperty('--sx');
      el.style.removeProperty('--sy');
      el.style.width = '';
      el.style.height = '';
    });

    boxes.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const round = el.classList.contains('btn') ? Math.ceil : Math.floor;
      el.style.width = round(rect.width / CELL) * CELL + 'px';
      el.style.height = round(rect.height / CELL) * CELL + 'px';
    });

    boxes.forEach((el) => {
      const style = styleOf(el);
      if (!style) {
        return;
      }
      const rect = el.getBoundingClientRect();
      const cols = Math.round(rect.width / CELL);
      const rows = Math.round(rect.height / CELL);
      const radius = Math.min(toCells(style.radius), Math.floor(Math.min(cols, rows) / 2));
      const spread = toCells(style.spread);

      for (const [state, colors] of Object.entries(style.states)) {
        el.style.setProperty(`--face-${state}`, `url(${drawFace(cols, rows, radius, colors)})`);
        el.style.setProperty(`--shadow-${state}`, `url(${drawShadow(cols, rows, radius, spread, colors.shadow)})`);
      }
      el.style.setProperty('--spread', spread * CELL + 'px');
      el.style.setProperty('--drop', toCells(style.drop) * CELL + 'px');

      const x = rect.left * dpr;
      const y = (rect.top + window.scrollY) * dpr;
      el.style.setProperty('--sx', (Math.round(x) - x) / dpr + 'px');
      el.style.setProperty('--sy', (Math.round(y) - y) / dpr + 'px');
    });
  }

  let frame;
  function schedule() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  }

  window.addEventListener('load', schedule);
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  window.renderPixelUI = schedule;
})();
