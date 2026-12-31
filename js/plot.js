// Plain SVG plots, drawn as on a printed page: the site's own serif, an L of two thin axis lines
// with tick marks and no grid, and every series named on the figure.
// A line is told apart by its stroke, its weight and its name. Its colour is laid on top of those:
// a dark hue for each of up to three series, grey for a benchmark, and greys for the series a
// figure with more than three is not about. A fill is only for a closed region whose area is what
// the figure is about.
// A plot is redrawn in full at the pixel width of its container, so text keeps its size.

const NS = 'http://www.w3.org/2000/svg';
let count = 0;

function node(name, attrs = {}, text) {
  const el = document.createElementNS(NS, name);
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  if (text !== undefined) {
    el.textContent = text;
  }
  return el;
}

function ticks([lo, hi], target, fixed) {
  if (fixed) {
    const labels = new Map(fixed.map((tick) => (Array.isArray(tick) ? tick : [tick, String(tick)])));
    return {values: [...labels.keys()], format: (v) => labels.get(v)};
  }
  const raw = (hi - lo) / Math.max(target, 2);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= 0.7 * raw);
  const digits = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
  const values = [];
  for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + step * 1e-9; i += 1) {
    values.push(i * step);
  }
  return {values, format: (v) => (digits ? v.toFixed(digits) : String(Math.round(v)))};
}

function extent(layers, axis) {
  const values = [];
  for (const layer of layers) {
    if (layer.type === 'line') {
      values.push(...layer.points.map((point) => point[axis]));
    }
    if (layer.type === 'dot') {
      values.push(axis === 0 ? layer.x : layer.y);
    }
    if (layer.type === 'bar') {  // from zero to its value
      values.push(axis === 0 ? layer.x : layer.y, 0);
    }
  }
  const finite = values.filter(Number.isFinite);
  const lo = Math.min(...finite);
  const hi = Math.max(...finite);
  const pad = hi > lo ? 0.06 * (hi - lo) : 0.5;
  return [lo - pad, hi + pad];
}

