(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const form = $('scope');
  const length = $('length');
  const slider = $('slider');
  const note = $('warning');
  const draft = $('draft');
  const status = $('status');
  const units = {
    ft: { min: 1,   max: 500,   factor: 1,      step: 0.1 },
    m:  { min: 0.3, max: 152.4, factor: 0.3048, step: 0.1 }
  };

  let unit = 'ft';
  let feet = 84;
  let count = 1;
  let lastText = '';
  let previousDraft = '';
  const oneDecimal = n => Math.round(n * 10) / 10;
  const shown = () => oneDecimal(feet * units[unit].factor);

  function renderScale() {
    const u = units[unit];
    const value = shown();
    slider.value = String(value);
    slider.style.setProperty('--fill', 100 * (value - u.min) / (u.max - u.min) + '%');
    slider.setAttribute('aria-valuetext', slider.value + ' ' + unit);
  }

  function validLength() {
    const ok = length.validity.valid && Number.isFinite(length.valueAsNumber);
    const u = units[unit];
    note.hidden = ok;
    note.textContent = ok ? '' : 'Enter ' + u.min + ' to ' + u.max + ' ' + unit + ' with at most one decimal place.';
    length.setAttribute('aria-invalid', String(!ok));
    if (ok) length.removeAttribute('aria-errormessage');
    else length.setAttribute('aria-errormessage', 'warning');
    return ok;
  }

  function setUnit(next) {
    unit = next;
    const u = units[unit];
    for (const control of [length, slider]) {
      control.min = String(u.min);
      control.max = String(u.max);
    }
    slider.step = String(u.step);
    length.value = String(shown());
    length.setAttribute('aria-label', 'Total length in ' + (unit === 'ft' ? 'feet' : 'metres'));
    $('minHint').textContent = u.min + ' ' + unit;
    $('maxHint').textContent = u.max + ' ' + unit;
    for (const btn of form.querySelectorAll('[data-unit]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.unit === unit));
    }
    for (const radio of form.querySelectorAll('[name=height]')) {
      const metres = (Number(radio.value) * units.m.factor).toFixed(2);
      radio.nextElementSibling.querySelector('b').textContent =
        unit === 'ft' ? radio.value + ' ft' : metres + ' m';
    }
    validLength();
    renderScale();
  }

  function setGates(n) {
    count = Math.max(0, Math.min(5, n));
    $('gates').value = String(count);
    $('less').disabled = count === 0;
    $('more').disabled = count === 5;
  }

  function buildMessage() {
    const h = Number(form.elements.height.value);
    const height = unit === 'ft' ? h + ' ft' : (h * units.m.factor).toFixed(2) + ' m (' + h + ' ft)';
    const gateText = count ? count + ' walk gate' + (count === 1 ? '' : 's') : 'No gates';
    return [
      'Hello, could you quote a white vinyl privacy fence for my yard?',
      '',
      '• ' + length.valueAsNumber + ' ' + unit + ' total' + (count ? ' including gates' : ''),
      '• Preferred height of ' + height,
      '• ' + gateText,
      '• ' + ($('remove').checked ? 'Include removal of old fence' : 'No fence removal needed'),
      '',
      'When could you confirm measurements and installation timing?'
    ].join('\n');
  }

  function focusStep(id) {
    const item = $(id);
    item.focus({preventScroll: true});
    if (item.getBoundingClientRect().top < 0 || item.getBoundingClientRect().top > innerHeight * 0.57) {
      item.scrollIntoView({block: 'start'});
    }
  }

  form.querySelectorAll('[data-unit]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!validLength()) { length.focus(); return; }
      setUnit(btn.dataset.unit);
    });
  });
  length.addEventListener('input', () => {
    if (validLength()) {
      feet = length.valueAsNumber / units[unit].factor;
      renderScale();
    }
  });
  slider.addEventListener('input', () => {
    feet = slider.valueAsNumber / units[unit].factor;
    length.value = slider.value;
    validLength();
    renderScale();
  });
  $('less').addEventListener('click', () => setGates(count - 1));
  $('more').addEventListener('click', () => setGates(count + 1));
  form.addEventListener('reset', event => {
    event.preventDefault();
    feet = 84;
    setGates(1);
    form.elements.height.value = '6';
    $('remove').checked = false;
    setUnit('ft');
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!validLength()) { length.focus(); return; }
    const text = buildMessage();
    const hasEdits = draft.value !== lastText && lastText;
    if (text !== lastText) {
      if (hasEdits) previousDraft = draft.value;
      draft.value = text;
    }
    lastText = text;
    $('recover').hidden = !previousDraft;
    status.textContent = 'Your draft stays in this tab.';
    $('planner').hidden = true;
    $('request').hidden = false;
    updateButtons();
    focusStep('ready');
  });
  $('edit').addEventListener('click', () => {
    $('request').hidden = true;
    $('planner').hidden = false;
    focusStep('title');
  });
  function updateButtons() {
    $('copy').disabled = $('save').disabled = !draft.value.trim();
  }
  draft.addEventListener('input', () => {
    status.textContent = 'Your draft stays in this tab.';
    updateButtons();
  });
  $('recover').addEventListener('click', () => {
    const next = previousDraft;
    previousDraft = draft.value;
    draft.value = next;
    status.textContent = 'Check the measurements in this version.';
    updateButtons();
    draft.focus();
  });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      status.textContent = 'Copied. Paste it into a message.';
    } catch {
      draft.focus();
      draft.select();
      status.textContent = 'Text selected. Use your device’s Copy action.';
    }
  });
  $('save').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([draft.value], {type: 'text/plain;charset=utf-8'}));
    link.download = 'fence-request.txt';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  });
  $('measure').addEventListener('click', () => $('guide').showModal());
  $('measure').disabled = false;
  form.noValidate = true;
  setUnit(unit);
  setGates(count);
  form.hidden = false;
})();
