import React, { useCallback, useMemo, useState } from 'react';
import { Check, Copy, Delete } from 'lucide-react';
import {
  AppLanguage,
  CalculatorConfig,
  NumberFormatId,
  WidgetInstance,
} from '../../../types/app';
import { getFeatureCopy } from '../../../i18n/features';
import {
  formatFixedString,
  formatNumCompact,
  getNumberSeparators,
} from '../../../utils/numberFormat';

interface CalculatorWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
}

type Op = '+' | '-' | '*' | '/';

const OP_SYMBOL: Record<Op, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

function compute(a: number, b: number, op: Op): number | null {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '*':
      return a * b;
    case '/':
      return b === 0 ? null : a / b;
  }
}

function formatCanonicalNumber(n: number, maxDecimals: number): string {
  if (!Number.isFinite(n)) return 'ERR';
  // Guard against floating-point dust like 0.1 + 0.2 = 0.30000000000000004
  const rounded = Number(n.toPrecision(12));
  if (Math.abs(rounded) < 1e-12) return '0';
  const fixed = rounded.toFixed(Math.min(10, Math.max(2, maxDecimals)));
  const stripped = fixed.replace(/\.?0+$/, '');
  return stripped === '-0' ? '0' : stripped;
}

export const CalculatorWidget: React.FC<CalculatorWidgetProps> = React.memo(
  ({ instance, appLanguage, numberFormat }) => {
    const cfg = instance.config as CalculatorConfig;
    const lang: AppLanguage =
      instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage) || appLanguage;
    const fc = getFeatureCopy(lang).calculator;

    const seps = useMemo(
      () => getNumberSeparators(lang, numberFormat),
      [lang, numberFormat]
    );
    const maxDecimals = Math.max(2, Math.min(10, cfg.maxDecimals ?? 8));

    const [entry, setEntry] = useState<string>('0');
    const [stored, setStored] = useState<number | null>(null);
    const [pendingOp, setPendingOp] = useState<Op | null>(null);
    const [freshEntry, setFreshEntry] = useState<boolean>(false);
    const [error, setError] = useState<boolean>(false);
    const [copied, setCopied] = useState<boolean>(false);

    const clearAll = useCallback(() => {
      setEntry('0');
      setStored(null);
      setPendingOp(null);
      setFreshEntry(false);
      setError(false);
    }, []);

    const clearEntry = useCallback(() => {
      setEntry('0');
      setFreshEntry(false);
      setError(false);
    }, []);

    const inputDigit = useCallback(
      (d: string) => {
        if (error) {
          setEntry(d);
          setStored(null);
          setPendingOp(null);
          setFreshEntry(false);
          setError(false);
          return;
        }
        if (freshEntry) {
          setEntry(d);
          setFreshEntry(false);
          return;
        }
        setEntry((prev) => {
          if (prev.replace('-', '').replace('.', '').length >= 14) return prev;
          if (prev === '0') return d;
          if (prev === '-0') return `-${d}`;
          return prev + d;
        });
      },
      [error, freshEntry]
    );

    const inputDecimal = useCallback(() => {
      if (error) {
        setEntry('0.');
        setStored(null);
        setPendingOp(null);
        setFreshEntry(false);
        setError(false);
        return;
      }
      if (freshEntry) {
        setEntry('0.');
        setFreshEntry(false);
        return;
      }
      setEntry((prev) => (prev.includes('.') ? prev : `${prev}.`));
    }, [error, freshEntry]);

    const backspace = useCallback(() => {
      if (error) {
        clearAll();
        return;
      }
      if (freshEntry) return;
      setEntry((prev) => {
        if (prev.length <= 1 || (prev.length === 2 && prev.startsWith('-'))) return '0';
        const next = prev.slice(0, -1);
        return next === '-' ? '0' : next;
      });
    }, [error, freshEntry, clearAll]);

    const toggleSign = useCallback(() => {
      if (error) return;
      setEntry((prev) => {
        if (prev === '0') return '0';
        return prev.startsWith('-') ? prev.slice(1) : `-${prev}`;
      });
    }, [error]);

    const applyPercent = useCallback(() => {
      if (error) return;
      const val = Number(entry);
      if (!Number.isFinite(val)) return;
      const next =
        stored !== null && (pendingOp === '+' || pendingOp === '-')
          ? (stored * val) / 100
          : val / 100;
      const formatted = formatCanonicalNumber(next, maxDecimals);
      if (formatted === 'ERR') {
        setError(true);
      } else {
        setEntry(formatted);
        setFreshEntry(false);
      }
    }, [error, entry, stored, pendingOp, maxDecimals]);

    const chooseOp = useCallback(
      (op: Op) => {
        if (error) return;
        const currentVal = Number(entry);
        if (!Number.isFinite(currentVal)) return;

        if (stored !== null && pendingOp && !freshEntry) {
          const res = compute(stored, currentVal, pendingOp);
          if (res === null || !Number.isFinite(res)) {
            setError(true);
            setStored(null);
            setPendingOp(null);
            return;
          }
          const canonical = formatCanonicalNumber(res, maxDecimals);
          setEntry(canonical);
          setStored(Number(canonical));
        } else {
          setStored(currentVal);
        }
        setPendingOp(op);
        setFreshEntry(true);
      },
      [error, entry, stored, pendingOp, freshEntry, maxDecimals]
    );

    const evaluate = useCallback(() => {
      if (error || stored === null || !pendingOp) return;
      const currentVal = Number(entry);
      if (!Number.isFinite(currentVal)) return;
      const res = compute(stored, currentVal, pendingOp);
      if (res === null || !Number.isFinite(res)) {
        setError(true);
        setStored(null);
        setPendingOp(null);
        return;
      }
      const canonical = formatCanonicalNumber(res, maxDecimals);
      setEntry(canonical);
      setStored(null);
      setPendingOp(null);
      setFreshEntry(true);
    }, [error, stored, pendingOp, entry, maxDecimals]);

    // Format current entry while preserving trailing decimal point / trailing fractional zeros while typing
    const formattedDisplay = useMemo(() => {
      if (error) return fc.error;
      const hasTrailingDot = entry.endsWith('.');
      const dotIndex = entry.indexOf('.');
      if (dotIndex !== -1) {
        const intPart = entry.slice(0, dotIndex);
        const fracPart = entry.slice(dotIndex + 1);
        const formattedInt = formatFixedString(intPart || '0', lang, numberFormat);
        return hasTrailingDot
          ? `${formattedInt}${seps.decimal}`
          : `${formattedInt}${seps.decimal}${fracPart}`;
      }
      return formatFixedString(entry, lang, numberFormat);
    }, [error, entry, lang, numberFormat, seps.decimal, fc.error]);

    const expressionText = useMemo(() => {
      if (stored === null || !pendingOp) return '';
      return `${formatNumCompact(stored, maxDecimals, lang, numberFormat)} ${OP_SYMBOL[pendingOp]}`;
    }, [stored, pendingOp, maxDecimals, lang, numberFormat]);

    const handleCopy = () => {
      if (error || typeof navigator === 'undefined' || !navigator.clipboard) return;
      navigator.clipboard
        .writeText(formattedDisplay)
        .then(() => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1400);
        })
        .catch(() => {});
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      const k = e.key;
      if (k >= '0' && k <= '9') {
        e.preventDefault();
        inputDigit(k);
      } else if (k === '.' || k === ',') {
        e.preventDefault();
        inputDecimal();
      } else if (k === '+' || k === '-' || k === '*' || k === '/') {
        e.preventDefault();
        chooseOp(k);
      } else if (k === 'Enter' || k === '=') {
        e.preventDefault();
        evaluate();
      } else if (k === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (k === 'Escape' || k === 'Delete') {
        e.preventDefault();
        clearAll();
      } else if (k === '%') {
        e.preventDefault();
        applyPercent();
      }
    };

    const accent = cfg.accentColor || '#D58A78';
    const textColor = cfg.textColor || '#ffffff';
    const showTitle = cfg.showTitle === true;
    const showExpression = cfg.showExpression !== false;
    const showCopyButton = cfg.showCopyButton !== false;
    const compact = Boolean(cfg.compactMode);

    const btnBase =
      'rounded-xl flex items-center justify-center font-medium transition-all active:scale-95 cursor-pointer select-none border';

    return (
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="w-full h-full flex flex-col gap-2 select-none outline-none focus-visible:ring-1 focus-visible:ring-white/30 rounded-xl"
        style={{ color: textColor }}
        aria-label={cfg.title || fc.defaultTitle}
      >
        {showTitle && (
          <div className="text-[0.75em] font-semibold opacity-80 tracking-wide truncate shrink-0">
            {cfg.title || fc.defaultTitle}
          </div>
        )}

        {/* Display readout */}
        <div
          className="rounded-xl px-3 py-2 flex flex-col items-end justify-center shrink-0 border relative"
          style={{
            backgroundColor: 'rgba(0,0,0,0.22)',
            borderColor: 'rgba(255,255,255,0.10)',
          }}
        >
          {showCopyButton && !error && (
            <button
              type="button"
              onClick={handleCopy}
              title={copied ? fc.copied : fc.copyResult}
              aria-label={copied ? fc.copied : fc.copyResult}
              className="absolute top-1.5 left-1.5 p-1 rounded-md opacity-55 hover:opacity-100 hover:bg-white/10 transition-opacity cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3" style={{ color: accent }} /> : <Copy className="w-3 h-3" />}
            </button>
          )}
          {showExpression && (
            <div className="text-[0.68em] opacity-60 min-h-[1.15em] leading-tight truncate max-w-full pl-5">
              {expressionText}
            </div>
          )}
          <div
            className={`font-semibold tracking-tight leading-tight truncate max-w-full ${
              formattedDisplay.length > 13
                ? 'text-[1.1em]'
                : formattedDisplay.length > 9
                ? 'text-[1.35em]'
                : 'text-[1.65em]'
            }`}
          >
            {formattedDisplay}
          </div>
        </div>

        {/* Keypad 4x5 */}
        <div className={`flex-1 min-h-0 grid grid-cols-4 ${compact ? 'gap-1' : 'gap-1.5'}`}>
          <button
            type="button"
            onClick={entry !== '0' && !freshEntry ? clearEntry : clearAll}
            className={`${btnBase} text-[0.82em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.11)',
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          >
            {entry !== '0' && !freshEntry ? 'CE' : 'C'}
          </button>
          <button
            type="button"
            onClick={toggleSign}
            className={`${btnBase} text-[0.86em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.11)',
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          >
            ±
          </button>
          <button
            type="button"
            onClick={applyPercent}
            className={`${btnBase} text-[0.86em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.11)',
              borderColor: 'rgba(255,255,255,0.10)',
            }}
          >
            %
          </button>
          <button
            type="button"
            onClick={() => chooseOp('/')}
            className={`${btnBase} text-[1em]`}
            style={{
              backgroundColor: pendingOp === '/' ? accent : `${accent}2b`,
              borderColor: `${accent}66`,
              color: pendingOp === '/' ? '#0b1015' : textColor,
            }}
          >
            ÷
          </button>

          {(['7', '8', '9'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => inputDigit(d)}
              className={`${btnBase} text-[0.95em]`}
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderColor: 'rgba(255,255,255,0.09)',
              }}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => chooseOp('*')}
            className={`${btnBase} text-[1em]`}
            style={{
              backgroundColor: pendingOp === '*' ? accent : `${accent}2b`,
              borderColor: `${accent}66`,
              color: pendingOp === '*' ? '#0b1015' : textColor,
            }}
          >
            ×
          </button>

          {(['4', '5', '6'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => inputDigit(d)}
              className={`${btnBase} text-[0.95em]`}
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderColor: 'rgba(255,255,255,0.09)',
              }}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => chooseOp('-')}
            className={`${btnBase} text-[1em]`}
            style={{
              backgroundColor: pendingOp === '-' ? accent : `${accent}2b`,
              borderColor: `${accent}66`,
              color: pendingOp === '-' ? '#0b1015' : textColor,
            }}
          >
            −
          </button>

          {(['1', '2', '3'] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => inputDigit(d)}
              className={`${btnBase} text-[0.95em]`}
              style={{
                backgroundColor: 'rgba(255,255,255,0.06)',
                borderColor: 'rgba(255,255,255,0.09)',
              }}
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => chooseOp('+')}
            className={`${btnBase} text-[1em]`}
            style={{
              backgroundColor: pendingOp === '+' ? accent : `${accent}2b`,
              borderColor: `${accent}66`,
              color: pendingOp === '+' ? '#0b1015' : textColor,
            }}
          >
            +
          </button>

          <button
            type="button"
            onClick={backspace}
            title={fc.backspace}
            aria-label={fc.backspace}
            className={`${btnBase} text-[0.85em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderColor: 'rgba(255,255,255,0.09)',
            }}
          >
            <Delete className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => inputDigit('0')}
            className={`${btnBase} text-[0.95em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderColor: 'rgba(255,255,255,0.09)',
            }}
          >
            0
          </button>
          <button
            type="button"
            onClick={inputDecimal}
            className={`${btnBase} text-[1.05em]`}
            style={{
              backgroundColor: 'rgba(255,255,255,0.06)',
              borderColor: 'rgba(255,255,255,0.09)',
            }}
          >
            {seps.decimal}
          </button>
          <button
            type="button"
            onClick={evaluate}
            className={`${btnBase} text-[1.05em] font-bold`}
            style={{
              backgroundColor: accent,
              borderColor: accent,
              color: '#0b1015',
            }}
          >
            =
          </button>
        </div>
      </div>
    );
  }
);
CalculatorWidget.displayName = 'CalculatorWidget';
