/**
 * s6-feedback.js — screen S6, the TAM (Technology Acceptance Model)
 * instrument. This is the research's actual data collection point:
 * everything before it (detection, confirmation, try-on) exists to
 * produce the honest engagement data this screen's answers get joined
 * against.
 *
 * The 14 statements are built from QUESTIONS below rather than
 * hand-written 14 times in index.html, so the construct grouping,
 * validation, and CSV column order can never quietly drift out of sync
 * with each other.
 */

(function () {
  'use strict';

  const QUESTIONS = [
    { key: 'PU1', construct: 'Perceived Usefulness', text: 'Using this AR try-on would help me choose eyewear more effectively.' },
    { key: 'PU2', construct: 'Perceived Usefulness', text: 'This system would save me time compared with visiting a shop.' },
    { key: 'PU3', construct: 'Perceived Usefulness', text: 'This system would reduce my uncertainty about how frames look on me.' },
    { key: 'PU4', construct: 'Perceived Usefulness', text: 'Overall, I find this system useful for selecting eyewear.' },

    { key: 'PEOU1', construct: 'Perceived Ease of Use', text: 'Learning to operate this system was easy for me.' },
    { key: 'PEOU2', construct: 'Perceived Ease of Use', text: 'I found the interface clear and understandable.' },
    { key: 'PEOU3', construct: 'Perceived Ease of Use', text: 'It took little effort to try on different frames.' },
    { key: 'PEOU4', construct: 'Perceived Ease of Use', text: 'I would find this system easy to use regularly.' },

    { key: 'ATT1', construct: 'Attitude Toward Use', text: 'Using this AR system is a good idea.' },
    { key: 'ATT2', construct: 'Attitude Toward Use', text: 'I like the experience of trying frames virtually.' },
    { key: 'ATT3', construct: 'Attitude Toward Use', text: 'Trying eyewear this way is pleasant.' },

    { key: 'BI1', construct: 'Behavioural Intention', text: 'I intend to use an AR try-on next time I buy eyewear.' },
    { key: 'BI2', construct: 'Behavioural Intention', text: 'I would recommend this system to other students.' },
    { key: 'BI3', construct: 'Behavioural Intention', text: 'I would prefer this over visiting a physical shop.' }
  ];

  const els = {};

  function cacheEls() {
    els.questions = document.getElementById('s6Questions');
    els.freeText = document.getElementById('s6FreeText');
    els.status = document.getElementById('s6Status');
    els.submit = document.getElementById('s6Submit');
  }

  function buildQuestionsUI() {
    els.questions.innerHTML = '';
    let currentConstruct = null;

    QUESTIONS.forEach((q) => {
      if (q.construct !== currentConstruct) {
        currentConstruct = q.construct;
        const heading = document.createElement('h2');
        heading.className = 'feedback-construct-heading';
        heading.textContent = currentConstruct;
        els.questions.appendChild(heading);
      }

      const fieldset = document.createElement('fieldset');
      fieldset.className = 'feedback-item';
      fieldset.id = `feedbackItem-${q.key}`;

      const legend = document.createElement('legend');
      legend.textContent = q.text;
      fieldset.appendChild(legend);

      const scale = document.createElement('div');
      scale.className = 'feedback-scale';
      scale.setAttribute('role', 'radiogroup');
      scale.setAttribute('aria-label', q.text);

      const lowEnd = document.createElement('span');
      lowEnd.className = 'feedback-scale-end';
      lowEnd.textContent = 'Strongly disagree';
      scale.appendChild(lowEnd);

      for (let value = 1; value <= 5; value++) {
        const label = document.createElement('label');
        label.className = 'feedback-scale-option';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = q.key;
        input.value = String(value);
        label.appendChild(input);

        const inner = document.createElement('span');
        inner.className = 'feedback-scale-option-inner';
        inner.textContent = String(value);
        label.appendChild(inner);

        scale.appendChild(label);
      }

      const highEnd = document.createElement('span');
      highEnd.className = 'feedback-scale-end';
      highEnd.textContent = 'Strongly agree';
      scale.appendChild(highEnd);

      fieldset.appendChild(scale);
      els.questions.appendChild(fieldset);
    });
  }

  function findUnanswered() {
    return QUESTIONS.filter((q) => !document.querySelector(`input[name="${q.key}"]:checked`));
  }

  function resetForm() {
    QUESTIONS.forEach((q) => {
      document.querySelectorAll(`input[name="${q.key}"]`).forEach((input) => { input.checked = false; });
      const fieldset = document.getElementById(`feedbackItem-${q.key}`);
      if (fieldset) fieldset.classList.remove('is-missing');
    });
    els.freeText.value = '';
    els.status.textContent = '';
  }

  /**
   * The one non-negotiable rule here: shapeConfirmed is recorded exactly
   * as session.faceShape currently stands, whatever that is — including
   * false, including after several "Try again" presses. That honesty is
   * what makes the confirmation rate a real accuracy signal instead of a
   * cherry-picked one.
   */
  function buildRecord(answers, freeText) {
    const fm = window.faceMetrics || {};
    const record = {
      timestamp: new Date().toISOString(),
      sessionStart: session.startedAt,
      fitSource: session.fitProfile.source,
      pdMm: session.fitProfile.pdMm,
      faceShape: session.faceShape.label,
      shapeConfirmed: session.faceShape.confirmed,
      shapeAttempts: session.faceShape.attempts,
      stability: session.faceShape.stability,
      classifierRoute: session.faceShape.route,
      framesTried: Array.from(session.framesTried).join('; '),
      coloursTried: Array.from(session.coloursTried).join('; '),
      favourites: session.favourites.join('; '),
      fps: fm.fps != null ? fm.fps : null,
      maxYawObserved: fm.maxAbsYawDeg != null ? Math.round(fm.maxAbsYawDeg) : null,
      freeText: freeText
    };
    QUESTIONS.forEach((q) => { record[q.key] = answers[q.key]; });
    return record;
  }

  function submit() {
    const unanswered = findUnanswered();

    QUESTIONS.forEach((q) => {
      const fieldset = document.getElementById(`feedbackItem-${q.key}`);
      fieldset.classList.toggle('is-missing', unanswered.indexOf(q) !== -1);
    });

    if (unanswered.length > 0) {
      document.getElementById(`feedbackItem-${unanswered[0].key}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
      els.status.textContent = `${unanswered.length} question${unanswered.length === 1 ? '' : 's'} still need${unanswered.length === 1 ? 's' : ''} an answer — the first one is highlighted above.`;
      return;
    }

    els.status.textContent = '';

    const answers = {};
    QUESTIONS.forEach((q) => {
      const checked = document.querySelector(`input[name="${q.key}"]:checked`);
      answers[q.key] = checked ? Number(checked.value) : null;
    });

    const record = buildRecord(answers, els.freeText.value.trim());
    responseStorage.append(record);

    router.go('S7');
  }

  cacheEls();
  buildQuestionsUI();

  els.submit.addEventListener('click', submit);

  document.addEventListener('router:change', (event) => {
    if (event.detail.to !== 'S6') return;
    // Battery + privacy: nothing after this point needs the camera, and
    // it's the first screen the user reaches where it definitely should
    // not still be running.
    arEngine.stop();
    resetForm();
  });
})();
