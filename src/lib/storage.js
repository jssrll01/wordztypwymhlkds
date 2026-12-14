const PREFIX = 'sys7:';
const VERSION = 1;
const mem = new Map();
const listeners = new Set();

function store() {
  try {
    return globalThis.localStorage || null;
  } catch (e) {
    return null;
  }
}

function isQuota(e) {
  return !!e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);
}

export function onIssue(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function report(type, key, error) {
  listeners.forEach((fn) => {
    try {
      fn({ type, key, error });
    } catch (e) {
      // a failing listener must never break storage
    }
  });
}

function quarantine(key, raw) {
  const s = store();
  if (!s) return;
  try {
    s.setItem(PREFIX + 'corrupt:' + key, String(raw).slice(0, 500000));
  } catch (e) {
    // no room to keep a copy
  }
  try {
    s.removeItem(PREFIX + key);
  } catch (e) {
    // nothing else to do
  }
}

export function read(key, fallback, validate) {
  const k = PREFIX + key;
  let raw = null;
  if (mem.has(k)) raw = mem.get(k);
  else {
    try {
      const s = store();
      raw = s ? s.getItem(k) : null;
    } catch (e) {
      report('unavailable', key, e);
    }
  }
  if (raw == null) return fallback;
  try {
    const obj = JSON.parse(raw);
    if (!obj || obj.v !== VERSION || !('d' in obj)) throw new Error('bad envelope');
    if (validate && !validate(obj.d)) throw new Error('invalid data');
    return obj.d;
  } catch (e) {
    mem.delete(k);
    quarantine(key, raw);
    report('corrupt', key, e);
    return fallback;
  }
}

export function write(key, data) {
  const k = PREFIX + key;
  let text;
  try {
    text = JSON.stringify({ v: VERSION, d: data });
  } catch (e) {
    report('serialize', key, e);
    return { ok: false, reason: 'serialize' };
  }
  const s = store();
  if (!s) {
    mem.set(k, text);
    report('unavailable', key, null);
    return { ok: true, reason: 'memory' };
  }
  try {
    s.setItem(k, text);
    mem.delete(k);
    return { ok: true };
  } catch (e) {
    const reason = isQuota(e) ? 'quota' : 'unavailable';
    mem.set(k, text);
    report(reason, key, e);
    return { ok: false, reason };
  }
}

export function remove(key) {
  const k = PREFIX + key;
  mem.delete(k);
  try {
    const s = store();
    if (s) s.removeItem(k);
  } catch (e) {
    report('unavailable', key, e);
  }
}

export function isPersistent() {
  return !!store();
}

export function usage() {
  let bytes = 0;
  try {
    const s = store();
    if (s) {
      for (let i = 0; i < s.length; i++) {
        const k = s.key(i);
        if (k && k.indexOf(PREFIX) === 0) bytes += (k.length + (s.getItem(k) || '').length) * 2;
      }
    }
  } catch (e) {
    report('unavailable', 'usage', e);
  }
  return { bytes, limit: 5 * 1024 * 1024 };
}
