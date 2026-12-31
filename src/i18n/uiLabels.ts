import { AppLanguage, SurfaceMode } from '../types/app';

export interface UiExtraDict {
  back: string;
  search: string;
  openInNewTab: string;
  customEngine: string;
  customIframeTitle: string;
  defaultLinkName: string;
  usernamePlaceholder: string;
  fontNames: {
    mono: string;
    system: string;
  };
  wallpaperTitles: {
    'alpine-dusk': string;
    'desert-twilight': string;
    'nordic-fjord': string;
    'forest-mist': string;
  };
  surfaceModes: Record<SurfaceMode, string>;
  orientations: {
    landscape: string;
    portrait: string;
    squarish: string;
  };
  contentFilters: {
    low: string;
    high: string;
  };
  iconStyles: {
    rounded: string;
    circle: string;
    square: string;
    squircle: string;
    none: string;
  };
  align: {
    left: string;
    center: string;
    right: string;
  };
  textTransform: {
    none: string;
    uppercase: string;
    capitalize: string;
  };
  dateFormats: {
    long: string;
    short: string;
    numeric: string;
  };
  countdownFormats: {
    twoUnits: string;
    detailed: string;
  };
  viajeLayouts: {
    inline: string;
    stacked: string;
  };
  autoplay: {
    title: string;
    newTabToggle: string;
    intervalLabel: string;
    intervalOff: string;
    minutesUnit: string;
    preloadLabel: string;
    preloadHint: string;
    queueReady: string;
    refillBtn: string;
    customUrlListLabel: string;
    customUrlListPlaceholder: string;
    localGalleryLabel: string;
    localGalleryAdd: string;
    localGalleryEmpty: string;
  };
  widgetExtra: {
    showYear: string;
    dateFormat: string;
    dateOnTop: string;
    dateColor: string;
    textAlign: string;
    letterSpacing: string;
    gap: string;
    placeholder: string;
    showEngineSelector: string;
    showSearchIcon: string;
    clearOnSubmit: string;
    autoFocus: string;
    textColor: string;
    percentageColor: string;
    showGlowDot: string;
    barHeight: string;
    titleColor: string;
    sparkleSize: string;
    customStartPrefix: string;
    showHeartIcon: string;
    showBpmHint: string;
    pulseIntensity: string;
    textTransform: string;
    autoShuffleMinutes: string;
    layout: string;
    showSpeedHint: string;
    showHeader: string;
    allowFullscreen: string;
    headerBgColor: string;
    showTitle: string;
    lineHeight: string;
    readOnly: string;
    labelColor: string;
    doneText: string;
    showSublabel: string;
    format: string;
    showIcons: string;
    showArrow: string;
    itemBgColor: string;
    itemBgOpacity: string;
    itemRadius: string;
    iconSize: string;
    itemWidth: string;
    columns: string;
    columnsAuto: string;
    tileBgColor: string;
    tileBgOpacity: string;
    tileBlur: string;
    tileBorderEnabled: string;
    labelSize: string;
    useMonogramOnly: string;
    manageSitesTitle: string;
    firefoxFallbackNote: string;
    moveUp: string;
    moveDown: string;
  };
}

