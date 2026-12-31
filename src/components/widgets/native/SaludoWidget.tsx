import React, { useEffect, useRef, useState } from 'react';
import { SaludoConfig, SaludoLanguage, WidgetInstance } from '../../../types/app';
import { getTimeSlot, pickGreeting, TimeSlot } from '../../../data/greetings';
import { useSharedMinute } from '../shared/WidgetEngine';

interface SaludoWidgetProps {
  instance: WidgetInstance;
}

export const SaludoWidget: React.FC<SaludoWidgetProps> = React.memo(({ instance }) => {
  const cfg = instance.config as SaludoConfig;
  const lang = instance.language as SaludoLanguage;
  const currentSlotRef = useRef<TimeSlot>(getTimeSlot(new Date().getHours()));
  const lastShuffleAtRef = useRef<number>(Date.now());
  const mixKey = (cfg.mixLanguages || []).join(',');
  const customKey = (cfg.customPhrases || []).join('\n');
  const entriesKey = (cfg.customEntries || []).map((e) => `${e.id}:${e.slot}:${e.text}`).join('|');
  const disabledKey = (cfg.disabledDefaults || []).join('|');
  const weight = instance.surface.elementWeights?.greeting ?? instance.surface.fontWeight ?? 700;

  const getNext = (slot: TimeSlot) =>
    pickGreeting(slot, lang, cfg.allowEmoji ?? true, {
      mixLanguages: cfg.mixLanguages,
      customPhrases: cfg.customPhrases,
      customEntries: cfg.customEntries,
      disabledDefaults: cfg.disabledDefaults,
      customMode: cfg.customMode,
    });

  const [text, setText] = useState<string>(() => getNext(currentSlotRef.current));

  // Re-roll on config change or manual Settings shuffleNonce bump
  useEffect(() => {
    const slot = getTimeSlot(new Date().getHours());
    currentSlotRef.current = slot;
    lastShuffleAtRef.current = Date.now();
    setText(getNext(slot));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, cfg.allowEmoji, mixKey, customKey, entriesKey, disabledKey, cfg.customMode, cfg.shuffleNonce]);

  // Single shared 1-minute scheduler callback handles BOTH time-slot transitions & auto-shuffle
  // and pauses automatically when the tab is hidden!
  useSharedMinute((nowMs) => {
    const slot = getTimeSlot(new Date(nowMs).getHours());
    const autoShuffleMs = Math.max(0, Number(cfg.autoShuffleMinutes || 0)) * 60_000;
    const slotChanged = slot !== currentSlotRef.current;
    const shuffleDue = autoShuffleMs > 0 && nowMs - lastShuffleAtRef.current >= autoShuffleMs;

    if (slotChanged || shuffleDue) {
      currentSlotRef.current = slot;
      lastShuffleAtRef.current = nowMs;
      setText(getNext(slot));
    }
  }, true);

  const textAlign = cfg.textAlign || 'center';
  const alignClass =
    textAlign === 'left'
      ? 'text-left justify-start'
      : textAlign === 'right'
        ? 'text-right justify-end'
        : 'text-center justify-center';
  const letterSpacing = `${((cfg.letterSpacing ?? 0) / 100).toFixed(3)}em`;

  return (
    <div className={`w-full flex items-center select-none px-2 ${alignClass}`}>
      <div
        className="font-widget text-[2.05em] leading-tight break-words w-full"
        style={{
          color: cfg.color || '#FFFFFF',
          fontWeight: weight,
          textTransform: cfg.textTransform || 'none',
          letterSpacing,
          textAlign,
        }}
      >
        {text}
      </div>
    </div>
  );
});
SaludoWidget.displayName = 'SaludoWidget';
