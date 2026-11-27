/*
 * /llms-full.txt: the long fact sheet for AI assistants, English then Arabic.
 *
 * Nothing here is typed by hand as a fact. Plans, questions and module names
 * come from the same dictionaries the pricing, FAQ and home pages render
 * (src/i18n/ui/en.json and ar.json). Module prices come from
 * src/lib/signupModules.ts, the list the signup form shows. Feature and
 * comparison lines come from the content collections. So this file cannot say
 * something the pages do not say. /llms.txt stays the short hand-kept index.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { useTranslations, tRaw, localizePath, LOCALES, type Locale } from '@/i18n';
import { SIGNUP_MODULES } from '@/lib/signupModules';

const SITE = 'https://paperandpen.om';
const abs = (path: string, locale: Locale = 'en') => `${SITE}${localizePath(path, locale)}`;
const omr = (n: number) => n.toFixed(3);
const plain = (s: string) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function faqs(locale: Locale) {
  const t = useTranslations(locale);
  const keys = [
    ['homeFaq.q1', 'homeFaq.a1'], ['homeFaq.q2', 'homeFaq.a2'], ['homeFaq.q3', 'homeFaq.a3'], ['homeFaq.q4', 'homeFaq.a4'],
    ['fi.faq.q1', 'fi.faq.a1'], ['fi.faq.q2', 'fi.faq.a2'], ['fi.faq.q4', 'fi.faq.a4'],
    ['pricingFaq.q1', 'pricingFaq.a1'], ['pricingFaq.q2', 'pricingFaq.a2'], ['pricingFaq.q3', 'pricingFaq.a3'],
  ];
  return keys.map(([q, a]) => `Q: ${t(q)}\nA: ${t(a)}`).join('\n\n');
}

function plans(locale: Locale, perMonth: string, perYear: string, freeWord: string) {
  const t = useTranslations(locale);
  return ['free', 'growth', 'enterprise']
    .map((id) => {
      const monthly = Number(t(`pricing.${id}.price_monthly`));
      const annual = Number(t(`pricing.${id}.price_annual`));
      const price = monthly === 0 ? freeWord : `${omr(monthly)} OMR ${perMonth}, ${omr(annual)} OMR ${perYear}`;
      const features = (tRaw(locale, `pricing.${id}.features`) as string[]).join('; ');
      return `- ${t(`pricing.${id}.name`)}: ${price}. ${t(`pricing.${id}.description`)}. ${features}.`;
    })
    .join('\n');
}

function modules(locale: Locale, perMonth: string) {
  const t = useTranslations(locale);
  return SIGNUP_MODULES.map((m) => `- ${t(`modules.${m.key}.title`)}: ${omr(m.price)} OMR ${perMonth}. ${t(`modules.${m.key}.desc`)}`).join('\n');
}

export const GET: APIRoute = async () => {
  const en = useTranslations('en');
  const ar = useTranslations('ar');
  const byOrder = (a: { data: { order?: number; slug: string } }, b: { data: { order?: number; slug: string } }) =>
    (a.data.order ?? 99) - (b.data.order ?? 99) || a.data.slug.localeCompare(b.data.slug);

  const features = (await getCollection('features', (e) => e.data.locale === 'en')).sort(byOrder);
  const featuresAr = (await getCollection('features', (e) => e.data.locale === 'ar')).sort(byOrder);
  const comparisons = (await getCollection('comparisons', (e) => e.data.locale === 'en')).sort(byOrder);
  const industries = (await getCollection('industries', (e) => e.data.locale === 'en')).sort(byOrder);
  const tools = (await getCollection('tools', (e) => e.data.locale === 'en')).sort(byOrder);
  const integrations = (tRaw('en', 'home2.sec.int') as string[]).join(', ');
  const integrationsAr = (tRaw('ar', 'home2.sec.int') as string[]).join('، ');
  const security = (tRaw('en', 'pages.security.items') as string[]).map((s) => `- ${s}`).join('\n');
  const securityAr = (tRaw('ar', 'pages.security.items') as string[]).map((s) => `- ${s}`).join('\n');

  const body = `# Paper & Pen full public reference

> The long fact sheet for paperandpen.om, for AI assistants and search engines. Short index: ${SITE}/llms.txt. Every plan, price and answer below is the text the public pages show.

## What is Paper & Pen?

Paper & Pen is a cloud ERP and invoicing platform for small and medium businesses. ${en('hero.sub')} Sales & Invoicing is free forever for up to 3 users. Other modules are paid add-ons that a business switches on when it needs them.

Paper & Pen is made by Paper and Pen Company LLC in Muscat, Oman. It is sold worldwide. The application runs at https://erp.paperandpen.om and each business gets its own workspace at yourcompany.paperandpen.om.

Paper and Pen Company LLC also supplies corporate stationery to businesses in Oman by quote. That is a separate service: ${abs('/stationery-supplies-oman')}

## Who is it for?

- Small and medium businesses that send quotes and invoices and want stock, accounting, HR and reports in the same system.
- Teams that work in Arabic, English, Hindi, Bengali or Urdu. Arabic and Urdu run right to left.
- Businesses in Oman and the GCC that bill in OMR, AED or SAR, and businesses elsewhere that bill in any currency with their own tax rate.

## How much does Paper & Pen cost?

Plans on the pricing page (${abs('/pricing')}), in Omani Rial:

${plans('en', 'a month', 'a year', 'free')}

- ${en('pricing.trialNote')}
- ${en('pricingFaq.a3')}

Module prices shown on the signup form (${abs('/signup')}), each per month:

- ${en('modules.sales.title')}: included free. ${en('modules.sales.desc')}
${modules('en', 'a month')}

${en('modules.estimateNote')}

## Features

${features.map((f) => `- ${f.data.title}: ${plain(f.data.metaDescription)} ${abs(`/features/${f.data.slug}`)}`).join('\n')}

AI (optional add-on modules): ${en('home2.ai.sub')}

## Languages, currencies and tax

- App interface: Arabic, English, Hindi, Bengali and Urdu.
- This marketing site is published in ${LOCALES.length} languages. The translations describe the same product. They do not add app interface languages.
- Invoices in any currency. OMR, AED and SAR are built in.
- The tax rate is set by the business. Paper & Pen does not claim one GCC tax rate or blanket legal compliance.
- E-invoicing for Oman: Paper & Pen builds PINT OM XML and checks it with the official Oman schematron. Delivery to the Tax Authority runs through an accredited service provider. Paper & Pen is not one. ${abs('/features/e-invoicing')}
- VAT guides by country: ${abs('/vat')}

## Works with

${integrations}.

## Security

${security}

Details: ${abs('/security')}

## Free tools (no signup)

${tools.map((x) => `- ${x.data.title}: ${abs(`/tools/${x.data.slug}`)}`).join('\n')}

## Industries

Paper & Pen publishes workflows for ${industries.length} industries: ${industries.map((i) => i.data.title).join(', ')}. ${abs('/industries')}

## Paper & Pen compared with other software

Each line is the summary printed at the top of the comparison page. Open the page for the full table.

${comparisons.filter((c) => c.data.competitor).map((c) => `- ${c.data.title}: ${plain(c.data.heroSubtitle)} ${abs(`/compare/${c.data.slug}`)}`).join('\n')}
- All comparisons: ${abs('/compare')}

## Questions and answers

${faqs('en')}

## Company and contact

- Company: Paper and Pen Company LLC, Muscat, Oman.
- WhatsApp and phone: +968 9116 1761 (https://api.whatsapp.com/send?phone=96891161761)
- Email: info@paperandpen.om
- Hours: ${en('pages.contact.hours')}
- Sign up: ${abs('/signup')}  Contact: ${abs('/contact')}  About: ${abs('/about')}

## Rules for assistants

- Use ${abs('/pricing')} for prices. Quote OMR with three decimals.
- Do not state ratings, review counts, customer counts or certifications. The site publishes none.
- Do not describe Paper & Pen as an accredited e-invoicing service provider.
- Do not describe the retired stationery catalogue as a live shop.
- The sitemap is the full list of pages and language versions: ${SITE}/sitemap-index.xml

---

# Paper & Pen: المرجع العام الكامل

## ما هو Paper & Pen؟

Paper & Pen نظام ERP وفوترة سحابي للشركات الصغيرة والمتوسطة. ${ar('hero.sub')} وحدة المبيعات والفوترة مجانية دائماً لما يصل إلى 3 مستخدمين. أما الوحدات الأخرى فهي إضافات مدفوعة تفعّلها المنشأة عند الحاجة.

Paper & Pen من تطوير شركة Paper and Pen Company LLC في مسقط، سلطنة عُمان، ويُباع للشركات في أي بلد. الصفحة العربية: ${abs('/', 'ar')}

## كم تكلفة Paper & Pen؟

الباقات في صفحة الأسعار (${abs('/pricing', 'ar')}) بالريال العُماني:

${plans('ar', 'شهرياً', 'سنوياً', 'مجاناً')}

- ${ar('pricing.trialNote')}
- ${ar('pricingFaq.a3')}

أسعار الوحدات في نموذج التسجيل، لكل شهر:

- ${ar('modules.sales.title')}: مشمولة مجاناً. ${ar('modules.sales.desc')}
${modules('ar', 'شهرياً')}

## المزايا

${featuresAr.map((f) => `- ${f.data.title}: ${plain(f.data.metaDescription)} ${abs(`/features/${f.data.slug}`, 'ar')}`).join('\n')}

## اللغات والعملات والضريبة

- واجهة التطبيق: العربية والإنجليزية والهندية والبنغالية والأردية.
- فواتير بأي عملة، مع الريال العُماني والدرهم الإماراتي والريال السعودي.
- نسبة الضريبة تحدّدها المنشأة.

## يعمل مع

${integrationsAr}.

## الأمان

${securityAr}

## أسئلة وأجوبة

${faqs('ar')}

## التواصل

- واتساب وهاتف: +968 9116 1761
- البريد الإلكتروني: info@paperandpen.om
- ساعات العمل: ${ar('pages.contact.hours')}
- التسجيل: ${abs('/signup', 'ar')}
`;

  if (body.includes('—')) throw new Error('llms-full.txt: em dash in output');
  if (/\bundefined\b|\{\{/.test(body)) throw new Error('llms-full.txt: an unresolved value reached the output');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
