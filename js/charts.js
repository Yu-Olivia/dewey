// Draws every .chart on the page from its JSON in the page, with the controls in the left column.

const matches = (cond, values) => !cond || Object.entries(cond).every(([k, v]) => (Array.isArray(v) ? v.includes(values[k]) : values[k] === v));
const greyed = (cls = 'ink') => cls.replace(/\b(s1|s2|s3|ink|ref)\b/, 'grey');
// restored before each chart
const hash = location.hash;
const aside = document.getElementById('controls');
const groups = new Map();  // same options, one group of controls

for (const box of document.querySelectorAll('.chart')) {
  const spec = JSON.parse(document.getElementById('chart-' + box.dataset.name).textContent);
  const area = document.createElement('div');
  box.replaceChildren(area);
  const fig = plot(area, {label: spec.label, aspect: spec.aspect, x: spec.x, y: spec.y});
  const draw = (values) => {
    const shown = spec.layers.filter((l) => matches(l.when, values));
    const picked = (l) => !l.pick || matches(l.pick, values);
    const layers = [...shown.filter((l) => !picked(l)).map((l) => ({...l, cls: greyed(l.cls)})), ...shown.filter(picked)];
    // axis label or domain by option
    const axis = (a) => {
      const out = {};
      const v = a.byOption && values[a.byOption.name];
      if (a.byOption?.labels) out.label = a.byOption.labels[v];
      if (a.byOption?.domains) out.domain = a.byOption.domains[v];
      return out;
    };
    fig.draw(layers, {x: axis(spec.x), y: axis(spec.y)});
  };
  const missing = spec.missing && ((values) => spec.missing.find((m) => matches(m.when, values))?.reason);
  const key = JSON.stringify(spec.options || []);
  if (spec.options?.length && aside && groups.has(key)) {
    groups.get(key).push(draw);
    draw(groups.get(key).values);
    continue;
  }
  const draws = [draw];
  const panel = document.createElement('div');
  if (spec.options?.length && aside) {
    const title = document.createElement('h2');
    title.textContent = spec.short || spec.label;
    aside.append(title, panel);
    history.replaceState(null, '', hash || location.pathname + location.search);
    groups.set(key, draws);
  }
  // no aside: the defaults
  controls(panel, {params: spec.options || [], missing}, (values) => {
    draws.values = values;
    draws.forEach((d) => d(values));
  });
}
