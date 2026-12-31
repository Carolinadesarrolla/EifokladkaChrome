import { AppLanguage } from '../types/app';

export interface NextCycleCopy {
  commandPalette: {
    placeholder: string;
    openTitle: string;
    emptyTitle: string;
    emptyHint: string;
    navigateHint: string;
    executeHint: string;
    closeHint: string;
    groups: {
      quick: string;
      layouts: string;
      widgets: string;
      settings: string;
      background: string;
    };
    actions: {
      toggleEdit: string;
      exitEdit: string;
      openSettings: string;
      toggleTheme: string;
      toggleResponsive: string;
      nextWallpaper: string;
      prevWallpaper: string;
      toggleLockWallpaper: string;
      undo: string;
      redo: string;
      switchLayout: (name: string) => string;
      inspectWidget: (name: string) => string;
      openTab: (name: string) => string;
    };
  };
  canvas: {
    responsiveTitle: string;
    responsiveDesc: string;
    adaptiveMode: string;
    fixedMode: string;
    snapToWidgets: string;
    reanchorNow: string;
    reanchoredToast: string;
    selectedCount: (n: number) => string;
    selectAll: string;
    clearSelection: string;
    alignLeft: string;
    alignCenterH: string;
    alignRight: string;
    alignTop: string;
    alignCenterV: string;
    alignBottom: string;
    distributeH: string;
    distributeV: string;
    matchWidth: string;
    matchHeight: string;
    undo: string;
    redo: string;
    nudgeHint: string;
  };
  todo: {
    filterAll: string;
    filterActive: string;
    filterDone: string;
    priorityNormal: string;
    priorityMedium: string;
    priorityHigh: string;
    cyclePriority: string;
    editHint: string;
    moveUp: string;
    moveDown: string;
    clearedUndo: (count: number) => string;
    undoBtn: string;
    noActiveItems: string;
    noDoneItems: string;
  };
  note: {
    editMode: string;
    previewMode: string;
    copyBtn: string;
    copied: string;
    wordsCount: (words: number, chars: number) => string;
    showWordCount: string;
    markdownHint: string;
    emptyPreview: string;
  };
  quickLinks: {
    addInline: string;
    titlePlaceholder: string;
    urlPlaceholder: string;
    groupPlaceholder: string;
    save: string;
    cancel: string;
    moveUp: string;
    moveDown: string;
    ungrouped: string;
    importBookmarks: string;
    importBookmarksDesc: string;
    importFolder: string;
    importSelected: (count: number) => string;
    bookmarksLoading: string;
    bookmarksPermissionNeeded: string;
    bookmarksGrantBtn: string;
    bookmarksWebNotice: string;
    bookmarksEmpty: string;
    bookmarksImported: (count: number) => string;
    bookmarksAlreadyPresent: string;
    invalidUrl: string;
  };
}

