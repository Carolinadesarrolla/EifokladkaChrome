import React, { useEffect, useState } from 'react';
import {
  Bird,
  Building2,
  CloudLightning,
  CloudRain,
  Flame,
  Pause,
  Play,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from 'lucide-react';
import {
  AmbientSoundId,
  AmbientSoundsConfig,
  AppLanguage,
  NumberFormatId,
  WidgetInstance,
} from '../../../types/app';
import { getFeatureCopy } from '../../../i18n/features';
import { ALL_AMBIENT_SOUNDS, ambientAudioEngine } from '../../../utils/ambientAudio';
import { formatNum } from '../../../utils/numberFormat';

interface AmbientSoundsWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onUpdateConfig: (patch: Partial<AmbientSoundsConfig>) => void;
}

const SOUND_ICONS: Record<AmbientSoundId, React.ReactNode> = {
  rain: <CloudRain className="w-3.5 h-3.5" />,
  thunder: <CloudLightning className="w-3.5 h-3.5" />,
  birds: <Bird className="w-3.5 h-3.5" />,
  kitchen: <UtensilsCrossed className="w-3.5 h-3.5" />,
  city: <Building2 className="w-3.5 h-3.5" />,
  fireplace: <Flame className="w-3.5 h-3.5" />,
  ocean: <Waves className="w-3.5 h-3.5" />,
  wind: <Wind className="w-3.5 h-3.5" />,
};

interface SoundPresetDef {
  id: 'cozyRain' | 'morningForest' | 'cityCafe' | 'oceanNight';
  sounds: AmbientSoundId[];
  volumes: Partial<Record<AmbientSoundId, number>>;
}

const AMBIENT_PRESETS: SoundPresetDef[] = [
  {
    id: 'cozyRain',
    sounds: ['rain', 'fireplace', 'thunder'],
    volumes: { rain: 72, fireplace: 58, thunder: 32 },
  },
  {
    id: 'morningForest',
    sounds: ['birds', 'wind'],
    volumes: { birds: 68, wind: 42 },
  },
  {
    id: 'cityCafe',
    sounds: ['kitchen', 'city', 'rain'],
    volumes: { kitchen: 64, city: 38, rain: 44 },
  },
  {
    id: 'oceanNight',
    sounds: ['ocean', 'wind'],
    volumes: { ocean: 76, wind: 35 },
  },
];

