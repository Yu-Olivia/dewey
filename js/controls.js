// Parameter controls: one slider or one choice per parameter, with the state kept in the URL fragment.

import {tex} from './math.js';  // plain-text labels

const decimals = (step) => Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
const rounded = (value) => Number(value.toPrecision(3));

function fromFragment(params) {
  const found = {};
  const query = new URLSearchParams(location.hash.slice(1));
  for (const p of params) {
    const raw = query.get(p.name);
    if (raw === null) {
      continue;
    }
    if (p.options) {
      if (p.options.some((o) => o.value === raw)) {
        found[p.name] = raw;
      }
    } else if (raw !== '' && Number(raw) >= p.min && Number(raw) <= p.max) {
      found[p.name] = Number(raw);
    }
  }
  return found;
}

function slider(p, get, set) {
  const box = document.createElement('div');
  box.className = 'param';
  const hint = p.hint ? `<p class="hint">${p.hint}</p>` : '';
  box.innerHTML = `<label for="p-${p.name}"><span><span class="tex"></span> ${p.label}</span><output></output></label>`
    + `<input type="range" id="p-${p.name}">${hint}`;
  tex(box.querySelector('.tex'), p.tex);
  const input = box.querySelector('input');
  const output = box.querySelector('output');
  input.min = p.log ? Math.log10(p.min) : p.min;
  input.max = p.log ? Math.log10(p.max) : p.max;
  input.step = p.log ? (Math.log10(p.max) - Math.log10(p.min)) / 200 : p.step;
  const sync = () => {
    const value = get();
    input.value = p.log ? Math.log10(value) : value;
    output.textContent = p.log ? String(value) : value.toFixed(decimals(p.step));
  };
  input.addEventListener('input', () => {
    const position = Number(input.value);
    set(p.log ? rounded(10 ** position) : position);
    sync();
  });
  return {box, sync};
}

// why(value), where given, says why an option cannot be chosen as the other controls stand, or
// returns nothing. Such an option is disabled and its reason is printed under the choice.
function choice(p, get, set, why) {
  const box = document.createElement('fieldset');
  box.className = 'param';
  const options = p.options.map((o) => (
    `<label class="choice"><input type="radio" name="p-${p.name}" value="${o.value}">${o.label}</label>`
  )).join('');
  box.innerHTML = `<legend>${p.label}</legend>${options}${why ? '<p class="hint" hidden></p>' : ''}`;
  const inputs = [...box.querySelectorAll('input')];
  const note = box.querySelector('.hint');
  const sync = () => {
    const reasons = new Set();
    for (const input of inputs) {
      input.checked = input.value === get();
      const reason = why && !input.checked ? why(input.value) : null;
      input.disabled = Boolean(reason);
      input.parentElement.classList.toggle('off', Boolean(reason));
      if (reason) {
        reasons.add(reason);
      }
    }
    if (note) {
      note.hidden = !reasons.size;
      note.textContent = [...reasons].map((reason) => `No series: ${reason}.`).join(' ');
    }
  };
  for (const input of inputs) {
    input.addEventListener('change', () => set(input.value));
  }
  return {box, sync};
}

// params: {name, label, value} plus {tex, min, max, step, log, hint} for a slider or {options} for a choice.
// presets: {label, values}. onChange(values, name) runs once at start and after every change.
// missing(values), where given, names what a combination of choices lacks, or returns nothing. An
// option that would lead to such a combination is disabled, with the reason under its choice.
// Returns {apply(values)}, which sets the controls to the defaults with the given values over them.
export function controls(el, {params, presets = [], missing}, onChange) {
  const defaults = Object.fromEntries(params.map((p) => [p.name, p.value]));
  const values = {...defaults, ...fromFragment(params)};
  if (missing && missing(values)) {
    Object.assign(values, defaults);
  }
  let parts = [];
  const report = (name) => {
    const changed = params.filter((p) => values[p.name] !== defaults[p.name]);
    const fragment = new URLSearchParams(changed.map((p) => [p.name, values[p.name]])).toString();
    history.replaceState(null, '', fragment ? `#${fragment}` : location.pathname + location.search);
    if (missing) {
      parts.forEach((part) => part.sync());
    }
    onChange({...values}, name);
  };
  parts = params.map((p) => {
    const get = () => values[p.name];
    const set = (value) => {
      values[p.name] = value;
      report(p.name);
    };
    const why = missing && ((value) => missing({...values, [p.name]: value}));
    return p.options ? choice(p, get, set, why) : slider(p, get, set);
  });
  const apply = (chosen) => {
    Object.assign(values, defaults, chosen);
    parts.forEach((part) => part.sync());
    report(null);
  };
  const buttons = document.createElement('p');
  buttons.className = 'presets';
  for (const preset of [...presets, {label: 'Reset', values: {}}]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = preset.label;
    button.addEventListener('click', () => apply(preset.values));
    buttons.append(button);
  }
  el.append(...parts.map((part) => part.box), buttons);
  parts.forEach((part) => part.sync());
  report(null);
  return {apply};
}