function path(points, sx, sy) {
  let d = '';
  let pen = 'M';
  for (const [x, y] of points) {
    if (Number.isFinite(x) && Number.isFinite(y)) {
      d += `${pen}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
      pen = 'L';
    } else {
      pen = 'M';
    }
  }
  return d;
}

// Keeps the names in the right margin at least `gap` pixels apart, in their vertical order.
function spread(labels, gap, lo, hi) {
  labels.sort((a, b) => (a.order ?? a.y) - (b.order ?? b.y));
  for (let i = 1; i < labels.length; i += 1) {
    labels[i].y = Math.max(labels[i].y, labels[i - 1].y + gap);
  }
  const overflow = labels.length ? Math.max(0, labels[labels.length - 1].y - hi) : 0;
  for (const label of labels) {
    label.y = Math.max(lo, label.y - overflow);
  }
}

// The outline of a mark centred on (x, y). The sizes are set so the four carry about the same weight.
const n1 = (v) => +v.toFixed(1);
const OUTLINE = {
  circle: (x, y, r) => `M${n1(x - r)} ${n1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`,
  square: (x, y, r) => `M${n1(x - 0.9 * r)} ${n1(y - 0.9 * r)}h${n1(1.8 * r)}v${n1(1.8 * r)}h${n1(-1.8 * r)}Z`,
  triangle: (x, y, r) => `M${n1(x)} ${n1(y - 1.4 * r)}L${n1(x + 1.21 * r)} ${n1(y + 0.7 * r)}H${n1(x - 1.21 * r)}Z`,
  diamond: (x, y, r) => `M${n1(x)} ${n1(y - 1.25 * r)}L${n1(x + 1.25 * r)} ${n1(y)}L${n1(x)} ${n1(y + 1.25 * r)}L${n1(x - 1.25 * r)} ${n1(y)}Z`,
};

// The width of a word as the figure sets it, in the figure's own typeface.
let ruler;
function textWidth(el, text, size = 12) {
  ruler ??= document.createElement('canvas').getContext('2d');
  ruler.font = `${size}px ${getComputedStyle(el).fontFamily}`;
  return ruler.measureText(text).width;
}

// An axis title. A symbol is set in italic, a phrase upright, and a run of subscript digits as a
// true subscript in the figure's own typeface.
const SUB = '₀₁₂₃₄₅₆₇₈₉';
function title(attrs, text) {
  const el = node('text', {...attrs, class: `axis-label${/[A-Za-z]{3}/.test(text) ? '' : ' var'}`});
  let down = false;
  for (const part of text.split(/([₀-₉]+)/).filter(Boolean)) {
    const sub = SUB.includes(part[0]);
    const digits = [...part].map((c) => SUB.indexOf(c)).join('');
    el.append(node('tspan', sub ? {class: 'sub', dy: 3} : down ? {dy: -3} : {}, sub ? digits : part));
    down = sub;
  }
  return el;
}

// opts: {label, aspect, square, reserve, x: {label, domain, ticks}, y: {label, domain, ticks}}.
//   square    the frame is as tall as it is wide, for two axes that carry the same unit
//   reserve   a name the right margin must have room for, so that plots set one under another
//             share one frame
// A missing domain follows the data. Ticks are chosen unless a list of values or of [value, label] pairs is given.
// draw(layers, {x, y}) replaces the layers and updates the label or domain of either axis.
// Layers, drawn in order:
//   {type: 'line', points: [[x, y], ...], cls, dash, label, tag}   a non-finite point breaks the line
//       cls     its colour: 's1', 's2' or 's3' for the first, second or third series, 'ref' for a
//               benchmark, 'grey' for a series the figure is not about, 'ink' for black; with
//               'thin', 'heavy' or 'bold' added for a weight other than the usual one
//       dash    true or 'dash' for the dashed stroke, 'dashdot' or 'dots' for the other two
//       label   its name, set in the right margin at the height of its last point; names of
//               lines that end at one point are stacked in the order the lines arrive in
//       tag     its name, set above the frame when the line ends on the top edge, and beside its
//               foot, inside the frame, when it ends on the bottom edge and there is room; else
//               as a label. A line break in it sets the name at a foot on two rows.
//     A line is told apart by its stroke, its weight and its name, and carries no marks.
//     A mark takes the cls of the series it belongs to, or 'ink' when it is a point by itself.
//   {type: 'dot', x, y, cls, shape, open, label, side}   a single point that is itself a datum
//       shape   'circle' (the default), 'square', 'triangle' or 'diamond'; open: true for an outline
//       label   its name, set beside the mark, clear of the other marks and names; side: -1 or 1
//               asks for the left or the right
//   {type: 'rule', x} or {type: 'rule', y}, with optional label   a thin dotted reference line
//   {type: 'band', x0, x1}   a pale grey band over a range of x
//   {type: 'note', x0, x1, y, text}   a word centred over the span from x0 to x1, left out where the span is too short
//   {type: 'area', points: [[x, y], ...], fill}   a closed region with no outline, drawn under the layers after it
//       fill    'tint' for the flat pale tint, 'hatch' for thin lines at 45 degrees over white
export function plot(el, opts) {
  const clip = `plot-clip-${count += 1}`;
  const hatch = `plot-hatch-${count}`;
  const svg = node('svg', {role: 'img', 'aria-label': opts.label});
  el.classList.add('plot');
  el.append(svg);
  let layers = [];
  const axes = {x: {...opts.x}, y: {...opts.y}};
  const wide = (text) => textWidth(el, text);

  function render() {
    const width = el.clientWidth;
    if (!width || !layers.length) {
      return;
    }
    const xd = axes.x.domain ?? extent(layers, 0);
    const yd = axes.y.domain ?? extent(layers, 1);
    const lastOf = (layer) => [...layer.points].reverse().find(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    const reaches = (v, [lo, hi]) => v >= hi - 1e-9 * (hi - lo);
    // A tagged line that ends on the top edge, and not on the right one, is named above the frame.
    const above = (layer) => {
      const last = layer.tag ? lastOf(layer) : undefined;
      return Boolean(last) && reaches(last[1], yd) && !reaches(last[0], xd);
    };
    // A tagged line that ends on the bottom edge, and not on the right one, is named beside its foot.
    const footed = (layer) => {
      const last = layer.type === 'line' && layer.tag ? lastOf(layer) : undefined;
      return Boolean(last) && last[1] <= yd[0] + 1e-9 * (yd[1] - yd[0]) && !reaches(last[0], xd);
    };
    const rows = (layer) => layer.tag.split('\n');
    const nameWith = (feet) => (layer) => (layer.type === 'line' && !above(layer) && !(feet && footed(layer)) ? (layer.label ?? layer.tag)?.replace('\n', ' ') : undefined);
    const rightWith = (feet) => {
      const widest = Math.max(0, wide(opts.reserve ?? ''), ...layers.map(nameWith(feet)).filter(Boolean).map(wide));
      return widest ? 14 + widest : 14;
    };
    // Names go to the feet only when each one fits between its own foot and the next foot to its
    // right, or the right edge. The next line leans over its foot, so the name stays clear of it
    // by its own height. Otherwise every name goes to the right margin, as a label.
    let feet = layers.some(footed);
    if (feet) {
      const span = width - 46 - rightWith(true);
      const at = (layer) => ((lastOf(layer)[0] - xd[0]) / (xd[1] - xd[0])) * span;
      const stops = layers.filter(footed).map(at);
      feet = layers.filter(footed).every((layer) => {
        const next = Math.min(span, ...stops.filter((stop) => stop > at(layer) + 1));
        return at(layer) + 6 + Math.max(...rows(layer).map(wide)) <= next - 14 * rows(layer).length - 6;
      });
    }
    const foot = (layer) => feet && footed(layer);
    const name = nameWith(feet);
    const m = {top: 26, right: rightWith(feet), bottom: 42, left: Math.max(46, 14 + Math.max(0, ...(axes.y.ticks ?? []).map((t) => wide(Array.isArray(t) ? t[1] : String(t)))))};  // room for long y tick labels
    const height = opts.square ? Math.round(width - m.left - m.right + m.top + m.bottom) : Math.round(width * (opts.aspect ?? 0.75));
    const sx = (v) => m.left + ((v - xd[0]) / (xd[1] - xd[0])) * (width - m.left - m.right);
    const sy = (v) => height - m.bottom - ((v - yd[0]) / (yd[1] - yd[0])) * (height - m.top - m.bottom);
    const x0 = m.left;
    const x1 = width - m.right;
    const y0 = height - m.bottom;
    const y1 = m.top;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.replaceChildren();

    const defs = node('defs');
    const frame = node('clipPath', {id: clip});
    frame.append(node('rect', {x: x0, y: y1, width: x1 - x0, height: y0 - y1}));
    defs.append(frame);
    // The hatching: lines 1 px wide and 5 px apart, at 45 degrees, over white.
    if (layers.some((layer) => layer.type === 'area' && layer.fill === 'hatch')) {
      const pattern = node('pattern', {id: hatch, patternUnits: 'userSpaceOnUse', width: 5, height: 5, patternTransform: 'rotate(45)'});
      pattern.append(node('rect', {class: 'ground', width: 5, height: 5}));
      pattern.append(node('line', {class: 'stripe', x1: 2.5, x2: 2.5, y1: 0, y2: 5}));
      defs.append(pattern);
    }
    svg.append(defs);

    const yt = ticks(yd, (y0 - y1) / 48, axes.y.ticks);
    for (const v of yt.values) {
      const tick = node('g', {class: 'tick'});
      tick.append(node('line', {class: 'axis', x1: x0 - 4, x2: x0, y1: sy(v), y2: sy(v)}));
      tick.append(node('text', {x: x0 - 8, y: sy(v) + 4, 'text-anchor': 'end'}, yt.format(v)));
      svg.append(tick);
    }
    const xt = ticks(xd, (x1 - x0) / 55, axes.x.ticks);
    for (const v of xt.values) {
      const tick = node('g', {class: 'tick'});
      tick.append(node('line', {class: 'axis', x1: sx(v), x2: sx(v), y1: y0, y2: y0 + 4}));
      tick.append(node('text', {x: sx(v), y: y0 + 17, 'text-anchor': 'middle'}, xt.format(v)));
      svg.append(tick);
    }
    svg.append(node('line', {class: 'axis', x1: x0, x2: x1, y1: y0, y2: y0}));
    svg.append(node('line', {class: 'axis', x1: x0, x2: x0, y1: y0, y2: y1}));
    svg.append(title({x: (x0 + x1) / 2, y: height - 6, 'text-anchor': 'middle'}, axes.x.label));
    svg.append(title({x: 0, y: 12}, axes.y.label));

    const marks = node('g', {'clip-path': `url(#${clip})`});
    const ends = [];
    const notes = [];
    const tags = [];
    const dots = [];
    const taken = [];
    for (const layer of layers) {
      if (layer.type === 'area' && layer.points.length > 2) {
        const d = `${path(layer.points, sx, sy)}Z`;
        marks.append(node('path', layer.fill === 'hatch' ? {class: 'area hatch', fill: `url(#${hatch})`, d} : {class: 'area tint', d}));
      }
      // A bar from zero to y at x, or to x at y when horizontal. `width` in axis units, default 0.6.
      if (layer.type === 'bar') {
        const w = layer.width ?? 0.6;
        if (layer.horizontal) {
          const top = sy(layer.y + w / 2);
          marks.append(node('rect', {class: `bar ${layer.cls}`, x: n1(sx(Math.min(0, layer.x))), y: n1(top), width: n1(Math.abs(sx(layer.x) - sx(0))), height: n1(sy(layer.y - w / 2) - top)}));
          if (layer.label) {
            notes.push({x: sx(layer.x) + 5, y: sy(layer.y) + 4, text: layer.label});
          }
        } else {
          const left = sx(layer.x - w / 2);
          marks.append(node('rect', {class: `bar ${layer.cls}`, x: n1(left), y: n1(sy(Math.max(0, layer.y))), width: n1(sx(layer.x + w / 2) - left), height: n1(Math.abs(sy(layer.y) - sy(0)))}));
          if (layer.label) {
            const anchor = layer.labelAnchor ?? 'middle';
            notes.push({x: anchor === 'start' ? left : anchor === 'end' ? sx(layer.x + w / 2) : sx(layer.x), y: sy(layer.y) - 5, text: layer.label, anchor});
          }
        }
      }
      if (layer.type === 'band') {
        marks.append(node('rect', {class: 'band', x: sx(layer.x0), y: y1, width: sx(layer.x1) - sx(layer.x0), height: y0 - y1}));
      }
      if (layer.type === 'rule' && layer.x !== undefined) {
        marks.append(node('line', {class: 'rule', x1: sx(layer.x), x2: sx(layer.x), y1: y0, y2: y1}));
        notes.push({x: sx(layer.x) + 5, y: y1 + 12, text: layer.label});
      }
      if (layer.type === 'rule' && layer.y !== undefined) {
        marks.append(node('line', {class: 'rule', x1: x0, x2: x1, y1: sy(layer.y), y2: sy(layer.y)}));
        notes.push({x: x0 + 5, y: sy(layer.y) - 5, text: layer.label});
      }
      if (layer.type === 'note' && sx(layer.x1) - sx(layer.x0) >= wide(layer.text) + 3) {
        const x = (sx(layer.x0) + sx(layer.x1)) / 2;
        const half = wide(layer.text) / 2;
        notes.push({x, y: sy(layer.y) - 5, text: layer.text, anchor: 'middle'});
        taken.push({l: x - half, r: x + half, t: sy(layer.y) - 15, b: sy(layer.y) - 2});
      }
      if (layer.type === 'line') {
        const stroke = layer.dash ? ` ${layer.dash === true ? 'dash' : layer.dash}` : '';
        marks.append(node('path', {class: `line ${layer.cls}${stroke}`, d: path(layer.points, sx, sy)}));
        const last = lastOf(layer);
        if (last && above(layer)) {
          svg.append(node('text', {x: n1(sx(last[0])), y: y1 - 7, 'text-anchor': 'middle'}, layer.tag));
        } else if (last && foot(layer)) {
          const l = sx(last[0]) + 6;
          rows(layer).forEach((row, i, all) => {
            notes.push({x: l, y: y0 - 6 - 14 * (all.length - 1 - i), text: row});
          });
          taken.push({l, r: l + Math.max(...rows(layer).map(wide)), t: y0 - 6 - 14 * rows(layer).length, b: y0 - 2});
        } else if (last && name(layer)) {
          // Lines that end at one point are named in the order in which they arrive there: the
          // height of each a little before its end settles the order, and only between such lines.
          const back = sx(last[0]) - 0.12 * (x1 - x0);
          const before = layer.points.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
            .reduce((best, point) => (Math.abs(sx(point[0]) - back) < Math.abs(sx(best[0]) - back) ? point : best), last);
          const y = Math.min(y0, Math.max(y1, sy(last[1]))) + 4;
          ends.push({y, order: y + 1e-3 * (sy(before[1]) - sy(last[1])), text: name(layer)});
        }
      }
      if (layer.type === 'dot' && Number.isFinite(layer.x) && Number.isFinite(layer.y)) {
        const cx = sx(layer.x);
        const cy = sy(layer.y);
        dots.push([layer, cx, cy]);
        taken.push({l: cx - 7, r: cx + 7, t: cy - 7, b: cy + 7});
        if (layer.label) {
          tags.push({x: cx, y: cy, text: layer.label, side: layer.side, above: layer.labelAbove});
        }
      }
    }
    svg.append(marks);
    // A mark is drawn whole, over the lines, when its centre is inside the frame.
    for (const [layer, x, y] of dots) {
      if (x >= x0 - 0.5 && x <= x1 + 0.5 && y >= y1 - 0.5 && y <= y0 + 0.5) {
        svg.append(node('path', {class: `dot ${layer.cls}${layer.open ? ' open' : ''}`, d: OUTLINE[layer.shape ?? 'circle'](x, y, 5)}));
      }
    }
    spread(ends, 14, y1 + 4, y0 + 4);
    for (const end of ends) {
      svg.append(node('text', {x: x1 + 6, y: end.y}, end.text));
    }
    // The name of a mark is measured as drawn. A place fits where it is inside the frame and clear
    // of the marks and of the names set before it. It tries, in this order: beside the mark, on the
    // side asked for or else where fewer of the other marks are close by; the other side; either
    // side a few pixels up or down; centred above or below the mark, a line further away at each
    // try. It takes the first place that fits.
    const inside = (o) => o.l >= x0 + 2 && o.r <= x1 - 2 && o.t >= y1 && o.b <= y0 - 1;
    const fits = (o) => inside(o) && !taken.some((k) => o.l < k.r + 2 && o.r > k.l - 2 && o.t < k.b - 1 && o.b > k.t + 1);
    tags.sort((a, b) => (Math.abs(a.y - b.y) < 1 ? 0 : a.y - b.y));
    for (const tag of tags) {
      const text = node('text', {class: 'on'}, tag.text);
      svg.append(text);
      const w = text.getComputedTextLength() || wide(tag.text);
      const close = (side) => tags.filter((o) => (o.x - tag.x) * side > 3 && Math.abs(o.x - tag.x) <= 60 && Math.abs(o.y - tag.y) <= 20).length;
      const first = tag.side ?? (close(1) > close(-1) ? -1 : 1);
      const beside = (side, dy) => {
        const l = side > 0 ? tag.x + 9 : tag.x - 9 - w;
        const base = Math.min(Math.max(tag.y + 4, y1 + 10), y0 - 4) + dy;
        return {l, r: l + w, t: base - 10, b: base + 3, base, x: side > 0 ? l : l + w, anchor: side > 0 ? 'start' : 'end'};
      };
      const centred = (base) => {
        const l = Math.min(Math.max(tag.x - w / 2, x0 + 2), x1 - 2 - w);
        return {l, r: l + w, t: base - 10, b: base + 3, base, x: l + w / 2, anchor: 'middle'};
      };
      const shifted = (from, to) => {
        const out = [];
        for (let k = from; k <= to; k += 1) {
          out.push(beside(first, k), beside(first, -k), beside(-first, k), beside(-first, -k));
        }
        return out;
      };
      const tries = tag.above ? [centred(tag.y - 10), centred(tag.y + 19)] : [beside(first, 0), beside(-first, 0), ...shifted(1, 6)];  // labelAbove: above or below the mark first
      for (let j = 0; j < 4; j += 1) {
        tries.push(centred(tag.y - 10 - 13 * j), centred(tag.y + 19 + 13 * j));
      }
      tries.push(...shifted(7, 60));
      for (let j = 4; j < 12; j += 1) {
        tries.push(centred(tag.y - 10 - 13 * j), centred(tag.y + 19 + 13 * j));
      }
      const o = tries.find(fits) ?? tries.find(inside) ?? tries[0];
      taken.push(o);
      text.setAttribute('x', n1(o.x));
      text.setAttribute('y', n1(o.base));
      text.setAttribute('text-anchor', o.anchor);
    }
    for (const note of notes.filter((n) => n.text)) {
      svg.append(node('text', {class: 'on', x: n1(note.x), y: n1(note.y), 'text-anchor': note.anchor ?? 'start'}, note.text));
    }
  }

  new ResizeObserver(render).observe(el);
  return {
    draw(next, update = {}) {
      layers = next;
      Object.assign(axes.x, update.x);
      Object.assign(axes.y, update.y);
      render();
    },
  };
}
