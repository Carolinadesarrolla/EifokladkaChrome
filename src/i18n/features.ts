import { AppLanguage, OnboardingPresetId } from '../types/app';
import { EXTRA_FEATURE_COPY, ExtraFeatureCopy } from './featuresExtra';

export interface FeatureCopy {
  theme: {
    label: string;
    hint: string;
    dark: string;
    light: string;
  };
  editShortcut: {
    toggleLabel: string;
    toggleHint: string;
    tooltip: string;
  };
  defaultFontMix: {
    summary: string;
    cyrillicPart: string;
    numbersPart: string;
    restPart: string;
  };
  fontMixGuide: {
    howTitle: string;
    howBody: string;
    unicodeTitle: string;
    unicodeBody: string;
    exampleLabel: string;
    exampleText: string;
    layerOrderHint: string;
  };
  bgSections: {
    source: string;
    rotation: string;
    transitions: string;
    appearance: string;
  };
  generalSections: {
    appearance: string;
    layouts: string;
    canvas: string;
    advanced: string;
  };
  inspectorSections: {
    main: string;
    display: string;
    colors: string;
    behavior: string;
    surface: string;
    typography: string;
    position: string;
  };
  saludoMix: {
    title: string;
    hint: string;
    selectAll: string;
    selectedCount: (n: number) => string;
  };
  onboardingPresets: {
    stepLabel: string;
    title: string;
    subtitle: string;
    customizeNote: string;
    presets: Record<
      OnboardingPresetId,
      {
        name: string;
        tagline: string;
        summary: string;
      }
    >;
  };
  permissions: {
    guideTitle: string;
    guideSubtitle: string;
    webPreviewNote: string;
    missingBannerTitle: string;
    grantNowBtn: string;
    grantedBadge: string;
    notGrantedBadge: string;
    deniedToast: string;
    grantedToast: string;
    items: {
      picsum: { name: string; scope: string; desc: string };
      unsplash: { name: string; scope: string; desc: string };
      topSites: { name: string; scope: string; desc: string };
      search: { name: string; scope: string; desc: string };
    };
  };
  layoutsManager: {
    title: string;
    subtitle: string;
    efficiencyNote: string;
    autoSwitchLabel: string;
    autoSwitchHint: string;
    saveNewBtn: string;
    newNamePlaceholder: string;
    defaultPrimaryName: string;
    activeLabel: string;
    switchBtn: string;
    renameBtn: string;
    duplicateBtn: string;
    deleteBtn: string;
    scheduleToggle: string;
    fromLabel: string;
    toLabel: string;
    widgetsCount: (n: number) => string;
    switchedToast: string;
    createdToast: string;
    deletedToast: string;
    emptyState: string;
  };
  pomodoro: {
    work: string;
    shortBreak: string;
    longBreak: string;
    start: string;
    pause: string;
    reset: string;
    skip: string;
    sessions: string;
    focusMin: string;
    breaks: string;
    resetStats: string;
    workMinutes: string;
    shortBreakMinutes: string;
    longBreakMinutes: string;
    cyclesBeforeLong: string;
    autoStartBreak: string;
    autoStartWork: string;
    soundAlert: string;
    showStats: string;
    breakColor: string;
    cycleLabel: (current: number, total: number) => string;
  };
  timer: {
    countdown: string;
    stopwatch: string;
    start: string;
    pause: string;
    reset: string;
    lap: string;
    clearLaps: string;
    alarmRinging: string;
    dismissAlarm: string;
    testAlarm: string;
    defaultDuration: string;
    hours: string;
    minutes: string;
    seconds: string;
    alarmEnabled: string;
    alarmRepeat: string;
    showLaps: string;
    modeLabel: string;
    lapsTitle: string;
  };
  todo: {
    placeholder: string;
    addBtn: string;
    emptyPromptTitle: string;
    emptyPromptHint: string;
    completedCount: (done: number, total: number) => string;
    clearCompleted: string;
    hideCompleted: string;
    showProgress: string;
    itemsTitle: string;
    removeItem: string;
  };
  water: {
    glassesUnit: string;
    addGlass: string;
    removeGlass: string;
    resetToday: string;
    goalReached: string;
    dailyGoal: string;
    glassSizeMl: string;
    showMl: string;
    todayLabel: string;
  };
}

