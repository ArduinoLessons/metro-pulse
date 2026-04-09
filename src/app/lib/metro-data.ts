
export const STATIONS = [
  "Dərnəgül", "Azadlıq Prospekti", "Nəsimi", "Memar Əcəmi", "20 Yanvar",
  "İnşaatçılar", "Elmlər Akademiyası", "Nizami", "28 May", "Gənclik",
  "Nəriman Nərimanov", "Bakmil", "Ulduz", "Koroğlu", "Qara Qarayev",
  "Neftçilər", "Xalqlar Dostluğu", "Əhmədli", "Həzi Aslanov", "İçərişəhər",
  "Sahil", "Cəfər Cabbarlı", "Xətai"
];

export const PRIORITY_LEVELS = [
  { id: 'urgent', label: 'Təcili', description: 'Ən sürətli marşrut' },
  { id: 'normal', label: 'Normal', description: 'Balanslı seçim' },
  { id: 'flexible', label: 'Rahat', description: 'Ən az sıxlıq' },
] as const;

export type PriorityLevel = typeof PRIORITY_LEVELS[number]['id'];

export const SPECIAL_CATEGORIES = [
  { id: 'none', label: 'Yoxdur', icon: '👤' },
  { id: 'disabled', label: 'Əlil', icon: '♿' },
  { id: 'pregnant', label: 'Hamilə', icon: '🤰' },
  { id: 'parent', label: 'Uşaqlı Qadın', icon: '👩‍👦' },
] as const;

export type SpecialCategory = typeof SPECIAL_CATEGORIES[number]['id'];

export const BADGES = [
  { id: 'commuter-bronze', name: 'Bürünc Yolçu', icon: '🥉', points: 100 },
  { id: 'commuter-silver', name: 'Gümüş Yolçu', icon: '🥈', points: 500 },
  { id: 'commuter-gold', name: 'Qızıl Yolçu', icon: '🥇', points: 1500 },
];