export const AmbientSoundsWidget: React.FC<AmbientSoundsWidgetProps> = React.memo(
  ({ instance, appLanguage, numberFormat, onUpdateConfig }) => {
    const cfg = instance.config as AmbientSoundsConfig;
    const lang: AppLanguage =
      instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage) || appLanguage;
    const fc = getFeatureCopy(lang).ambientSounds;

    const [playing, setPlaying] = useState(false);

    const activeSounds = Array.isArray(cfg.activeSounds) ? cfg.activeSounds : [];
    const visibleSounds =
      Array.isArray(cfg.visibleSounds) && cfg.visibleSounds.length > 0
        ? cfg.visibleSounds
        : ALL_AMBIENT_SOUNDS;
    const masterVolume = typeof cfg.masterVolume === 'number' ? cfg.masterVolume : 65;
    const volumes = cfg.volumes || {
      rain: 70,
      thunder: 45,
      birds: 55,
      kitchen: 55,
      city: 50,
      fireplace: 65,
      ocean: 65,
      wind: 50,
    };

    useEffect(() => {
      ambientAudioEngine.sync(playing, masterVolume, activeSounds, volumes);
    }, [playing, masterVolume, activeSounds, volumes]);

    // Stop cleanly when widget unmounts
    useEffect(() => {
      return () => {
        ambientAudioEngine.stopAll();
      };
    }, []);

    const accent = cfg.accentColor || '#438F91';
    const textColor = cfg.textColor || '#ffffff';
    const showTitle = cfg.showTitle !== false;
    const showPresets = cfg.showPresets !== false;
    const compact = Boolean(cfg.compactMode);

    const toggleMasterPlay = () => {
      if (!playing) {
        if (activeSounds.length === 0) {
          const fallback = visibleSounds[0] || 'rain';
          onUpdateConfig({ activeSounds: [fallback] });
        }
        setPlaying(true);
      } else {
        setPlaying(false);
      }
    };

    const toggleSound = (id: AmbientSoundId) => {
      const exists = activeSounds.includes(id);
      const next = exists ? activeSounds.filter((s) => s !== id) : [...activeSounds, id];
      onUpdateConfig({ activeSounds: next });
      if (!exists && !playing) {
        setPlaying(true);
      } else if (next.length === 0) {
        setPlaying(false);
      }
    };

    const updateSoundVolume = (id: AmbientSoundId, value: number) => {
      onUpdateConfig({
        volumes: {
          ...volumes,
          [id]: Math.max(0, Math.min(100, Math.round(value))),
        },
      });
    };

    const applyPreset = (preset: SoundPresetDef) => {
      const mergedVolumes = { ...volumes, ...preset.volumes };
      const ensureVisible = Array.from(new Set([...visibleSounds, ...preset.sounds]));
      onUpdateConfig({
        activeSounds: preset.sounds,
        volumes: mergedVolumes,
        visibleSounds: ensureVisible,
      });
      setPlaying(true);
    };

    return (
      <div
        className="w-full h-full flex flex-col gap-2.5 select-none overflow-hidden"
        style={{ color: textColor }}
      >
        {/* Top bar: Title + Master Play + Master Volume */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={toggleMasterPlay}
              title={playing ? fc.pause : fc.play}
              aria-label={playing ? fc.pause : fc.play}
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: playing ? accent : 'rgba(255,255,255,0.12)',
                color: playing ? '#0b1015' : textColor,
              }}
            >
              {playing ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
            </button>
            <div className="min-w-0">
              {showTitle && (
                <div className="text-[0.88em] font-semibold leading-tight truncate">
                  {cfg.title || fc.defaultTitle}
                </div>
              )}
              <div className="text-[0.68em] opacity-70 leading-tight truncate">
                {playing && activeSounds.length > 0
                  ? `${formatNum(activeSounds.length, 0, lang, numberFormat)} ${fc.activeCount}`
                  : fc.pausedHint}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onUpdateConfig({ masterVolume: masterVolume > 0 ? 0 : 65 })}
              className="opacity-75 hover:opacity-100 cursor-pointer"
              aria-label={fc.masterVolume}
            >
              {masterVolume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={masterVolume}
              onChange={(e) => onUpdateConfig({ masterVolume: Number(e.target.value) })}
              aria-label={fc.masterVolume}
              className="w-16 h-1 rounded-full cursor-pointer accent-current"
              style={{ accentColor: accent }}
            />
          </div>
        </div>

        {/* Quick Mood Presets */}
        {showPresets && !compact && (
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            {AMBIENT_PRESETS.map((p) => {
              const isMatch =
                playing &&
                p.sounds.length === activeSounds.length &&
                p.sounds.every((s) => activeSounds.includes(s));
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="px-2 py-0.5 rounded-full text-[0.66em] font-medium transition-colors cursor-pointer border"
                  style={{
                    backgroundColor: isMatch ? `${accent}33` : 'rgba(255,255,255,0.07)',
                    borderColor: isMatch ? accent : 'rgba(255,255,255,0.12)',
                    color: textColor,
                  }}
                >
                  {fc.presets[p.id]}
                </button>
              );
            })}
          </div>
        )}

        {/* Sound Channels Grid */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto eifokladka-scroll grid gap-1.5 pr-0.5 ${
            compact ? 'grid-cols-2' : 'grid-cols-2'
          }`}
        >
          {visibleSounds.map((id) => {
            const isOn = activeSounds.includes(id);
            const vol = volumes[id] ?? 60;
            return (
              <div
                key={id}
                className="rounded-xl px-2.5 py-2 flex flex-col justify-between gap-1.5 border transition-colors"
                style={{
                  backgroundColor: isOn ? `${accent}24` : 'rgba(255,255,255,0.06)',
                  borderColor: isOn ? `${accent}88` : 'rgba(255,255,255,0.10)',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleSound(id)}
                  className="flex items-center justify-between gap-1.5 text-left w-full cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="shrink-0"
                      style={{ color: isOn ? accent : textColor, opacity: isOn ? 1 : 0.7 }}
                    >
                      {SOUND_ICONS[id]}
                    </span>
                    <span className="text-[0.74em] font-medium truncate">
                      {fc.sounds[id]}
                    </span>
                  </span>
                  <span className="text-[0.65em] opacity-65 tabular-nums shrink-0">
                    {formatNum(vol, 0, lang, numberFormat)}%
                  </span>
                </button>
                {!compact && (
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={vol}
                    onChange={(e) => {
                      updateSoundVolume(id, Number(e.target.value));
                      if (!isOn) {
                        onUpdateConfig({ activeSounds: [...activeSounds, id] });
                        if (!playing) setPlaying(true);
                      }
                    }}
                    aria-label={fc.sounds[id]}
                    className="w-full h-1 rounded-full cursor-pointer"
                    style={{ accentColor: accent, opacity: isOn ? 1 : 0.45 }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
AmbientSoundsWidget.displayName = 'AmbientSoundsWidget';