export const NEXT_CYCLE_COPY: Record<AppLanguage, NextCycleCopy> = {
  es: {
    commandPalette: {
      placeholder: 'Buscar acción, perfil, widget o ajuste…',
      openTitle: 'Paleta de comandos (Ctrl+K)',
      emptyTitle: 'Sin coincidencias',
      emptyHint: 'Prueba con «editar», «fondo», «tema», «tareas» o el nombre de un perfil.',
      navigateHint: 'Navegar',
      executeHint: 'Ejecutar',
      closeHint: 'Cerrar',
      groups: {
        quick: 'Acciones rápidas',
        layouts: 'Perfiles de diseño',
        widgets: 'Widgets activos',
        settings: 'Ajustes',
        background: 'Fondo de pantalla',
      },
      actions: {
        toggleEdit: 'Activar modo edición del lienzo',
        exitEdit: 'Salir del modo edición',
        openSettings: 'Abrir ajustes',
        toggleTheme: 'Alternar tema claro / oscuro de ajustes',
        toggleResponsive: 'Alternar lienzo adaptable / fijo',
        nextWallpaper: 'Siguiente fondo de pantalla',
        prevWallpaper: 'Fondo de pantalla anterior',
        toggleLockWallpaper: 'Bloquear / desbloquear fondo actual',
        undo: 'Deshacer último cambio',
        redo: 'Rehacer cambio',
        switchLayout: (name) => `Cambiar a perfil: ${name}`,
        inspectWidget: (name) => `Configurar widget: ${name}`,
        openTab: (name) => `Ir a ajustes · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Adaptación del lienzo',
      responsiveDesc: 'Ajusta posiciones suavemente al cambiar de monitor o dividir la ventana.',
      adaptiveMode: 'Adaptable',
      fixedMode: 'Fijo (px)',
      snapToWidgets: 'Guías magnéticas entre widgets',
      reanchorNow: 'Fijar tamaño actual como referencia',
      reanchoredToast: 'Referencia del lienzo actualizada',
      selectedCount: (n) => `${n} ${n === 1 ? 'seleccionado' : 'seleccionados'}`,
      selectAll: 'Seleccionar todo',
      clearSelection: 'Deseleccionar',
      alignLeft: 'Alinear a la izquierda',
      alignCenterH: 'Centrar horizontalmente',
      alignRight: 'Alinear a la derecha',
      alignTop: 'Alinear arriba',
      alignCenterV: 'Centrar verticalmente',
      alignBottom: 'Alinear abajo',
      distributeH: 'Distribuir horizontalmente',
      distributeV: 'Distribuir verticalmente',
      matchWidth: 'Igualar ancho',
      matchHeight: 'Igualar alto',
      undo: 'Deshacer',
      redo: 'Rehacer',
      nudgeHint: 'Flechas para mover · Shift+Flechas paso grande',
    },
    todo: {
      filterAll: 'Todas',
      filterActive: 'Pendientes',
      filterDone: 'Hechas',
      priorityNormal: 'Normal',
      priorityMedium: 'Media',
      priorityHigh: 'Alta',
      cyclePriority: 'Cambiar prioridad',
      editHint: 'Doble clic para editar',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      clearedUndo: (n) => `${n} ${n === 1 ? 'tarea eliminada' : 'tareas eliminadas'}`,
      undoBtn: 'Deshacer',
      noActiveItems: 'Todo al día',
      noDoneItems: 'Aún no hay tareas completadas',
    },
    note: {
      editMode: 'Editar',
      previewMode: 'Vista',
      copyBtn: 'Copiar nota',
      copied: 'Copiado',
      wordsCount: (w, c) => `${w} pal. · ${c} car.`,
      showWordCount: 'Mostrar contador de palabras',
      markdownHint: 'Admite # títulos, **negrita**, *cursiva*, listas y - [ ] tareas',
      emptyPreview: 'Nota vacía. Pulsa Editar para empezar a escribir.',
    },
    quickLinks: {
      addInline: 'Añadir enlace',
      titlePlaceholder: 'Nombre',
      urlPlaceholder: 'https://ejemplo.com',
      groupPlaceholder: 'Grupo (opcional)',
      save: 'Guardar',
      cancel: 'Cancelar',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      ungrouped: 'General',
      importBookmarks: 'Importar marcadores de Firefox',
      importBookmarksDesc: 'Solicita el permiso opcional de marcadores solo al pulsar.',
      importFolder: 'Importar carpeta',
      importSelected: (n) => `Importar (${n})`,
      bookmarksLoading: 'Leyendo marcadores…',
      bookmarksPermissionNeeded: 'Concede permiso opcional de lectura de marcadores para elegir una carpeta.',
      bookmarksGrantBtn: 'Conceder acceso a marcadores',
      bookmarksWebNotice: 'La importación de marcadores está disponible al ejecutar Eifokladka como extensión en Firefox.',
      bookmarksEmpty: 'No se encontraron marcadores con enlaces web.',
      bookmarksImported: (n) => `${n} ${n === 1 ? 'enlace importado' : 'enlaces importados'}`,
      bookmarksAlreadyPresent: 'Esos enlaces ya estaban en tu lista.',
      invalidUrl: 'Introduce una URL válida (http/https).',
    },
  },
  en: {
    commandPalette: {
      placeholder: 'Search action, layout profile, widget, or setting…',
      openTitle: 'Command palette (Ctrl+K)',
      emptyTitle: 'No matching commands',
      emptyHint: 'Try “edit”, “wallpaper”, “theme”, “todo”, or a saved layout name.',
      navigateHint: 'Navigate',
      executeHint: 'Run',
      closeHint: 'Close',
      groups: {
        quick: 'Quick actions',
        layouts: 'Layout profiles',
        widgets: 'Active widgets',
        settings: 'Settings',
        background: 'Wallpaper',
      },
      actions: {
        toggleEdit: 'Enter canvas edit mode',
        exitEdit: 'Exit edit mode',
        openSettings: 'Open settings',
        toggleTheme: 'Toggle light / dark settings theme',
        toggleResponsive: 'Toggle adaptive / fixed canvas',
        nextWallpaper: 'Next wallpaper',
        prevWallpaper: 'Previous wallpaper',
        toggleLockWallpaper: 'Lock / unlock current wallpaper',
        undo: 'Undo last change',
        redo: 'Redo change',
        switchLayout: (name) => `Switch to layout: ${name}`,
        inspectWidget: (name) => `Configure widget: ${name}`,
        openTab: (name) => `Open settings · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Canvas scaling',
      responsiveDesc: 'Proportionally adapts positions across monitors and split windows.',
      adaptiveMode: 'Adaptive',
      fixedMode: 'Fixed (px)',
      snapToWidgets: 'Smart snap to neighboring widgets',
      reanchorNow: 'Set current screen as reference',
      reanchoredToast: 'Canvas reference updated',
      selectedCount: (n) => `${n} selected`,
      selectAll: 'Select all',
      clearSelection: 'Clear selection',
      alignLeft: 'Align left',
      alignCenterH: 'Align horizontal center',
      alignRight: 'Align right',
      alignTop: 'Align top',
      alignCenterV: 'Align vertical center',
      alignBottom: 'Align bottom',
      distributeH: 'Distribute horizontally',
      distributeV: 'Distribute vertically',
      matchWidth: 'Match width',
      matchHeight: 'Match height',
      undo: 'Undo',
      redo: 'Redo',
      nudgeHint: 'Arrows to nudge · Shift+Arrows larger step',
    },
    todo: {
      filterAll: 'All',
      filterActive: 'Active',
      filterDone: 'Done',
      priorityNormal: 'Normal',
      priorityMedium: 'Medium',
      priorityHigh: 'High',
      cyclePriority: 'Cycle priority',
      editHint: 'Double-click to edit',
      moveUp: 'Move up',
      moveDown: 'Move down',
      clearedUndo: (n) => `Cleared ${n} ${n === 1 ? 'task' : 'tasks'}`,
      undoBtn: 'Undo',
      noActiveItems: 'All caught up',
      noDoneItems: 'No completed tasks yet',
    },
    note: {
      editMode: 'Edit',
      previewMode: 'View',
      copyBtn: 'Copy note',
      copied: 'Copied',
      wordsCount: (w, c) => `${w}w · ${c}c`,
      showWordCount: 'Show word count',
      markdownHint: 'Supports # headings, **bold**, *italic*, lists, and - [ ] tasks',
      emptyPreview: 'Empty note. Switch to Edit to start writing.',
    },
    quickLinks: {
      addInline: 'Add link',
      titlePlaceholder: 'Title',
      urlPlaceholder: 'https://example.com',
      groupPlaceholder: 'Group (optional)',
      save: 'Save',
      cancel: 'Cancel',
      moveUp: 'Move up',
      moveDown: 'Move down',
      ungrouped: 'General',
      importBookmarks: 'Import Firefox bookmarks',
      importBookmarksDesc: 'Requests the optional bookmarks permission only when clicked.',
      importFolder: 'Import folder',
      importSelected: (n) => `Import (${n})`,
      bookmarksLoading: 'Reading bookmarks…',
      bookmarksPermissionNeeded: 'Grant optional bookmarks permission to pick a folder.',
      bookmarksGrantBtn: 'Grant bookmarks access',
      bookmarksWebNotice: 'Bookmark import is available when running Eifokladka as a Firefox extension.',
      bookmarksEmpty: 'No web bookmarks found.',
      bookmarksImported: (n) => `Imported ${n} ${n === 1 ? 'link' : 'links'}`,
      bookmarksAlreadyPresent: 'Those links are already in your list.',
      invalidUrl: 'Enter a valid http(s) URL.',
    },
  },
  ru: {
    commandPalette: {
      placeholder: 'Поиск действия, профиля, виджета или настройки…',
      openTitle: 'Палитра команд (Ctrl+K)',
      emptyTitle: 'Ничего не найдено',
      emptyHint: 'Попробуйте «редактор», «фон», «тема», «задачи» или имя профиля.',
      navigateHint: 'Выбор',
      executeHint: 'Выполнить',
      closeHint: 'Закрыть',
      groups: {
        quick: 'Быстрые действия',
        layouts: 'Профили раскладки',
        widgets: 'Активные виджеты',
        settings: 'Настройки',
        background: 'Фон',
      },
      actions: {
        toggleEdit: 'Редактировать холст',
        exitEdit: 'Выйти из редактирования',
        openSettings: 'Открыть настройки',
        toggleTheme: 'Переключить светлую / тёмную тему настроек',
        toggleResponsive: 'Переключить адаптивный / фиксированный холст',
        nextWallpaper: 'Следующий фон',
        prevWallpaper: 'Предыдущий фон',
        toggleLockWallpaper: 'Закрепить / открепить текущий фон',
        undo: 'Отменить последнее действие',
        redo: 'Повторить действие',
        switchLayout: (name) => `Профиль: ${name}`,
        inspectWidget: (name) => `Настроить виджет: ${name}`,
        openTab: (name) => `Настройки · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Адаптация холста',
      responsiveDesc: 'Плавно подстраивает позиции под другой монитор или узкое окно.',
      adaptiveMode: 'Адаптивный',
      fixedMode: 'Фикс. (px)',
      snapToWidgets: 'Магнитные направляющие к виджетам',
      reanchorNow: 'Сохранить текущий экран как эталон',
      reanchoredToast: 'Эталон холста обновлён',
      selectedCount: (n) => `Выбрано: ${n}`,
      selectAll: 'Выбрать все',
      clearSelection: 'Снять выбор',
      alignLeft: 'По левому краю',
      alignCenterH: 'По центру горизонтально',
      alignRight: 'По правому краю',
      alignTop: 'По верхнему краю',
      alignCenterV: 'По центру вертикально',
      alignBottom: 'По нижнему краю',
      distributeH: 'Распределить по горизонтали',
      distributeV: 'Распределить по вертикали',
      matchWidth: 'Одинаковая ширина',
      matchHeight: 'Одинаковая высота',
      undo: 'Отменить',
      redo: 'Повторить',
      nudgeHint: 'Стрелки — сдвиг · Shift+Стрелки — крупный шаг',
    },
    todo: {
      filterAll: 'Все',
      filterActive: 'Активные',
      filterDone: 'Готовые',
      priorityNormal: 'Обычный',
      priorityMedium: 'Средний',
      priorityHigh: 'Высокий',
      cyclePriority: 'Сменить приоритет',
      editHint: 'Двойной клик для правки',
      moveUp: 'Выше',
      moveDown: 'Ниже',
      clearedUndo: (n) => `Удалено задач: ${n}`,
      undoBtn: 'Вернуть',
      noActiveItems: 'Все задачи выполнены',
      noDoneItems: 'Пока нет выполненных задач',
    },
    note: {
      editMode: 'Правка',
      previewMode: 'Вид',
      copyBtn: 'Копировать',
      copied: 'Скопировано',
      wordsCount: (w, c) => `${w} сл. · ${c} симв.`,
      showWordCount: 'Показывать счётчик слов',
      markdownHint: 'Поддержка # заголовков, **жирного**, *курсива*, списков и - [ ]',
      emptyPreview: 'Заметка пуста. Нажмите «Правка», чтобы написать.',
    },
    quickLinks: {
      addInline: 'Добавить ссылку',
      titlePlaceholder: 'Название',
      urlPlaceholder: 'https://example.com',
      groupPlaceholder: 'Группа (необязательно)',
      save: 'Сохранить',
      cancel: 'Отмена',
      moveUp: 'Выше',
      moveDown: 'Ниже',
      ungrouped: 'Общее',
      importBookmarks: 'Импорт закладок Firefox',
      importBookmarksDesc: 'Запрашивает опциональное разрешение только по нажатию.',
      importFolder: 'Импортировать папку',
      importSelected: (n) => `Импорт (${n})`,
      bookmarksLoading: 'Чтение закладок…',
      bookmarksPermissionNeeded: 'Разрешите чтение закладок, чтобы выбрать папку.',
      bookmarksGrantBtn: 'Разрешить доступ к закладкам',
      bookmarksWebNotice: 'Импорт закладок доступен в расширении Firefox.',
      bookmarksEmpty: 'Веб-закладки не найдены.',
      bookmarksImported: (n) => `Импортировано ссылок: ${n}`,
      bookmarksAlreadyPresent: 'Эти ссылки уже есть в списке.',
      invalidUrl: 'Введите корректный URL (http/https).',
    },
  },
  pl: {
    commandPalette: {
      placeholder: 'Szukaj akcji, profilu, widżetu lub ustawienia…',
      openTitle: 'Paleta poleceń (Ctrl+K)',
      emptyTitle: 'Brak wyników',
      emptyHint: 'Wpisz „edytuj”, „tło”, „motyw”, „zadania” lub nazwę profilu.',
      navigateHint: 'Nawigacja',
      executeHint: 'Uruchom',
      closeHint: 'Zamknij',
      groups: {
        quick: 'Szybkie akcje',
        layouts: 'Profile układu',
        widgets: 'Aktywne widżety',
        settings: 'Ustawienia',
        background: 'Tapeta',
      },
      actions: {
        toggleEdit: 'Włącz tryb edycji płótna',
        exitEdit: 'Zakończ edycję',
        openSettings: 'Otwórz ustawienia',
        toggleTheme: 'Przełącz jasny / ciemny motyw ustawień',
        toggleResponsive: 'Przełącz układ adaptacyjny / stały',
        nextWallpaper: 'Następna tapeta',
        prevWallpaper: 'Poprzednia tapeta',
        toggleLockWallpaper: 'Zablokuj / odblokuj tapetę',
        undo: 'Cofnij ostatnią zmianę',
        redo: 'Ponów zmianę',
        switchLayout: (name) => `Przełącz profil: ${name}`,
        inspectWidget: (name) => `Konfiguruj widżet: ${name}`,
        openTab: (name) => `Ustawienia · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Skalowanie płótna',
      responsiveDesc: 'Płynnie dopasowuje układ do innego monitora lub podzielonego okna.',
      adaptiveMode: 'Adaptacyjny',
      fixedMode: 'Stały (px)',
      snapToWidgets: 'Przyciąganie do sąsiednich widżetów',
      reanchorNow: 'Ustaw obecny ekran jako wzorzec',
      reanchoredToast: 'Zaktualizowano wzorzec płótna',
      selectedCount: (n) => `Zaznaczono: ${n}`,
      selectAll: 'Zaznacz wszystko',
      clearSelection: 'Odznacz',
      alignLeft: 'Wyrównaj do lewej',
      alignCenterH: 'Wyśrodkuj w poziomie',
      alignRight: 'Wyrównaj do prawej',
      alignTop: 'Wyrównaj do góry',
      alignCenterV: 'Wyśrodkuj w pionie',
      alignBottom: 'Wyrównaj do dołu',
      distributeH: 'Rozmieść poziomo',
      distributeV: 'Rozmieść pionowo',
      matchWidth: 'Wyrównaj szerokość',
      matchHeight: 'Wyrównaj wysokość',
      undo: 'Cofnij',
      redo: 'Ponów',
      nudgeHint: 'Strzałki: przesuń · Shift+Strzałki: większy krok',
    },
    todo: {
      filterAll: 'Wszystkie',
      filterActive: 'Aktywne',
      filterDone: 'Gotowe',
      priorityNormal: 'Normalny',
      priorityMedium: 'Średni',
      priorityHigh: 'Wysoki',
      cyclePriority: 'Zmień priorytet',
      editHint: 'Kliknij dwukrotnie, aby edytować',
      moveUp: 'W górę',
      moveDown: 'W dół',
      clearedUndo: (n) => `Usunięto zadania: ${n}`,
      undoBtn: 'Cofnij',
      noActiveItems: 'Wszystko zrobione',
      noDoneItems: 'Brak ukończonych zadań',
    },
    note: {
      editMode: 'Edytuj',
      previewMode: 'Podgląd',
      copyBtn: 'Kopiuj notatkę',
      copied: 'Skopiowano',
      wordsCount: (w, c) => `${w} sł. · ${c} zn.`,
      showWordCount: 'Pokaż licznik słów',
      markdownHint: 'Obsługuje # nagłówki, **pogrubienie**, *kursywę*, listy i - [ ]',
      emptyPreview: 'Pusta notatka. Przełącz na Edytuj, aby pisać.',
    },
    quickLinks: {
      addInline: 'Dodaj link',
      titlePlaceholder: 'Nazwa',
      urlPlaceholder: 'https://example.com',
      groupPlaceholder: 'Grupa (opcjonalnie)',
      save: 'Zapisz',
      cancel: 'Anuluj',
      moveUp: 'W górę',
      moveDown: 'W dół',
      ungrouped: 'Ogólne',
      importBookmarks: 'Importuj zakładki Firefox',
      importBookmarksDesc: 'Prosi o opcjonalne uprawnienie dopiero po kliknięciu.',
      importFolder: 'Importuj folder',
      importSelected: (n) => `Importuj (${n})`,
      bookmarksLoading: 'Wczytywanie zakładek…',
      bookmarksPermissionNeeded: 'Przyznaj opcjonalny dostęp do zakładek, aby wybrać folder.',
      bookmarksGrantBtn: 'Przyznaj dostęp do zakładek',
      bookmarksWebNotice: 'Import zakładek działa w rozszerzeniu Firefox.',
      bookmarksEmpty: 'Nie znaleziono zakładek WWW.',
      bookmarksImported: (n) => `Zaimportowano linków: ${n}`,
      bookmarksAlreadyPresent: 'Te linki są już na liście.',
      invalidUrl: 'Podaj prawidłowy adres URL (http/https).',
    },
  },
  de: {
    commandPalette: {
      placeholder: 'Aktion, Layout-Profil, Widget oder Einstellung suchen…',
      openTitle: 'Befehlspalette (Strg+K)',
      emptyTitle: 'Keine Treffer',
      emptyHint: 'Versuche „bearbeiten“, „Hintergrund“, „Design“, „Aufgaben“ oder ein Profil.',
      navigateHint: 'Navigieren',
      executeHint: 'Ausführen',
      closeHint: 'Schließen',
      groups: {
        quick: 'Schnellaktionen',
        layouts: 'Layout-Profile',
        widgets: 'Aktive Widgets',
        settings: 'Einstellungen',
        background: 'Hintergrund',
      },
      actions: {
        toggleEdit: 'Bearbeitungsmodus starten',
        exitEdit: 'Bearbeitung beenden',
        openSettings: 'Einstellungen öffnen',
        toggleTheme: 'Helles / dunkles Einstellungs-Design wechseln',
        toggleResponsive: 'Adaptives / festes Canvas wechseln',
        nextWallpaper: 'Nächstes Hintergrundbild',
        prevWallpaper: 'Vorheriges Hintergrundbild',
        toggleLockWallpaper: 'Hintergrund sperren / entsperren',
        undo: 'Letzte Änderung rückgängig',
        redo: 'Änderung wiederholen',
        switchLayout: (name) => `Profil wechseln: ${name}`,
        inspectWidget: (name) => `Widget anpassen: ${name}`,
        openTab: (name) => `Einstellungen · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Canvas-Anpassung',
      responsiveDesc: 'Passt Positionen bei Monitorwechsel oder geteiltem Fenster an.',
      adaptiveMode: 'Adaptiv',
      fixedMode: 'Fest (px)',
      snapToWidgets: 'Einrasten an Nachbar-Widgets',
      reanchorNow: 'Aktuelle Fenstergröße als Referenz',
      reanchoredToast: 'Canvas-Referenz aktualisiert',
      selectedCount: (n) => `${n} ausgewählt`,
      selectAll: 'Alle auswählen',
      clearSelection: 'Auswahl aufheben',
      alignLeft: 'Links ausrichten',
      alignCenterH: 'Horizontal zentrieren',
      alignRight: 'Rechts ausrichten',
      alignTop: 'Oben ausrichten',
      alignCenterV: 'Vertikal zentrieren',
      alignBottom: 'Unten ausrichten',
      distributeH: 'Horizontal verteilen',
      distributeV: 'Vertikal verteilen',
      matchWidth: 'Breite angleichen',
      matchHeight: 'Höhe angleichen',
      undo: 'Rückgängig',
      redo: 'Wiederholen',
      nudgeHint: 'Pfeiltasten bewegen · Shift+Pfeile größerer Schritt',
    },
    todo: {
      filterAll: 'Alle',
      filterActive: 'Offen',
      filterDone: 'Erledigt',
      priorityNormal: 'Normal',
      priorityMedium: 'Mittel',
      priorityHigh: 'Hoch',
      cyclePriority: 'Priorität ändern',
      editHint: 'Doppelklick zum Bearbeiten',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
      clearedUndo: (n) => `${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} entfernt`,
      undoBtn: 'Rückgängig',
      noActiveItems: 'Alles erledigt',
      noDoneItems: 'Noch keine erledigten Aufgaben',
    },
    note: {
      editMode: 'Bearbeiten',
      previewMode: 'Ansicht',
      copyBtn: 'Notiz kopieren',
      copied: 'Kopiert',
      wordsCount: (w, c) => `${w} W. · ${c} Z.`,
      showWordCount: 'Wortzähler anzeigen',
      markdownHint: 'Unterstützt # Überschriften, **Fett**, *Kursiv*, Listen & - [ ]',
      emptyPreview: 'Leere Notiz. Zum Schreiben auf Bearbeiten wechseln.',
    },
    quickLinks: {
      addInline: 'Link hinzufügen',
      titlePlaceholder: 'Titel',
      urlPlaceholder: 'https://beispiel.de',
      groupPlaceholder: 'Gruppe (optional)',
      save: 'Speichern',
      cancel: 'Abbrechen',
      moveUp: 'Nach oben',
      moveDown: 'Nach unten',
      ungrouped: 'Allgemein',
      importBookmarks: 'Firefox-Lesezeichen importieren',
      importBookmarksDesc: 'Fordert die optionale Berechtigung erst beim Klicken an.',
      importFolder: 'Ordner importieren',
      importSelected: (n) => `Importieren (${n})`,
      bookmarksLoading: 'Lesezeichen werden geladen…',
      bookmarksPermissionNeeded: 'Optionale Lesezeichen-Berechtigung erteilen, um Ordner zu wählen.',
      bookmarksGrantBtn: 'Lesezeichen-Zugriff erlauben',
      bookmarksWebNotice: 'Der Lesezeichen-Import ist in der Firefox-Erweiterung verfügbar.',
      bookmarksEmpty: 'Keine Web-Lesezeichen gefunden.',
      bookmarksImported: (n) => `${n} ${n === 1 ? 'Link' : 'Links'} importiert`,
      bookmarksAlreadyPresent: 'Diese Links sind bereits vorhanden.',
      invalidUrl: 'Gültige URL (http/https) eingeben.',
    },
  },
  pt: {
    commandPalette: {
      placeholder: 'Pesquisar ação, perfil, widget ou configuração…',
      openTitle: 'Paleta de comandos (Ctrl+K)',
      emptyTitle: 'Sem resultados',
      emptyHint: 'Tente “editar”, “fundo”, “tema”, “tarefas” ou o nome de um perfil.',
      navigateHint: 'Navegar',
      executeHint: 'Executar',
      closeHint: 'Fechar',
      groups: {
        quick: 'Ações rápidas',
        layouts: 'Perfis de layout',
        widgets: 'Widgets ativos',
        settings: 'Configurações',
        background: 'Papel de parede',
      },
      actions: {
        toggleEdit: 'Entrar no modo de edição',
        exitEdit: 'Sair da edição',
        openSettings: 'Abrir configurações',
        toggleTheme: 'Alternar tema claro / escuro das configurações',
        toggleResponsive: 'Alternar tela adaptável / fixa',
        nextWallpaper: 'Próximo papel de parede',
        prevWallpaper: 'Papel de parede anterior',
        toggleLockWallpaper: 'Fixar / soltar papel de parede',
        undo: 'Desfazer última alteração',
        redo: 'Refazer alteração',
        switchLayout: (name) => `Mudar para perfil: ${name}`,
        inspectWidget: (name) => `Configurar widget: ${name}`,
        openTab: (name) => `Configurações · ${name}`,
      },
    },
    canvas: {
      responsiveTitle: 'Adaptação da tela',
      responsiveDesc: 'Ajusta posições suavemente ao mudar de monitor ou dividir a janela.',
      adaptiveMode: 'Adaptável',
      fixedMode: 'Fixo (px)',
      snapToWidgets: 'Guias magnéticas entre widgets',
      reanchorNow: 'Definir tela atual como referência',
      reanchoredToast: 'Referência da tela atualizada',
      selectedCount: (n) => `${n} ${n === 1 ? 'selecionado' : 'selecionados'}`,
      selectAll: 'Selecionar tudo',
      clearSelection: 'Limpar seleção',
      alignLeft: 'Alinhar à esquerda',
      alignCenterH: 'Centralizar horizontalmente',
      alignRight: 'Alinhar à direita',
      alignTop: 'Alinhar acima',
      alignCenterV: 'Centralizar verticalmente',
      alignBottom: 'Alinhar abaixo',
      distributeH: 'Distribuir horizontalmente',
      distributeV: 'Distribuir verticalmente',
      matchWidth: 'Igualar largura',
      matchHeight: 'Igualar altura',
      undo: 'Desfazer',
      redo: 'Refazer',
      nudgeHint: 'Setas para mover · Shift+Setas passo maior',
    },
    todo: {
      filterAll: 'Todas',
      filterActive: 'Ativas',
      filterDone: 'Feitas',
      priorityNormal: 'Normal',
      priorityMedium: 'Média',
      priorityHigh: 'Alta',
      cyclePriority: 'Alternar prioridade',
      editHint: 'Clique duplo para editar',
      moveUp: 'Subir',
      moveDown: 'Descer',
      clearedUndo: (n) => `${n} ${n === 1 ? 'tarefa removida' : 'tarefas removidas'}`,
      undoBtn: 'Desfazer',
      noActiveItems: 'Tudo em dia',
      noDoneItems: 'Nenhuma tarefa concluída ainda',
    },
    note: {
      editMode: 'Editar',
      previewMode: 'Ver',
      copyBtn: 'Copiar nota',
      copied: 'Copiado',
      wordsCount: (w, c) => `${w} pal. · ${c} car.`,
      showWordCount: 'Mostrar contador de palavras',
      markdownHint: 'Suporta # títulos, **negrito**, *itálico*, listas e - [ ] tarefas',
      emptyPreview: 'Nota vazia. Clique em Editar para escrever.',
    },
    quickLinks: {
      addInline: 'Adicionar link',
      titlePlaceholder: 'Nome',
      urlPlaceholder: 'https://exemplo.com',
      groupPlaceholder: 'Grupo (opcional)',
      save: 'Salvar',
      cancel: 'Cancelar',
      moveUp: 'Subir',
      moveDown: 'Descer',
      ungrouped: 'Geral',
      importBookmarks: 'Importar favoritos do Firefox',
      importBookmarksDesc: 'Solicita a permissão opcional apenas ao clicar.',
      importFolder: 'Importar pasta',
      importSelected: (n) => `Importar (${n})`,
      bookmarksLoading: 'Lendo favoritos…',
      bookmarksPermissionNeeded: 'Conceda acesso opcional aos favoritos para escolher uma pasta.',
      bookmarksGrantBtn: 'Conceder acesso aos favoritos',
      bookmarksWebNotice: 'A importação de favoritos está disponível na extensão Firefox.',
      bookmarksEmpty: 'Nenhum favorito web encontrado.',
      bookmarksImported: (n) => `${n} ${n === 1 ? 'link importado' : 'links importados'}`,
      bookmarksAlreadyPresent: 'Esses links já estão na lista.',
      invalidUrl: 'Insira uma URL válida (http/https).',
    },
  },
};

export function getNextCycleCopy(lang: AppLanguage): NextCycleCopy {
  return NEXT_CYCLE_COPY[lang] || NEXT_CYCLE_COPY.es;
}
