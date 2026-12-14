// Word level diff (Myers). A token is a run of non space characters.
const split = (t) => (typeof t === 'string' ? t.match(/\S+/g) || [] : []);

function myers(a, b, maxD) {
  const n = a.length;
  const m = b.length;
  const flat = () => a.map((w) => ({ t: 'del', w })).concat(b.map((w) => ({ t: 'add', w })));
  if (!n || !m) return { ops: flat(), approx: false };
  const lim = Math.min(n + m, maxD);
  const off = lim + 1;
  const v = new Int32Array(2 * off + 2);
  const trace = [];
  let found = -1;
  for (let d = 0; d <= lim && found < 0; d++) {
    trace.push(v.slice());
    for (let k = -d; k <= d; k += 2) {
      const down = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]);
      let x = down ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v[off + k] = x;
      if (x >= n && y >= m) {
        found = d;
        break;
      }
    }
  }
  if (found < 0) return { ops: flat(), approx: true };
  const ops = [];
  let x = n;
  let y = m;
  for (let d = found; d > 0; d--) {
    const vv = trace[d];
    const k = x - y;
    const down = k === -d || (k !== d && vv[off + k - 1] < vv[off + k + 1]);
    const pk = down ? k + 1 : k - 1;
    const px = vv[off + pk];
    const py = px - pk;
    while (x > px && y > py) {
      ops.push({ t: 'same', w: a[x - 1] });
      x--;
      y--;
    }
    if (down) {
      ops.push({ t: 'add', w: b[y - 1] });
      y--;
    } else {
      ops.push({ t: 'del', w: a[x - 1] });
      x--;
    }
  }
  while (x > 0 && y > 0) {
    ops.push({ t: 'same', w: a[x - 1] });
    x--;
    y--;
  }
  ops.reverse();
  return { ops, approx: false };
}

export function diffWords(a, b, maxD = 1200) {
  const x = split(a);
  const y = split(b);
  let s = 0;
  while (s < x.length && s < y.length && x[s] === y[s]) s++;
  let e = 0;
  while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const mid = myers(x.slice(s, x.length - e), y.slice(s, y.length - e), maxD);
  const ops = [];
  for (let i = 0; i < s; i++) ops.push({ t: 'same', w: x[i] });
  for (const o of mid.ops) ops.push(o);
  for (let i = x.length - e; i < x.length; i++) ops.push({ t: 'same', w: x[i] });
  const out = [];
  let dels = [];
  let adds = [];
  const flush = () => {
    for (const o of dels) out.push(o);
    for (const o of adds) out.push(o);
    dels = [];
    adds = [];
  };
  for (const o of ops) {
    if (o.t === 'del') dels.push(o);
    else if (o.t === 'add') adds.push(o);
    else {
      flush();
      out.push(o);
    }
  }
  flush();
  const runs = [];
  let added = 0;
  let removed = 0;
  let same = 0;
  for (const o of out) {
    if (o.t === 'add') added++;
    else if (o.t === 'del') removed++;
    else same++;
    const last = runs[runs.length - 1];
    if (last && last.t === o.t) last.w += ' ' + o.w;
    else runs.push({ t: o.t, w: o.w });
  }
  const total = x.length + y.length;
  return { runs, added, removed, same, approx: mid.approx, similarity: total ? Math.round(((2 * same) / total) * 1000) / 10 : 100 };
}
