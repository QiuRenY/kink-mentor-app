// Capacitor bridge — initializes native features when running as a native app

export async function initCapacitor() {
  if (typeof window === 'undefined') return;

  // Check if running inside Capacitor
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (!(window as any).Capacitor) return;

  try {
    const { Capacitor } = await import('@capacitor/core');

    if (Capacitor.isNativePlatform()) {
      document.documentElement.classList.add('capacitor-native');
      document.body.style.overscrollBehavior = 'none';

      window.visualViewport?.addEventListener('resize', () => {
        const viewport = window.visualViewport;
        if (viewport) {
          document.documentElement.style.setProperty(
            '--viewport-height',
            `${viewport.height}px`
          );
        }
      });
    }
  } catch {
    // Capacitor not available, running as web app
  }
}
