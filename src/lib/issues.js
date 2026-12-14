import { onIssue } from './storage.js';
import { toast } from './toast.js';

const MSG = {
  quota: 'Storage is full. Export your texts to keep them.',
  corrupt: 'Some saved data was damaged and set aside.',
  unavailable: 'Saving is unavailable. Changes last for this session only.',
};
const seen = new Set();

onIssue((i) => {
  if (!MSG[i.type] || seen.has(i.type)) return;
  seen.add(i.type);
  toast(MSG[i.type], { ms: 5000 });
});
