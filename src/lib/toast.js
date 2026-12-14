let list = [];
let n = 0;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export const toasts = {
  get: () => list,
  subscribe: (f) => {
    subs.add(f);
    return () => subs.delete(f);
  },
};

export function dismiss(id) {
  list = list.filter((t) => t.id !== id);
  emit();
}

export function toast(message, o = {}) {
  const id = ++n;
  list = [...list.slice(-2), { id, message, action: o.action || null }];
  emit();
  setTimeout(() => dismiss(id), o.ms || (o.action ? 6000 : 2800));
  return id;
}
