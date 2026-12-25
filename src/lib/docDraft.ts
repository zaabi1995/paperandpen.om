/**
 * The draft of a free document tool (PP6): kept while this tab is open, so a
 * reload loses nothing, a quotation can become an invoice, and the sign-up form
 * knows the company name. sessionStorage on purpose: the tool pages promise
 * that the information is gone once the tab is closed. Nothing is sent to us.
 */
const KEY = 'pnp_doc_draft';

export interface DocDraft {
  type: string;
  company: string;
  client: string;
  docNo: string;
  date: string;
  notes: string;
  paidBy: string;
  currency: string;
  vatEnabled: boolean;
  vatRate: number;
  lines: { desc: string; qty: number; rate: number }[];
}

/** The kept draft for this kind of document, or {} when there is none. */
export function readDraft(type: string): Partial<DocDraft> {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY) || '{}');
    if (draft.type === type) return draft;
    // Another kind of document: same people and lines, but its own number, tax switch and payment.
    const { company, client, currency, vatRate, lines } = draft;
    return { company, client, currency, vatRate, lines };
  } catch {
    return {};
  }
}

export function keepDraft(draft: DocDraft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch { /* storage is blocked: the tool works without a draft */ }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch { /* storage is blocked: nothing was kept */ }
}
