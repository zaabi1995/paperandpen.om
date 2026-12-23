import { useState, useEffect, useRef } from 'react';
import { checkSubdomainAvailability } from '@/lib/api';
import { cleanAddress, isValidAddress } from '@/lib/workspaceAddress';

interface Strings {
  label: string;
  placeholder: string;
  suffix: string;
  checking: string;
  available: string;
  taken: string;
  error: string;
  /* What the box takes: English letters and numbers. */
  rule: string;
  cta: string;
}

interface Props {
  strings: Strings;
  signupBase: string; // localized /signup path
  rtl?: boolean;
}

export default function SubdomainChecker({ strings, signupBase, rtl = false }: Props) {
  const [input, setInput] = useState('');
  const [subdomain, setSubdomain] = useState('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle');
  const [err, setErr] = useState('');
  /* The person typed something, but it gives no usable address: an Arabic name,
     or one or two letters. The box must say why nothing appears in it. */
  const [unusable, setUnusable] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const slug = cleanAddress(input);
    setSubdomain(slug);
    setErr('');
    /* Too short to be an address: nothing to ask yet, and "taken" would be wrong. */
    if (!isValidAddress(slug)) {
      setStatus('idle');
      return;
    }
    setStatus('checking');
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const { available } = await checkSubdomainAvailability(slug);
        setStatus(available ? 'available' : 'taken');
      } catch {
        setStatus('idle');
        setErr(strings.error);
      }
    }, 600);
    return () => clearTimeout(timer.current);
  }, [input]);

  const signupLink = subdomain ? `${signupBase}?subdomain=${subdomain}` : signupBase;

  return (
    <div dir={rtl ? 'rtl' : 'ltr'}>
      {/* VISUALLY HIDDEN, NOT DELETED.
          The fold used to stack two identical typographic registers: the violet
          eyebrow (letterspaced caps) and this label 435px below it (letterspaced
          caps, navy), so the caps treatment stopped meaning anything. The field
          states its own job — the `.paperandpen.om` suffix sits inside it and the
          placeholder is `yourcompany` — so the visible line was redundant as well
          as duplicative, and on a 390px phone it cost 24px of the fold the
          product panel needed. The label element stays in the DOM and the input
          keeps its `aria-label`, so nothing changes for a screen reader. */}
      <label className="sr-only">{strings.label}</label>
      <div
        className={`flex items-stretch rounded-xl border-2 bg-white overflow-hidden transition-colors ${
          status === 'available'
            ? 'border-emerald-400'
            : status === 'taken'
            ? 'border-red-400'
            : 'border-cream-300 focus-within:border-ink-500'
        }`}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => {
            const typed = e.target.value;
            const address = cleanAddress(typed);
            setInput(address);
            setUnusable(typed.trim() !== '' && !isValidAddress(address));
          }}
          placeholder={strings.placeholder}
          /* min-w-0 is load-bearing: a flex item defaults to min-width:auto and
             will not shrink below its placeholder's min-content, so without it
             this input plus the 160px suffix overflowed a 390px phone and the
             field was clipped off the right edge. */
          className="min-w-0 flex-1 px-4 py-3.5 text-ink-500 placeholder-ink-200 text-sm outline-none bg-transparent font-medium"
          maxLength={100}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-label={strings.label}
        />
        {/* Tighter type and padding on a phone so the suffix cannot crowd the
            input out of the row; full size from sm up. */}
        <span className="flex shrink-0 items-center px-3 sm:px-4 bg-cream-100 text-ink-400 text-xs sm:text-sm border-s border-cream-200 select-none font-medium whitespace-nowrap">
          {strings.suffix}
        </span>
      </div>
      <div className="min-h-5 mt-1.5">
        {unusable && <p className="text-xs text-ink-400">{strings.rule}</p>}
        {status === 'checking' && <p className="text-xs text-ink-400">{strings.checking}</p>}
        {status === 'available' && <p className="text-xs text-emerald-600 font-medium">✓ {subdomain}{strings.suffix} {strings.available}</p>}
        {status === 'taken' && <p className="text-xs text-red-500">{subdomain}{strings.suffix} {strings.taken}</p>}
        {err && <p className="text-xs text-red-500">{err}</p>}
      </div>
      <a
        href={signupLink}
        className="mt-3 inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-ink-500 text-cream-50 font-semibold rounded-xl hover:bg-ink-700 transition-colors min-h-[44px] w-full sm:w-auto"
      >
        {strings.cta}
        <svg className="w-4 h-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7l7 7-7 7" />
        </svg>
      </a>
    </div>
  );
}
