import { AppLanguage, BackgroundSource, BuiltinFontId } from '../types/app';

export interface OnboardingCopy {
  stepOf: (current: number, total: number) => string;
  back: string;
  next: string;
  skipStep: string;
  finish: string;
  startBtn: string;
  welcome: {
    title: string;
    subtitle: string;
    body: string;
    highlights: string[];
  };
  language: {
    title: string;
    subtitle: string;
    autoDetected: string;
  };
  fonts: {
    title: string;
    subtitle: string;
    defaultLabel: string;
    defaultDesc: string;
    noMixNote: string;
    sampleText: string;
    personalHeading: string;
    builtinDescs: Record<BuiltinFontId, string>;
  };
  widgets: {
    title: string;
    subtitle: string;
    skipNote: string;
    selectedCount: (count: number) => string;
    selectRecommended: string;
    selectAll: string;
    clearAll: string;
    skipToBasic: string;
    emptyWarning: string;
  };
  background: {
    title: string;
    subtitle: string;
    sourceLabel: string;
    builtinPickLabel: string;
    unsplashQueryLabel: string;
    unsplashKeyHint: string;
    customUrlLabel: string;
    customUrlPlaceholder: string;
    localHint: string;
    animLabel: string;
    animDirectionLabel: string;
    animDurationLabel: string;
    previewLabel: string;
    previewHint: string;
    sources: Record<BackgroundSource, { title: string; desc: string }>;
  };
  editorTour: {
    stepOf: (current: number, total: number) => string;
    skip: string;
    back: string;
    next: string;
    done: string;
    steps: {
      drag: { title: string; body: string };
      actions: { title: string; body: string };
      doneBtn: { title: string; body: string };
      settingsBtn: { title: string; body: string };
    };
  };
  settingsTour: {
    title: string;
    stepOf: (current: number, total: number) => string;
    skip: string;
    back: string;
    next: string;
    done: string;
    steps: {
      general: { title: string; body: string };
      background: { title: string; body: string };
      widgets: { title: string; body: string };
      searchSites: { title: string; body: string };
      dataExtension: { title: string; body: string };
    };
  };
}