export const FEATURE_COPY: Record<AppLanguage, FeatureCopy> = {
  es: {
    theme: {
      label: 'Tema del panel de ajustes',
      hint: 'Cambia entre aspecto oscuro y claro para los ajustes y la pantalla inicial.',
      dark: 'Oscuro',
      light: 'Claro',
    },
    editShortcut: {
      toggleLabel: 'Atajo de modo edición al pasar el cursor',
      toggleHint: 'Muestra un botón rápido para editar widgets junto al engranaje en la esquina inferior derecha solo al pasar el cursor.',
      tooltip: 'Editar diseño',
    },
    defaultFontMix: {
      summary: 'Mezcla automática: Comfortaa para cirílico, Kalam para números y algunos símbolos, y Montserrat Alternates para todo lo demás.',
      cyrillicPart: 'Comfortaa → Cirílico (А–Я)',
      numbersPart: 'Kalam → Números y signos (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Todo lo demás',
    },
    fontMixGuide: {
      howTitle: '¿Cómo funcionan las mezclas de fuentes?',
      howBody: 'Una mezcla combina varias tipografías en un mismo texto según el tipo de carácter. Por ejemplo, puedes usar una fuente manuscrita solo para los números y otra más geométrica para las letras.',
      unicodeTitle: '¿Qué son los códigos Unicode?',
      unicodeBody: 'Cada carácter del mundo tiene un código numérico estándar (Unicode). Al indicar un rango como U+0030-0039, le dices al navegador que use esa fuente únicamente para esos caracteres concretos (en ese caso, del 0 al 9).',
      exampleLabel: 'Cómo se aplica la mezcla por defecto:',
      exampleText: 'Comfortaa para cirílico, Kalam para números y algunos símbolos (0–9 , . % :), y Montserrat Alternates para todo lo demás.',
      layerOrderHint: 'Las capas se evalúan de arriba hacia abajo; la última capa sin rango actúa como fuente base para el resto de caracteres.',
    },
    bgSections: {
      source: 'Origen y foto',
      rotation: 'Rotación y caché',
      transitions: 'Animaciones',
      appearance: 'Créditos y ajustes',
    },
    generalSections: {
      appearance: 'Idioma, tema y tipografía',
      layouts: 'Disposiciones guardadas',
      canvas: 'Cuadrícula e icono de ajustes',
      advanced: 'Fuentes propias y CSS',
    },
    inspectorSections: {
      main: 'Contenido principal',
      display: 'Elementos visibles',
      colors: 'Colores',
      behavior: 'Comportamiento',
      surface: 'Fondo y tarjeta',
      typography: 'Tipografía y pesos',
      position: 'Posición y tamaño',
    },
    saludoMix: {
      title: 'Mezcla de idiomas personalizada',
      hint: 'Activa cualquier combinación de idiomas. El saludo elegirá aleatoriamente entre los idiomas marcados.',
      selectAll: 'Todos',
      selectedCount: (n) => `${n} idioma${n === 1 ? '' : 's'} activo${n === 1 ? '' : 's'}`,
    },
    onboardingPresets: {
      stepLabel: 'Disposición',
      title: 'Elige una disposición inicial',
      subtitle: 'Puedes empezar con una de estas tres composiciones listas para usar y ajustarla cuando quieras.',
      customizeNote: 'En el siguiente paso podrás añadir o quitar widgets si lo deseas.',
      presets: {
        minimal: {
          name: 'Minimalista',
          tagline: 'Limpia y serena',
          summary: 'Reloj y barra de búsqueda centrados, con el saludo centrado abajo.',
        },
        professional: {
          name: 'Profesional',
          tagline: 'Enfoque y productividad',
          summary: 'Reloj, búsqueda y enlaces rápidos centrados, con notas abajo a la izquierda.',
        },
        horizon: {
          name: 'Horizonte',
          tagline: 'Panel completo equilibrado',
          summary: 'Reloj, búsqueda y enlaces centrados; saludo, edad, notas, viaje y latidos alineados abajo.',
        },
      },
    },
    permissions: {
      guideTitle: 'Permisos opcionales de Firefox',
      guideSubtitle: 'Eifokladka solo pide un permiso cuando decides usar la función que lo necesita. Puedes concederlos o revocarlos aquí en cualquier momento.',
      webPreviewNote: 'En la vista previa web los permisos se muestran como referencia; en Firefox se solicitan de forma nativa al activar cada función.',
      missingBannerTitle: 'Esta función requiere permiso de Firefox para conectarse.',
      grantNowBtn: 'Conceder permiso',
      grantedBadge: 'Concedido',
      notGrantedBadge: 'Sin conceder',
      deniedToast: 'Permiso no concedido. Puedes activarlo cuando quieras.',
      grantedToast: 'Permiso concedido correctamente.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Necesario para descargar fotografías aleatorias o por semilla desde Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Necesario para consultar fotos por tema o colección usando tu clave de Unsplash.',
        },
        topSites: {
          name: 'Sitios más visitados',
          scope: 'topSites',
          desc: 'Permite leer tus sitios frecuentes de Firefox en el widget de sitios más visitados.',
        },
        search: {
          name: 'Buscadores nativos de Firefox',
          scope: 'search',
          desc: 'Permite listar y usar los motores de búsqueda instalados en Firefox.',
        },
      },
    },
    layoutsManager: {
      title: 'Disposiciones guardadas',
      subtitle: 'Guarda varios diseños distintos y cámbialos manualmente o según la hora del día.',
      efficiencyNote: 'Solo se renderiza la disposición activa; las demás no consumen recursos en segundo plano.',
      autoSwitchLabel: 'Cambiar automáticamente según la hora del día',
      autoSwitchHint: 'Comprueba cada minuto si alguna disposición tiene un horario activo.',
      saveNewBtn: 'Guardar diseño actual',
      newNamePlaceholder: 'Ej.: Trabajo, Noche, Estudio…',
      defaultPrimaryName: 'Principal',
      activeLabel: 'Activa',
      switchBtn: 'Usar',
      renameBtn: 'Renombrar',
      duplicateBtn: 'Duplicar',
      deleteBtn: 'Eliminar',
      scheduleToggle: 'Horario automático',
      fromLabel: 'Desde',
      toLabel: 'Hasta',
      widgetsCount: (n) => `${n} widget${n === 1 ? '' : 's'}`,
      switchedToast: 'Disposición activada',
      createdToast: 'Disposición guardada',
      deletedToast: 'Disposición eliminada',
      emptyState: 'Guarda tu disposición actual para empezar a alternar entre varios diseños.',
    },
    pomodoro: {
      work: 'Enfoque',
      shortBreak: 'Descanso',
      longBreak: 'Descanso largo',
      start: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      skip: 'Siguiente',
      sessions: 'Sesiones',
      focusMin: 'Min. enfoque',
      breaks: 'Descansos',
      resetStats: 'Reiniciar estadísticas',
      workMinutes: 'Minutos de enfoque',
      shortBreakMinutes: 'Descanso corto (min)',
      longBreakMinutes: 'Descanso largo (min)',
      cyclesBeforeLong: 'Sesiones antes del descanso largo',
      autoStartBreak: 'Iniciar descanso automáticamente',
      autoStartWork: 'Iniciar enfoque automáticamente',
      soundAlert: 'Aviso sonoro al terminar fase',
      showStats: 'Mostrar estadísticas',
      breakColor: 'Color en descanso',
      cycleLabel: (c, t) => `Ciclo ${c}/${t}`,
    },
    timer: {
      countdown: 'Cuenta atrás',
      stopwatch: 'Cronómetro',
      start: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      lap: 'Vuelta',
      clearLaps: 'Limpiar',
      alarmRinging: '¡Tiempo terminado!',
      dismissAlarm: 'Detener alarma',
      testAlarm: 'Probar alarma',
      defaultDuration: 'Duración predefinida',
      hours: 'Horas',
      minutes: 'Min',
      seconds: 'Seg',
      alarmEnabled: 'Sonido de alarma al finalizar',
      alarmRepeat: 'Repetir aviso hasta detener',
      showLaps: 'Mostrar vueltas en cronómetro',
      modeLabel: 'Modo',
      lapsTitle: 'Vueltas',
    },
    todo: {
      placeholder: 'Añadir una tarea…',
      addBtn: 'Añadir',
      emptyPromptTitle: 'Lista vacía',
      emptyPromptHint: 'Escribe arriba tu primera tarea y pulsa Enter.',
      completedCount: (d, t) => `${d} de ${t} completadas`,
      clearCompleted: 'Limpiar completadas',
      hideCompleted: 'Ocultar tareas completadas',
      showProgress: 'Mostrar contador de progreso',
      itemsTitle: 'Elementos de la lista',
      removeItem: 'Eliminar tarea',
    },
    water: {
      glassesUnit: 'vasos',
      addGlass: 'Añadir vaso',
      removeGlass: 'Quitar vaso',
      resetToday: 'Reiniciar hoy',
      goalReached: '¡Meta diaria alcanzada!',
      dailyGoal: 'Objetivo diario (vasos)',
      glassSizeMl: 'Tamaño del vaso (ml)',
      showMl: 'Mostrar equivalencia en ml',
      todayLabel: 'Hoy',
    },
  },
  en: {
    theme: {
      label: 'Settings panel theme',
      hint: 'Switch between dark and light appearance for Settings and the welcome screen.',
      dark: 'Dark',
      light: 'Light',
    },
    editShortcut: {
      toggleLabel: 'Show edit-mode shortcut on hover',
      toggleHint: 'Reveals a quick edit-layout button next to the bottom-right gear icon only when hovered.',
      tooltip: 'Edit layout',
    },
    defaultFontMix: {
      summary: 'Default mix: Comfortaa for Cyrillic, Kalam for numbers and some symbols, and Montserrat Alternates for everything else.',
      cyrillicPart: 'Comfortaa → Cyrillic (А–Я)',
      numbersPart: 'Kalam → Numbers & symbols (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Everything else',
    },
    fontMixGuide: {
      howTitle: 'How do font mixes work?',
      howBody: 'A font mix combines multiple typefaces inside the same text based on character script or symbol type—for example, a handwritten font for numbers and a clean geometric font for letters.',
      unicodeTitle: 'What are Unicode ranges?',
      unicodeBody: 'Every character has a standard hexadecimal code (Unicode). Setting a range like U+0030-0039 tells the browser to apply that font only to those characters (here, digits 0 through 9).',
      exampleLabel: 'How the default mix works:',
      exampleText: 'Comfortaa for Cyrillic, Kalam for numbers and some symbols (0–9 , . % :), and Montserrat Alternates for everything else.',
      layerOrderHint: 'Layers are checked top to bottom; the last layer without a range acts as the fallback for all remaining characters.',
    },
    bgSections: {
      source: 'Source & photo',
      rotation: 'Rotation & cache',
      transitions: 'Transitions',
      appearance: 'Credits & tuning',
    },
    generalSections: {
      appearance: 'Language, theme & fonts',
      layouts: 'Saved layouts',
      canvas: 'Grid & settings icon',
      advanced: 'Custom fonts & CSS',
    },
    inspectorSections: {
      main: 'Main content',
      display: 'Visible elements',
      colors: 'Colors',
      behavior: 'Behavior',
      surface: 'Background & card',
      typography: 'Typography & weights',
      position: 'Position & size',
    },
    saludoMix: {
      title: 'Custom language mix',
      hint: 'Toggle any combination of languages. Greetings will be picked randomly from your selected languages.',
      selectAll: 'All',
      selectedCount: (n) => `${n} active language${n === 1 ? '' : 's'}`,
    },
    onboardingPresets: {
      stepLabel: 'Layout',
      title: 'Pick a starting layout',
      subtitle: 'Start with one of these three ready-made layouts and customize anything later.',
      customizeNote: 'You can fine-tune individual widgets on the next step.',
      presets: {
        minimal: {
          name: 'Minimalist',
          tagline: 'Calm and uncluttered',
          summary: 'Clock and search bar centered, with the greeting centered below.',
        },
        professional: {
          name: 'Professional',
          tagline: 'Focused workspace',
          summary: 'Clock, search bar, and quick links centered, with notes at bottom-left.',
        },
        horizon: {
          name: 'Horizon',
          tagline: 'Full balanced dashboard',
          summary: 'Clock, search, and quick links centered; greeting, age, notes, journey, and heartbeats lined up below.',
        },
      },
    },
    permissions: {
      guideTitle: 'Optional Firefox permissions',
      guideSubtitle: 'Eifokladka only requests permissions when you choose a feature that needs them. Grant or revoke them here anytime.',
      webPreviewNote: 'In web preview, permissions are shown for reference; in Firefox they are requested natively when enabling each feature.',
      missingBannerTitle: 'This feature needs a Firefox permission to connect.',
      grantNowBtn: 'Grant permission',
      grantedBadge: 'Granted',
      notGrantedBadge: 'Not granted',
      deniedToast: 'Permission was not granted. You can enable it anytime.',
      grantedToast: 'Permission granted.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Required to fetch random or seeded photos from Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Required to fetch photos by query or collection using your Unsplash key.',
        },
        topSites: {
          name: 'Top Sites',
          scope: 'topSites',
          desc: 'Lets the Top Sites widget read your most visited Firefox pages.',
        },
        search: {
          name: 'Firefox Search Engines',
          scope: 'search',
          desc: 'Lets the search bar list and run your native Firefox search engines.',
        },
      },
    },
    layoutsManager: {
      title: 'Saved layouts',
      subtitle: 'Save multiple distinct layouts and switch manually or automatically by time of day.',
      efficiencyNote: 'Only the active layout is rendered; inactive layouts consume zero resources.',
      autoSwitchLabel: 'Auto-switch by time of day',
      autoSwitchHint: 'Checks every minute whether a saved layout matches the current time window.',
      saveNewBtn: 'Save current layout',
      newNamePlaceholder: 'e.g., Work, Evening, Study…',
      defaultPrimaryName: 'Primary',
      activeLabel: 'Active',
      switchBtn: 'Use',
      renameBtn: 'Rename',
      duplicateBtn: 'Duplicate',
      deleteBtn: 'Delete',
      scheduleToggle: 'Time schedule',
      fromLabel: 'From',
      toLabel: 'To',
      widgetsCount: (n) => `${n} widget${n === 1 ? '' : 's'}`,
      switchedToast: 'Layout switched',
      createdToast: 'Layout saved',
      deletedToast: 'Layout deleted',
      emptyState: 'Save your current layout to start switching between multiple setups.',
    },
    pomodoro: {
      work: 'Focus',
      shortBreak: 'Break',
      longBreak: 'Long break',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      skip: 'Skip',
      sessions: 'Sessions',
      focusMin: 'Focus min',
      breaks: 'Breaks',
      resetStats: 'Reset statistics',
      workMinutes: 'Focus duration (min)',
      shortBreakMinutes: 'Short break (min)',
      longBreakMinutes: 'Long break (min)',
      cyclesBeforeLong: 'Sessions before long break',
      autoStartBreak: 'Auto-start breaks',
      autoStartWork: 'Auto-start focus sessions',
      soundAlert: 'Sound chime on phase end',
      showStats: 'Show statistics',
      breakColor: 'Break accent color',
      cycleLabel: (c, t) => `Cycle ${c}/${t}`,
    },
    timer: {
      countdown: 'Countdown',
      stopwatch: 'Stopwatch',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      lap: 'Lap',
      clearLaps: 'Clear',
      alarmRinging: 'Time is up!',
      dismissAlarm: 'Dismiss alarm',
      testAlarm: 'Test alarm',
      defaultDuration: 'Default duration',
      hours: 'Hours',
      minutes: 'Min',
      seconds: 'Sec',
      alarmEnabled: 'Play alarm when finished',
      alarmRepeat: 'Repeat alarm until dismissed',
      showLaps: 'Show laps in stopwatch',
      modeLabel: 'Mode',
      lapsTitle: 'Laps',
    },
    todo: {
      placeholder: 'Add a task…',
      addBtn: 'Add',
      emptyPromptTitle: 'No tasks yet',
      emptyPromptHint: 'Type your first item above and press Enter.',
      completedCount: (d, t) => `${d} of ${t} done`,
      clearCompleted: 'Clear completed',
      hideCompleted: 'Hide completed tasks',
      showProgress: 'Show progress counter',
      itemsTitle: 'Checklist items',
      removeItem: 'Remove item',
    },
    water: {
      glassesUnit: 'glasses',
      addGlass: 'Add glass',
      removeGlass: 'Remove glass',
      resetToday: 'Reset today',
      goalReached: 'Daily goal reached!',
      dailyGoal: 'Daily goal (glasses)',
      glassSizeMl: 'Glass size (ml)',
      showMl: 'Show ml total',
      todayLabel: 'Today',
    },
  },
  ru: {
    theme: {
      label: 'Тема панели настроек',
      hint: 'Переключайте тёмную и светлую тему для настроек и экрана приветствия.',
      dark: 'Тёмная',
      light: 'Светлая',
    },
    editShortcut: {
      toggleLabel: 'Кнопка редактирования при наведении',
      toggleHint: 'Показывает быструю кнопку редактирования рядом со значком настроек в правом нижнем углу только при наведении.',
      tooltip: 'Редактировать макет',
    },
    defaultFontMix: {
      summary: 'Смесь по умолчанию: Comfortaa для кириллицы, Kalam для цифр и некоторых символов, и Montserrat Alternates для всего остального.',
      cyrillicPart: 'Comfortaa → Кириллица (А–Я)',
      numbersPart: 'Kalam → Цифры и знаки (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Всё остальное',
    },
    fontMixGuide: {
      howTitle: 'Как работают смеси шрифтов?',
      howBody: 'Смесь объединяет несколько шрифтов в одном тексте в зависимости от символов: например, рукописный шрифт для цифр и геометрический — для букв.',
      unicodeTitle: 'Что такое диапазоны Unicode?',
      unicodeBody: 'У каждого символа есть стандартный код (Unicode). Указав диапазон вроде U+0030-0039, вы задаёте, что шрифт применяется только к этим символам (здесь — цифры от 0 до 9).',
      exampleLabel: 'Как устроена смесь по умолчанию:',
      exampleText: 'Comfortaa для кириллицы, Kalam для цифр и некоторых символов (0–9 , . % :), и Montserrat Alternates для всего остального.',
      layerOrderHint: 'Слои проверяются сверху вниз; последний слой без диапазона используется для всех остальных символов.',
    },
    bgSections: {
      source: 'Источник и фото',
      rotation: 'Смена и кэш',
      transitions: 'Анимации',
      appearance: 'Подпись и тон',
    },
    generalSections: {
      appearance: 'Язык, тема и шрифты',
      layouts: 'Сохранённые макеты',
      canvas: 'Сетка и значок настроек',
      advanced: 'Свои шрифты и CSS',
    },
    inspectorSections: {
      main: 'Основное содержимое',
      display: 'Отображение элементов',
      colors: 'Цвета',
      behavior: 'Поведение',
      surface: 'Фон и карточка',
      typography: 'Шрифт и начертание',
      position: 'Позиция и размер',
    },
    saludoMix: {
      title: 'Своя смесь языков',
      hint: 'Выберите любую комбинацию языков — приветствие будет случайно выбираться из отмеченных.',
      selectAll: 'Все',
      selectedCount: (n) => `Выбрано языков: ${n}`,
    },
    onboardingPresets: {
      stepLabel: 'Макет',
      title: 'Выберите начальный макет',
      subtitle: 'Начните с одного из трёх готовых вариантов — всё можно изменить позже.',
      customizeNote: 'На следующем шаге вы сможете добавить или убрать отдельные виджеты.',
      presets: {
        minimal: {
          name: 'Минимализм',
          tagline: 'Чистота и спокойствие',
          summary: 'Часы и поиск по центру, а приветствие — ниже по центру.',
        },
        professional: {
          name: 'Профессиональный',
          tagline: 'Фокус и порядок',
          summary: 'Часы, поиск и быстрые ссылки по центру, заметки внизу слева.',
        },
        horizon: {
          name: 'Горизонт',
          tagline: 'Полная сбалансированная панель',
          summary: 'Часы, поиск и ссылки по центру; приветствие, возраст, заметки, космос и пульс в ряд внизу.',
        },
      },
    },
    permissions: {
      guideTitle: 'Дополнительные разрешения Firefox',
      guideSubtitle: 'Эйфокладка запрашивает разрешение только когда вы включаете нужную функцию. Управлять ими можно здесь.',
      webPreviewNote: 'В веб-предпросмотре список показан для справки; в Firefox разрешения запрашиваются нативно при включении функции.',
      missingBannerTitle: 'Для этой функции требуется разрешение Firefox.',
      grantNowBtn: 'Выдать разрешение',
      grantedBadge: 'Разрешено',
      notGrantedBadge: 'Не выдано',
      deniedToast: 'Разрешение не выдано. Его можно включить позже.',
      grantedToast: 'Разрешение выдано.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Нужно для загрузки случайных или заданных фото с Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Нужно для загрузки фото по теме или коллекции через ваш ключ Unsplash.',
        },
        topSites: {
          name: 'Популярные сайты',
          scope: 'topSites',
          desc: 'Позволяет виджету показывать ваши часто посещаемые сайты Firefox.',
        },
        search: {
          name: 'Поисковики Firefox',
          scope: 'search',
          desc: 'Позволяет использовать поисковые системы, установленные в Firefox.',
        },
      },
    },
    layoutsManager: {
      title: 'Сохранённые макеты',
      subtitle: 'Сохраняйте несколько разных макетов и переключайте их вручную или по времени суток.',
      efficiencyNote: 'Отрисовывается только активный макет — неактивные не расходуют ресурсы.',
      autoSwitchLabel: 'Автопереключение по времени суток',
      autoSwitchHint: 'Каждую минуту проверяет, подходит ли расписание одного из макетов.',
      saveNewBtn: 'Сохранить текущий макет',
      newNamePlaceholder: 'Напр.: Работа, Вечер, Учёба…',
      defaultPrimaryName: 'Основной',
      activeLabel: 'Активен',
      switchBtn: 'Выбрать',
      renameBtn: 'Переименовать',
      duplicateBtn: 'Дублировать',
      deleteBtn: 'Удалить',
      scheduleToggle: 'Расписание',
      fromLabel: 'С',
      toLabel: 'До',
      widgetsCount: (n) => `Виджетов: ${n}`,
      switchedToast: 'Макет переключён',
      createdToast: 'Макет сохранён',
      deletedToast: 'Макет удалён',
      emptyState: 'Сохраните текущий макет, чтобы переключаться между несколькими раскладками.',
    },
    pomodoro: {
      work: 'Фокус',
      shortBreak: 'Перерыв',
      longBreak: 'Длинный перерыв',
      start: 'Старт',
      pause: 'Пауза',
      reset: 'Сброс',
      skip: 'Далее',
      sessions: 'Сессии',
      focusMin: 'Мин. фокуса',
      breaks: 'Перерывы',
      resetStats: 'Сбросить статистику',
      workMinutes: 'Фокус (мин)',
      shortBreakMinutes: 'Короткий перерыв (мин)',
      longBreakMinutes: 'Длинный перерыв (мин)',
      cyclesBeforeLong: 'Сессий до длинного перерыва',
      autoStartBreak: 'Автозапуск перерыва',
      autoStartWork: 'Автозапуск фокуса',
      soundAlert: 'Звуковой сигнал в конце фазы',
      showStats: 'Показывать статистику',
      breakColor: 'Цвет перерыва',
      cycleLabel: (c, t) => `Цикл ${c}/${t}`,
    },
    timer: {
      countdown: 'Таймер',
      stopwatch: 'Секундомер',
      start: 'Старт',
      pause: 'Пауза',
      reset: 'Сброс',
      lap: 'Круг',
      clearLaps: 'Очистить',
      alarmRinging: 'Время вышло!',
      dismissAlarm: 'Выключить сигнал',
      testAlarm: 'Проверить сигнал',
      defaultDuration: 'Длительность по умолчанию',
      hours: 'Часы',
      minutes: 'Мин',
      seconds: 'Сек',
      alarmEnabled: 'Сигнал по окончании',
      alarmRepeat: 'Повторять сигнал до остановки',
      showLaps: 'Показывать круги в секундомере',
      modeLabel: 'Режим',
      lapsTitle: 'Круги',
    },
    todo: {
      placeholder: 'Добавить задачу…',
      addBtn: 'Добавить',
      emptyPromptTitle: 'Список пуст',
      emptyPromptHint: 'Введите первую задачу выше и нажмите Enter.',
      completedCount: (d, t) => `Выполнено ${d} из ${t}`,
      clearCompleted: 'Очистить выполненные',
      hideCompleted: 'Скрывать выполненные задачи',
      showProgress: 'Показывать счётчик прогресса',
      itemsTitle: 'Пункты списка',
      removeItem: 'Удалить задачу',
    },
    water: {
      glassesUnit: 'стак.',
      addGlass: 'Добавить стакан',
      removeGlass: 'Убрать стакан',
      resetToday: 'Сбросить за сегодня',
      goalReached: 'Дневная норма выполнена!',
      dailyGoal: 'Дневная цель (стаканов)',
      glassSizeMl: 'Объём стакана (мл)',
      showMl: 'Показывать объём в мл',
      todayLabel: 'Сегодня',
    },
  },
  pl: {
    theme: {
      label: 'Motyw panelu ustawień',
      hint: 'Przełączaj między ciemnym a jasnym wyglądem ustawień i ekranu powitalnego.',
      dark: 'Ciemny',
      light: 'Jasny',
    },
    editShortcut: {
      toggleLabel: 'Skrót edycji po najechaniu kursorem',
      toggleHint: 'Pokazuje przycisk szybkiej edycji obok koła zębatego w prawym dolnym rogu tylko po najechaniu.',
      tooltip: 'Edytuj układ',
    },
    defaultFontMix: {
      summary: 'Domyślna mieszanka: Comfortaa dla cyrylicy, Kalam dla cyfr i niektórych symboli oraz Montserrat Alternates dla całej reszty.',
      cyrillicPart: 'Comfortaa → Cyrylica (А–Я)',
      numbersPart: 'Kalam → Cyfry i symbole (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Cała reszta',
    },
    fontMixGuide: {
      howTitle: 'Jak działają mieszanki czcionek?',
      howBody: 'Mieszanka łączy różne kroje pisma w tym samym tekście w zależności od rodzaju znaku — np. odręczny krój dla cyfr i geometryczny dla liter.',
      unicodeTitle: 'Czym są kody Unicode?',
      unicodeBody: 'Każdy znak ma standardowy kod szesnastkowy (Unicode). Podając zakres jak U+0030-0039, wskazujesz przeglądarce, aby używała danej czcionki wyłącznie dla tych znaków (tutaj cyfr 0–9).',
      exampleLabel: 'Jak działa domyślna mieszanka:',
      exampleText: 'Comfortaa dla cyrylicy, Kalam dla cyfr i niektórych symboli (0–9 , . % :), a Montserrat Alternates dla całej reszty.',
      layerOrderHint: 'Warstwy sprawdzane są od góry do dołu; ostatnia warstwa bez zakresu obsługuje wszystkie pozostałe znaki.',
    },
    bgSections: {
      source: 'Źródło i zdjęcie',
      rotation: 'Rotacja i cache',
      transitions: 'Animacje',
      appearance: 'Podpis i obraz',
    },
    generalSections: {
      appearance: 'Język, motyw i czcionki',
      layouts: 'Zapisane układy',
      canvas: 'Siatka i ikona ustawień',
      advanced: 'Własne czcionki i CSS',
    },
    inspectorSections: {
      main: 'Główna zawartość',
      display: 'Widoczne elementy',
      colors: 'Kolory',
      behavior: 'Zachowanie',
      surface: 'Tło i karta',
      typography: 'Typografia i grubość',
      position: 'Pozycja i rozmiar',
    },
    saludoMix: {
      title: 'Własna mieszanka języków',
      hint: 'Zaznacz dowolną kombinację języków. Powitanie będzie losowane spośród wybranych.',
      selectAll: 'Wszystkie',
      selectedCount: (n) => `Aktywne języki: ${n}`,
    },
    onboardingPresets: {
      stepLabel: 'Układ',
      title: 'Wybierz układ początkowy',
      subtitle: 'Zacznij od jednego z trzech gotowych układów — wszystko zmienisz później.',
      customizeNote: 'W kolejnym kroku możesz dodać lub usunąć pojedyncze widżety.',
      presets: {
        minimal: {
          name: 'Minimalistyczny',
          tagline: 'Czysty i spokojny',
          summary: 'Zegar i wyszukiwarka na środku, powitanie wyśrodkowane poniżej.',
        },
        professional: {
          name: 'Profesjonalny',
          tagline: 'Skupienie i praca',
          summary: 'Zegar, wyszukiwarka i szybkie linki na środku, notatki w lewym dolnym rogu.',
        },
        horizon: {
          name: 'Horyzont',
          tagline: 'Pełny wyważony panel',
          summary: 'Zegar, wyszukiwarka i linki na środku; powitanie, wiek, notatki, podróż i bicie serca obok siebie na dole.',
        },
      },
    },
    permissions: {
      guideTitle: 'Opcjonalne uprawnienia Firefox',
      guideSubtitle: 'Eifokladka prosi o uprawnienia dopiero wtedy, gdy włączysz wymagającą ich funkcję. Możesz nimi zarządzać tutaj.',
      webPreviewNote: 'W podglądzie web uprawnienia są pokazane informacyjnie; w Firefoksie prośba pojawia się natywnie przy użyciu funkcji.',
      missingBannerTitle: 'Ta funkcja wymaga uprawnienia Firefoksa.',
      grantNowBtn: 'Przyznaj uprawnienie',
      grantedBadge: 'Przyznano',
      notGrantedBadge: 'Nie przyznano',
      deniedToast: 'Uprawnienie nie zostało przyznane.',
      grantedToast: 'Uprawnienie przyznane.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Wymagane do pobierania zdjęć losowych lub po ziarnie z Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Wymagane do pobierania zdjęć z Unsplash przy użyciu Twojego klucza.',
        },
        topSites: {
          name: 'Najpopularniejsze strony',
          scope: 'topSites',
          desc: 'Pozwala widżetowi odczytywać najczęściej odwiedzane strony z Firefoksa.',
        },
        search: {
          name: 'Wyszukiwarki Firefox',
          scope: 'search',
          desc: 'Pozwala korzystać z wyszukiwarek zainstalowanych w Firefoksie.',
        },
      },
    },
    layoutsManager: {
      title: 'Zapisane układy',
      subtitle: 'Zapisz kilka różnych układów i przełączaj je ręcznie lub według pory dnia.',
      efficiencyNote: 'Renderowany jest wyłącznie aktywny układ — pozostałe nie zużywają zasobów.',
      autoSwitchLabel: 'Automatyczne przełączanie według pory dnia',
      autoSwitchHint: 'Co minutę sprawdza, czy któryś układ pasuje do bieżącej godziny.',
      saveNewBtn: 'Zapisz bieżący układ',
      newNamePlaceholder: 'Np.: Praca, Wieczór, Nauka…',
      defaultPrimaryName: 'Główny',
      activeLabel: 'Aktywny',
      switchBtn: 'Użyj',
      renameBtn: 'Zmień nazwę',
      duplicateBtn: 'Duplikuj',
      deleteBtn: 'Usuń',
      scheduleToggle: 'Harmonogram',
      fromLabel: 'Od',
      toLabel: 'Do',
      widgetsCount: (n) => `Widżety: ${n}`,
      switchedToast: 'Zmieniono układ',
      createdToast: 'Zapisano układ',
      deletedToast: 'Usunięto układ',
      emptyState: 'Zapisz bieżący układ, aby móc przełączać się między wieloma wariantami.',
    },
    pomodoro: {
      work: 'Skupienie',
      shortBreak: 'Przerwa',
      longBreak: 'Długa przerwa',
      start: 'Start',
      pause: 'Pauza',
      reset: 'Reset',
      skip: 'Pomiń',
      sessions: 'Sesje',
      focusMin: 'Min. skupienia',
      breaks: 'Przerwy',
      resetStats: 'Resetuj statystyki',
      workMinutes: 'Czas skupienia (min)',
      shortBreakMinutes: 'Krótka przerwa (min)',
      longBreakMinutes: 'Długa przerwa (min)',
      cyclesBeforeLong: 'Sesje przed długą przerwą',
      autoStartBreak: 'Automatyczny start przerwy',
      autoStartWork: 'Automatyczny start skupienia',
      soundAlert: 'Dźwięk na koniec etapu',
      showStats: 'Pokaż statystyki',
      breakColor: 'Kolor przerwy',
      cycleLabel: (c, t) => `Cykl ${c}/${t}`,
    },
    timer: {
      countdown: 'Minutnik',
      stopwatch: 'Stoper',
      start: 'Start',
      pause: 'Pauza',
      reset: 'Reset',
      lap: 'Okrążenie',
      clearLaps: 'Wyczyść',
      alarmRinging: 'Czas minął!',
      dismissAlarm: 'Wyłącz alarm',
      testAlarm: 'Testuj alarm',
      defaultDuration: 'Domyślny czas',
      hours: 'Godz',
      minutes: 'Min',
      seconds: 'Sek',
      alarmEnabled: 'Alarm dźwiękowy po zakończeniu',
      alarmRepeat: 'Powtarzaj alarm do wyłączenia',
      showLaps: 'Pokaż okrążenia w stoperze',
      modeLabel: 'Tryb',
      lapsTitle: 'Okrążenia',
    },
    todo: {
      placeholder: 'Dodaj zadanie…',
      addBtn: 'Dodaj',
      emptyPromptTitle: 'Brak zadań',
      emptyPromptHint: 'Wpisz pierwsze zadanie powyżej i naciśnij Enter.',
      completedCount: (d, t) => `Ukończono ${d} z ${t}`,
      clearCompleted: 'Usuń ukończone',
      hideCompleted: 'Ukryj ukończone zadania',
      showProgress: 'Pokaż licznik postępu',
      itemsTitle: 'Elementy listy',
      removeItem: 'Usuń zadanie',
    },
    water: {
      glassesUnit: 'szkl.',
      addGlass: 'Dodaj szklankę',
      removeGlass: 'Odejmij szklankę',
      resetToday: 'Resetuj dzisiaj',
      goalReached: 'Dzienny cel osiągnięty!',
      dailyGoal: 'Cel dzienny (szklanki)',
      glassSizeMl: 'Pojemność szklanki (ml)',
      showMl: 'Pokaż sumę w ml',
      todayLabel: 'Dzisiaj',
    },
  },
  de: {
    theme: {
      label: 'Design des Einstellungsfensters',
      hint: 'Wechsle zwischen dunklem und hellem Stil für Einstellungen und Startbildschirm.',
      dark: 'Dunkel',
      light: 'Hell',
    },
    editShortcut: {
      toggleLabel: 'Bearbeitungs-Kurzbefehl beim Überfahren',
      toggleHint: 'Zeigt neben dem Zahnrad unten rechts beim Überfahren eine Taste zum schnellen Bearbeiten.',
      tooltip: 'Layout bearbeiten',
    },
    defaultFontMix: {
      summary: 'Standard-Mix: Comfortaa für Kyrillisch, Kalam für Zahlen und einige Symbole sowie Montserrat Alternates für alles Übrige.',
      cyrillicPart: 'Comfortaa → Kyrillisch (А–Я)',
      numbersPart: 'Kalam → Zahlen & Zeichen (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Alles Übrige',
    },
    fontMixGuide: {
      howTitle: 'Wie funktionieren Schrift-Mixe?',
      howBody: 'Ein Schrift-Mix kombiniert mehrere Schriftarten im selben Text je nach Zeichentyp – zum Beispiel eine Handschrift für Zahlen und eine geometrische Schrift für Buchstaben.',
      unicodeTitle: 'Was sind Unicode-Bereiche?',
      unicodeBody: 'Jedes Zeichen besitzt einen eindeutigen Unicode-Code. Mit einem Bereich wie U+0030-0039 nutzt der Browser diese Schriftart nur für genau diese Zeichen (hier die Ziffern 0 bis 9).',
      exampleLabel: 'So funktioniert der Standard-Mix:',
      exampleText: 'Comfortaa für Kyrillisch, Kalam für Zahlen und einige Symbole (0–9 , . % :) und Montserrat Alternates für alles Übrige.',
      layerOrderHint: 'Ebenen werden von oben nach unten geprüft; die letzte Ebene ohne Bereich gilt für alle übrigen Zeichen.',
    },
    bgSections: {
      source: 'Quelle & Foto',
      rotation: 'Wechsel & Cache',
      transitions: 'Animationen',
      appearance: 'Nachweis & Bild',
    },
    generalSections: {
      appearance: 'Sprache, Design & Schrift',
      layouts: 'Gespeicherte Layouts',
      canvas: 'Raster & Symbol',
      advanced: 'Eigene Schriften & CSS',
    },
    inspectorSections: {
      main: 'Hauptinhalt',
      display: 'Sichtbare Elemente',
      colors: 'Farben',
      behavior: 'Verhalten',
      surface: 'Hintergrund & Karte',
      typography: 'Typografie & Stärke',
      position: 'Position & Größe',
    },
    saludoMix: {
      title: 'Eigener Sprach-Mix',
      hint: 'Wähle beliebige Sprachen aus. Begrüßungen werden zufällig aus den gewählten Sprachen gezogen.',
      selectAll: 'Alle',
      selectedCount: (n) => `${n} aktive Sprache${n === 1 ? '' : 'n'}`,
    },
    onboardingPresets: {
      stepLabel: 'Layout',
      title: 'Wähle ein Start-Layout',
      subtitle: 'Starte mit einer dieser drei fertigen Anordnungen und passe später alles frei an.',
      customizeNote: 'Im nächsten Schritt kannst du einzelne Widgets ergänzen oder entfernen.',
      presets: {
        minimal: {
          name: 'Minimalistisch',
          tagline: 'Ruhig und aufgeräumt',
          summary: 'Uhr und Suchleiste zentriert, Begrüßung mittig darunter.',
        },
        professional: {
          name: 'Professionell',
          tagline: 'Fokus und Produktivität',
          summary: 'Uhr, Suche und Schnelllinks zentriert, Notizen unten links.',
        },
        horizon: {
          name: 'Horizont',
          tagline: 'Ausgewogenes Voll-Dashboard',
          summary: 'Uhr, Suche und Links zentriert; Begrüßung, Alter, Notizen, All-Reise und Herzschläge nebeneinander unten.',
        },
      },
    },
    permissions: {
      guideTitle: 'Optionale Firefox-Berechtigungen',
      guideSubtitle: 'Eifokladka fragt Berechtigungen nur an, wenn du die jeweilige Funktion nutzt. Du kannst sie hier jederzeit verwalten.',
      webPreviewNote: 'In der Web-Vorschau dienen Berechtigungen als Übersicht; in Firefox werden sie bei Bedarf nativ angefragt.',
      missingBannerTitle: 'Für diese Funktion ist eine Firefox-Berechtigung erforderlich.',
      grantNowBtn: 'Berechtigung erteilen',
      grantedBadge: 'Erteilt',
      notGrantedBadge: 'Nicht erteilt',
      deniedToast: 'Berechtigung nicht erteilt. Du kannst sie jederzeit aktivieren.',
      grantedToast: 'Berechtigung erteilt.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Erforderlich zum Laden zufälliger oder Seed-Fotos von Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Erforderlich zum Abrufen von Fotos über deinen Unsplash-Schlüssel.',
        },
        topSites: {
          name: 'Meistbesuchte Seiten',
          scope: 'topSites',
          desc: 'Ermöglicht das Anzeigen deiner häufig besuchten Firefox-Seiten.',
        },
        search: {
          name: 'Firefox-Suchmaschinen',
          scope: 'search',
          desc: 'Ermöglicht die Nutzung deiner nativen Firefox-Suchmaschinen.',
        },
      },
    },
    layoutsManager: {
      title: 'Gespeicherte Layouts',
      subtitle: 'Speichere mehrere Layouts und wechsle manuell oder automatisch nach Tageszeit.',
      efficiencyNote: 'Es wird nur das aktive Layout gerendert; inaktive Layouts verbrauchen keine Ressourcen.',
      autoSwitchLabel: 'Automatisch nach Tageszeit wechseln',
      autoSwitchHint: 'Prüft jede Minute, ob für ein Layout ein Zeitfenster aktiv ist.',
      saveNewBtn: 'Aktuelles Layout speichern',
      newNamePlaceholder: 'z. B. Arbeit, Abend, Fokus…',
      defaultPrimaryName: 'Standard',
      activeLabel: 'Aktiv',
      switchBtn: 'Nutzen',
      renameBtn: 'Umbenennen',
      duplicateBtn: 'Duplizieren',
      deleteBtn: 'Löschen',
      scheduleToggle: 'Zeitplan',
      fromLabel: 'Von',
      toLabel: 'Bis',
      widgetsCount: (n) => `${n} Widget${n === 1 ? '' : 's'}`,
      switchedToast: 'Layout gewechselt',
      createdToast: 'Layout gespeichert',
      deletedToast: 'Layout gelöscht',
      emptyState: 'Speichere dein aktuelles Layout, um zwischen mehreren Anordnungen zu wechseln.',
    },
    pomodoro: {
      work: 'Fokus',
      shortBreak: 'Pause',
      longBreak: 'Lange Pause',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      skip: 'Weiter',
      sessions: 'Sitzungen',
      focusMin: 'Fokus-Min.',
      breaks: 'Pausen',
      resetStats: 'Statistik zurücksetzen',
      workMinutes: 'Fokuszeit (Min.)',
      shortBreakMinutes: 'Kurze Pause (Min.)',
      longBreakMinutes: 'Lange Pause (Min.)',
      cyclesBeforeLong: 'Sitzungen bis zur langen Pause',
      autoStartBreak: 'Pausen automatisch starten',
      autoStartWork: 'Fokus automatisch starten',
      soundAlert: 'Signalton am Phasenende',
      showStats: 'Statistik anzeigen',
      breakColor: 'Pausenfarbe',
      cycleLabel: (c, t) => `Zyklus ${c}/${t}`,
    },
    timer: {
      countdown: 'Timer',
      stopwatch: 'Stoppuhr',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      lap: 'Runde',
      clearLaps: 'Leeren',
      alarmRinging: 'Zeit abgelaufen!',
      dismissAlarm: 'Alarm stoppen',
      testAlarm: 'Alarm testen',
      defaultDuration: 'Standarddauer',
      hours: 'Std',
      minutes: 'Min',
      seconds: 'Sek',
      alarmEnabled: 'Alarmton bei Ablauf',
      alarmRepeat: 'Alarm wiederholen bis Stopp',
      showLaps: 'Runden bei Stoppuhr zeigen',
      modeLabel: 'Modus',
      lapsTitle: 'Runden',
    },
    todo: {
      placeholder: 'Aufgabe hinzufügen…',
      addBtn: 'Hinzufügen',
      emptyPromptTitle: 'Noch keine Aufgaben',
      emptyPromptHint: 'Gib oben deine erste Aufgabe ein und drücke Enter.',
      completedCount: (d, t) => `${d} von ${t} erledigt`,
      clearCompleted: 'Erledigte entfernen',
      hideCompleted: 'Erledigte ausblenden',
      showProgress: 'Fortschrittszähler anzeigen',
      itemsTitle: 'Aufgabenliste',
      removeItem: 'Aufgabe entfernen',
    },
    water: {
      glassesUnit: 'Gläser',
      addGlass: 'Glas hinzufügen',
      removeGlass: 'Glas entfernen',
      resetToday: 'Heute zurücksetzen',
      goalReached: 'Tagesziel erreicht!',
      dailyGoal: 'Tagesziel (Gläser)',
      glassSizeMl: 'Glasgröße (ml)',
      showMl: 'Gesamtmenge in ml zeigen',
      todayLabel: 'Heute',
    },
  },
  pt: {
    theme: {
      label: 'Tema do painel de configurações',
      hint: 'Alterne entre modo escuro e claro nas configurações e na tela inicial.',
      dark: 'Escuro',
      light: 'Claro',
    },
    editShortcut: {
      toggleLabel: 'Atalho de edição ao passar o cursor',
      toggleHint: 'Exibe um botão rápido para editar o layout ao lado da engrenagem no canto inferior direito apenas ao passar o cursor.',
      tooltip: 'Editar layout',
    },
    defaultFontMix: {
      summary: 'Mistura padrão: Comfortaa para cirílico, Kalam para números e alguns símbolos e Montserrat Alternates para todo o resto.',
      cyrillicPart: 'Comfortaa → Cirílico (А–Я)',
      numbersPart: 'Kalam → Números e símbolos (0–9 , . % :)',
      restPart: 'Montserrat Alternates → Todo o resto',
    },
    fontMixGuide: {
      howTitle: 'Como funcionam as misturas de fontes?',
      howBody: 'Uma mistura combina várias fontes no mesmo texto de acordo com o tipo de caractere — por exemplo, uma fonte manuscrita para números e outra geométrica para letras.',
      unicodeTitle: 'O que são códigos Unicode?',
      unicodeBody: 'Cada caractere possui um código padrão (Unicode). Ao definir um intervalo como U+0030-0039, você indica ao navegador para usar essa fonte apenas nesses caracteres (aqui, dígitos de 0 a 9).',
      exampleLabel: 'Como funciona a mistura padrão:',
      exampleText: 'Comfortaa para cirílico, Kalam para números e alguns símbolos (0–9 , . % :), e Montserrat Alternates para todo o resto.',
      layerOrderHint: 'As camadas são verificadas de cima para baixo; a última camada sem intervalo funciona como base para os demais caracteres.',
    },
    bgSections: {
      source: 'Origem e foto',
      rotation: 'Rotação e cache',
      transitions: 'Animações',
      appearance: 'Créditos e imagem',
    },
    generalSections: {
      appearance: 'Idioma, tema e fontes',
      layouts: 'Layouts salvos',
      canvas: 'Grade e ícone de ajustes',
      advanced: 'Fontes próprias e CSS',
    },
    inspectorSections: {
      main: 'Conteúdo principal',
      display: 'Elementos visíveis',
      colors: 'Cores',
      behavior: 'Comportamento',
      surface: 'Fundo e cartão',
      typography: 'Tipografia e pesos',
      position: 'Posição e tamanho',
    },
    saludoMix: {
      title: 'Mistura personalizada de idiomas',
      hint: 'Ative qualquer combinação de idiomas. A saudação escolherá aleatoriamente entre os idiomas selecionados.',
      selectAll: 'Todos',
      selectedCount: (n) => `${n} idioma${n === 1 ? '' : 's'} ativo${n === 1 ? '' : 's'}`,
    },
    onboardingPresets: {
      stepLabel: 'Layout',
      title: 'Escolha um layout inicial',
      subtitle: 'Comece com uma destas três composições prontas e ajuste tudo quando quiser.',
      customizeNote: 'No próximo passo você pode adicionar ou remover widgets.',
      presets: {
        minimal: {
          name: 'Minimalista',
          tagline: 'Limpo e sereno',
          summary: 'Relógio e busca centralizados, com saudação centralizada abaixo.',
        },
        professional: {
          name: 'Profissional',
          tagline: 'Foco e produtividade',
          summary: 'Relógio, busca e links rápidos centralizados, com notas no canto inferior esquerdo.',
        },
        horizon: {
          name: 'Horizonte',
          tagline: 'Painel completo equilibrado',
          summary: 'Relógio, busca e links centralizados; saudação, idade, notas, viagem e batimentos lado a lado abaixo.',
        },
      },
    },
    permissions: {
      guideTitle: 'Permissões opcionais do Firefox',
      guideSubtitle: 'O Eifokladka só solicita uma permissão quando você usa o recurso correspondente. Gerencie tudo aqui.',
      webPreviewNote: 'Na prévia web as permissões são apenas informativas; no Firefox são pedidas nativamente ao ativar cada recurso.',
      missingBannerTitle: 'Este recurso precisa de uma permissão do Firefox para se conectar.',
      grantNowBtn: 'Conceder permissão',
      grantedBadge: 'Concedida',
      notGrantedBadge: 'Não concedida',
      deniedToast: 'Permissão não concedida. Você pode ativá-la depois.',
      grantedToast: 'Permissão concedida.',
      items: {
        picsum: {
          name: 'Picsum Photos',
          scope: 'https://picsum.photos/*',
          desc: 'Necessária para baixar fotos aleatórias ou por semente do Picsum Photos.',
        },
        unsplash: {
          name: 'Unsplash API',
          scope: 'https://api.unsplash.com/*',
          desc: 'Necessária para buscar fotos por tema ou coleção com sua chave Unsplash.',
        },
        topSites: {
          name: 'Mais visitados',
          scope: 'topSites',
          desc: 'Permite exibir seus sites mais acessados do Firefox no widget.',
        },
        search: {
          name: 'Buscadores do Firefox',
          scope: 'search',
          desc: 'Permite listar e usar os mecanismos de busca instalados no Firefox.',
        },
      },
    },
    layoutsManager: {
      title: 'Layouts salvos',
      subtitle: 'Salve vários layouts diferentes e alterne manualmente ou conforme o horário do dia.',
      efficiencyNote: 'Apenas o layout ativo é renderizado; os demais não consomem recursos.',
      autoSwitchLabel: 'Alternar automaticamente por horário',
      autoSwitchHint: 'Verifica a cada minuto se algum layout possui um horário ativo.',
      saveNewBtn: 'Salvar layout atual',
      newNamePlaceholder: 'Ex.: Trabalho, Noite, Estudo…',
      defaultPrimaryName: 'Principal',
      activeLabel: 'Ativo',
      switchBtn: 'Usar',
      renameBtn: 'Renomear',
      duplicateBtn: 'Duplicar',
      deleteBtn: 'Excluir',
      scheduleToggle: 'Horário automático',
      fromLabel: 'De',
      toLabel: 'Até',
      widgetsCount: (n) => `${n} widget${n === 1 ? '' : 's'}`,
      switchedToast: 'Layout ativado',
      createdToast: 'Layout salvo',
      deletedToast: 'Layout excluído',
      emptyState: 'Salve seu layout atual para alternar entre vários estilos.',
    },
    pomodoro: {
      work: 'Foco',
      shortBreak: 'Pausa',
      longBreak: 'Pausa longa',
      start: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      skip: 'Pular',
      sessions: 'Sessões',
      focusMin: 'Min. foco',
      breaks: 'Pausas',
      resetStats: 'Zerar estatísticas',
      workMinutes: 'Minutos de foco',
      shortBreakMinutes: 'Pausa curta (min)',
      longBreakMinutes: 'Pausa longa (min)',
      cyclesBeforeLong: 'Sessões antes da pausa longa',
      autoStartBreak: 'Iniciar pausa automaticamente',
      autoStartWork: 'Iniciar foco automaticamente',
      soundAlert: 'Alerta sonoro ao concluir fase',
      showStats: 'Mostrar estatísticas',
      breakColor: 'Cor da pausa',
      cycleLabel: (c, t) => `Ciclo ${c}/${t}`,
    },
    timer: {
      countdown: 'Temporizador',
      stopwatch: 'Cronômetro',
      start: 'Iniciar',
      pause: 'Pausar',
      reset: 'Reiniciar',
      lap: 'Volta',
      clearLaps: 'Limpar',
      alarmRinging: 'Tempo esgotado!',
      dismissAlarm: 'Parar alarme',
      testAlarm: 'Testar alarme',
      defaultDuration: 'Duração padrão',
      hours: 'Horas',
      minutes: 'Min',
      seconds: 'Seg',
      alarmEnabled: 'Tocar alarme ao terminar',
      alarmRepeat: 'Repetir alarme até parar',
      showLaps: 'Mostrar voltas no cronômetro',
      modeLabel: 'Modo',
      lapsTitle: 'Voltas',
    },
    todo: {
      placeholder: 'Adicionar tarefa…',
      addBtn: 'Adicionar',
      emptyPromptTitle: 'Lista vazia',
      emptyPromptHint: 'Digite sua primeira tarefa acima e pressione Enter.',
      completedCount: (d, t) => `${d} de ${t} concluídas`,
      clearCompleted: 'Limpar concluídas',
      hideCompleted: 'Ocultar tarefas concluídas',
      showProgress: 'Mostrar contador de progresso',
      itemsTitle: 'Itens da lista',
      removeItem: 'Remover tarefa',
    },
    water: {
      glassesUnit: 'copos',
      addGlass: 'Adicionar copo',
      removeGlass: 'Remover copo',
      resetToday: 'Zerar hoje',
      goalReached: 'Meta diária alcançada!',
      dailyGoal: 'Meta diária (copos)',
      glassSizeMl: 'Tamanho do copo (ml)',
      showMl: 'Mostrar total em ml',
      todayLabel: 'Hoje',
    },
  },
};

export function getFeatureCopy(lang: AppLanguage): FeatureCopy & ExtraFeatureCopy {
  const safeLang = FEATURE_COPY[lang] ? lang : 'es';
  return {
    ...FEATURE_COPY[safeLang],
    ...EXTRA_FEATURE_COPY[safeLang],
  };
}

