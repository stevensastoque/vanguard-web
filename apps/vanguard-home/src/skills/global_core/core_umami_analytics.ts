// Telemetría determinista para Umami
// Referencia para el Vanguard Data Agent

export const trackUmamiEvent = (eventName: string, eventData?: Record<string, any>) => {
  console.log(`[Umami Analytics] Event tracked: ${eventName}`, eventData);
  // fetch('https://cloud.umami.is/api/send', ...)
};
