/**
 * @fileOverview MetroPulse üçün riyazi hesablamalar və SCI düsturu.
 */

export const SCI_CONSTANTS = {
  ALPHA: 0.5, // Aktiv istifadəçi çəkisi
  BETA: 0.2,  // Gözləmə zamanı cəriməsi
  GAMMA: 0.3  // Kəsişmə yükü çəkisi
};

/**
 * Passenger Comfort Index (SCI) hesablanması.
 * Düstur: SCI = (U_active * alpha) - (T_wait * beta) + (L_overlap * gamma)
 * 
 * @param activeUsers - Marşrutdakı aktiv istifadəçi sayı
 * @param waitTime - Gözləmə vaxtı (dəqiqə)
 * @param overlapLoad - Kəsişən xətlərin yük dərəcəsi (0-10 arası)
 */
export function calculateSCI(activeUsers: number, waitTime: number, overlapLoad: number): number {
  const score = (activeUsers * SCI_CONSTANTS.ALPHA) - (waitTime * SCI_CONSTANTS.BETA) + (overlapLoad * SCI_CONSTANTS.GAMMA);
  // Balı 0-100 arasına normallaşdıraq (sadə nümunə üçün)
  return Math.max(0, Math.min(100, score * 10));
}

export function getComfortLevel(sci: number) {
  if (sci > 70) return { label: 'Yüksək Rahatlıq', color: 'text-emerald-500', bg: 'bg-emerald-50' };
  if (sci > 40) return { label: 'Normal Sıxlıq', color: 'text-yellow-500', bg: 'bg-yellow-50' };
  return { label: 'Yüksək Sıxlıq', color: 'text-red-500', bg: 'bg-red-50' };
}
