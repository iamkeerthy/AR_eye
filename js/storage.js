/**
 * storage.js — localStorage persistence for feedback responses.
 *
 * No server, no database: every response lives in this one browser's
 * localStorage. Every access is wrapped in try/catch — Safari private
 * browsing throws synchronously on *any* localStorage call, not just
 * when it's full, so an unguarded call would crash the submit flow.
 *
 * FIELD_ORDER is the canonical column order for both the stored record
 * shape and the CSV export, so the two can never silently drift apart.
 */

(function () {
  'use strict';

  const KEY = 'vtoResponses';

  const FIELD_ORDER = [
    'timestamp', 'sessionStart',
    'fitSource', 'pdMm',
    'faceShape', 'shapeConfirmed', 'shapeAttempts', 'stability', 'classifierRoute',
    'framesTried', 'coloursTried', 'favourites',
    'fps', 'maxYawObserved',
    'PU1', 'PU2', 'PU3', 'PU4',
    'PEOU1', 'PEOU2', 'PEOU3', 'PEOU4',
    'ATT1', 'ATT2', 'ATT3',
    'BI1', 'BI2', 'BI3',
    'freeText'
  ];

  function loadAll() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn('[storage] could not read localStorage — treating as empty:', err.message);
      return [];
    }
  }

  function saveAll(records) {
    try {
      localStorage.setItem(KEY, JSON.stringify(records));
      return true;
    } catch (err) {
      console.warn('[storage] could not write localStorage — response was NOT saved:', err.message);
      return false;
    }
  }

  /** Appends one record and returns the new total count (0 if the write failed). */
  function append(record) {
    const records = loadAll();
    records.push(record);
    const ok = saveAll(records);
    return ok ? records.length : records.length - 1;
  }

  function count() {
    return loadAll().length;
  }

  function csvEscape(value) {
    const str = value === null || value === undefined ? '' : String(value);
    if (/[",\n\r]/.test(str)) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  }

  function toCsv(records) {
    const lines = [FIELD_ORDER.map(csvEscape).join(',')];
    records.forEach((record) => {
      lines.push(FIELD_ORDER.map((field) => csvEscape(record[field])).join(','));
    });
    return lines.join('\r\n');
  }

  /** Downloads every stored response as a CSV. A UTF-8 BOM prefix is what makes Excel open non-ASCII text cleanly instead of mangling it. */
  function downloadCsv(filename) {
    const records = loadAll();
    const csv = toCsv(records);
    // The UTF-8 BOM (U+FEFF) is what makes Excel open non-ASCII text
    // cleanly instead of mangling it. Built via fromCharCode rather than
    // a literal character in this source file, since an invisible
    // character is impossible to eyeball and easy for an editor/encoding
    // to silently corrupt.
    const bom = String.fromCharCode(0xFEFF);
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  window.responseStorage = {
    fieldOrder: FIELD_ORDER,
    loadAll,
    append,
    count,
    toCsv,
    downloadCsv
  };
})();
