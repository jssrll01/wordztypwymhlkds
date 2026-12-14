import { PenLine, Activity, Diff, Library, Settings } from 'lucide-react';

export const PAGES = [
  { id: 'editor', label: 'Editor', icon: PenLine, load: () => import('./Editor.jsx') },
  { id: 'insights', label: 'Insights', icon: Activity, load: () => import('./Insights.jsx') },
  { id: 'compare', label: 'Compare', icon: Diff, load: () => import('./Compare.jsx') },
  { id: 'library', label: 'Library', icon: Library, load: () => import('./Library.jsx') },
  { id: 'settings', label: 'Settings', icon: Settings, load: () => import('./Settings.jsx') },
  // pages-end
];

export const ICONS = { Activity, Diff, Library, Settings };
