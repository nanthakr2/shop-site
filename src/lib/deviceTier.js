// Detects device rendering capability so weak phones automatically get
// lighter 3D settings (or a crisp CSS fallback when WebGL is unavailable).
export function detectDeviceTier() {
  if (typeof window === 'undefined') return 'lite';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'fallback';

  // Check WebGL support safely
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) return 'fallback';
  } catch {
    return 'fallback';
  }

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  if (saveData) return 'fallback';
  if (cores <= 4 || memory <= 3 || (isMobile && window.devicePixelRatio <= 2 && memory <= 4)) {
    return 'lite';
  }
  return 'high';
}
