// The group line +968 9111 7795 answers for several brands, so the first message
// names the brand and, where it helps, the page.
const TEXT: Record<string, (topic: string) => string> = {
  en: (topic) => `Hello, I have a question about ${topic} (paperandpen.om).`,
  ar: (topic) => `مرحباً، عندي سؤال عن ${topic} (paperandpen.om).`,
};

export function whatsappLink(locale: string, topic = 'Paper & Pen'): string {
  const text = TEXT[locale]?.(topic) ?? `${topic} (paperandpen.om)`;
  return `https://api.whatsapp.com/send?phone=96891117795&text=${encodeURIComponent(text)}`;
}
