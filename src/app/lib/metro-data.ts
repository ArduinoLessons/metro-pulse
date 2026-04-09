export const STATIONS = [
  "Dərnəgül",
  "Azadlıq Prospekti",
  "Nəsimi",
  "Memar Əcəmi",
  "20 Yanvar",
  "İnşaatçılar",
  "Elmlər Akademiyası",
  "Nizami",
  "28 May",
  "Gənclik",
  "Nəriman Nərimanov",
  "Bakmil",
  "Ulduz",
  "Koroğlu",
  "Qara Qarayev",
  "Neftçilər",
  "Xalqlar Dostluğu",
  "Əhmədli",
  "Həzi Aslanov",
  "İçərişəhər",
  "Sahil",
  "Cəfər Cabbarlı",
  "Xətai"
];

export const PRIORITY_LEVELS = [
  { id: 'urgent', label: 'Urgent', description: 'Fastest route prioritized' },
  { id: 'normal', label: 'Normal', description: 'Balance speed & comfort' },
  { id: 'flexible', label: 'Flexible', description: 'Max comfort & least crowds' },
] as const;

export type PriorityLevel = typeof PRIORITY_LEVELS[number]['id'];

export const BADGES = [
  { id: 'commuter-bronze', name: 'Bronze Commuter', icon: '🥉', points: 100 },
  { id: 'commuter-silver', name: 'Silver Commuter', icon: '🥈', points: 500 },
  { id: 'commuter-gold', name: 'Gold Commuter', icon: '🥇', points: 1500 },
  { id: 'crowd-dodger', name: 'Crowd Dodger', icon: '🛡️', points: 300 },
  { id: 'eco-hero', name: 'Eco Hero', icon: '🌱', points: 1000 },
];