export const ONBOARDING_COPY: Record<AppLanguage, OnboardingCopy> = {
  es: {
    stepOf: (c, t) => `Paso ${c} de ${t}`,
    back: 'Atrás',
    next: 'Siguiente',
    skipStep: 'Saltar este paso',
    finish: 'Finalizar y abrir pestaña',
    startBtn: 'Comenzar',
    welcome: {
      title: 'Te damos la bienvenida a Eifokladka',
      subtitle: 'Tu nueva pestaña personal, clara y totalmente configurable.',
      body: 'Antes de abrir tu pestaña, configuraremos juntos lo esencial en menos de un minuto. Podrás cambiar cualquier ajuste más adelante desde la configuración.',
      highlights: ['Idioma', 'Tipografía', 'Widgets', 'Fondos y animaciones'],
    },
    language: {
      title: 'Elige tu idioma',
      subtitle: 'Todo el asistente y la interfaz cambiarán al instante al idioma que prefieras.',
      autoDetected: 'Detectado del navegador',
    },
    fonts: {
      title: 'Configuración de fuentes',
      subtitle: 'Elige la tipografía principal para los textos y widgets de tu nueva pestaña.',
      defaultLabel: 'Combinación predeterminada',
      defaultDesc: 'Comfortaa para cirílico, Kalam para números y algunos símbolos, y Montserrat Alternates para todo lo demás.',
      noMixNote:
        'Nota: en este asistente no se pueden crear mezclas Unicode personalizadas. Podrás crearlas y subir tus propios archivos de fuente más tarde en Ajustes → General.',
      sampleText: '12:45 · Hola, ¿qué tal?',
      personalHeading: 'Fuentes personales disponibles',
      builtinDescs: {
        comfortaa: 'Geométrica suave y redondeada',
        kalam: 'Manuscrita cercana e informal',
        montserrat: 'Moderna con formas alternativas',
        playfair: 'Editorial clásica con remates',
        mono: 'Monoespaciada clara para números',
        system: 'Fuente nativa de tu sistema operativo',
      },
    },
    widgets: {
      title: 'Elige tus widgets iniciales',
      subtitle:
        'Marca los bloques que quieras ver. Se colocarán ordenados y listos para moverlos o redimensionarlos donde prefieras.',
      skipNote: 'Si saltas este paso, se cargarán únicamente el reloj y la barra de búsqueda.',
      selectedCount: (n) => (n === 1 ? '1 widget seleccionado' : `${n} widgets seleccionados`),
      selectRecommended: 'Recomendados',
      selectAll: 'Todos',
      clearAll: 'Solo básicos',
      skipToBasic: 'Saltar (hora y búsqueda)',
      emptyWarning: 'Si no seleccionas ninguno, se añadirán el reloj y la barra de búsqueda.',
    },
    background: {
      title: 'Fotos de fondo y animaciones',
      subtitle: 'Elige de dónde obtendrás las imágenes y cómo cambiarán entre sí.',
      sourceLabel: 'Fuente de imágenes',
      builtinPickLabel: 'Foto inicial integrada',
      unsplashQueryLabel: 'Tema de búsqueda (Unsplash)',
      unsplashKeyHint: 'Podrás añadir tu clave API en Ajustes → Fondo si usas Unsplash.',
      customUrlLabel: 'URL de imagen (opcional)',
      customUrlPlaceholder: 'https://ejemplo.com/mi-fondo.jpg',
      localHint: 'Podrás vincular la ruta de un archivo o carpeta local en Ajustes → Fondo.',
      animLabel: 'Animación de cambio',
      animDirectionLabel: 'Dirección / sentido',
      animDurationLabel: 'Duración',
      previewLabel: 'Vista previa',
      previewHint: 'La vista previa utiliza las fotos integradas sin consumir ninguna API.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Fotografías aleatorias de alta calidad en formato JPG.',
        },
        builtin: {
          title: 'Colección integrada',
          desc: '4 paisajes incluidos que funcionan siempre sin conexión.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Fotografías por tema o colección (requiere clave API opcional).',
        },
        customUrl: {
          title: 'URL externa',
          desc: 'Carga cualquier imagen desde un enlace directo.',
        },
        local: {
          title: 'Archivo o carpeta local',
          desc: 'Guarda solo la ruta del archivo o carpeta en tu equipo.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Saltar consejos',
      back: 'Atrás',
      next: 'Siguiente',
      done: 'Entendido',
      steps: {
        drag: {
          title: 'Mueve y redimensiona widgets',
          body: 'Estás en modo editor. Arrastra cualquier widget para colocarlo donde quieras y tira de sus esquinas para cambiar el tamaño.',
        },
        actions: {
          title: 'Ajustes rápidos de cada widget',
          body: 'En la barra superior de cada bloque puedes abrir sus ajustes individuales (colores, fuente, idioma y opciones), duplicarlo o eliminarlo.',
        },
        doneBtn: {
          title: 'Salir del modo editor',
          body: 'Pulsa «Listo» cuando termines de colocar tus widgets para fijar la vista y usar la pestaña con normalidad.',
        },
        settingsBtn: {
          title: 'Configuración completa',
          body: 'Pulsa el icono de engranaje (o Ctrl + ,) en cualquier momento para personalizar fondos, fuentes, CSS propio y volver a editar el diseño.',
        },
      },
    },
    settingsTour: {
      title: 'Recorrido rápido de ajustes',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Saltar recorrido',
      back: 'Atrás',
      next: 'Siguiente',
      done: 'Finalizar',
      steps: {
        general: {
          title: 'General y apariencia',
          body: 'Cambia el idioma, añade fuentes personales o mezclas Unicode, edita CSS personalizado, configura la rejilla y revierte cambios con Deshacer.',
        },
        background: {
          title: 'Fondo y transiciones',
          body: 'Gestiona la fuente de fotos, la cola de precarga (hasta 5), la rotación automática por tiempo, las animaciones y los créditos de imagen.',
        },
        widgets: {
          title: 'Widgets y temas',
          body: 'Añade nuevos widgets del catálogo, aplica cualquiera de los 4 temas visuales a todos los bloques o entra al modo editor.',
        },
        searchSites: {
          title: 'Buscador y sitios',
          body: 'Define tu motor de búsqueda predeterminado y edita la lista manual de accesos directos cuando no uses los más visitados.',
        },
        dataExtension: {
          title: 'Datos y extensión',
          body: 'Exporta o importa una copia de seguridad en JSON, consulta la guía para instalar en Firefox o restablece todo para repetir el asistente inicial.',
        },
      },
    },
  },
  en: {
    stepOf: (c, t) => `Step ${c} of ${t}`,
    back: 'Back',
    next: 'Next',
    skipStep: 'Skip this step',
    finish: 'Finish and open tab',
    startBtn: 'Get started',
    welcome: {
      title: 'Welcome to Eifokladka',
      subtitle: 'Your personal, calm, and fully customizable new tab.',
      body: 'Before opening your new tab, let us set up the essentials in under a minute. You can adjust anything later from Settings.',
      highlights: ['Language', 'Typography', 'Widgets', 'Wallpapers & animations'],
    },
    language: {
      title: 'Choose your language',
      subtitle: 'The setup assistant and entire interface will update immediately.',
      autoDetected: 'Detected from browser',
    },
    fonts: {
      title: 'Font configuration',
      subtitle: 'Pick the main typeface for your new tab interface and widgets.',
      defaultLabel: 'Default combination',
      defaultDesc: 'Comfortaa for Cyrillic, Kalam for numbers and some symbols, and Montserrat Alternates for everything else.',
      noMixNote:
        'Note: custom Unicode font mixes cannot be created here. You can create them and upload your own font files later in Settings → General.',
      sampleText: '12:45 · Hello, welcome!',
      personalHeading: 'Available personal fonts',
      builtinDescs: {
        comfortaa: 'Soft rounded geometric sans',
        kalam: 'Casual handwritten style',
        montserrat: 'Modern geometric with alternate shapes',
        playfair: 'Classic editorial serif',
        mono: 'Clean monospace for digits and data',
        system: 'Your operating system native font',
      },
    },
    widgets: {
      title: 'Pick your starting widgets',
      subtitle:
        'Select the widgets you want on your tab. They will be neatly arranged and ready to drag or resize anywhere.',
      skipNote: 'If you skip this step, only the clock and search bar will be loaded.',
      selectedCount: (n) => (n === 1 ? '1 widget selected' : `${n} widgets selected`),
      selectRecommended: 'Recommended',
      selectAll: 'All',
      clearAll: 'Basic only',
      skipToBasic: 'Skip (clock & search)',
      emptyWarning: 'With none selected, the clock and search bar will be loaded by default.',
    },
    background: {
      title: 'Background photos & animations',
      subtitle: 'Choose where your wallpapers come from and how transitions play.',
      sourceLabel: 'Image source',
      builtinPickLabel: 'Starting bundled photo',
      unsplashQueryLabel: 'Search topic (Unsplash)',
      unsplashKeyHint: 'You can add your API key later in Settings → Background when using Unsplash.',
      customUrlLabel: 'Image URL (optional)',
      customUrlPlaceholder: 'https://example.com/my-wallpaper.jpg',
      localHint: 'You can link a local file or folder path later in Settings → Background.',
      animLabel: 'Transition animation',
      animDirectionLabel: 'Direction',
      animDurationLabel: 'Duration',
      previewLabel: 'Preview',
      previewHint: 'Previews use bundled photos locally with zero API calls.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Random high-resolution JPG photography.',
        },
        builtin: {
          title: 'Bundled collection',
          desc: '4 included landscapes that always work offline.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Topic or collection photos (optional API key required).',
        },
        customUrl: {
          title: 'External URL',
          desc: 'Load any image directly from a link.',
        },
        local: {
          title: 'Local file or folder',
          desc: 'Stores only the local path without copying images.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Skip tips',
      back: 'Back',
      next: 'Next',
      done: 'Got it',
      steps: {
        drag: {
          title: 'Move and resize widgets',
          body: 'You are in edit mode. Drag any widget to position it anywhere and pull the corners to resize.',
        },
        actions: {
          title: 'Quick widget settings',
          body: 'Use the small bar on top of each widget to open its individual settings (colors, font, language), duplicate, or delete it.',
        },
        doneBtn: {
          title: 'Exit edit mode',
          body: 'Click "Done" once you are happy with your layout to lock positions and use your new tab normally.',
        },
        settingsBtn: {
          title: 'Full settings panel',
          body: 'Click the gear icon (or press Ctrl + ,) anytime to configure wallpapers, fonts, custom CSS, and edit your layout again.',
        },
      },
    },
    settingsTour: {
      title: 'Quick settings tour',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Skip tour',
      back: 'Back',
      next: 'Next',
      done: 'Finish',
      steps: {
        general: {
          title: 'General & appearance',
          body: 'Change language, add personal fonts or Unicode mixes, write custom CSS, configure the grid, and revert changes with Undo.',
        },
        background: {
          title: 'Background & transitions',
          body: 'Control wallpaper sources, preload queue (up to 5), timed rotation, transition animations, and photo credits.',
        },
        widgets: {
          title: 'Widgets & themes',
          body: 'Add widgets from the catalog, apply any of the 4 visual themes across every widget, or jump back into edit mode.',
        },
        searchSites: {
          title: 'Search & shortcuts',
          body: 'Set your default search engine and manage manual shortcut sites when not using top visited sites.',
        },
        dataExtension: {
          title: 'Data & Firefox',
          body: 'Export or import JSON backups, check the Firefox installation guide, or reset all settings to replay onboarding.',
        },
      },
    },
  },
  ru: {
    stepOf: (c, t) => `Шаг ${c} из ${t}`,
    back: 'Назад',
    next: 'Далее',
    skipStep: 'Пропустить этот шаг',
    finish: 'Завершить и открыть вкладку',
    startBtn: 'Начать',
    welcome: {
      title: 'Добро пожаловать в Эйфокладка',
      subtitle: 'Ваша личная, спокойная и полностью настраиваемая новая вкладка.',
      body: 'Перед открытием вкладки мы настроим главное меньше чем за минуту. Любой параметр можно будет изменить позже в настройках.',
      highlights: ['Язык', 'Шрифты', 'Виджеты', 'Фоны и анимации'],
    },
    language: {
      title: 'Выберите язык',
      subtitle: 'Мастер настройки и весь интерфейс сразу переключатся на выбранный язык.',
      autoDetected: 'Определён по браузеру',
    },
    fonts: {
      title: 'Выбор шрифтов',
      subtitle: 'Выберите основную типографику для интерфейса и виджетов новой вкладки.',
      defaultLabel: 'Комбинация по умолчанию',
      defaultDesc: 'Comfortaa для кириллицы, Kalam для цифр и некоторых символов, и Montserrat Alternates для всего остального.',
      noMixNote:
        'Примечание: создавать собственные Unicode-смеси шрифтов здесь нельзя. Вы сможете сделать это и загрузить свои файлы шрифтов позже в Настройки → Общие.',
      sampleText: '12:45 · Привет, как дела?',
      personalHeading: 'Доступные личные шрифты',
      builtinDescs: {
        comfortaa: 'Мягкий округлый геометрический гротеск',
        kalam: 'Непринуждённый рукописный стиль',
        montserrat: 'Современный с альтернативными формами',
        playfair: 'Классическая редакционная антиква',
        mono: 'Чёткий моноширинный для цифр',
        system: 'Системный шрифт вашей ОС',
      },
    },
    widgets: {
      title: 'Выберите стартовые виджеты',
      subtitle:
        'Отметьте нужные блоки. Они появятся на вкладке аккуратно расставленными и готовыми к перемещению.',
      skipNote: 'Если пропустить этот шаг, загрузятся только часы и строка поиска.',
      selectedCount: (n) => `Выбрано виджетов: ${n}`,
      selectRecommended: 'Рекомендуемые',
      selectAll: 'Все',
      clearAll: 'Только базовые',
      skipToBasic: 'Пропустить (часы и поиск)',
      emptyWarning: 'Если ничего не выбрать, загрузятся часы и строка поиска.',
    },
    background: {
      title: 'Фоновые фото и анимации',
      subtitle: 'Выберите источник изображений и стиль переходов между ними.',
      sourceLabel: 'Источник изображений',
      builtinPickLabel: 'Начальное встроенное фото',
      unsplashQueryLabel: 'Тема поиска (Unsplash)',
      unsplashKeyHint: 'API-ключ можно добавить позже в Настройки → Фон.',
      customUrlLabel: 'URL изображения (необязательно)',
      customUrlPlaceholder: 'https://example.com/wallpaper.jpg',
      localHint: 'Путь к локальному файлу или папке можно указать позже в Настройки → Фон.',
      animLabel: 'Анимация смены',
      animDirectionLabel: 'Направление',
      animDurationLabel: 'Длительность',
      previewLabel: 'Предпросмотр',
      previewHint: 'Предпросмотр использует встроенные фото без запросов к API.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Случайные качественные фотографии в формате JPG.',
        },
        builtin: {
          title: 'Встроенная коллекция',
          desc: '4 пейзажа, всегда работающие без интернета.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Фото по теме или коллекции (нужен необязательный API-ключ).',
        },
        customUrl: {
          title: 'Внешний URL',
          desc: 'Любое изображение по прямой ссылке.',
        },
        local: {
          title: 'Локальный файл или папка',
          desc: 'Сохраняется только путь без копирования файлов.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Пропустить подсказки',
      back: 'Назад',
      next: 'Далее',
      done: 'Понятно',
      steps: {
        drag: {
          title: 'Перемещайте и меняйте размер',
          body: 'Вы в режиме редактора. Перетаскивайте любой виджет в нужное место и тяните за углы, чтобы изменить размер.',
        },
        actions: {
          title: 'Быстрые настройки виджета',
          body: 'В верхней панели блока можно открыть его индивидуальные настройки (цвета, шрифт, язык), продублировать или удалить.',
        },
        doneBtn: {
          title: 'Выход из режима редактора',
          body: 'Нажмите «Готово», когда закончите расстановку, чтобы зафиксировать виджеты и пользоваться вкладкой как обычно.',
        },
        settingsBtn: {
          title: 'Полные настройки',
          body: 'Нажмите значок шестерёнки (или Ctrl + ,), чтобы настроить фоны, шрифты, свой CSS и снова отредактировать макет.',
        },
      },
    },
    settingsTour: {
      title: 'Краткий обзор настроек',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Пропустить обзор',
      back: 'Назад',
      next: 'Далее',
      done: 'Готово',
      steps: {
        general: {
          title: 'Общие и внешний вид',
          body: 'Язык, личные шрифты и Unicode-смеси, собственный CSS, сетка и кнопка отмены последнего действия.',
        },
        background: {
          title: 'Фон и переходы',
          body: 'Источник фотографий, очередь предзагрузки (до 5), автосмена по таймеру, анимации и подпись фото.',
        },
        widgets: {
          title: 'Виджеты и темы',
          body: 'Каталог виджетов, 4 готовые цветовые темы для всех блоков и переход в режим редактора.',
        },
        searchSites: {
          title: 'Поиск и сайты',
          body: 'Поисковик по умолчанию и ручной список быстрых ссылок, если не используются частые сайты.',
        },
        dataExtension: {
          title: 'Данные и Firefox',
          body: 'Экспорт/импорт резервной копии JSON, инструкция для Firefox и сброс настроек с повторным запуском мастера.',
        },
      },
    },
  },
  pl: {
    stepOf: (c, t) => `Krok ${c} z ${t}`,
    back: 'Wstecz',
    next: 'Dalej',
    skipStep: 'Pomiń ten krok',
    finish: 'Zakończ i otwórz kartę',
    startBtn: 'Rozpocznij',
    welcome: {
      title: 'Witaj w Eufokładka',
      subtitle: 'Twoja osobista, przejrzysta i w pełni konfigurowalna nowa karta.',
      body: 'Zanim otworzymy kartę, ustawimy wspólnie podstawy w mniej niż minutę. Każdą opcję zmienisz później w ustawieniach.',
      highlights: ['Język', 'Czcionki', 'Widżety', 'Tła i animacje'],
    },
    language: {
      title: 'Wybierz swój język',
      subtitle: 'Cały kreator i interfejs od razu przełączą się na wybrany język.',
      autoDetected: 'Wykryto z przeglądarki',
    },
    fonts: {
      title: 'Konfiguracja czcionek',
      subtitle: 'Wybierz główną typografię dla nowej karty i widżetów.',
      defaultLabel: 'Domyślne połączenie',
      defaultDesc: 'Comfortaa dla cyrylicy, Kalam dla cyfr i niektórych symboli oraz Montserrat Alternates dla całej reszty.',
      noMixNote:
        'Uwaga: tutaj nie można tworzyć własnych mieszanek Unicode. Zrobisz to oraz wgrasz własne pliki czcionek później w Ustawienia → Ogólne.',
      sampleText: '12:45 · Cześć, jak leci?',
      personalHeading: 'Dostępne własne czcionki',
      builtinDescs: {
        comfortaa: 'Miękki, zaokrąglony bezszeryfowiec',
        kalam: 'Swobodny styl odręczny',
        montserrat: 'Nowoczesna z alternatywnymi kształtami',
        playfair: 'Klasyczna szeryfowa czcionka redakcyjna',
        mono: 'Czytelna stałoszerokościowa dla cyfr',
        system: 'Natywna czcionka Twojego systemu',
      },
    },
    widgets: {
      title: 'Wybierz początkowe widżety',
      subtitle:
        'Zaznacz widżety, które chcesz mieć na karcie. Zostaną ułożone tak, aby od razu można je było przesuwać.',
      skipNote: 'Jeśli pominiesz ten krok, załadują się tylko zegar i pasek wyszukiwania.',
      selectedCount: (n) => `Wybrano widżetów: ${n}`,
      selectRecommended: 'Zalecane',
      selectAll: 'Wszystkie',
      clearAll: 'Tylko podstawowe',
      skipToBasic: 'Pomiń (zegar i szukanie)',
      emptyWarning: 'Bez żadnego wyboru załadują się zegar i pasek wyszukiwania.',
    },
    background: {
      title: 'Zdjęcia w tle i animacje',
      subtitle: 'Wybierz źródło obrazów oraz sposób przejść między nimi.',
      sourceLabel: 'Źródło obrazów',
      builtinPickLabel: 'Początkowe wbudowane zdjęcie',
      unsplashQueryLabel: 'Temat wyszukiwania (Unsplash)',
      unsplashKeyHint: 'Klucz API dodasz później w Ustawienia → Tło.',
      customUrlLabel: 'URL obrazu (opcjonalnie)',
      customUrlPlaceholder: 'https://przyklad.pl/tapeta.jpg',
      localHint: 'Ścieżkę do pliku lub folderu wskażesz później w Ustawienia → Tło.',
      animLabel: 'Animacja zmiany',
      animDirectionLabel: 'Kierunek',
      animDurationLabel: 'Czas trwania',
      previewLabel: 'Podgląd',
      previewHint: 'Podgląd korzysta z wbudowanych zdjęć bez żadnych zapytań API.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Losowe zdjęcia wysokiej jakości w formacie JPG.',
        },
        builtin: {
          title: 'Wbudowana kolekcja',
          desc: '4 krajobrazy działające zawsze bez internetu.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Zdjęcia według tematu lub kolekcji (opcjonalny klucz API).',
        },
        customUrl: {
          title: 'Zewnętrzny URL',
          desc: 'Dowolny obraz bezpośrednio z linku.',
        },
        local: {
          title: 'Plik lub folder lokalny',
          desc: 'Zapisuje wyłącznie ścieżkę bez kopiowania zdjęć.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Pomiń wskazówki',
      back: 'Wstecz',
      next: 'Dalej',
      done: 'Rozumiem',
      steps: {
        drag: {
          title: 'Przesuwaj i zmieniaj rozmiar',
          body: 'Jesteś w trybie edycji. Przeciągnij dowolny widżet w wybrane miejsce i pociągnij za rogi, aby zmienić jego rozmiar.',
        },
        actions: {
          title: 'Szybkie ustawienia widżetu',
          body: 'Na górnym pasku widżetu otworzysz jego ustawienia (kolory, czcionkę, język), zduplikujesz go lub usuniesz.',
        },
        doneBtn: {
          title: 'Wyjście z trybu edycji',
          body: 'Kliknij „Gotowe”, gdy skończysz układać widżety, aby zablokować układ i normalnie korzystać z karty.',
        },
        settingsBtn: {
          title: 'Pełne ustawienia',
          body: 'Kliknij ikonę koła zębatego (lub Ctrl + ,), aby dostosować tła, czcionki, własny CSS i ponownie edytować układ.',
        },
      },
    },
    settingsTour: {
      title: 'Szybki przewodnik po ustawieniach',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Pomiń przewodnik',
      back: 'Wstecz',
      next: 'Dalej',
      done: 'Zakończ',
      steps: {
        general: {
          title: 'Ogólne i wygląd',
          body: 'Język, własne czcionki i mieszanki Unicode, własny CSS, siatka oraz przycisk cofania zmian.',
        },
        background: {
          title: 'Tło i przejścia',
          body: 'Źródło zdjęć, kolejka wstępnego ładowania (do 5), automatyczna rotacja, animacje i podpis autora.',
        },
        widgets: {
          title: 'Widżety i motywy',
          body: 'Dodawanie widżetów z katalogu, 4 spójne motywy kolorystyczne oraz przejście do trybu edycji.',
        },
        searchSites: {
          title: 'Wyszukiwarka i strony',
          body: 'Domyślna wyszukiwarka oraz ręczna lista skrótów, gdy nie używasz najczęściej odwiedzanych stron.',
        },
        dataExtension: {
          title: 'Dane i Firefox',
          body: 'Eksport/import kopii zapasowej JSON, instrukcja instalacji w Firefox oraz reset ustawień z powrotem do kreatora.',
        },
      },
    },
  },
  de: {
    stepOf: (c, t) => `Schritt ${c} von ${t}`,
    back: 'Zurück',
    next: 'Weiter',
    skipStep: 'Schritt überspringen',
    finish: 'Fertigstellen & Tab öffnen',
    startBtn: 'Los geht’s',
    welcome: {
      title: 'Willkommen bei Eifokladka',
      subtitle: 'Dein persönlicher, ruhiger und vollständig anpassbarer Neuer Tab.',
      body: 'Bevor wir deinen Tab öffnen, richten wir in weniger als einer Minute das Wichtigste ein. Du kannst alles später in den Einstellungen ändern.',
      highlights: ['Sprache', 'Schriften', 'Widgets', 'Hintergründe & Animationen'],
    },
    language: {
      title: 'Wähle deine Sprache',
      subtitle: 'Der Assistent und die gesamte Oberfläche wechseln sofort zur gewählten Sprache.',
      autoDetected: 'Vom Browser erkannt',
    },
    fonts: {
      title: 'Schriftkonfiguration',
      subtitle: 'Wähle die Hauptschrift für deinen neuen Tab und deine Widgets.',
      defaultLabel: 'Standardkombination',
      defaultDesc: 'Comfortaa für Kyrillisch, Kalam für Zahlen und einige Symbole sowie Montserrat Alternates für alles Übrige.',
      noMixNote:
        'Hinweis: Eigene Unicode-Schriftmischungen können hier nicht erstellt werden. Das und eigene Schriftdateien findest du später unter Einstellungen → Allgemein.',
      sampleText: '12:45 · Hallo, wie geht’s?',
      personalHeading: 'Verfügbare eigene Schriften',
      builtinDescs: {
        comfortaa: 'Weiche, abgerundete geometrische Sans',
        kalam: 'Lässige Handschriftoptik',
        montserrat: 'Modern mit alternativen Formen',
        playfair: 'Klassische redaktionelle Serifenschrift',
        mono: 'Klare Monospace für Zahlen',
        system: 'Native Schrift deines Systems',
      },
    },
    widgets: {
      title: 'Wähle deine Start-Widgets',
      subtitle:
        'Markiere die gewünschten Widgets. Sie werden sauber platziert und lassen sich sofort verschieben.',
      skipNote: 'Wenn du diesen Schritt überspringst, werden nur Uhr und Suchleiste geladen.',
      selectedCount: (n) => (n === 1 ? '1 Widget ausgewählt' : `${n} Widgets ausgewählt`),
      selectRecommended: 'Empfohlen',
      selectAll: 'Alle',
      clearAll: 'Nur Basis',
      skipToBasic: 'Überspringen (Uhr & Suche)',
      emptyWarning: 'Ohne Auswahl werden Uhr und Suchleiste geladen.',
    },
    background: {
      title: 'Hintergrundbilder & Animationen',
      subtitle: 'Wähle deine Bildquelle und den Übergang zwischen den Fotos.',
      sourceLabel: 'Bildquelle',
      builtinPickLabel: 'Integriertes Startbild',
      unsplashQueryLabel: 'Suchthema (Unsplash)',
      unsplashKeyHint: 'Deinen API-Schlüssel kannst du später unter Einstellungen → Hintergrund eintragen.',
      customUrlLabel: 'Bild-URL (optional)',
      customUrlPlaceholder: 'https://beispiel.de/hintergrund.jpg',
      localHint: 'Lokale Datei- oder Ordnerpfade verknüpfst du später unter Einstellungen → Hintergrund.',
      animLabel: 'Wechselanimation',
      animDirectionLabel: 'Richtung',
      animDurationLabel: 'Dauer',
      previewLabel: 'Vorschau',
      previewHint: 'Die Vorschau nutzt integrierte Fotos ohne API-Aufrufe.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Zufällige hochauflösende JPG-Fotografien.',
        },
        builtin: {
          title: 'Integrierte Sammlung',
          desc: '4 Landschaften, die immer offline funktionieren.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Fotos nach Thema oder Sammlung (optionaler API-Schlüssel).',
        },
        customUrl: {
          title: 'Externe URL',
          desc: 'Beliebiges Bild direkt über einen Link laden.',
        },
        local: {
          title: 'Lokale Datei oder Ordner',
          desc: 'Speichert nur den Pfad ohne Kopieren der Bilder.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Tipps überspringen',
      back: 'Zurück',
      next: 'Weiter',
      done: 'Verstanden',
      steps: {
        drag: {
          title: 'Widgets verschieben & skalieren',
          body: 'Du bist im Bearbeitungsmodus. Ziehe jedes Widget an die gewünschte Stelle und passe die Größe über die Ecken an.',
        },
        actions: {
          title: 'Schnelle Widget-Optionen',
          body: 'Über die kleine Leiste über jedem Widget öffnest du Farben, Schrift und Sprache oder duplizierst und löschst es.',
        },
        doneBtn: {
          title: 'Bearbeitungsmodus beenden',
          body: 'Klicke auf „Fertig“, sobald dein Layout passt, um die Positionen zu fixieren.',
        },
        settingsBtn: {
          title: 'Alle Einstellungen',
          body: 'Öffne über das Zahnrad (oder Strg + ,) jederzeit Hintergründe, Schriften, eigenes CSS und den Editor.',
        },
      },
    },
    settingsTour: {
      title: 'Kurzer Rundgang',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Rundgang überspringen',
      back: 'Zurück',
      next: 'Weiter',
      done: 'Fertig',
      steps: {
        general: {
          title: 'Allgemein & Stil',
          body: 'Sprache, eigene Schriften und Unicode-Mischungen, eigenes CSS, Raster und Rückgängig-Funktion.',
        },
        background: {
          title: 'Hintergrund & Übergänge',
          body: 'Bildquelle, Vorlade-Warteschlange (bis zu 5), Zeitrotation, Animationen und Bildnachweis.',
        },
        widgets: {
          title: 'Widgets & Themes',
          body: 'Widget-Katalog, 4 stimmige Farbthemes für alle Widgets und schneller Wechsel in den Editor.',
        },
        searchSites: {
          title: 'Suche & Seiten',
          body: 'Standard-Suchmaschine und manuelle Schnellzugriffe für häufige Seiten.',
        },
        dataExtension: {
          title: 'Daten & Firefox',
          body: 'JSON-Backup exportieren/importieren, Firefox-Anleitung und kompletter Reset mit erneutem Startassistenten.',
        },
      },
    },
  },
  pt: {
    stepOf: (c, t) => `Passo ${c} de ${t}`,
    back: 'Voltar',
    next: 'Avançar',
    skipStep: 'Pular este passo',
    finish: 'Concluir e abrir aba',
    startBtn: 'Começar',
    welcome: {
      title: 'Boas-vindas ao Eifokladka',
      subtitle: 'Sua nova aba pessoal, limpa e totalmente personalizável.',
      body: 'Antes de abrir sua aba, vamos ajustar o essencial em menos de um minuto. Você poderá mudar tudo depois nas configurações.',
      highlights: ['Idioma', 'Fontes', 'Widgets', 'Fundos e animações'],
    },
    language: {
      title: 'Escolha seu idioma',
      subtitle: 'O assistente e toda a interface mudarão imediatamente para o idioma selecionado.',
      autoDetected: 'Detectado do navegador',
    },
    fonts: {
      title: 'Configuração de fontes',
      subtitle: 'Escolha a tipografia principal para a nova aba e seus widgets.',
      defaultLabel: 'Combinação padrão',
      defaultDesc: 'Comfortaa para cirílico, Kalam para números e alguns símbolos e Montserrat Alternates para todo o resto.',
      noMixNote:
        'Nota: não é possível criar misturas Unicode personalizadas aqui. Você poderá criá-las e enviar seus arquivos de fonte depois em Configurações → Geral.',
      sampleText: '12:45 · Olá, tudo bem?',
      personalHeading: 'Fontes pessoais disponíveis',
      builtinDescs: {
        comfortaa: 'Geométrica suave e arredondada',
        kalam: 'Estilo manuscrito descontraído',
        montserrat: 'Moderna com formas alternativas',
        playfair: 'Serifada editorial clássica',
        mono: 'Monoespaçada clara para números',
        system: 'Fonte nativa do seu sistema',
      },
    },
    widgets: {
      title: 'Escolha seus widgets iniciais',
      subtitle:
        'Selecione os blocos desejados. Eles aparecerão organizados e prontos para mover ou redimensionar.',
      skipNote: 'Se pular este passo, serão carregados apenas o relógio e a barra de busca.',
      selectedCount: (n) => (n === 1 ? '1 widget selecionado' : `${n} widgets selecionados`),
      selectRecommended: 'Recomendados',
      selectAll: 'Todos',
      clearAll: 'Só básicos',
      skipToBasic: 'Pular (hora e busca)',
      emptyWarning: 'Sem seleção, o relógio e a barra de busca serão adicionados.',
    },
    background: {
      title: 'Fotos de fundo e animações',
      subtitle: 'Escolha a origem das imagens e como elas vão alternar.',
      sourceLabel: 'Fonte de imagens',
      builtinPickLabel: 'Foto inicial integrada',
      unsplashQueryLabel: 'Tema de busca (Unsplash)',
      unsplashKeyHint: 'Você poderá adicionar sua chave de API depois em Configurações → Fundo.',
      customUrlLabel: 'URL da imagem (opcional)',
      customUrlPlaceholder: 'https://exemplo.com/fundo.jpg',
      localHint: 'Você poderá vincular um arquivo ou pasta local depois em Configurações → Fundo.',
      animLabel: 'Animação de troca',
      animDirectionLabel: 'Direção',
      animDurationLabel: 'Duração',
      previewLabel: 'Prévia',
      previewHint: 'A prévia usa as fotos integradas sem nenhuma chamada de API.',
      sources: {
        picsum: {
          title: 'Picsum Photos',
          desc: 'Fotografias aleatórias de alta resolução em JPG.',
        },
        builtin: {
          title: 'Coleção integrada',
          desc: '4 paisagens incluídas que funcionam sempre offline.',
        },
        unsplash: {
          title: 'Unsplash',
          desc: 'Fotos por tema ou coleção (chave API opcional).',
        },
        customUrl: {
          title: 'URL externa',
          desc: 'Carregue qualquer imagem diretamente por um link.',
        },
        local: {
          title: 'Arquivo ou pasta local',
          desc: 'Salva apenas o caminho sem copiar imagens.',
        },
      },
    },
    editorTour: {
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Pular dicas',
      back: 'Voltar',
      next: 'Avançar',
      done: 'Entendi',
      steps: {
        drag: {
          title: 'Mova e redimensione widgets',
          body: 'Você está no modo de edição. Arraste qualquer widget para onde quiser e puxe os cantos para redimensionar.',
        },
        actions: {
          title: 'Ajustes rápidos do widget',
          body: 'Na barra superior de cada bloco você abre os ajustes individuais (cores, fonte, idioma), duplica ou remove.',
        },
        doneBtn: {
          title: 'Sair do modo de edição',
          body: 'Clique em “Pronto” ao terminar de organizar os widgets para travar o layout e usar a aba normalmente.',
        },
        settingsBtn: {
          title: 'Configurações completas',
          body: 'Clique na engrenagem (ou Ctrl + ,) a qualquer momento para ajustar fundos, fontes, CSS próprio e editar novamente.',
        },
      },
    },
    settingsTour: {
      title: 'Tour rápido pelas configurações',
      stepOf: (c, t) => `${c} / ${t}`,
      skip: 'Pular tour',
      back: 'Voltar',
      next: 'Avançar',
      done: 'Concluir',
      steps: {
        general: {
          title: 'Geral e aparência',
          body: 'Idioma, fontes pessoais e misturas Unicode, CSS personalizado, grade e botão Desfazer.',
        },
        background: {
          title: 'Fundo e transições',
          body: 'Fonte das fotos, fila de pré-carregamento (até 5), rotação automática, animações e créditos da imagem.',
        },
        widgets: {
          title: 'Widgets e temas',
          body: 'Catálogo de widgets, 4 temas visuais para todos os blocos e acesso rápido ao modo editor.',
        },
        searchSites: {
          title: 'Busca e sites',
          body: 'Mecanismo de busca padrão e lista manual de atalhos quando não usar os mais visitados.',
        },
        dataExtension: {
          title: 'Dados e Firefox',
          body: 'Exporte ou importe backups em JSON, veja o guia do Firefox ou redefina tudo para rever o assistente.',
        },
      },
    },
  },
};
