/**
 * s2-improve-fit.js — screen S2, "Improve Fit".
 *
 * Collects a pupillary distance (PD) before any try-on happens. PD is the
 * one reference measurement that lets Phase 3 convert on-screen pixels
 * into real-world millimetres, so a frame can be rendered at its true
 * optical dimensions (e.g. 52-18-140) instead of an arbitrary scale —
 * without it there is no way to tell a face that fills the frame because
 * it's genuinely wide from one that's just close to the camera.
 *
 * Two mutually exclusive routes produce the same kind of value:
 *   - a gender preset (population-average PD, source: 'preset')
 *   - a manual dropdown pick (the user's own measured PD, source: 'manual')
 * Nothing is written to session until Confirm is pressed.
 *
 * The manual picker is a hand-built listbox rather than a native
 * <select>: Chrome on Windows renders a <select>'s open popup as an
 * OS-level overlay that ignores page CSS and shows every option at full
 * size with no scroll cap — there's no reliable cross-browser way to
 * make that native popup small. Building the panel ourselves (role
 *="listbox"/"option", roving tabindex, Arrow/Home/End/Escape) is what
 * makes it compact, scrollable, and themed, while keeping it operable by
 * keyboard alone per the whole-project requirement.
 */

(function () {
  'use strict';

  const womanBtn = document.getElementById('fitWoman');
  const manBtn = document.getElementById('fitMan');
  const confirmBtn = document.getElementById('fitConfirm');

  const trigger = document.getElementById('fitPdTrigger');
  const triggerText = document.getElementById('fitPdTriggerText');
  const listbox = document.getElementById('fitPdListbox');

  const PRESETS = { woman: 62, man: 64 };

  // Populate 5.4cm-7.4cm in 0.1cm steps as 21 options, built from integer
  // millimetres (54..74) rather than repeated 0.1 addition, which would
  // accumulate floating-point drift (0.1 + 0.1 + ... !== exact tenths).
  const options = [];
  for (let mm = 54; mm <= 74; mm++) {
    const li = document.createElement('li');
    li.id = `fitPdOpt-${mm}`;
    li.className = 'fit-pd-option';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');
    li.tabIndex = -1;
    li.dataset.mm = String(mm);
    li.textContent = `${(mm / 10).toFixed(1)} cm (${mm} mm)`;
    listbox.appendChild(li);
    options.push(li);
  }

  // The choice staged for Confirm. Kept local (not written to session)
  // until the user actually presses Confirm, so clicking around doesn't
  // silently change a fit the try-on studio is already using.
  let pending = null; // { source: 'preset' | 'manual', pdMm: number }
  let isOpen = false;

  function setPreset(which) {
    pending = { source: 'preset', pdMm: PRESETS[which] };
    clearListboxDisplay();
    refreshUI();
  }

  function setManual(pdMm) {
    pending = { source: 'manual', pdMm };
    refreshUI();
  }

  function refreshUI() {
    const isWoman = !!pending && pending.source === 'preset' && pending.pdMm === PRESETS.woman;
    const isMan = !!pending && pending.source === 'preset' && pending.pdMm === PRESETS.man;

    womanBtn.classList.toggle('is-selected', isWoman);
    womanBtn.setAttribute('aria-pressed', String(isWoman));
    manBtn.classList.toggle('is-selected', isMan);
    manBtn.setAttribute('aria-pressed', String(isMan));

    confirmBtn.disabled = !pending;
  }

  // ---- Listbox display helpers (DOM only, no session/pending writes) ----

  function clearListboxDisplay() {
    options.forEach((opt) => opt.setAttribute('aria-selected', 'false'));
    triggerText.textContent = 'Choose';
  }

  function displaySelected(li) {
    options.forEach((opt) => opt.setAttribute('aria-selected', 'false'));
    li.setAttribute('aria-selected', 'true');
    triggerText.textContent = li.textContent;
  }

  // ---- Listbox open/close + keyboard navigation ----

  function focusOption(li) {
    options.forEach((opt) => { opt.tabIndex = -1; });
    li.tabIndex = 0;
    li.focus();
  }

  function openListbox() {
    if (isOpen) return;
    isOpen = true;
    listbox.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    const selected = listbox.querySelector('[aria-selected="true"]') || options[0];
    focusOption(selected);
    document.addEventListener('click', onOutsideClick);
  }

  function closeListbox(opts) {
    if (!isOpen) return;
    isOpen = false;
    listbox.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', onOutsideClick);
    if (opts && opts.refocusTrigger) trigger.focus();
  }

  function onOutsideClick(event) {
    if (!listbox.contains(event.target) && event.target !== trigger) {
      closeListbox();
    }
  }

  function selectOption(li) {
    displaySelected(li);
    closeListbox({ refocusTrigger: true });
    // Picking a real value and re-opening the list without changing
    // anything are different: only an actual pick clears the preset
    // highlight, matching "the two are mutually exclusive".
    setManual(Number(li.dataset.mm));
  }

  trigger.addEventListener('click', () => {
    if (isOpen) closeListbox({ refocusTrigger: true });
    else openListbox();
  });

  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openListbox();
    }
  });

  listbox.addEventListener('click', (event) => {
    const li = event.target.closest('[role="option"]');
    if (li) selectOption(li);
  });

  listbox.addEventListener('keydown', (event) => {
    const current = document.activeElement;
    const index = options.indexOf(current);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusOption(options[Math.min(index + 1, options.length - 1)]);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusOption(options[Math.max(index - 1, 0)]);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusOption(options[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusOption(options[options.length - 1]);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (index !== -1) selectOption(options[index]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closeListbox({ refocusTrigger: true });
    } else if (event.key === 'Tab') {
      closeListbox();
    }
  });

  womanBtn.addEventListener('click', () => setPreset('woman'));
  manBtn.addEventListener('click', () => setPreset('man'));

  confirmBtn.addEventListener('click', () => {
    if (!pending) return;
    // setFitProfile only ever touches session.fitProfile — it must never
    // clear session.faceShape, since adjusting PD here and losing an
    // already-confirmed face shape would be a bug (they're independent).
    session.setFitProfile(pending.source, pending.pdMm);
    router.go('S3');
  });

  // Restore the interface from session on every entry to S2 rather than
  // trusting `pending`'s previous in-memory value — this is what lets a
  // user leave for S5 and come back (Phase 5) without losing their fit.
  document.addEventListener('router:change', (event) => {
    if (event.detail.to !== 'S2') return;

    const { source, pdMm } = session.fitProfile;

    if (pdMm == null) {
      pending = null;
      clearListboxDisplay();
    } else if (source === 'preset' && (pdMm === PRESETS.woman || pdMm === PRESETS.man)) {
      pending = { source, pdMm };
      clearListboxDisplay();
    } else {
      pending = { source: 'manual', pdMm };
      const li = document.getElementById(`fitPdOpt-${pdMm}`);
      if (li) displaySelected(li);
    }

    refreshUI();
  });
})();