export const UI_EXTRA: Record<AppLanguage, UiExtraDict> = {
  es: {
    back: 'Volver',
    search: 'Buscar',
    openInNewTab: 'Abrir en una nueva pestaña',
    customEngine: 'Personalizado',
    customIframeTitle: 'Iframe personalizado',
    defaultLinkName: 'Enlace',
    usernamePlaceholder: 'nombre_usuario',
    fontNames: {
      mono: 'Monoespaciada',
      system: 'Sistema',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Crepúsculo alpino',
      'desert-twilight': 'Atardecer en el desierto',
      'nordic-fjord': 'Fiordo nórdico',
      'forest-mist': 'Bosque entre brumas',
    },
    surfaceModes: {
      transparent: 'Transparente',
      solid: 'Color sólido',
      frosted: 'Cristal esmerilado',
    },
    orientations: {
      landscape: 'Horizontal',
      portrait: 'Vertical',
      squarish: 'Cuadrada',
    },
    contentFilters: {
      low: 'Estándar (low)',
      high: 'Estricto (high)',
    },
    iconStyles: {
      rounded: 'Redondeado',
      circle: 'Círculo',
      square: 'Cuadrado',
      squircle: 'Suave',
      none: 'Sin fondo',
    },
    align: {
      left: 'Izquierda',
      center: 'Centro',
      right: 'Derecha',
    },
    textTransform: {
      none: 'Normal',
      uppercase: 'MAYÚSCULAS',
      capitalize: 'Capitalizado',
    },
    dateFormats: {
      long: 'Largo',
      short: 'Corto',
      numeric: 'Numérico',
    },
    countdownFormats: {
      twoUnits: '2 unidades',
      detailed: 'Detallado',
    },
    viajeLayouts: {
      inline: 'En línea',
      stacked: 'Apilado',
    },
    autoplay: {
      title: 'Cambio automático y precarga',
      newTabToggle: 'Nueva foto al abrir una pestaña nueva',
      intervalLabel: 'Rotación automática',
      intervalOff: 'Desactivada',
      minutesUnit: ' min',
      preloadLabel: 'Fotos precargadas en espera',
      preloadHint:
        'Se muestran primero las fotos guardadas en caché para evitar pantallas negras. Si no hay conexión, se usa una de las 4 fotos integradas.',
      queueReady: 'Precargadas:',
      refillBtn: 'Precargar ahora',
      customUrlListLabel: 'Lista de URLs para rotar (una por línea)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Galería local de imágenes',
      localGalleryAdd: 'Añadir imágenes',
      localGalleryEmpty: 'Aún no hay imágenes locales añadidas.',
    },
    widgetExtra: {
      showYear: 'Mostrar año',
      dateFormat: 'Formato de fecha',
      dateOnTop: 'Fecha encima de la hora',
      dateColor: 'Color de la fecha',
      textAlign: 'Alineación',
      letterSpacing: 'Espaciado de letras',
      gap: 'Espaciado',
      placeholder: 'Texto de ayuda',
      showEngineSelector: 'Mostrar selector de buscador',
      showSearchIcon: 'Mostrar icono de lupa',
      clearOnSubmit: 'Limpiar al buscar',
      autoFocus: 'Enfocar automáticamente',
      textColor: 'Color del texto',
      percentageColor: 'Color del porcentaje',
      showGlowDot: 'Punto luminoso en la barra',
      barHeight: 'Grosor de la barra',
      titleColor: 'Color del título',
      sparkleSize: 'Tamaño de destellos',
      customStartPrefix: 'Prefijo de inicio',
      showHeartIcon: 'Mostrar icono de corazón',
      showBpmHint: 'Mostrar etiqueta BPM',
      pulseIntensity: 'Intensidad del pulso',
      textTransform: 'Capitalización',
      autoShuffleMinutes: 'Cambiar frase automáticamente',
      layout: 'Disposición',
      showSpeedHint: 'Mostrar velocidad actual',
      showHeader: 'Mostrar barra superior',
      allowFullscreen: 'Permitir pantalla completa',
      headerBgColor: 'Color de barra superior',
      showTitle: 'Mostrar título',
      lineHeight: 'Interlineado',
      readOnly: 'Solo lectura',
      labelColor: 'Color de etiqueta',
      doneText: 'Texto al llegar a cero',
      showSublabel: 'Mostrar subtítulo',
      format: 'Formato',
      showIcons: 'Mostrar favicons',
      showArrow: 'Mostrar flecha',
      itemBgColor: 'Fondo del enlace',
      itemBgOpacity: 'Opacidad del fondo',
      itemRadius: 'Radio de esquina',
      iconSize: 'Tamaño del icono',
      itemWidth: 'Ancho del bloque',
      columns: 'Columnas',
      columnsAuto: 'Auto',
      tileBgColor: 'Color de fondo del icono',
      tileBgOpacity: 'Opacidad de fondo del icono',
      tileBlur: 'Desenfoque del icono',
      tileBorderEnabled: 'Borde en los iconos',
      labelSize: 'Tamaño de etiqueta',
      useMonogramOnly: 'Usar solo iniciales (sin favicon)',
      manageSitesTitle: 'Tus sitios personalizados',
      firefoxFallbackNote:
        'En Firefox usa automáticamente «browser.topSites». En vista previa web usa tu lista personalizada.',
      moveUp: 'Subir',
      moveDown: 'Bajar',
    },
  },
  en: {
    back: 'Back',
    search: 'Search',
    openInNewTab: 'Open in a new tab',
    customEngine: 'Custom',
    customIframeTitle: 'Custom iframe',
    defaultLinkName: 'Link',
    usernamePlaceholder: 'username',
    fontNames: {
      mono: 'Monospace',
      system: 'System',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Alpine Dusk',
      'desert-twilight': 'Desert Twilight',
      'nordic-fjord': 'Nordic Fjord',
      'forest-mist': 'Forest Mist',
    },
    surfaceModes: {
      transparent: 'Transparent',
      solid: 'Solid color',
      frosted: 'Frosted glass',
    },
    orientations: {
      landscape: 'Landscape',
      portrait: 'Portrait',
      squarish: 'Squarish',
    },
    contentFilters: {
      low: 'Standard (low)',
      high: 'Strict (high)',
    },
    iconStyles: {
      rounded: 'Rounded',
      circle: 'Circle',
      square: 'Square',
      squircle: 'Squircle',
      none: 'No background',
    },
    align: {
      left: 'Left',
      center: 'Center',
      right: 'Right',
    },
    textTransform: {
      none: 'Normal',
      uppercase: 'UPPERCASE',
      capitalize: 'Capitalize',
    },
    dateFormats: {
      long: 'Long',
      short: 'Short',
      numeric: 'Numeric',
    },
    countdownFormats: {
      twoUnits: '2 units',
      detailed: 'Detailed',
    },
    viajeLayouts: {
      inline: 'Inline',
      stacked: 'Stacked',
    },
    autoplay: {
      title: 'Auto-rotation & preload',
      newTabToggle: 'New photo on each new tab',
      intervalLabel: 'Auto-rotation interval',
      intervalOff: 'Off',
      minutesUnit: ' min',
      preloadLabel: 'Preloaded photos on standby',
      preloadHint:
        'Cached photos are displayed first to prevent black screens. When offline, one of the 4 built-in photos is used.',
      queueReady: 'Preloaded:',
      refillBtn: 'Preload now',
      customUrlListLabel: 'URL list to rotate (one per line)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Local image gallery',
      localGalleryAdd: 'Add images',
      localGalleryEmpty: 'No local images added yet.',
    },
    widgetExtra: {
      showYear: 'Show year',
      dateFormat: 'Date format',
      dateOnTop: 'Date above time',
      dateColor: 'Date color',
      textAlign: 'Alignment',
      letterSpacing: 'Letter spacing',
      gap: 'Spacing',
      placeholder: 'Placeholder text',
      showEngineSelector: 'Show engine selector',
      showSearchIcon: 'Show search icon',
      clearOnSubmit: 'Clear on submit',
      autoFocus: 'Auto-focus',
      textColor: 'Text color',
      percentageColor: 'Percentage color',
      showGlowDot: 'Glowing bar dot',
      barHeight: 'Bar thickness',
      titleColor: 'Title color',
      sparkleSize: 'Sparkle size',
      customStartPrefix: 'Start prefix',
      showHeartIcon: 'Show heart icon',
      showBpmHint: 'Show BPM label',
      pulseIntensity: 'Pulse intensity',
      textTransform: 'Text case',
      autoShuffleMinutes: 'Auto-shuffle greeting',
      layout: 'Layout',
      showSpeedHint: 'Show current speed',
      showHeader: 'Show header bar',
      allowFullscreen: 'Allow fullscreen',
      headerBgColor: 'Header bar color',
      showTitle: 'Show title',
      lineHeight: 'Line height',
      readOnly: 'Read-only',
      labelColor: 'Label color',
      doneText: 'Text when finished',
      showSublabel: 'Show subtitle',
      format: 'Format',
      showIcons: 'Show favicons',
      showArrow: 'Show arrow',
      itemBgColor: 'Link background',
      itemBgOpacity: 'Background opacity',
      itemRadius: 'Corner radius',
      iconSize: 'Icon size',
      itemWidth: 'Item width',
      columns: 'Columns',
      columnsAuto: 'Auto',
      tileBgColor: 'Icon background color',
      tileBgOpacity: 'Icon background opacity',
      tileBlur: 'Icon blur',
      tileBorderEnabled: 'Icon border',
      labelSize: 'Label size',
      useMonogramOnly: 'Initials only (no favicon)',
      manageSitesTitle: 'Your custom sites',
      firefoxFallbackNote:
        'In Firefox, automatically uses “browser.topSites”. In web preview, uses your custom list.',
      moveUp: 'Move up',
      moveDown: 'Move down',
    },
  },
  ru: {
    back: 'Назад',
    search: 'Поиск',
    openInNewTab: 'Открыть в новой вкладке',
    customEngine: 'Свой',
    customIframeTitle: 'Пользовательский iframe',
    defaultLinkName: 'Ссылка',
    usernamePlaceholder: 'имя_пользователя',
    fontNames: {
      mono: 'Моноширинный',
      system: 'Системный',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Альпийские сумерки',
      'desert-twilight': 'Закат в пустыне',
      'nordic-fjord': 'Северный фьорд',
      'forest-mist': 'Туманный лес',
    },
    surfaceModes: {
      transparent: 'Прозрачный',
      solid: 'Цветной фон',
      frosted: 'Матовое стекло',
    },
    orientations: {
      landscape: 'Альбомная',
      portrait: 'Портретная',
      squarish: 'Квадратная',
    },
    contentFilters: {
      low: 'Стандартный (low)',
      high: 'Строгий (high)',
    },
    iconStyles: {
      rounded: 'Скруглённый',
      circle: 'Круг',
      square: 'Квадрат',
      squircle: 'Плавный',
      none: 'Без фона',
    },
    align: {
      left: 'Слева',
      center: 'По центру',
      right: 'Справа',
    },
    textTransform: {
      none: 'Обычный',
      uppercase: 'ЗАГЛАВНЫЕ',
      capitalize: 'С заглавной',
    },
    dateFormats: {
      long: 'Длинный',
      short: 'Короткий',
      numeric: 'Цифровой',
    },
    countdownFormats: {
      twoUnits: '2 единицы',
      detailed: 'Подробный',
    },
    viajeLayouts: {
      inline: 'В строку',
      stacked: 'В столбец',
    },
    autoplay: {
      title: 'Автосмена и предзагрузка',
      newTabToggle: 'Новое фото при открытии вкладки',
      intervalLabel: 'Интервал автосмены',
      intervalOff: 'Выкл.',
      minutesUnit: ' мин',
      preloadLabel: 'Предзагружено в запасе',
      preloadHint:
        'Сначала показываются кэшированные фото, чтобы не было чёрного экрана. Без сети используется одно из 4 встроенных фото.',
      queueReady: 'В запасе:',
      refillBtn: 'Догрузить сейчас',
      customUrlListLabel: 'Список URL для ротации (по одному в строке)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Локальная галерея',
      localGalleryAdd: 'Добавить изображения',
      localGalleryEmpty: 'Локальные изображения ещё не добавлены.',
    },
    widgetExtra: {
      showYear: 'Показывать год',
      dateFormat: 'Формат даты',
      dateOnTop: 'Дата над временем',
      dateColor: 'Цвет даты',
      textAlign: 'Выравнивание',
      letterSpacing: 'Межбуквенный интервал',
      gap: 'Отступ',
      placeholder: 'Подсказка в поле',
      showEngineSelector: 'Выбор поисковика',
      showSearchIcon: 'Иконка лупы',
      clearOnSubmit: 'Очищать после поиска',
      autoFocus: 'Автофокус',
      textColor: 'Цвет текста',
      percentageColor: 'Цвет процента',
      showGlowDot: 'Светящаяся точка на полосе',
      barHeight: 'Толщина полосы',
      titleColor: 'Цвет заголовка',
      sparkleSize: 'Размер искр',
      customStartPrefix: 'Префикс даты старта',
      showHeartIcon: 'Иконка сердца',
      showBpmHint: 'Подпись BPM',
      pulseIntensity: 'Сила пульсации',
      textTransform: 'Регистр букв',
      autoShuffleMinutes: 'Автосмена фразы',
      layout: 'Расположение',
      showSpeedHint: 'Показывать скорость',
      showHeader: 'Показывать верхнюю панель',
      allowFullscreen: 'Полный экран',
      headerBgColor: 'Цвет верхней панели',
      showTitle: 'Показывать заголовок',
      lineHeight: 'Межстрочный интервал',
      readOnly: 'Только чтение',
      labelColor: 'Цвет подписи',
      doneText: 'Текст по окончании',
      showSublabel: 'Показывать подпись',
      format: 'Формат',
      showIcons: 'Показывать фавиконки',
      showArrow: 'Показывать стрелку',
      itemBgColor: 'Фон ссылки',
      itemBgOpacity: 'Непрозрачность фона',
      itemRadius: 'Скругление углов',
      iconSize: 'Размер иконки',
      itemWidth: 'Ширина ячейки',
      columns: 'Столбцы',
      columnsAuto: 'Авто',
      tileBgColor: 'Фон иконки',
      tileBgOpacity: 'Непрозрачность фона иконки',
      tileBlur: 'Размытие иконки',
      tileBorderEnabled: 'Рамка иконок',
      labelSize: 'Размер подписи',
      useMonogramOnly: 'Только инициалы (без фавиконок)',
      manageSitesTitle: 'Ваши сайты',
      firefoxFallbackNote:
        'В Firefox автоматически используется «browser.topSites». В веб-превью отображается ваш список.',
      moveUp: 'Вверх',
      moveDown: 'Вниз',
    },
  },
  pl: {
    back: 'Wstecz',
    search: 'Szukaj',
    openInNewTab: 'Otwórz w nowej karcie',
    customEngine: 'Własna',
    customIframeTitle: 'Własny iframe',
    defaultLinkName: 'Link',
    usernamePlaceholder: 'nazwa_użytkownika',
    fontNames: {
      mono: 'Stałoszerokościowa',
      system: 'Systemowa',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Alpejski zmierzch',
      'desert-twilight': 'Zmierzch na pustyni',
      'nordic-fjord': 'Nordycki fiord',
      'forest-mist': 'Mglisty las',
    },
    surfaceModes: {
      transparent: 'Przezroczyste',
      solid: 'Jednolity kolor',
      frosted: 'Mrożone szkło',
    },
    orientations: {
      landscape: 'Pozioma',
      portrait: 'Pionowa',
      squarish: 'Kwadratowa',
    },
    contentFilters: {
      low: 'Standardowy (low)',
      high: 'Ścisły (high)',
    },
    iconStyles: {
      rounded: 'Zaokrąglony',
      circle: 'Koło',
      square: 'Kwadrat',
      squircle: 'Łagodny',
      none: 'Bez tła',
    },
    align: {
      left: 'Do lewej',
      center: 'Wyśrodkuj',
      right: 'Do prawej',
    },
    textTransform: {
      none: 'Normalny',
      uppercase: 'WIELKIE LITERY',
      capitalize: 'Jak w tytule',
    },
    dateFormats: {
      long: 'Długi',
      short: 'Krótki',
      numeric: 'Numeryczny',
    },
    countdownFormats: {
      twoUnits: '2 jednostki',
      detailed: 'Szczegółowy',
    },
    viajeLayouts: {
      inline: 'W linii',
      stacked: 'Jedno pod drugim',
    },
    autoplay: {
      title: 'Automatyczna zmiana i buforowanie',
      newTabToggle: 'Nowe zdjęcie przy otwarciu karty',
      intervalLabel: 'Interwał rotacji',
      intervalOff: 'Wył.',
      minutesUnit: ' min',
      preloadLabel: 'Zdjęcia w buforze',
      preloadHint:
        'Najpierw wyświetlane są zapisane zdjęcia, aby uniknąć czarnego ekranu. Bez internetu używane jest jedno z 4 wbudowanych zdjęć.',
      queueReady: 'W buforze:',
      refillBtn: 'Wczytaj bufor',
      customUrlListLabel: 'Lista adresów URL do rotacji (po jednym w linii)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Lokalna galeria obrazów',
      localGalleryAdd: 'Dodaj obrazy',
      localGalleryEmpty: 'Nie dodano jeszcze lokalnych obrazów.',
    },
    widgetExtra: {
      showYear: 'Pokaż rok',
      dateFormat: 'Format daty',
      dateOnTop: 'Data nad godziną',
      dateColor: 'Kolor daty',
      textAlign: 'Wyrównanie',
      letterSpacing: 'Odstęp między literami',
      gap: 'Odstęp',
      placeholder: 'Tekst zastępczy',
      showEngineSelector: 'Wybór wyszukiwarki',
      showSearchIcon: 'Ikona lupy',
      clearOnSubmit: 'Wyczyść po wyszukaniu',
      autoFocus: 'Autofokus',
      textColor: 'Kolor tekstu',
      percentageColor: 'Kolor procentu',
      showGlowDot: 'Świecąca kropka na pasku',
      barHeight: 'Grubość paska',
      titleColor: 'Kolor tytułu',
      sparkleSize: 'Rozmiar iskier',
      customStartPrefix: 'Prefiks startu',
      showHeartIcon: 'Ikona serca',
      showBpmHint: 'Etykieta BPM',
      pulseIntensity: 'Siła pulsu',
      textTransform: 'Wielkość liter',
      autoShuffleMinutes: 'Auto-zmiana powitania',
      layout: 'Układ',
      showSpeedHint: 'Pokaż prędkość',
      showHeader: 'Pokaż górny pasek',
      allowFullscreen: 'Pełny ekran',
      headerBgColor: 'Kolor paska górnego',
      showTitle: 'Pokaż tytuł',
      lineHeight: 'Interlinia',
      readOnly: 'Tylko do odczytu',
      labelColor: 'Kolor etykiety',
      doneText: 'Tekst po zakończeniu',
      showSublabel: 'Pokaż podpis',
      format: 'Format',
      showIcons: 'Pokaż ikony stron',
      showArrow: 'Pokaż strzałkę',
      itemBgColor: 'Tło linku',
      itemBgOpacity: 'Krycie tła',
      itemRadius: 'Zaokrąglenie rogów',
      iconSize: 'Rozmiar ikony',
      itemWidth: 'Szerokość elementu',
      columns: 'Kolumny',
      columnsAuto: 'Auto',
      tileBgColor: 'Kolor tła ikony',
      tileBgOpacity: 'Krycie tła ikony',
      tileBlur: 'Rozmycie tła ikony',
      tileBorderEnabled: 'Ramka ikon',
      labelSize: 'Rozmiar etykiety',
      useMonogramOnly: 'Tylko inicjały (bez ikon)',
      manageSitesTitle: 'Twoje własne strony',
      firefoxFallbackNote:
        'W Firefoxie automatycznie używa „browser.topSites”. W podglądzie web wyświetla Twoją listę.',
      moveUp: 'Wyżej',
      moveDown: 'Niżej',
    },
  },
  de: {
    back: 'Zurück',
    search: 'Suchen',
    openInNewTab: 'In neuem Tab öffnen',
    customEngine: 'Eigene',
    customIframeTitle: 'Eigenes Iframe',
    defaultLinkName: 'Link',
    usernamePlaceholder: 'benutzername',
    fontNames: {
      mono: 'Monospace',
      system: 'Systemschrift',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Alpendämmerung',
      'desert-twilight': 'Wüstendämmerung',
      'nordic-fjord': 'Nordischer Fjord',
      'forest-mist': 'Nebelwald',
    },
    surfaceModes: {
      transparent: 'Transparent',
      solid: 'Farbig',
      frosted: 'Milchglas',
    },
    orientations: {
      landscape: 'Querformat',
      portrait: 'Hochformat',
      squarish: 'Quadratisch',
    },
    contentFilters: {
      low: 'Standard (low)',
      high: 'Streng (high)',
    },
    iconStyles: {
      rounded: 'Abgerundet',
      circle: 'Kreis',
      square: 'Quadrat',
      squircle: 'Weich',
      none: 'Ohne Hintergrund',
    },
    align: {
      left: 'Links',
      center: 'Mitte',
      right: 'Rechts',
    },
    textTransform: {
      none: 'Normal',
      uppercase: 'GROSSBUCHSTABEN',
      capitalize: 'Großschreibung',
    },
    dateFormats: {
      long: 'Lang',
      short: 'Kurz',
      numeric: 'Numerisch',
    },
    countdownFormats: {
      twoUnits: '2 Einheiten',
      detailed: 'Detailliert',
    },
    viajeLayouts: {
      inline: 'In einer Zeile',
      stacked: 'Gestapelt',
    },
    autoplay: {
      title: 'Automatischer Wechsel & Vorladen',
      newTabToggle: 'Neues Foto beim Öffnen eines Tabs',
      intervalLabel: 'Wechselintervall',
      intervalOff: 'Aus',
      minutesUnit: ' Min.',
      preloadLabel: 'Vorgeladene Fotos im Puffer',
      preloadHint:
        'Zwischengespeicherte Fotos werden zuerst angezeigt, um schwarze Bildschirme zu vermeiden. Offline wird eines der 4 integrierten Fotos genutzt.',
      queueReady: 'Vorgeladen:',
      refillBtn: 'Jetzt vorladen',
      customUrlListLabel: 'URL-Liste zum Wechseln (eine pro Zeile)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Lokale Bildergalerie',
      localGalleryAdd: 'Bilder hinzufügen',
      localGalleryEmpty: 'Noch keine lokalen Bilder hinzugefügt.',
    },
    widgetExtra: {
      showYear: 'Jahr anzeigen',
      dateFormat: 'Datumsformat',
      dateOnTop: 'Datum über Uhrzeit',
      dateColor: 'Datumsfarbe',
      textAlign: 'Ausrichtung',
      letterSpacing: 'Buchstabenabstand',
      gap: 'Abstand',
      placeholder: 'Platzhaltertext',
      showEngineSelector: 'Suchmaschinen-Auswahl',
      showSearchIcon: 'Lupen-Symbol',
      clearOnSubmit: 'Nach Suche leeren',
      autoFocus: 'Automatischer Fokus',
      textColor: 'Textfarbe',
      percentageColor: 'Prozentfarbe',
      showGlowDot: 'Leuchtpunkt auf Balken',
      barHeight: 'Balkenhöhe',
      titleColor: 'Titelfarbe',
      sparkleSize: 'Sterngröße',
      customStartPrefix: 'Start-Präfix',
      showHeartIcon: 'Herzsymbol',
      showBpmHint: 'BPM-Beschriftung',
      pulseIntensity: 'Pulsstärke',
      textTransform: 'Groß-/Kleinschreibung',
      autoShuffleMinutes: 'Spruch automatisch wechseln',
      layout: 'Anordnung',
      showSpeedHint: 'Geschwindigkeit anzeigen',
      showHeader: 'Kopfzeile anzeigen',
      allowFullscreen: 'Vollbild erlauben',
      headerBgColor: 'Kopfzeilenfarbe',
      showTitle: 'Titel anzeigen',
      lineHeight: 'Zeilenhöhe',
      readOnly: 'Schreibgeschützt',
      labelColor: 'Beschriftungsfarbe',
      doneText: 'Text bei Zielerreichung',
      showSublabel: 'Untertitel anzeigen',
      format: 'Format',
      showIcons: 'Favicons anzeigen',
      showArrow: 'Pfeil anzeigen',
      itemBgColor: 'Hintergrundfarbe',
      itemBgOpacity: 'Hintergrund-Deckkraft',
      itemRadius: 'Eckenradius',
      iconSize: 'Symbolgröße',
      itemWidth: 'Elementbreite',
      columns: 'Spalten',
      columnsAuto: 'Auto',
      tileBgColor: 'Symbol-Hintergrundfarbe',
      tileBgOpacity: 'Symbol-Deckkraft',
      tileBlur: 'Symbol-Unschärfe',
      tileBorderEnabled: 'Symbolrahmen',
      labelSize: 'Schriftgröße',
      useMonogramOnly: 'Nur Initialen (ohne Favicon)',
      manageSitesTitle: 'Eigene Seiten',
      firefoxFallbackNote:
        'In Firefox wird automatisch „browser.topSites“ verwendet. In der Web-Vorschau erscheint deine eigene Liste.',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
    },
  },
  pt: {
    back: 'Voltar',
    search: 'Pesquisar',
    openInNewTab: 'Abrir em nova aba',
    customEngine: 'Personalizado',
    customIframeTitle: 'Iframe personalizado',
    defaultLinkName: 'Link',
    usernamePlaceholder: 'nome_de_usuario',
    fontNames: {
      mono: 'Monoespaçada',
      system: 'Sistema',
    },
    wallpaperTitles: {
      'alpine-dusk': 'Crepúsculo alpino',
      'desert-twilight': 'Anoitecer no deserto',
      'nordic-fjord': 'Fiorde nórdico',
      'forest-mist': 'Floresta nebulosa',
    },
    surfaceModes: {
      transparent: 'Transparente',
      solid: 'Cor sólida',
      frosted: 'Vidro fosco',
    },
    orientations: {
      landscape: 'Horizontal',
      portrait: 'Vertical',
      squarish: 'Quadrada',
    },
    contentFilters: {
      low: 'Padrão (low)',
      high: 'Estrito (high)',
    },
    iconStyles: {
      rounded: 'Arredondado',
      circle: 'Círculo',
      square: 'Quadrado',
      squircle: 'Suave',
      none: 'Sem fundo',
    },
    align: {
      left: 'Esquerda',
      center: 'Centro',
      right: 'Direita',
    },
    textTransform: {
      none: 'Normal',
      uppercase: 'MAIÚSCULAS',
      capitalize: 'Inicial maiúscula',
    },
    dateFormats: {
      long: 'Longo',
      short: 'Curto',
      numeric: 'Numérico',
    },
    countdownFormats: {
      twoUnits: '2 unidades',
      detailed: 'Detalhado',
    },
    viajeLayouts: {
      inline: 'Em linha',
      stacked: 'Empilhado',
    },
    autoplay: {
      title: 'Troca automática e pré-carregamento',
      newTabToggle: 'Nova foto ao abrir uma aba',
      intervalLabel: 'Intervalo de rotação',
      intervalOff: 'Desativado',
      minutesUnit: ' min',
      preloadLabel: 'Fotos pré-carregadas em fila',
      preloadHint:
        'As fotos em cache são exibidas primeiro para evitar tela preta. Sem internet, uma das 4 fotos integradas é usada.',
      queueReady: 'Em fila:',
      refillBtn: 'Pré-carregar agora',
      customUrlListLabel: 'Lista de URLs para alternar (uma por linha)',
      customUrlListPlaceholder: 'https://…\nhttps://…',
      localGalleryLabel: 'Galeria local de imagens',
      localGalleryAdd: 'Adicionar imagens',
      localGalleryEmpty: 'Nenhuma imagem local adicionada ainda.',
    },
    widgetExtra: {
      showYear: 'Mostrar ano',
      dateFormat: 'Formato da data',
      dateOnTop: 'Data acima da hora',
      dateColor: 'Cor da data',
      textAlign: 'Alinhamento',
      letterSpacing: 'Espaçamento entre letras',
      gap: 'Espaçamento',
      placeholder: 'Texto de ajuda',
      showEngineSelector: 'Mostrar seletor de busca',
      showSearchIcon: 'Mostrar ícone de lupa',
      clearOnSubmit: 'Limpar após buscar',
      autoFocus: 'Foco automático',
      textColor: 'Cor do texto',
      percentageColor: 'Cor da porcentagem',
      showGlowDot: 'Ponto luminoso na barra',
      barHeight: 'Espessura da barra',
      titleColor: 'Cor do título',
      sparkleSize: 'Tamanho dos brilhos',
      customStartPrefix: 'Prefixo inicial',
      showHeartIcon: 'Mostrar ícone de coração',
      showBpmHint: 'Mostrar rótulo BPM',
      pulseIntensity: 'Intensidade do pulso',
      textTransform: 'Capitalização',
      autoShuffleMinutes: 'Trocar frase automaticamente',
      layout: 'Disposição',
      showSpeedHint: 'Mostrar velocidade atual',
      showHeader: 'Mostrar barra superior',
      allowFullscreen: 'Permitir tela cheia',
      headerBgColor: 'Cor da barra superior',
      showTitle: 'Mostrar título',
      lineHeight: 'Altura da linha',
      readOnly: 'Somente leitura',
      labelColor: 'Cor do rótulo',
      doneText: 'Texto ao chegar a zero',
      showSublabel: 'Mostrar subtítulo',
      format: 'Formato',
      showIcons: 'Mostrar favicons',
      showArrow: 'Mostrar seta',
      itemBgColor: 'Fundo do link',
      itemBgOpacity: 'Opacidade do fundo',
      itemRadius: 'Raio da borda',
      iconSize: 'Tamanho do ícone',
      itemWidth: 'Largura do bloco',
      columns: 'Colunas',
      columnsAuto: 'Auto',
      tileBgColor: 'Cor de fundo do ícone',
      tileBgOpacity: 'Opacidade do ícone',
      tileBlur: 'Desfoque do ícone',
      tileBorderEnabled: 'Borda nos ícones',
      labelSize: 'Tamanho do rótulo',
      useMonogramOnly: 'Usar apenas iniciais (sem favicon)',
      manageSitesTitle: 'Seus sites personalizados',
      firefoxFallbackNote:
        'No Firefox usa automaticamente «browser.topSites». Na prévia web usa sua lista personalizada.',
      moveUp: 'Subir',
      moveDown: 'Descer',
    },
  },
};
