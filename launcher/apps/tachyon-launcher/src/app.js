const sendIpc = msg => window.ipc.postMessage(JSON.stringify(msg));
const LANG_MAP = {
  ru: ['Настройки', 'Сохранения', 'Моды', 'Система', 'Консоль'],
  en: ['Settings', 'Saves', 'Mods', 'System', 'Console'],
  de: ['Einstellungen', 'Spielstände', 'Mods', 'System', 'Konsole'],
  es: ['Ajustes', 'Partidas', 'Mods', 'Sistema', 'Consola'],
  fr: ['Paramètres', 'Sauvegardes', 'Mods', 'Système', 'Console'],
  pl: ['Ustawienia', 'Zapisy', 'Mody', 'System', 'Konsola'],
  'pt-BR': ['Configurações', 'Saves', 'Mods', 'Sistema', 'Console'],
  tr: ['Ayarlar', 'Kayıtlar', 'Modlar', 'Sistem', 'Konsol'],
  'zh-CN': ['设置', '存档', '模组', '系统', '控制台'],
  'zh-TW': ['設定', '存檔', '模組', '系統', '控制台'],
};
const UI_LOC = {
  ru: {
    sys: 'Система', preset: 'Пресет', game: 'Игра', ready: 'Готов к запуску', readyPlay: 'Готов к запуску',
    pickGame: 'Укажите папку с игрой', savedNote: 'Изменения сохраняются в options.ini', savedKey: 'Сохранено',
    playBtn: 'ИГРАТЬ', prepShaders: 'Подготовить шейдеры', prepPlay: 'Подготовить и играть', clearCache: 'Очистить кэш',
    qualityPreset: 'Пресет качества', gameFound: 'game_scarlett_master.exe найден', gameMissing: 'game_scarlett_master.exe не найден',
    savesLabel: 'Сохранения', files: 'файлов', gameReady: 'Готова', gameNotSet: 'Не выбрана',
    subGraphics: 'Графика', subDisplay: 'Экран', subControls: 'Управление', subInterface: 'Интерфейс', subAdvanced: 'Дополнительно', subFolders: 'Папки',
    searchSettings: 'Поиск настроек...', pick: 'Выбрать', open: 'Открыть', openFolder: 'Открыть папку',
    curSaves: 'Текущие сохранения', createBackup: 'Создать бэкап', importFolder: 'Импорт из папки', backups: 'Резервные копии',
    noBackups: 'Резервных копий пока нет.', restore: 'Восстановить', del: 'Удалить',
    modsFolder: 'Папка модов', modsCount: 'Моды', noMods: 'В папке mods пока пусто.', folder: 'папка',
    sysCheck: 'Проверка системы и окружения', gpu: 'Видеокарта', ram: 'Оперативная память', gameExe: 'Исполняемый файл игры', runtimeExe: 'Рантайм (bin\\larp.exe)',
    foundOk: 'Найден', notFound: 'Не найден', runtimesTitle: 'Компоненты (Runtimes в bin\\)',
    shortcut: 'Ярлык на рабочий стол', verifyAll: 'Проверить все', installMissing: 'Установить все недостающие',
    verified: 'Проверен', diffVer: 'Другая версия', notInstalled: 'Не установлен', install: 'Установить', update: 'Обновить', downloading: 'Скачивание...',
    benchTitle: 'Замер производительности', benchBtn: 'Запустить бенчмарк', benchSub: 'Запуск через launch.ps1 с timing-env.ini',
    logsAll: 'Все', logsErr: 'Ошибки', logsWarn: 'Предупреждения', logsFilter: 'Фильтр строк...', logsFolder: 'Папка логов',
    autoscroll: 'Автопрокрутка', refresh: 'Обновить', copy: 'Копировать', clear: 'Очистить', openLog: 'Открыть play.log', consoleEmpty: 'Консоль пуста',
  },
  en: {
    sys: 'System', preset: 'Preset', game: 'Game', ready: 'Ready to play', readyPlay: 'Ready to play',
    pickGame: 'Select game folder', savedNote: 'Changes are saved to options.ini', savedKey: 'Saved',
    playBtn: 'PLAY', prepShaders: 'Prepare shaders', prepPlay: 'Prepare & play', clearCache: 'Clear cache',
    qualityPreset: 'Quality preset', gameFound: 'game_scarlett_master.exe found', gameMissing: 'game_scarlett_master.exe missing',
    savesLabel: 'Saves', files: 'files', gameReady: 'Ready', gameNotSet: 'Not set',
    subGraphics: 'Graphics', subDisplay: 'Display', subControls: 'Controls', subInterface: 'Interface', subAdvanced: 'Advanced', subFolders: 'Folders',
    searchSettings: 'Search settings...', pick: 'Browse', open: 'Open', openFolder: 'Open folder',
    curSaves: 'Current saves', createBackup: 'Create backup', importFolder: 'Import from folder', backups: 'Backups',
    noBackups: 'No backups yet.', restore: 'Restore', del: 'Delete',
    modsFolder: 'Mods folder', modsCount: 'Mods', noMods: 'Mods folder is empty.', folder: 'folder',
    sysCheck: 'System & environment check', gpu: 'GPU', ram: 'Memory (RAM)', gameExe: 'Game executable', runtimeExe: 'Runtime (bin\\larp.exe)',
    foundOk: 'Found', notFound: 'Missing', runtimesTitle: 'Runtimes (in bin\\)',
    shortcut: 'Desktop shortcut', verifyAll: 'Verify all', installMissing: 'Install missing',
    verified: 'Verified', diffVer: 'Needs repair', notInstalled: 'Not installed', install: 'Install', update: 'Repair', downloading: 'Downloading...',
    benchTitle: 'Performance benchmark', benchBtn: 'Run benchmark', benchSub: 'Run via launch.ps1 with timing-env.ini',
    logsAll: 'All', logsErr: 'Errors', logsWarn: 'Warnings', logsFilter: 'Filter lines...', logsFolder: 'Open Logs Folder',
    autoscroll: 'Auto-scroll', refresh: 'Refresh', copy: 'Copy', clear: 'Clear', openLog: 'Open play.log', consoleEmpty: 'Console is empty',
  },
  de: { sys: 'System', preset: 'Voreinstellung', game: 'Spiel', ready: 'Spielbereit', playBtn: 'SPIELEN', prepShaders: 'Shader vorbereiten', prepPlay: 'Vorbereiten & spielen', clearCache: 'Cache leeren', qualityPreset: 'Qualitätsvoreinstellung', subGraphics: 'Grafik', subDisplay: 'Anzeige', subControls: 'Steuerung', subInterface: 'Oberfläche', subAdvanced: 'Erweitert', subFolders: 'Ordner', searchSettings: 'Einstellungen suchen...', logsAll: 'Alle', logsErr: 'Fehler', logsWarn: 'Warnungen', refresh: 'Aktualisieren', copy: 'Kopieren', clear: 'Leeren' },
  es: { sys: 'Sistema', preset: 'Preajuste', game: 'Juego', ready: 'Listo para jugar', playBtn: 'JUGAR', prepShaders: 'Preparar shaders', prepPlay: 'Preparar y jugar', clearCache: 'Limpiar caché', qualityPreset: 'Preajuste de calidad', subGraphics: 'Gráficos', subDisplay: 'Pantalla', subControls: 'Controles', subInterface: 'Interfaz', subAdvanced: 'Avanzado', subFolders: 'Carpetas', searchSettings: 'Buscar ajustes...', logsAll: 'Todo', logsErr: 'Errores', logsWarn: 'Avisos', refresh: 'Actualizar', copy: 'Copiar', clear: 'Limpiar' },
  fr: { sys: 'Système', preset: 'Préréglage', game: 'Jeu', ready: 'Prêt à jouer', playBtn: 'JOUER', prepShaders: 'Préparer les shaders', prepPlay: 'Préparer et jouer', clearCache: 'Vider le cache', qualityPreset: 'Préréglage qualité', subGraphics: 'Graphismes', subDisplay: 'Affichage', subControls: 'Contrôles', subInterface: 'Interface', subAdvanced: 'Avancé', subFolders: 'Dossiers', searchSettings: 'Rechercher...', logsAll: 'Tout', logsErr: 'Erreurs', logsWarn: 'Avertissements', refresh: 'Actualiser', copy: 'Copier', clear: 'Effacer' },
  pl: { sys: 'System', preset: 'Profil', game: 'Gra', ready: 'Gotowe do gry', playBtn: 'GRAJ', prepShaders: 'Przygotuj shadery', prepPlay: 'Przygotuj i graj', clearCache: 'Wyczyść pamięć', qualityPreset: 'Profil jakości', subGraphics: 'Grafika', subDisplay: 'Ekran', subControls: 'Sterowanie', subInterface: 'Interfejs', subAdvanced: 'Zaawansowane', subFolders: 'Foldery', searchSettings: 'Szukaj ustawień...', logsAll: 'Wszystko', logsErr: 'Błędy', logsWarn: 'Ostrzeżenia', refresh: 'Odśwież', copy: 'Kopiuj', clear: 'Wyczyść' },
  'pt-BR': { sys: 'Sistema', preset: 'Predefinição', game: 'Jogo', ready: 'Pronto para jogar', playBtn: 'JOGAR', prepShaders: 'Preparar shaders', prepPlay: 'Preparar e jogar', clearCache: 'Limpar cache', qualityPreset: 'Predefinição de qualidade', subGraphics: 'Gráficos', subDisplay: 'Tela', subControls: 'Controles', subInterface: 'Interface', subAdvanced: 'Avançado', subFolders: 'Pastas', searchSettings: 'Buscar ajustes...', logsAll: 'Tudo', logsErr: 'Erros', logsWarn: 'Avisos', refresh: 'Atualizar', copy: 'Copiar', clear: 'Limpar' },
  tr: { sys: 'Sistem', preset: 'Ön ayar', game: 'Oyun', ready: 'Oynamaya hazır', playBtn: 'OYNA', prepShaders: 'Gölgelendiricileri hazırla', prepPlay: 'Hazırla ve oyna', clearCache: 'Önbelleği temizle', qualityPreset: 'Kalite ön ayarı', subGraphics: 'Grafik', subDisplay: 'Ekran', subControls: 'Kontroller', subInterface: 'Arayüz', subAdvanced: 'Gelişmiş', subFolders: 'Klasörler', searchSettings: 'Ayar ara...', logsAll: 'Tümü', logsErr: 'Hatalar', logsWarn: 'Uyarılar', refresh: 'Yenile', copy: 'Kopyala', clear: 'Temizle' },
  'zh-CN': { sys: '系统', preset: '预设', game: '游戏', ready: '准备就绪', playBtn: '开始游戏', prepShaders: '预编译着色器', prepPlay: '准备并开始', clearCache: '清除缓存', qualityPreset: '画质预设', subGraphics: '图形', subDisplay: '显示', subControls: '控制', subInterface: '界面', subAdvanced: '高级', subFolders: '文件夹', searchSettings: '搜索设置...', logsAll: '全部', logsErr: '错误', logsWarn: '警告', refresh: '刷新', copy: '复制', clear: '清空' },
  'zh-TW': { sys: '系統', preset: '預設', game: '遊戲', ready: '準備就緒', playBtn: '開始遊戲', prepShaders: '預編譯著色器', prepPlay: '準備並開始', clearCache: '清除快取', qualityPreset: '畫質預設', subGraphics: '圖形', subDisplay: '顯示', subControls: '控制', subInterface: '介面', subAdvanced: '進階', subFolders: '資料夾', searchSettings: '搜尋設定...', logsAll: '全部', logsErr: '錯誤', logsWarn: '警告', refresh: '重新整理', copy: '複製', clear: '清除' },
};
const activeLang = () => {
  const l = S.options.launcher_language || 'auto';
  if (l !== 'auto') return LANG_MAP[l] ? l : 'en';
  const nav = (navigator.language || 'ru').toLowerCase();
  if (nav.startsWith('ru')) return 'ru';
  if (nav.startsWith('de')) return 'de';
  if (nav.startsWith('es')) return 'es';
  if (nav.startsWith('fr')) return 'fr';
  if (nav.startsWith('pl')) return 'pl';
  if (nav.startsWith('pt')) return 'pt-BR';
  if (nav.startsWith('tr')) return 'tr';
  if (nav === 'zh-tw' || nav === 'zh-hk' || nav.includes('hant')) return 'zh-TW';
  if (nav.startsWith('zh')) return 'zh-CN';
  return 'en';
};
const T = k => (UI_LOC[activeLang()] && UI_LOC[activeLang()][k]) || UI_LOC.en[k] || UI_LOC.ru[k] || k;
const isEn = () => activeLang() !== 'ru';
const L = (ru, en) => activeLang() === 'ru' ? ru : en;

const getTabs = () => {
  const ids = ['settings', 'saves', 'mods', 'system'];
  const labels = LANG_MAP[activeLang()] || LANG_MAP.en;
  return ids.map((id, i) => ({ id, label: labels[i] }));
};

const getSettingsSubtabs = () => [
  { id: 'graphics', label: T('subGraphics') },
  { id: 'display', label: T('subDisplay') },
  { id: 'controls', label: T('subControls') },
  { id: 'game', label: L('Игра', 'Game') },
  { id: 'interface', label: T('subInterface') },
  { id: 'folders', label: T('subFolders') },
  { id: 'advanced', label: T('subAdvanced') },
];

function getRecommendedPresetId() {
  if (S.vram_gb > 0 && S.vram_gb < 7.0) return 'max-fps';
  if (S.vram_gb >= 7.0 && S.vram_gb < 11.0) return 'performance';
  return 'balanced';
}

const PRESETS = [
  { id: 'max-fps', label: 'Макс. FPS', labelEn: 'Max FPS',
    match: { upscaler_mode: 'performance', texture_detail: '1 level down', view_distance: '0.75', crowd_density: '40%', traffic_density: '40%' } },
  { id: 'performance', label: 'Производительность', labelEn: 'Performance',
    match: { upscaler_mode: 'balanced', texture_detail: 'full', view_distance: '0.85', crowd_density: '50%', traffic_density: '50%' } },
  { id: 'balanced', label: 'Баланс', labelEn: 'Balanced',
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '75%', traffic_density: '75%' } },
  { id: 'quality', label: 'Качество', labelEn: 'Quality',
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '100%', traffic_density: '100%' } },
  { id: 'custom', label: 'Свой вариант', labelEn: 'Custom', match: null },
];

const CONSOLE_PROFILES = [
  { id: 'series-s', label: 'Series S' },
  { id: 'series-x', label: 'Series X' },
  { id: 'ps5-pro', label: 'PS5 Pro' },
];

function detectActivePreset() {
  if (S.options.launcher_preset === 'custom') return 'custom';
  const isNvidia = (S.gpu_name || '').toLowerCase().includes('nvidia');
  const expectedUpscaler = isNvidia ? 'dlss' : 'fsr';
  const curUpscaler = S.options.upscaler || 'default';
  if (curUpscaler !== expectedUpscaler) return 'custom';
  const DEFS = { view_distance: '1.00', texture_detail: 'full', crowd_density: '100%', traffic_density: '100%' };
  for (const p of PRESETS) {
    if (!p.match) continue;
    const ok = Object.entries(p.match).every(([k, v]) => (S.options[k] || DEFS[k] || '') === v);
    if (ok) return p.id;
  }
  return 'custom';
}

function getActiveConsoleProfile() {
  const cp = S.options.console_profile;
  if (cp === 'series-s' || cp === 'series-x' || cp === 'ps5-pro') return cp;
  if (S.options.launcher_preset === 'PS5 Pro') return 'ps5-pro';
  return S.options._console === 's' ? 'series-s' : 'series-x';
}

function getPresetDisplayName(id) {
  const p = PRESETS.find(x => x.id === id);
  return p ? L(p.label, p.labelEn) : id;
}

function getConsoleDisplayName(id) {
  const c = CONSOLE_PROFILES.find(x => x.id === id);
  return c ? c.label : 'Series X';
}

const SCHEMA = {
  graphics: [
    { section: 'Апскейлинг', items: [
      { key: 'upscaler', label: 'Апскейлер', type: 'select', def: 'default', opts: [['default','Авто'],['dlss','DLSS'],['fsr','FSR'],['xess','XeSS'],['off','TAAU / Выкл']] },
      { key: 'upscaler_mode', label: 'Режим апскейлера', type: 'select', def: 'default', opts: [['default','Авто'],['quality','Quality'],['balanced','Balanced'],['performance','Performance'],['ultra-performance','Ultra Perf']] },
      { key: 'ray_reconstruction', label: 'Ray Reconstruction', type: 'switch', on: 'on', off: 'off' },
      { key: 'upscaler_sharpener', label: 'Метод резкости', type: 'select', def: 'rcas', opts: [['rcas','RCAS'],['cas','CAS'],['nis','NIS']] },
      { key: 'upscaler_sharpening', label: 'Сила резкости', type: 'range', min: 0, max: 1, step: 0.1, def: 0, unit: '', offAtZero: true },
      { key: 'dlss_preset', label: 'Пресет DLSS', type: 'select', def: 'default', opts: [['default','Авто'],['m','Preset M'],['l','Preset L'],['k','Preset K'],['j','Preset J'],['e','Preset E'],['d','Preset D'],['c','Preset C'],['b','Preset B'],['a','Preset A']] },
    ]},
    { section: 'Генерация кадров и задержка', items: [
      { key: 'frame_generation', label: 'Генерация кадров', type: 'select', def: 'off', opts: [['off','Выкл'],['2x','2×'],['3x','3×'],['4x','4×']] },
      { key: 'frame_generator', label: 'Генератор кадров', type: 'select', def: 'default', opts: [['default','Авто'],['dlss','DLSS'],['fsr','FSR'],['xess','XeSS']] },
      { key: 'mfg_unlocker', label: 'MFG Unlocker (RTX 20/30/40)', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'xess_fg', label: 'XeSS Frame Generation', type: 'select', def: 'off', opts: [['off','Выкл'],['2','2×'],['3','3×'],['4','4×']] },
      { key: 'reflex', label: 'NVIDIA Reflex', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['boost','Boost'],['off','Выкл']] },
      { key: 'frame_warp', label: 'Reflex 2 Frame Warp', type: 'switch', on: 'on', off: 'off' },
      { key: 'frame_warp_reach', label: 'Угол Frame Warp', type: 'select', def: '2.0', opts: [['0.5','0.5°'],['1.0','1.0°'],['1.5','1.5°'],['2.0','2.0°'],['2.5','2.5°'],['3.0','3.0°'],['3.5','3.5°'],['4.0','4.0°']] },
    ]},
    { section: 'Нейронный рендеринг (DLSS 5)', experimental: true, items: [
      { key: 'neural_rendering', label: 'Нейронный рендеринг (DLSS 5)', type: 'switch', on: 'on', off: 'off' },
      { key: 'neural_rendering_scale', label: 'Разрешение нейронного рендеринга', type: 'select', def: '100%', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%']] },
      { key: 'neural_rendering_passes', label: 'Проходы нейронного рендеринга', type: 'select', def: '1x', opts: [['1x','1×'],['2x','2×'],['3x','3×']] },
      { key: 'neural_rendering_style', label: 'Стиль нейронного рендеринга', type: 'select', def: 'natural', opts: [['natural','Natural'],['standard','Standard'],['cinematic','Cinematic']] },
      { key: 'neural_rendering_strength', label: 'Сила нейронного рендеринга', type: 'select', def: '100%', opts: [['100%','100%'],['80%','80%'],['60%','60%'],['40%','40%'],['20%','20%']] },
      { key: 'neural_rendering_detail', label: 'Детализация нейронного рендеринга', type: 'select', def: '100%', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%'],['0%','0%']] },
      { key: 'neural_rendering_local_tone', label: 'Локальный тон', type: 'select', def: '0%', opts: [['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_skin_detail', label: 'Детализация кожи', type: 'select', def: 'auto', opts: [['auto','Авто'],['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_auto_mask', label: 'Автомаска', type: 'switch', on: 'on', off: 'off' },
      { key: 'neural_rendering_preset', label: 'Пресет нейронного рендеринга', type: 'select', def: 'auto', opts: [['auto','Авто'],['A','Preset A'],['B','Preset B']] },
    ]},
    { section: 'Трассировка лучей', experimental: true, items: [
      { key: 'rt_experimental', label: 'Экспериментальный RT', type: 'switch', on: 'on', off: 'off' },
      { key: 'rt_ultra', label: 'Трассировка лучей (RT Ultra)', type: 'select', def: 'off', opts: [['off','Стандарт'],['auto','Авто'],['crisp','Crisp'],['max','Макс'],['raw','Raw'],['rr','DLSS RR']] },
    ]},
    { section: 'Тени', items: [
      { key: 'tiled_shadows', label: 'Тайловые тени', type: 'select', def: 'default', opts: [['default','Авто'],['stripped','Stripped'],['pairs','Pairs'],['all','Все']] },
      { key: 'hair_tile_shadows', label: 'Тени волос', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Детализация', items: [
      { key: 'texture_detail', label: 'Качество текстур', type: 'select', def: 'full', opts: [['full','Полная'],['1 level down','-1 уровень'],['2 levels down','-2 уровня']] },
      { key: 'aniso_16', label: 'Анизотропная фильтрация 16×', type: 'switch', on: 'on', off: 'off' },
      { key: 'view_distance', label: 'Дальность прорисовки', type: 'select', def: '1.00', opts: [['0.75','0.75×'],['0.85','0.85×'],['1.00','1.00×'],['1.15','1.15×'],['1.25','1.25×']] },
      { key: 'crowd_density', label: 'Плотность пешеходов', type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['75%','75%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
      { key: 'traffic_density', label: 'Плотность транспорта', type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['75%','75%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
      { key: 'population_hotkey', label: 'Без авто и пешеходов (F4)', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Эффекты', items: [
      { key: 'depth_of_field', label: 'Глубина резкости', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
      { key: 'vignette', label: 'Виньетка', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
      { key: 'aim_vignette', label: 'Виньетка при прицеливании', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
    ]},
  ],
  display: [
    { section: 'Экран и частота кадров', items: [
      { key: 'resolution', label: 'Разрешение', type: 'select', def: 'default', opts: [['default','Авто'],['3840x2400','3840×2400'],['3840x2160','3840×2160'],['3440x1440','3440×1440'],['2560x1600','2560×1600'],['2560x1440','2560×1440'],['1920x1200','1920×1200'],['1920x1080','1920×1080'],['1680x1050','1680×1050'],['1664x936','1664×936'],['1280x800','1280×800'],['1280x720','1280×720']] },
      { key: 'display_mode', label: 'Режим отображения', type: 'select', def: 'borderless', opts: [['borderless','Без рамок'],['fullscreen','Полный экран'],['windowed','Окно']] },
      { key: 'monitor', label: 'Монитор', type: 'select', def: 'primary', opts: [['primary','Основной'],['1','Монитор 1'],['2','Монитор 2']] },
      { key: 'frame_rate', label: 'Лимит FPS', type: 'select', def: 'menu', opts: [['menu','Из игры'],['20','20 FPS'],['30','30 FPS'],['40','40 FPS'],['60','60 FPS'],['120','120 FPS']] },
      { key: 'vsync', label: 'Вертикальная синхронизация', type: 'switch', on: 'on', off: 'off' },
      { key: 'no_tearing', label: 'Без разрывов (Tearing)', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'frame_pacing', label: 'Плавный frame pacing', type: 'select', def: 'cap', opts: [['cap','Cap'],['auto','Авто'],['off','Выкл']] },
    ]},
    { section: 'HDR', items: [
      { key: 'hdr', label: 'Native HDR', type: 'switch', on: 'on', off: 'off' },
      { key: 'hdr_auto', label: 'Авто-настройка HDR', type: 'switch', on: 'on', off: 'off' },
      { key: 'hdr_paper_white', label: 'Яркость меню HDR (nit)', type: 'range', min: 80, max: 400, step: 10, def: 150, unit: ' nit' },
      { key: 'hdr_tonemap', label: 'Тонмаппинг HDR', type: 'select', def: 'renodrt', opts: [['renodrt','RenoDRT'],['aces','ACES'],['off','Выкл']] },
      { key: 'hdr_max_nits', label: 'Макс. яркость HDR', type: 'select', def: 'display', opts: [['display','По дисплею'],['400','400 nit'],['600','600 nit'],['1000','1000 nit']] },
    ]},
  ],
  controls: [
    { section: 'Мышь', items: [
      { key: 'ctrl_NativeAim', label: 'Прямое прицеливание мышью 1:1', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AimSensitivity', label: 'Чувствительность прицеливания 1:1', type: 'select', def: '0.0015', opts: [['0.0008','0.0008'],['0.0010','0.0010'],['0.0012','0.0012'],['0.0015','0.0015'],['0.0020','0.0020'],['0.0025','0.0025'],['0.0030','0.0030'],['0.0040','0.0040']] },
      { key: 'ctrl_InvertY', label: 'Инверсия оси Y', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_MenuMouse', label: 'Курсор мыши в меню и на карте', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_WheelWeaponSwitch', label: 'Смена оружия колёсиком мыши', type: 'switch', on: '1', off: '0' },
    ]},
    { section: 'Клавиатура', items: [
      { key: 'kbm_controls', label: 'Управление с клавиатуры и мыши', type: 'switch', on: 'on', off: 'off' },
      { key: 'mixed_input', label: 'Совмещённый ввод (мышь + геймпад)', type: 'switch', on: 'on', off: 'off' },
      { key: 'prompts', label: 'Значки кнопок', type: 'select', def: 'auto', opts: [['auto','Авто'],['keys','Клавиатура'],['xbox','Xbox'],['playstation','PlayStation']] },
      { key: 'ctrl_NativeActions', label: 'Дополнительные клавиши на ПК', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_KeyboardDriving', label: 'Управление транспортом с клавиатуры', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_VehicleAutoCenter', label: 'Автоцентрирование камеры транспорта', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ctrl_SprintMode', label: 'Режим спринта', type: 'select', def: 'tap', opts: [['tap','Нажатие A'],['holda','Удержание A'],['click','Клик стика'],['hold','Удержание']] },
    ]},
    { section: 'Геймпад (DualSense)', items: [
      { key: 'ds_triggers', label: 'Адаптивные курки DualSense', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ds_trigger_rumble', label: 'Вибрация курков', type: 'select', def: 'vibration', opts: [['vibration','Вибрация'],['off','Выкл']] },
      { key: 'ds_trigger_strength', label: 'Сопротивление курков', type: 'select', def: 'strong', opts: [['weak','Слабое'],['medium','Среднее'],['strong','Сильное (PS5)']] },
      { key: 'ds_haptics', label: 'Тактильная отдача DualSense (USB)', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ds_haptics_gain', label: 'Сила отдачи', type: 'range', min: 0, max: 10, step: 1, def: 8, unit: '' },
      { key: 'ds_lightbar', label: 'Световая панель', type: 'select', def: 'game', opts: [['game','Из игры'],['off','Выкл']] },
    ]},
  ],
  game: [
    { section: 'Общие', items: [
      { key: 'language', label: 'Язык игры', type: 'select', def: 'auto', opts: [['auto','Как в Windows'],['ru','Русский'],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'movies', label: 'Пропускать вступительные ролики', type: 'select', def: 'once', opts: [['once','Пропускать заставку'],['intro','Только 4K-интро'],['all','Пропускать все'],['off','Не пропускать']] },
    ]},
    { section: 'Камера', items: [
      { key: 'first_person', label: 'Вид от первого лица', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Приобретённый контент', items: [
      { key: 'ultimate_edition', label: 'Издание Ultimate', type: 'switch', on: 'on', off: 'off' },
      { key: 'vice_city_pack', label: 'Набор Vice City', type: 'switch', on: 'on', off: 'off' },
    ]},
  ],
  interface: [
    { section: 'Язык и оверлеи (F9 / F10)', items: [
      { key: 'launcher_language', label: 'Язык', type: 'select', def: 'auto', opts: [['auto','Авто'],['ru','Русский'],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'auto_minimize', label: 'Сворачивать лаунчер при запуске', type: 'switch', on: 'on', off: 'off' },
      { key: 'perf_overlay', label: 'Статистика при старте (F9)', type: 'select', def: 'small', opts: [['off','Выкл'],['small','Малая'],['medium','Средняя'],['full','Большая']] },
      { key: 'hide_pipeline_banner', label: 'Скрывать индикатор шейдеров', type: 'switch', on: 'on', off: 'off' },
      { key: 'panel_scale', label: 'Размер статистики (F9)', type: 'range', min: 50, max: 200, step: 10, def: 100, unit: '%' },
      { key: 'menu_scale', label: 'Размер меню (F10)', type: 'range', min: 50, max: 200, step: 10, def: 100, unit: '%' },
      { key: 'menu_opacity', label: 'Прозрачность меню (F10)', type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
      { key: 'panel_opacity', label: 'Прозрачность статистики (F9)', type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
      { key: 'panel_offset_x', label: 'Отступ статистики (X)', type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
      { key: 'panel_offset_y', label: 'Отступ статистики (Y)', type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
    ]},
    { section: 'Память (Memory)', items: [
      { key: 'stream_budget', label: 'Бюджет стриминга', type: 'select', def: 'default', opts: [['default','Авто'],['title','Из игры'],['2048','2048 MB'],['4096','4096 MB'],['6144','6144 MB']] },
      { key: 'card_budget', label: 'Бюджет видеокарты', type: 'select', def: 'default', opts: [['default','Авто'],['8192','8192 MB'],['12288','12288 MB'],['16384','16384 MB']] },
      { key: 'kept_textures', label: 'Кэш текстур (kept_textures)', type: 'select', def: 'default', opts: [['default','Авто'],['512','512 MB'],['1024','1024 MB'],['2048','2048 MB'],['4096','4096 MB']] },
      { key: 'vram_limit', label: 'Лимит VRAM', type: 'select', def: 'menu', opts: [['menu','Из игры'],['off','Выкл'],['90','90%'],['85','85%'],['80','80%'],['75','75%'],['70','70%']] },
      { key: 'vram_priority', label: 'Приоритет VRAM', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ui_half', label: 'Половинное разрешение UI (ui_half)', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'nvapi_cvv', label: 'Shader heap NVIDIA', type: 'switch', on: 'on', off: 'off' },
    ]},
  ],
  advanced: [
    { section: 'Рендеринг', items: [
      { key: 'dlss_int8', label: 'Ускорение DLSS INT8 (RTX 20/30)', type: 'select', def: 'off', opts: [['off','Выкл'],['auto','Авто · Точность INT8'],['auto-perf','Авто · Производительность'],['m-int8','Preset M · INT8'],['m-perf','Preset M · Perf'],['l-int8','Preset L · INT8'],['l-perf','Preset L · Perf']] },
      { key: 'scaling_mode', label: 'Масштаб разрешения', type: 'select', def: '1/1', opts: [['1/1','Авто (1/1)'],['29/30','29/30'],['14/15','14/15'],['11/12','11/12'],['9/10','9/10'],['7/8','7/8'],['5/6','5/6'],['4/5','4/5'],['3/4','3/4'],['2/3','2/3'],['1/2','1/2']] },
      { key: 'taa', label: 'Временное сглаживание', type: 'select', def: 'default', opts: [['default','Авто'],['0','Выкл'],['1','TAA 1'],['2','TAA 2']] },
      { key: 'motion_blur', label: 'Размытие в движении', type: 'switch', on: 'on', off: 'off' },
      { key: 'motion_blur_scale', label: 'Масштаб размытия в движении', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25×'],['0.5','0.5×'],['0.75','0.75×'],['1','1×'],['1.5','1.5×'],['2','2×']] },
      { key: 'motion_blur_limit', label: 'Предел размытия в движении', type: 'select', def: 'default', opts: [['default','Авто'],['4','4'],['8','8'],['12','12'],['16','16'],['24','24'],['32','32']] },
      { key: 'sync_interval', label: 'Интервал синхронизации', type: 'select', def: 'default', opts: [['default','Авто'],['1','1'],['2','2'],['3','3'],['4','4']] },
    ]},
    { section: 'Производительность и пайплайн', items: [
      { key: 'async_compute_enabled', label: 'Асинхронная очередь вычислений', type: 'switch', on: 'on', off: 'off' },
      { key: 'precompile', label: 'Авто-прекомпиляция шейдеров', type: 'switch', on: 'on', off: 'off' },
      { key: 'pipeline_wait', label: 'Ожидание пайплайнов', type: 'select', def: 'full', opts: [['full','Полная'],['drawn','Отрисованные'],['off','Выкл']] },
      { key: 'cpu_cores', label: 'Режим ядер CPU', type: 'select', def: 'fast', opts: [['fast','Быстрый'],['free','Свободный'],['title','Из игры']] },
      { key: 'compile_threads', label: 'Потоки компиляции', type: 'select', def: 'default', opts: [['default','Авто'],['4','4'],['8','8'],['16','16']] },
      { key: 'cull_first', label: 'Cull First', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_fast_heap_tables', label: 'Fast Heap Tables', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_copy_batch', label: 'Copy Batch', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_view_mirror', label: 'View Mirror', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_list_reuse', label: 'List Reuse', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_release_held', label: 'Release Held', type: 'switch', on: 'on', off: 'off' },
      { key: 'gpu_debug', label: 'Подробности сбоев видеокарты', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Память и кэш', items: [
      { key: 'texture_bias', label: 'Смещение MIP-уровня текстур', type: 'select', def: 'auto', opts: [['auto','Авто'],['off','По умолчанию (выкл.)'],['-1.0','-1.0'],['-0.5','-0.5'],['0.0','0.0'],['0.5','0.5'],['1.0','1.0']] },
      { key: 'ds_cache_limit', label: 'Лимит кэша DirectStorage', type: 'select', def: 'auto', opts: [['auto','Авто'],['4','4 GB'],['8','8 GB'],['16','16 GB'],['32','32 GB']] },
    ]},
    { section: 'Переопределения', items: [
      { key: 'shader_replace', label: 'Замена шейдеров (shader-replace)', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
    ]},
  ],
};

const EN_SCHEMA = {
  'Апскейлинг и генерация кадров': 'Upscaling & Frame Generation',
  'Трассировка лучей и качество': 'Ray Tracing & Quality',
  'Экран и частота кадров': 'Display & Frame Rate',
  'Клавиатура и мышь': 'Keyboard & Mouse',
  'Язык и оверлеи (F9 / F10)': 'Language & Overlays (F9 / F10)',
  'Память (Memory)': 'Memory',
  'Производительность и пайплайн': 'Performance & Pipeline',
  'Пресет DLSS': 'DLSS Preset',
  'Метод резкости': 'Sharpener',
  'Сила резкости': 'Sharpening',
  'Угол Frame Warp': 'Frame Warp Reach',
  'Frame Warp с Frame Gen': 'Frame Warp with Frame Gen',
  'Пресет Neural Rendering': 'Neural Rendering Preset',
  'Разрешение Neural Rendering': 'Neural Rendering Resolution',
  'Проходы Neural Rendering': 'Neural Rendering Passes',
  'Стиль Neural Rendering': 'Neural Rendering Style',
  'Сила Neural Rendering': 'Neural Rendering Strength',
  'Детализация Neural Rendering': 'Neural Rendering Detail',
  'Локальный тон Neural Rendering': 'Neural Rendering Local Tone',
  'Детализация кожи (DLSS 5)': 'Neural Rendering Skin Detail',
  'Авто-маска персонажей (DLSS 5)': 'Neural Rendering Auto Mask',
  'Трассировка лучей (RT Ultra)': 'Ray Tracing (RT Ultra)',
  'Экспериментальный RT': 'Experimental RT',
  'Смешивание RR RT': 'RR RT Blend',
  'Анизотропная фильтрация 16×': 'Anisotropic Filtering 16×',
  'Тени волос': 'Hair Tile Shadows',
  'Без авто и пешеходов (F4)': 'Empty streets hotkey (F4)',
  'Дальность прорисовки': 'View Distance',
  'Замена шейдеров (shader-replace)': 'Shader Replace',
  'Разрешение': 'Resolution',
  'Режим отображения': 'Display Mode',
  'Окно без рамок (legacy)': 'Borderless (legacy)',
  'Монитор': 'Monitor',
  'Лимит FPS': 'FPS Limit',
  'Вертикальная синхронизация': 'VSync',
  'Без разрывов (Tearing)': 'No Tearing',
  'FPS в фоне': 'Background FPS',
  'Авто-прекомпиляция шейдеров': 'Auto Precompile Shaders',
  'Пропуск заставок': 'Skip Intro Movies',
  'Пропускать заставку': 'Skip Startup & Intro',
  'Только 4K-интро': '4K Intro Only',
  'Пропускать все': 'Skip All',
  'Не пропускать': 'Off',
  'Ожидание пайплайнов': 'Pipeline Wait',
  'Режим ядер CPU': 'CPU Cores',
  'Яркость меню HDR (nit)': 'HDR Paper White (nit)',
  'Тонмаппинг HDR': 'HDR Tonemap',
  'Авто-настройка HDR': 'Auto HDR',
  'Управление с клавиатуры и мыши': 'Keyboard & Mouse Controls',
  'Совмещённый ввод (мышь + геймпад)': 'Mixed Input (Mouse + Pad)',
  'Иконки кнопок': 'Button Prompts',
  'Адаптивные курки': 'Adaptive Triggers',
  'Тактильная отдача': 'Haptics',
  'Сила отдачи': 'Haptics Gain',
  'Статистика при старте (F9)': 'Stats Overlay on Start (F9)',
  'Сворачивать лаунчер при запуске': 'Minimize Launcher on Launch',
  'Размер статистики (F9)': 'Stats Scale (F9)',
  'Размер меню (F10)': 'Menu Scale (F10)',
  'Прозрачность меню (F10)': 'Menu Opacity (F10)',
  'Прозрачность статистики (F9)': 'Stats Opacity (F9)',
  'Отступ статистики (X)': 'Stats Offset (X)',
  'Отступ статистики (Y)': 'Stats Offset (Y)',
  'Бюджет стриминга': 'Streaming Budget',
  'Лимит VRAM': 'VRAM Limit',
  'По умолч.': 'Default',
  'Авто': 'Auto',
  'Вкл': 'On',
  'Выкл': 'Off',
  'Стандарт': 'Stock',
  'Ультра': 'Ultra',
  'Из игры': 'In-game',
  'Без рамок': 'Borderless',
  'Полный экран': 'Fullscreen',
  'Окно': 'Windowed',
  'Окно / Экран': 'Window / Fullscreen',
  'Без лимита': 'Uncapped',
  'Основной': 'Primary',
  'Малая': 'Mini',
  'Средняя': 'Medium',
  'Большая': 'Full',
  'Низкий': 'Low',
  'Средний': 'Medium',
  'Высокий': 'High',
  'Клавиатура': 'Keyboard',
  'Показывать': 'Show',
  'Пропускать': 'Skip',
  'Апскейлер': 'Upscaler',
  'TAAU / Выкл': 'TAAU / Off',
  'Режим апскейлера': 'Upscaler Mode',
  'Генерация кадров': 'Frame Generation',
  'Генератор кадров': 'Frame Generator',
  'Трассировка лучей, детализация и эффекты': 'Ray Tracing, Detail & Effects',
  'Зонды RT (rt_q3_probes)': 'RT Probes (rt_q3_probes)',
  'Тайловые тени': 'Tiled Shadows',
  'Все': 'All',
  'Глубина резкости': 'Depth of Field',
  'Виньетка': 'Vignette',
  'Виньетка при прицеливании': 'Aim Vignette',
  'Монитор 1': 'Monitor 1',
  'Монитор 2': 'Monitor 2',
  'Целевой FPS (pacing_fps)': 'Target FPS (pacing_fps)',
  'Макс. яркость HDR': 'HDR Peak Brightness',
  'По дисплею': 'Display Peak',
  'Совмещённый ввод': 'Combined Input',
  'Вибрация курков': 'Trigger Vibration',
  'Вибрация': 'Vibration',
  'Сила курков': 'Trigger Strength',
  'Слабая': 'Weak',
  'Сильная': 'Strong',
  'Подсветка DualSense': 'DualSense Lightbar',
  'Общее и фиксы': 'General & Fixes',
  'Интро': 'Intro',
  'Один раз': 'Once',
  'Дополнительный контент (DLC)': 'Additional Content (DLC)',
  'Бюджет видеокарты': 'Card Budget',
  'Кэш текстур (kept_textures)': 'Texture Cache (kept_textures)',
  'Приоритет VRAM': 'VRAM Priority',
  'Половинное разрешение UI (ui_half)': 'Half-res UI (ui_half)',
  'Потоки компиляции': 'Compiler Threads',
  'Язык': 'Language',
  'Апскейлинг': 'Upscaling',
  'Генерация кадров и задержка': 'Frame Generation & Latency',
  'Трассировка лучей': 'Ray Tracing',
  'Тени': 'Shadows',
  'Детализация': 'Detail',
  'Качество текстур': 'Texture Detail',
  'Полная': 'Full',
  '-1 уровень': '1 level down',
  '-2 уровня': '2 levels down',
  'Плотность пешеходов': 'Crowd Density',
  'Плотность транспорта': 'Traffic Density',
  'Эффекты': 'Effects',
};
const LANG_SCHEMA = {
  fr: {
    'Язык и оверлеи (F9 / F10)': 'Langue et superpositions (F9 / F10)',
    'Язык': 'Langue',
    'Статистика при старте (F9)': 'Statistiques au démarrage (F9)',
    'Размер статистики (F9)': 'Taille des statistiques (F9)',
    'Размер меню (F10)': 'Taille du menu (F10)',
    'Непрозрачность меню (F10)': 'Opacité du menu (F10)',
    'Непрозрачность статистики (F9)': 'Opacité des statistiques (F9)',
    'Отступ статистики (X)': 'Décalage statistiques (X)',
    'Отступ статистики (Y)': 'Décalage statistiques (Y)',
    'Память (Memory)': 'Mémoire', 'Бюджет стриминга': 'Budget de streaming', 'Лимит VRAM': 'Limite VRAM',
    'Малая': 'Mini', 'Средняя': 'Moyenne', 'Большая': 'Complète', 'Выкл': 'Désactivé', 'Вкл': 'Activé', 'Авто': 'Auto', 'По умолч.': 'Défaut', 'Из игры': 'En jeu',
  },
  de: {
    'Язык и оверлеи (F9 / F10)': 'Sprache & Overlays (F9 / F10)',
    'Язык': 'Sprache',
    'Статистика при старте (F9)': 'Statistik beim Start (F9)',
    'Размер статистики (F9)': 'Statistik-Größe (F9)',
    'Размер меню (F10)': 'Menü-Größe (F10)',
    'Непрозрачность меню (F10)': 'Menü-Deckkraft (F10)',
    'Непрозрачность статистики (F9)': 'Statistik-Deckkraft (F9)',
    'Отступ статистики (X)': 'Statistik-Versatz (X)',
    'Отступ статистики (Y)': 'Statistik-Versatz (Y)',
    'Память (Memory)': 'Speicher', 'Бюджет стриминга': 'Streaming-Budget', 'Лимит VRAM': 'VRAM-Limit',
    'Малая': 'Mini', 'Средняя': 'Mittel', 'Большая': 'Voll', 'Выкл': 'Aus', 'Вкл': 'Ein', 'Авто': 'Auto', 'По умолч.': 'Standard', 'Из игры': 'Im Spiel',
  },
  es: {
    'Язык и оверлеи (F9 / F10)': 'Idioma y superposiciones (F9 / F10)',
    'Язык': 'Idioma',
    'Статистика при старте (F9)': 'Estadísticas al inicio (F9)',
    'Размер статистики (F9)': 'Tamaño de estadísticas (F9)',
    'Размер меню (F10)': 'Tamaño del menú (F10)',
    'Непрозрачность меню (F10)': 'Opacidad del menú (F10)',
    'Непрозрачность статистики (F9)': 'Opacidad de estadísticas (F9)',
    'Отступ статистики (X)': 'Desplazamiento (X)',
    'Отступ статистики (Y)': 'Desplazamiento (Y)',
    'Память (Memory)': 'Memoria', 'Бюджет стриминга': 'Presupuesto de streaming', 'Лимит VRAM': 'Límite de VRAM',
    'Малая': 'Mini', 'Средняя': 'Media', 'Большая': 'Completa', 'Выкл': 'Desactivado', 'Вкл': 'Activado', 'Авто': 'Auto', 'По умолч.': 'Predet.', 'Из игры': 'Del juego',
  },
  pl: {
    'Язык и оверлеи (F9 / F10)': 'Język i nakładki (F9 / F10)',
    'Язык': 'Język',
    'Статистика при старте (F9)': 'Statystyki na starcie (F9)',
    'Размер статистики (F9)': 'Rozmiar statystyk (F9)',
    'Размер меню (F10)': 'Rozmiar menu (F10)',
    'Непрозрачность меню (F10)': 'Nieprzezroczystość menu (F10)',
    'Непрозрачность статистики (F9)': 'Nieprzezroczystość statystyk (F9)',
    'Отступ статистики (X)': 'Przesunięcie statystyk (X)',
    'Отступ статистики (Y)': 'Przesunięcie statystyk (Y)',
    'Память (Memory)': 'Pamięć', 'Бюджет стриминга': 'Budżet strumieniowania', 'Лимит VRAM': 'Limit VRAM',
    'Малая': 'Mini', 'Средняя': 'Średnia', 'Большая': 'Pełna', 'Выкл': 'Wył.', 'Вкл': 'Wł.', 'Авто': 'Auto', 'По умолч.': 'Domyślne', 'Из игры': 'Z gry',
  },
  'pt-BR': {
    'Язык и оверлеи (F9 / F10)': 'Idioma e sobreposições (F9 / F10)',
    'Язык': 'Idioma',
    'Статистика при старте (F9)': 'Estatísticas ao iniciar (F9)',
    'Размер статистики (F9)': 'Tamanho das estatísticas (F9)',
    'Размер меню (F10)': 'Tamanho do menu (F10)',
    'Непрозрачность меню (F10)': 'Opacidade do menu (F10)',
    'Непрозрачность статистики (F9)': 'Opacidade das estatísticas (F9)',
    'Отступ статистики (X)': 'Deslocamento (X)',
    'Отступ статистики (Y)': 'Deslocamento (Y)',
    'Память (Memory)': 'Memória', 'Бюджет стриминга': 'Orçamento de streaming', 'Лимит VRAM': 'Limite de VRAM',
    'Малая': 'Mini', 'Средняя': 'Média', 'Большая': 'Completa', 'Выкл': 'Desligado', 'Вкл': 'Ligado', 'Авто': 'Auto', 'По умолч.': 'Padrão', 'Из игры': 'Do jogo',
  },
  tr: {
    'Язык и оверлеи (F9 / F10)': 'Dil ve Katmanlar (F9 / F10)',
    'Язык': 'Dil',
    'Статистика при старте (F9)': 'Başlangıçta İstatistikler (F9)',
    'Размер статистики (F9)': 'İstatistik Boyutu (F9)',
    'Размер меню (F10)': 'Menü Boyutu (F10)',
    'Непрозрачность меню (F10)': 'Menü Opaklığı (F10)',
    'Непрозрачность статистики (F9)': 'İstatistik Opaklığı (F9)',
    'Отступ статистики (X)': 'İstatistik Konumu (X)',
    'Отступ статистики (Y)': 'İstatistik Konumu (Y)',
    'Память (Memory)': 'Bellek', 'Бюджет стриминга': 'Akış Bütçesi', 'Лимит VRAM': 'VRAM Limiti',
    'Малая': 'Mini', 'Средняя': 'Orta', 'Большая': 'Tam', 'Выкл': 'Kapalı', 'Вкл': 'Açık', 'Авто': 'Oto', 'По умолч.': 'Varsayılan', 'Из игры': 'Oyundan',
  },
  'zh-CN': {
    'Язык и оверлеи (F9 / F10)': '语言与叠加层 (F9 / F10)',
    'Язык': '语言',
    'Статистика при старте (F9)': '启动时显示统计 (F9)',
    'Размер статистики (F9)': '统计面板大小 (F9)',
    'Размер меню (F10)': '菜单大小 (F10)',
    'Непрозрачность меню (F10)': '菜单不透明度 (F10)',
    'Непрозрачность статистики (F9)': '统计不透明度 (F9)',
    'Отступ статистики (X)': '统计偏移 (X)',
    'Отступ статистики (Y)': '统计偏移 (Y)',
    'Память (Memory)': '内存', 'Бюджет стриминга': '流式传输预算', 'Лимит VRAM': '显存上限',
    'Малая': '迷你', 'Средняя': '中等', 'Большая': '完整', 'Выкл': '关', 'Вкл': '开', 'Авто': '自动', 'По умолч.': '默认', 'Из игры': '游戏内',
  },
  'zh-TW': {
    'Язык и оверлеи (F9 / F10)': '語言與疊加層 (F9 / F10)',
    'Язык': '語言',
    'Статистика при старте (F9)': '啟動時顯示統計 (F9)',
    'Размер статистики (F9)': '統計面板大小 (F9)',
    'Размер меню (F10)': '選單大小 (F10)',
    'Непрозрачность меню (F10)': '選單不透明度 (F10)',
    'Непрозрачность статистики (F9)': '統計不透明度 (F9)',
    'Отступ статистики (X)': '統計偏移 (X)',
    'Отступ статистики (Y)': '統計偏移 (Y)',
    'Память (Memory)': '記憶體', 'Бюджет стриминга': '串流預算', 'Лимит VRAM': '顯存上限',
    'Малая': '迷你', 'Средняя': '中等', 'Большая': '完整', 'Выкл': '關', 'Вкл': '開', 'Авто': '自動', 'По умолч.': '預設', 'Из игры': '遊戲內',
  },
};
const S_TR = txt => {
  const lang = activeLang();
  if (lang === 'ru') return txt;
  if (LANG_SCHEMA[lang] && LANG_SCHEMA[lang][txt]) return LANG_SCHEMA[lang][txt];
  return EN_SCHEMA[txt] || txt;
};

let S = {
  tab: 'settings',
  settingsTab: 'graphics',
  sysSubtab: 'status',
  settingsSearch: '',
  root_dir: '',
  game_dir: '',
  game_exe_ok: false,
  larp_exe_ok: false,
  data_dir: '',
  cache_dir: '',
  mods_dir: '',
  gpu_name: '—',
  vram_gb: 0,
  ram_gb: 0,
  options: {},
  log_tail: '',
  log_filter: '',
  log_level: 'all',
  log_autoscroll: true,
  log_cleared_at: 0,
  env_preview: '',
  saves: { data_dir: '', current_files: 0, current_mb: 0, backups: [] },
  mods: [],
  runtimes: [],
  shader_files: 0,
  shader_mb: 0,
  rt_busy: null,
  rt_msg: '',
  rt_err: '',
  rt_done: 0,
  rt_total: 0,
  launch_state: 'idle',
  launch_msg: 'Готов к запуску',
  launch_started: 0,
  prep: null,
};

const dd = document.getElementById('dropdown');
let ddAnchor = null;

function closeDropdown() {
  dd.classList.remove('open');
  ddAnchor = null;
}
document.addEventListener('click', e => {
  if (dd.classList.contains('open') && !dd.contains(e.target) && e.target !== ddAnchor) closeDropdown();
});
document.getElementById('content')?.addEventListener('scroll', () => {
  if (dd.classList.contains('open')) closeDropdown();
}, { passive: true });
window.addEventListener('resize', () => {
  if (dd.classList.contains('open')) closeDropdown();
});

function getOutputRes() {
  const r = S.options.resolution || 'default';
  const m = /^(\d+)x(\d+)$/.exec(r);
  if (m) return [Number(m[1]), Number(m[2])];
  const dpr = window.devicePixelRatio || 1;
  return [Math.round(window.screen.width * dpr), Math.round(window.screen.height * dpr)];
}

function formatOptLabel(item, val, rawText) {
  if (item.key === 'resolution' && val === 'default') {
    const dpr = window.devicePixelRatio || 1;
    const sw = Math.round(window.screen.width * dpr);
    const sh = Math.round(window.screen.height * dpr);
    return `${S_TR(rawText)} (${sw}×${sh})`;
  }
  if (item.key === 'upscaler_mode') {
    const scales = { quality: 0.6667, balanced: 0.58, performance: 0.5, 'ultra-performance': 0.3333 };
    const k = scales[val];
    if (k) {
      const [ow, oh] = getOutputRes();
      const rw = Math.round(ow * k);
      const rh = Math.round(oh * k);
      const pct = Math.round(k * 100);
      return `${S_TR(rawText)} · ${pct}% (${rw}×${rh})`;
    }
  }
  return S_TR(rawText);
}

function getOpts(item) {
  if (item.key === 'resolution') {
    const dpr = window.devicePixelRatio || 1;
    const sw = Math.round(window.screen.width * dpr);
    const sh = Math.round(window.screen.height * dpr);
    const nativeVal = `${sw}x${sh}`;
    if (item.opts.some(([v]) => v === nativeVal)) {
      return { opts: item.opts.filter(([v]) => v !== 'default'), def: nativeVal };
    }
  }
  return { opts: item.opts, def: item.def };
}

function openDropdown(btn, item, cur) {
  if (ddAnchor === btn && dd.classList.contains('open')) { closeDropdown(); return; }
  ddAnchor = btn;
  dd.innerHTML = '';
  const { opts, def } = getOpts(item);
  const effCur = (item.key === 'resolution' && cur === 'default') ? def : cur;
  opts.forEach(([val, text]) => {
    const b = document.createElement('button');
    if (val === effCur) b.className = 'current';
    const sp = document.createElement('span');
    sp.textContent = formatOptLabel(item, val, text);
    b.appendChild(sp);
    if (def && val === def) {
      const badge = document.createElement('span');
      badge.className = 'default-badge';
      badge.textContent = 'default';
      b.appendChild(badge);
    }
    b.onclick = () => {
      setOpt(item.key, val);
      closeDropdown();
    };
    dd.appendChild(b);
  });
  const rect = btn.getBoundingClientRect();
  dd.style.minWidth = rect.width + 'px';
  dd.classList.add('open');
  const dw = dd.offsetWidth, dh = dd.offsetHeight;
  let left = rect.left;
  let top = rect.bottom + 6;
  if (top + dh > window.innerHeight - 12) top = rect.top - dh - 6;
  if (left + dw > window.innerWidth - 12) left = window.innerWidth - dw - 12;
  dd.style.left = Math.max(12, left) + 'px';
  dd.style.top = Math.max(12, top) + 'px';
}

function setOpt(key, value) {
  S.options[key] = String(value);
  sendIpc({ cmd: 'set_option', key, value: String(value) });
  if (key === 'launcher_language') {
    renderTabs();
    renderSysCard();
    renderFooterBar();
  }
  renderContent();
}

function renderTabs() {
  const nav = document.getElementById('tabs');
  nav.innerHTML = '';
  const tabs = getTabs();
  const active = tabs.find(t => t.id === S.tab);
  if (active) document.getElementById('page-title').textContent = active.label;
  tabs.forEach(t => {
    const b = document.createElement('button');
    b.className = 'tab' + (S.tab === t.id ? ' active' : '');
    const lbl = document.createElement('span');
    lbl.textContent = t.label;
    b.appendChild(lbl);
    if (t.id === 'system') {
      const reqMissing = (S.runtimes || []).filter(r => r.status !== 'Verified' && r.id !== 'dlss-nr' && r.id !== 'dlss-nr-compat').length;
      const cnt = (reqMissing > 0 ? 1 : 0)
        + (!S.game_exe_ok ? 1 : 0)
        + (!S.larp_exe_ok ? 1 : 0)
        + (S.shader_files === 0 ? 1 : 0);
      if (cnt > 0) {
        const badge = document.createElement('span');
        badge.className = 'tab-badge';
        badge.textContent = String(cnt);
        b.appendChild(badge);
      }
    }
    b.onclick = () => {
      closeDropdown();
      S.tab = t.id;
      document.getElementById('page-title').textContent = t.label;
      if (t.id === 'system' && S.sysSubtab === 'logs') sendIpc({ cmd: 'refresh_logs' });
      renderTabs();
      renderContent();
    };
    nav.appendChild(b);
  });
}

function renderVersionBadge() {
  const verEl = document.getElementById('app-ver');
  if (!verEl) return;
  const ver = S.version || '0.1.0';
  const upd = S.updateInfo;
  const hasUpdate = upd && upd.status === 'available' && upd.latest;
  verEl.textContent = hasUpdate ? `v${ver} ↑` : `v${ver}`;
  verEl.classList.toggle('has-update', !!hasUpdate);
  verEl.title = hasUpdate
    ? `${L('Доступно обновление', 'Update available')} v${upd.latest}`
    : L('Проверить обновления', 'Check for updates');
  verEl.onclick = () => {
    S.tab = 'system';
    S.sysSubtab = 'status';
    S.updateChecking = true;
    S.updateManual = true;
    renderTabs();
    renderContent();
    sendIpc({ cmd: 'check_updates' });
  };
}

function renderSysCard() {
  renderVersionBadge();
  document.getElementById('lbl-system').textContent = T('sys');
  document.getElementById('lbl-preset').textContent = T('preset');
  document.getElementById('lbl-game').textContent = T('game');
  document.getElementById('sys-gpu').textContent = S.gpu_name.replace('NVIDIA GeForce ', '');
  document.getElementById('sys-mem').textContent = `${S.vram_gb.toFixed(0)} / ${S.ram_gb.toFixed(0)} GB`;
  const con = getConsoleDisplayName(getActiveConsoleProfile());
  const presetName = getPresetDisplayName(detectActivePreset());
  document.getElementById('sys-preset').textContent = `${presetName} (${con})`;
  document.getElementById('sys-game').textContent = S.game_exe_ok ? T('gameReady') : T('gameNotSet');
  if (S.launch_state === 'idle') {
    document.getElementById('status-text').textContent = T('ready');
  }
}

function pathRow(name, val, buttons) {
  const row = document.createElement('div');
  row.className = 'path-row';
  const meta = document.createElement('div');
  meta.className = 'path-meta';
  meta.innerHTML = `<div class="path-name">${name}</div><div class="path-val">${val || '—'}</div>`;
  const actions = document.createElement('div');
  actions.className = 'quick-row';
  buttons.forEach(([label, fn]) => {
    const b = document.createElement('button');
    b.className = 'btn-sec';
    b.textContent = label;
    b.onclick = fn;
    actions.appendChild(b);
  });
  row.append(meta, actions);
  return row;
}

function renderContent() {
  const root = document.getElementById('content');
  root.innerHTML = '';

  if (S.tab === 'settings') {
    const top = document.createElement('div');
    top.className = 'quick-row';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.marginBottom = '10px';

    const sub = document.createElement('div');
    sub.className = 'subtabs';
    sub.style.margin = '0';
    getSettingsSubtabs().forEach(st => {
      const b = document.createElement('button');
      b.className = 'subtab' + (S.settingsTab === st.id ? ' active' : '');
      b.textContent = st.label;
      b.onclick = () => { closeDropdown(); S.settingsTab = st.id; S.settingsSearch = ''; renderContent(); };
      sub.appendChild(b);
    });

    const search = document.createElement('input');
    search.className = 'search-inp';
    search.style.width = '210px';
    search.placeholder = T('searchSettings');
    search.value = S.settingsSearch;

    top.append(sub, search);
    root.appendChild(top);

    const body = document.createElement('div');
    body.id = 'settings-body';
    root.appendChild(body);
    search.oninput = () => { S.settingsSearch = search.value; renderSettingsBody(body); };
    renderSettingsBody(body);
    return;
  }

  function isItemDisabled(item) {
    if (item.key.startsWith('neural_rendering_') && (S.options.neural_rendering || 'off') !== 'on') {
      return true;
    }
    return false;
  }

  function renderSettingsBody(container) {
    container.innerHTML = '';
    const q = S.settingsSearch.trim().toLowerCase();
    const prevRoot = root;
    const target = container;
    if (!q && S.settingsTab === 'graphics') {
      const activePreset = detectActivePreset();
      const bar = document.createElement('div');
      bar.className = 'preset-bar';
      PRESETS.forEach(p => {
        const pill = document.createElement('button');
        pill.className = 'preset-pill' + (activePreset === p.id ? ' active' : '');
        pill.textContent = L(p.label, p.labelEn);
        pill.onclick = () => sendIpc({ cmd: 'apply_preset', profile: p.id });
        bar.appendChild(pill);
      });
      target.appendChild(bar);

      const conRow = document.createElement('div');
      conRow.className = 'row';
      const conLbl = document.createElement('div');
      conLbl.className = 'label';
      conLbl.textContent = L('Профиль консоли', 'Console profile');
      const conCtrl = document.createElement('div');
      conCtrl.className = 'seg-ctrl';
      const activeCon = getActiveConsoleProfile();
      CONSOLE_PROFILES.forEach(c => {
        const b = document.createElement('button');
        b.className = 'seg-btn' + (activeCon === c.id ? ' active' : '');
        b.textContent = c.label;
        b.onclick = () => sendIpc({ cmd: 'apply_console_profile', console: c.id });
        conCtrl.appendChild(b);
      });
      conRow.append(conLbl, conCtrl);
      target.appendChild(conRow);
    }
    if (!q && S.settingsTab === 'folders') {
      target.appendChild(pathRow(L('Игра', 'Game'), S.game_dir, [
        [L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_game_dir' })],
      ]));
      target.appendChild(pathRow(L('Ядро Tachyon', 'Tachyon Core'), S.larp_exe_path || (S.root_dir + '\\bin\\larp.exe'), [
        [L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_location', kind: 'larp' })],
      ]));
      target.appendChild(pathRow(L('Сохранения и данные (data)', 'Saves & data'), S.data_dir, [
        [L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_location', kind: 'data' })],
      ]));
      target.appendChild(pathRow(L('Папка кэша шейдеров', 'Shader cache folder'), S.cache_dir, [
        [L('Открыть папку кэша шейдеров', 'Open shader cache folder'), () => sendIpc({ cmd: 'open_path', target: 'cache' })],
        [L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_location', kind: 'cache' })],
      ]));
      const bindBtns = [];
      if (S.options.bindings_path) bindBtns.push([T('clear'), () => setOpt('bindings_path', '')]);
      bindBtns.push([L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_location', kind: 'bindings' })]);
      target.appendChild(pathRow(
        L('Назначения клавиш и кнопок мыши', 'Key & mouse bindings'),
        S.options.bindings_path || L('Свой файл bindings.ini (необязательно)', 'Custom bindings.ini (optional)'),
        bindBtns
      ));
      return;
    }

    const sections = q
      ? Object.values(SCHEMA).flat().map(sec => ({
          section: sec.section,
          experimental: sec.experimental,
          items: sec.items.filter(it =>
            it.label.toLowerCase().includes(q)
            || S_TR(it.label).toLowerCase().includes(q)
            || it.key.toLowerCase().includes(q)
          ),
        })).filter(sec => sec.items.length > 0)
      : (SCHEMA[S.settingsTab] || []);
    sections.forEach(sec => {
      const h = document.createElement('div');
      h.className = 'section';
      h.textContent = S_TR(sec.section);
      if (sec.experimental) {
        const eb = document.createElement('span');
        eb.className = 'exp-badge';
        eb.textContent = L('Экспериментально', 'Experimental');
        h.appendChild(eb);
      }
      target.appendChild(h);
      sec.items.forEach(item => {
        const disabled = isItemDisabled(item);
        const row = document.createElement('div');
        row.className = 'row' + (disabled ? ' is-disabled' : '');
        const lbl = document.createElement('div');
        lbl.className = 'label';
        lbl.textContent = S_TR(item.label);
        if (item.experimental) {
          const eb = document.createElement('span');
          eb.className = 'exp-badge';
          eb.textContent = L('Экспериментально', 'Experimental');
          lbl.appendChild(eb);
        }
        const ctrl = document.createElement('div');
        ctrl.className = 'control';
        if (item.type === 'switch') {
          const cur = (S.options[item.key] || item.off) === item.on;
          const sw = document.createElement('button');
          sw.className = 'switch' + (cur ? ' on' : '');
          sw.onclick = () => setOpt(item.key, cur ? item.off : item.on);
          ctrl.appendChild(sw);
        } else if (item.type === 'range') {
          const raw = S.options[item.key];
          const cur = (item.offAtZero && raw === 'off') ? item.min : Number(raw ?? item.def ?? item.min);
          const box = document.createElement('div');
          box.className = 'sliderbox';
          const inp = document.createElement('input');
          inp.type = 'range';
          inp.min = item.min;
          inp.max = item.max;
          inp.step = item.step;
          inp.value = isFinite(cur) ? cur : item.min;
          const pct = ((inp.value - item.min) / (item.max - item.min)) * 100;
          inp.style.setProperty('--p', pct + '%');
          const fmtRange = v => {
            const n = Number(v);
            if (item.offAtZero && n === 0) return L('Выкл', 'Off');
            return (item.step < 1 ? n.toFixed(1) : String(n)) + item.unit;
          };
          const val = document.createElement('span');
          val.className = 'slider-value';
          val.textContent = fmtRange(inp.value);
          inp.oninput = () => {
            const p = ((inp.value - item.min) / (item.max - item.min)) * 100;
            inp.style.setProperty('--p', p + '%');
            val.textContent = fmtRange(inp.value);
          };
          inp.onchange = () => {
            const n = Number(inp.value);
            const out = (item.offAtZero && n === 0) ? 'off' : (item.step < 1 && n === 1 ? '1' : String(inp.value));
            setOpt(item.key, out);
          };
          box.append(inp, val);
          ctrl.appendChild(box);
        } else if (item.type === 'select') {
          const { opts, def } = getOpts(item);
          let cur = S.options[item.key] || def || opts[0][0];
          if (item.key === 'resolution' && cur === 'default') cur = def;
          const idx = Math.max(0, opts.findIndex(o => o[0] === cur));
          const st = document.createElement('div');
          st.className = 'stepper';
          const prev = document.createElement('button');
          prev.textContent = '‹';
          prev.onclick = () => setOpt(item.key, opts[(idx - 1 + opts.length) % opts.length][0]);
          const valBtn = document.createElement('button');
          valBtn.className = 'val';
          valBtn.textContent = formatOptLabel(item, opts[idx][0], opts[idx][1]);
          valBtn.onclick = e => { e.stopPropagation(); openDropdown(valBtn, item, cur); };
          const next = document.createElement('button');
          next.textContent = '›';
          next.onclick = () => setOpt(item.key, opts[(idx + 1) % opts.length][0]);
          st.append(prev, valBtn, next);
          ctrl.appendChild(st);
        }
        row.append(lbl, ctrl);
        target.appendChild(row);
      });
    });
    void prevRoot;
  }

  if (S.tab === 'saves') {
    const head = document.createElement('div');
    head.className = 'page-head';
    const left = document.createElement('div');
    const h1 = document.createElement('h1');
    const slots = S.saves.slots_count || 0;
    h1.textContent = `${L('Слотов сохранения:', 'Save slots:')} ${slots}`;
    const sub = document.createElement('p');
    if (S.saves.latest_secs) {
      const dt = new Date(S.saves.latest_secs * 1000).toLocaleString(activeLang() === 'ru' ? 'ru-RU' : 'en-US', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
      sub.textContent = `${L('Последнее сохранение:', 'Latest save:')} ${dt}${S.saves.latest_slot ? ' · ' + S.saves.latest_slot : ''}`;
    } else {
      sub.textContent = `${S.saves.current_files} ${T('files')} · ${S.saves.current_mb.toFixed(1)} MB`;
    }
    left.append(h1, sub);

    const headBtns = document.createElement('div');
    headBtns.className = 'quick-row';
    const openBtn = document.createElement('button');
    openBtn.className = 'btn-sec';
    openBtn.textContent = T('openFolder');
    openBtn.onclick = () => sendIpc({ cmd: 'open_path', target: 'data' });
    const backupBtn = document.createElement('button');
    backupBtn.className = 'btn-sec';
    backupBtn.textContent = L('Создать копию', 'Create backup');
    backupBtn.onclick = () => sendIpc({ cmd: 'backup_saves' });
    headBtns.append(openBtn, backupBtn);
    head.append(left, headBtns);
    root.appendChild(head);

    const cols = document.createElement('div');
    cols.className = 'page-cols';
    const main = document.createElement('div');
    main.className = 'page-main';

    const sec = document.createElement('div');
    sec.className = 'section';
    sec.style.marginTop = '0';
    sec.textContent = T('backups');
    main.appendChild(sec);

    if (!S.saves.backups.length) {
      const empty = document.createElement('div');
      empty.className = 'path-val';
      empty.textContent = T('noBackups');
      main.appendChild(empty);
    } else {
      S.saves.backups.forEach(b => {
        main.appendChild(pathRow(b.name, `${b.files} ${T('files')} · ${b.size_mb.toFixed(1)} MB`, [
          [T('restore'), () => sendIpc({ cmd: 'restore_backup', name: b.name })],
          [T('del'), () => sendIpc({ cmd: 'delete_backup', name: b.name })],
        ]));
      });
    }

    const side = document.createElement('aside');
    side.className = 'side-card';
    side.innerHTML = `
      <h2>${L('Импорт из другой установки', 'Import from another install')}</h2>
      <p>${L('Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.', 'A backup of your current saves will be created first. Choose another folder to import from.')}</p>
    `;
    const impBtn = document.createElement('button');
    impBtn.className = 'btn-sec';
    impBtn.textContent = L('Выберите папку', 'Choose folder');
    impBtn.onclick = () => sendIpc({ cmd: 'import_saves' });
    side.appendChild(impBtn);

    cols.append(main, side);
    root.appendChild(cols);
    return;
  }

  if (S.tab === 'mods') {
    const nativeOff = S.options.native_mods === 'off';
    const onCount = S.mods.filter(m => m.enabled).length;

    const head = document.createElement('div');
    head.className = 'page-head';
    const left = document.createElement('div');
    const h1 = document.createElement('h1');
    h1.textContent = !S.mods.length
      ? L('Нативные моды не найдены.', 'No native mods found.')
      : nativeOff
        ? L('Моды выключены', 'Mods are off')
        : L(`${onCount} из ${S.mods.length} модов включено`, `${onCount} of ${S.mods.length} mods are on`);
    const sub = document.createElement('p');
    sub.textContent = L('Изменения вступят в силу при следующем запуске игры.', 'Changes apply the next time you play.');
    left.append(h1, sub);

    const natWrap = document.createElement('div');
    natWrap.className = 'quick-row';
    natWrap.style.alignItems = 'center';
    const natLbl = document.createElement('span');
    natLbl.style.fontSize = '13.5px';
    natLbl.style.fontWeight = '600';
    natLbl.style.color = '#e8edf3';
    natLbl.textContent = L('Нативные моды', 'Native mods');
    const natSw = document.createElement('button');
    natSw.className = 'switch' + (!nativeOff ? ' on' : '');
    natSw.onclick = () => setOpt('native_mods', nativeOff ? 'on' : 'off');
    natWrap.append(natLbl, natSw);
    head.append(left, natWrap);
    root.appendChild(head);

    const cols = document.createElement('div');
    cols.className = 'page-cols';
    const main = document.createElement('div');
    main.className = 'page-main';

    if (S.mods.length) {
      const listWrap = document.createElement('div');
      listWrap.className = nativeOff ? 'is-off' : '';
      S.mods.forEach(m => {
        const row = document.createElement('div');
        row.className = 'row';
        const lbl = document.createElement('div');
        lbl.className = 'label';
        lbl.textContent = `${m.display_name}  (${m.is_dir ? T('folder') : m.size_kb + ' KB'})`;
        const ctrl = document.createElement('div');
        ctrl.className = 'control';
        const sw = document.createElement('button');
        sw.className = 'switch' + (m.enabled ? ' on' : '');
        sw.onclick = () => sendIpc({ cmd: 'toggle_mod', name: m.name });
        ctrl.appendChild(sw);
        row.append(lbl, ctrl);
        listWrap.appendChild(row);
      });
      main.appendChild(listWrap);
    }

    const extraDir = S.options.extra_mods_dir || '';
    const extraBox = document.createElement('div');
    extraBox.className = 'mod-folder';
    const extraMeta = document.createElement('div');
    extraMeta.innerHTML = `<strong>${L('Дополнительная папка модов', 'Extra mods folder')}</strong>
      <p>${L('Необязательно. Моды из этой папки загружаются первыми.', 'Optional. Mods here load first.')}</p>
      ${extraDir ? `<span class="mod-path">${extraDir}</span>` : ''}`;
    const extraBtns = document.createElement('div');
    extraBtns.className = 'quick-row';
    if (extraDir) {
      const clr = document.createElement('button');
      clr.className = 'btn-sec';
      clr.textContent = T('clear');
      clr.onclick = () => sendIpc({ cmd: 'pick_extra_mods_dir', clear: true });
      extraBtns.appendChild(clr);
    }
    const brw = document.createElement('button');
    brw.className = 'btn-sec';
    brw.textContent = L('Обзор', 'Browse');
    brw.onclick = () => sendIpc({ cmd: 'pick_extra_mods_dir', clear: false });
    extraBtns.appendChild(brw);
    extraBox.append(extraMeta, extraBtns);
    main.appendChild(extraBox);

    const logsBox = document.createElement('div');
    logsBox.className = 'mod-folder';
    logsBox.innerHTML = `<p>${L('В разделе «Журналы» проверьте, какие моды не загрузились.', 'Check Logs for mods that failed to load.')}</p>`;
    const logsBtn = document.createElement('button');
    logsBtn.className = 'btn-sec';
    logsBtn.textContent = L('Журналы', 'Logs');
    logsBtn.onclick = () => {
      S.tab = 'system';
      S.sysSubtab = 'logs';
      sendIpc({ cmd: 'refresh_logs' });
      renderTabs();
      renderContent();
    };
    logsBox.appendChild(logsBtn);
    main.appendChild(logsBox);

    const side = document.createElement('aside');
    side.className = 'side-card';
    side.innerHTML = `
      <h2>${L('Добавить мод', 'Add a mod')}</h2>
      <p>${L('Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.', 'Only add mods you trust. Copy .dll or .asi files directly into the mods folder.')}</p>
    `;
    const openMods = document.createElement('button');
    openMods.className = 'btn-sec';
    openMods.textContent = L('Открыть папку модов', 'Open mods folder');
    openMods.onclick = () => sendIpc({ cmd: 'open_path', target: 'mods' });
    const addMod = document.createElement('button');
    addMod.className = 'btn-sec';
    addMod.textContent = L('Добавить файл...', 'Add file...');
    addMod.onclick = () => sendIpc({ cmd: 'add_mod' });
    const refMods = document.createElement('button');
    refMods.className = 'btn-sec';
    refMods.textContent = T('refresh');
    refMods.onclick = () => sendIpc({ cmd: 'refresh_mods' });
    side.append(openMods, addMod, refMods);

    cols.append(main, side);
    root.appendChild(cols);
    return;
  }

  if (S.tab === 'system') {
    const subtabs = document.createElement('div');
    subtabs.className = 'subtabs';
    const missingRt = S.runtimes.filter(r => r.status !== 'Verified' && r.id !== 'dlss-nr' && r.id !== 'dlss-nr-compat').length;
    [
      { id: 'status', label: L('Состояние', 'Status') },
      { id: 'runtimes', label: missingRt > 0 ? `${L('Компоненты', 'Runtimes')} (${missingRt})` : L('Компоненты', 'Runtimes') },
      { id: 'logs', label: L('Журналы', 'Logs') },
    ].forEach(st => {
      const b = document.createElement('button');
      b.className = 'subtab' + (S.sysSubtab === st.id ? ' active' : '');
      b.textContent = st.label;
      b.onclick = () => {
        S.sysSubtab = st.id;
        if (st.id === 'logs') sendIpc({ cmd: 'refresh_logs' });
        renderContent();
      };
      subtabs.appendChild(b);
    });
    root.appendChild(subtabs);

    if (S.sysSubtab === 'status') {
      const reqRt = S.runtimes.filter(r => r.id !== 'dlss-nr' && r.id !== 'dlss-nr-compat');
      const verifiedRt = reqRt.filter(r => r.status === 'Verified').length;
      const totalRt = reqRt.length;
      const allReady = S.game_exe_ok && S.larp_exe_ok && missingRt === 0;

      const head = document.createElement('div');
      head.className = 'page-head';
      const left = document.createElement('div');
      const h1 = document.createElement('h1');
      h1.textContent = allReady ? L('Всё готово к игре', 'Everything is ready') : L('Требуется настройка', 'Setup needed');
      const sub = document.createElement('p');
      sub.textContent = L('Предварительная подготовка шейдеров уменьшает рывки в новых местах.', 'Preparing shaders in advance reduces stutter in new areas.');
      left.append(h1, sub);
      const recheckBtn = document.createElement('button');
      recheckBtn.className = 'btn-sec';
      recheckBtn.textContent = L('Перепроверить всё', 'Recheck all');
      recheckBtn.onclick = () => {
        S.updateChecking = true;
        renderContent();
        sendIpc({ cmd: 'refresh_runtimes' });
        sendIpc({ cmd: 'check_updates' });
      };
      head.append(left, recheckBtn);
      root.appendChild(head);

      const hw = document.createElement('div');
      hw.className = 'hw-strip';
      [
        [L('Графика', 'Graphics'), S.gpu_name.replace('NVIDIA GeForce ', '')],
        ['VRAM', `${S.vram_gb.toFixed(0)} ${L('ГБ', 'GB')}`],
        [L('ОЗУ', 'RAM'), `${S.ram_gb.toFixed(0)} ${L('ГБ', 'GB')}`],
        [L('ЦП', 'CPU'), `${L('Потоков', 'Threads')}: ${S.cpu_threads || '—'}`],
        [L('ОС', 'OS'), S.os_name || 'Windows'],
      ].forEach(([k, v]) => {
        const cell = document.createElement('div');
        cell.className = 'hw-cell';
        cell.innerHTML = `<div class="hw-k">${k}</div><div class="hw-v" title="${v}">${v}</div>`;
        hw.appendChild(cell);
      });
      root.appendChild(hw);

      if (S.vram_gb >= 5.5 && S.vram_gb <= 9.5 && (S.vram_held_mb || 0) > 700) {
        const warn = document.createElement('div');
        warn.className = 'path-row';
        warn.style.borderColor = 'rgba(255,194,75,.45)';
        warn.style.background = 'rgba(255,194,75,.07)';
        warn.innerHTML = `<span class="status-dot"></span>
          <div class="path-meta">
            <div class="path-name" style="color:#ffd275">${L('Высокая нагрузка на видеопамять', 'High external VRAM usage')}</div>
            <div class="path-val" style="white-space:normal">${L(
              `Другие программы уже занимают ${S.vram_held_mb} МБ из ${S.vram_gb.toFixed(0)} ГБ VRAM. Закройте браузер или запись экрана, чтобы избежать фризов и снижения чёткости текстур.`,
              `Other apps already hold ${S.vram_held_mb} MB of ${S.vram_gb.toFixed(0)} GB VRAM. Close background apps to avoid stutters and texture thinning.`
            )}</div>
          </div>`;
        root.appendChild(warn);
      }

      const main = document.createElement('div');
      main.className = 'page-main';

      const statusRow = (title, desc, ok, btnLabel, onClick) => {
        const row = document.createElement('div');
        row.className = 'path-row';
        const dot = document.createElement('span');
        dot.className = 'status-dot' + (ok ? ' ok' : '');
        const meta = document.createElement('div');
        meta.className = 'path-meta';
        meta.innerHTML = `<div class="path-name">${title}</div><div class="path-val">${desc}</div>`;
        const btn = document.createElement('button');
        btn.className = 'btn-sec';
        btn.textContent = btnLabel;
        btn.onclick = onClick;
        row.append(dot, meta, btn);
        return row;
      };

      main.appendChild(statusRow(
        L('Шейдеры', 'Shaders'),
        S.shader_files > 0 ? `${S.shader_files} ${T('files')} · ${S.shader_mb.toFixed(1)} MB` : L('Не проверено', 'Not prepared'),
        S.shader_files > 0,
        T('prepShaders'),
        () => sendIpc({ cmd: 'prepare_shaders', play_after: false })
      ));
      main.appendChild(statusRow(
        L('Папка игры', 'Game folder'),
        S.game_dir || T('gameNotSet'),
        S.game_exe_ok,
        L('Изменить', 'Change'),
        () => sendIpc({ cmd: 'pick_game_dir' })
      ));
      main.appendChild(statusRow(
        L('Компоненты', 'Runtimes'),
        `${L('Проверено', 'Verified')} ${verifiedRt}/${totalRt}`,
        missingRt === 0,
        L('Показать', 'Show'),
        () => { S.sysSubtab = 'runtimes'; renderContent(); }
      ));

      const recPreset = getRecommendedPresetId();
      const curPresetId = detectActivePreset();
      const curPresetName = getPresetDisplayName(curPresetId);
      const curCon = getActiveConsoleProfile();
      const heavyOnLowVram = S.vram_gb > 0 && S.vram_gb < 11.0 && curCon === 'ps5-pro';
      const texTooHigh = S.vram_gb > 0 && S.vram_gb < 7.0 && (S.options.texture_detail || 'full') === 'full';
      const presetOk = !heavyOnLowVram && !texTooHigh;
      main.appendChild(statusRow(
        L('Профиль под видеокарту', 'VRAM preset check'),
        presetOk
          ? `${curPresetName} (${getConsoleDisplayName(curCon)}) · ${L('подходит для', 'good for')} ${S.vram_gb.toFixed(0)} ${L('ГБ VRAM', 'GB VRAM')}`
          : `${L('Для', 'For')} ${S.vram_gb.toFixed(0)} ${L('ГБ VRAM рекомендуется', 'GB VRAM we recommend')} ${getPresetDisplayName(recPreset)}`,
        presetOk,
        presetOk ? L('Применить', 'Apply') : L('Применить рекомендуемый', 'Apply recommended'),
        () => sendIpc({ cmd: 'apply_preset', profile: recPreset })
      ));

      const upd = S.updateInfo;
      const verNow = (upd && upd.current) || S.version || '0.1.0';
      let updDesc = L('Проверка обновлений…', 'Checking for updates…');
      let updOk = true;
      let updBtn = L('Проверить', 'Check');
      let updAction = () => { S.updateChecking = true; S.updateManual = true; renderContent(); sendIpc({ cmd: 'check_updates' }); };
      if (!S.updateChecking && upd) {
        if (upd.status === 'available' && upd.latest) {
          updDesc = `${L('Доступна версия', 'Update available')} v${upd.latest} (${L('текущая', 'current')} v${verNow})`;
          updOk = false;
          if (upd.url) {
            updBtn = L('Скачать', 'Download');
            updAction = () => sendIpc({ cmd: 'open_release_url', url: upd.url });
          }
        } else if (upd.status === 'up_to_date') {
          updDesc = `${L('Установлена актуальная версия', 'Up to date')} (v${verNow})`;
        } else if (upd.status === 'unconfigured') {
          updDesc = `${L('Текущая версия', 'Current version')} v${verNow} · ${L('укажите update_repo в options.ini для GitHub', 'set update_repo in options.ini for GitHub')}`;
        } else if (upd.status === 'error') {
          updDesc = `${L('Не удалось проверить', 'Check failed')}: ${upd.error || ''}`;
          updOk = false;
        }
      }
      main.appendChild(statusRow(
        L('Обновления Tachyon', 'Tachyon updates'),
        updDesc,
        updOk,
        S.updateChecking ? L('Проверка…', 'Checking…') : updBtn,
        updAction
      ));

      root.appendChild(main);
      return;
    }

    if (S.sysSubtab === 'logs') {
      const shell = document.createElement('div');
      shell.className = 'console-shell';

      const toolbar = document.createElement('div');
      toolbar.className = 'console-toolbar';

      const pills = document.createElement('div');
      pills.className = 'subtabs';
      pills.id = 'log-filter-pills';
      pills.style.margin = '0';
      [['all', T('logsAll')], ['warn', T('logsWarn')], ['err', T('logsErr')]].forEach(([lvl, text]) => {
        const b = document.createElement('button');
        b.className = 'subtab' + (S.log_level === lvl ? ' active' : '');
        b.dataset.lvl = lvl;
        b.dataset.label = text;
        b.textContent = text;
        b.onclick = () => { S.log_level = lvl; renderContent(); };
        pills.appendChild(b);
      });

      const rightBar = document.createElement('div');
      rightBar.className = 'quick-row';
      rightBar.style.alignItems = 'center';
      const inp = document.createElement('input');
      inp.className = 'search-inp';
      inp.type = 'search';
      inp.placeholder = T('logsFilter');
      inp.value = S.log_filter;
      inp.oninput = () => { S.log_filter = inp.value; renderLogPre(); };
      const openBtn = document.createElement('button');
      openBtn.className = 'btn-sec';
      openBtn.textContent = T('logsFolder');
      openBtn.onclick = () => sendIpc({ cmd: 'open_path', target: 'logs' });
      rightBar.append(inp, openBtn);

      toolbar.append(pills, rightBar);
      shell.appendChild(toolbar);

      const surface = document.createElement('div');
      surface.className = 'console-surface';
      const out = document.createElement('div');
      out.className = 'console-output';
      out.id = 'log-console';
      const jumpBtn = document.createElement('button');
      jumpBtn.className = 'jump-latest';
      jumpBtn.id = 'jump-latest';
      jumpBtn.hidden = true;
      jumpBtn.textContent = L('К последним', 'Jump to latest');
      jumpBtn.onclick = () => {
        S.log_autoscroll = true;
        out.scrollTop = out.scrollHeight;
        jumpBtn.hidden = true;
        const sw = document.getElementById('log-autoscroll-sw');
        if (sw) sw.classList.add('on');
      };
      out.onscroll = () => {
        const atBottom = out.scrollTop + out.clientHeight >= out.scrollHeight - 24;
        jumpBtn.hidden = atBottom;
      };
      surface.append(out, jumpBtn);
      shell.appendChild(surface);

      const foot = document.createElement('div');
      foot.className = 'log-footer';
      const autoWrap = document.createElement('div');
      autoWrap.className = 'quick-row';
      autoWrap.style.alignItems = 'center';
      const autoLbl = document.createElement('span');
      autoLbl.style.fontSize = '13px';
      autoLbl.style.color = '#9eb2c4';
      autoLbl.textContent = T('autoscroll');
      const autoSw = document.createElement('button');
      autoSw.id = 'log-autoscroll-sw';
      autoSw.className = 'switch' + (S.log_autoscroll ? ' on' : '');
      autoSw.onclick = () => { S.log_autoscroll = !S.log_autoscroll; renderContent(); };
      autoWrap.append(autoLbl, autoSw);

      const btns = document.createElement('div');
      btns.className = 'quick-row';
      [
        [T('refresh'), () => { S.log_cleared_at = 0; renderLogPre(); sendIpc({ cmd: 'refresh_logs' }); }],
        [T('copy'), () => {
          const rows = Array.from(document.querySelectorAll('#log-console .log-row'));
          const txt = rows.map(r => r.textContent).join('\n');
          navigator.clipboard?.writeText(txt);
        }],
        [T('clear'), () => { S.log_cleared_at = (S.log_tail || '').length; renderLogPre(); }],
        [T('openLog'), () => sendIpc({ cmd: 'open_path', target: 'log' })],
      ].forEach(([label, fn]) => {
        const b = document.createElement('button');
        b.className = 'btn-sec';
        b.textContent = label;
        b.onclick = fn;
        btns.appendChild(b);
      });
      foot.append(autoWrap, btns);
      shell.appendChild(foot);
      root.appendChild(shell);
      renderLogPre();
      return;
    }

    const rtHead = document.createElement('div');
    rtHead.className = 'quick-row';
    rtHead.style.justifyContent = 'space-between';
    rtHead.style.alignItems = 'center';
    rtHead.style.margin = '4px 0 8px';
    const rtTitle = document.createElement('div');
    rtTitle.className = 'section';
    rtTitle.style.margin = '0';
    rtTitle.style.padding = '0';
    rtTitle.style.border = '0';
    rtTitle.textContent = T('runtimesTitle');
    const rtBtns = document.createElement('div');
    rtBtns.className = 'quick-row';
    const btnVerify = document.createElement('button');
    btnVerify.className = 'btn-sec';
    btnVerify.textContent = T('verifyAll');
    btnVerify.disabled = !!S.rt_busy;
    btnVerify.onclick = () => sendIpc({ cmd: 'refresh_runtimes' });
    const hasMissing = missingRt > 0;
    rtBtns.append(btnVerify);
    if (hasMissing) {
      const btnAll = document.createElement('button');
      btnAll.className = 'btn-sec';
      btnAll.style.borderColor = 'var(--cyan)';
      btnAll.textContent = S.rt_busy === 'all' ? (S.rt_msg || T('downloading')) : T('installMissing');
      btnAll.disabled = !!S.rt_busy;
      btnAll.onclick = () => { S.rt_busy = 'all'; S.rt_err = ''; S.rt_msg = T('downloading'); renderContent(); sendIpc({ cmd: 'install_runtime', id: 'all' }); };
      rtBtns.appendChild(btnAll);
    }
    rtHead.append(rtTitle, rtBtns);
    root.appendChild(rtHead);

    if (S.rt_err) {
      const errBox = document.createElement('div');
      errBox.className = 'path-row';
      errBox.style.borderColor = 'rgba(255,95,86,.5)';
      errBox.style.background = 'rgba(255,95,86,.08)';
      errBox.innerHTML = `<div class="path-meta"><div class="path-name" style="color:#ff8a82">${L('Ошибка установки', 'Install error')}</div><div class="path-val" style="white-space:normal">${S.rt_err}</div></div>`;
      root.appendChild(errBox);
    }

    if (S.rt_msg && S.rt_busy) {
      const mb = n => (n / (1024 * 1024)).toFixed(1);
      const pct = S.rt_total > 0 ? Math.min(100, Math.round(S.rt_done * 100 / S.rt_total)) : 0;
      const sizeTxt = S.rt_total > 1024 ? ` · ${mb(S.rt_done)} / ${mb(S.rt_total)} MB (${pct}%)` : '';
      const note = document.createElement('div');
      note.id = 'rt-global-note';
      note.className = 'path-val';
      note.style.color = 'var(--cyan)';
      note.textContent = S.rt_msg + sizeTxt;
      root.appendChild(note);

      const track = document.createElement('div');
      track.className = 'prog-track';
      const fill = document.createElement('div');
      fill.id = 'rt-global-fill';
      fill.className = 'prog-fill';
      fill.style.width = (S.rt_total > 0 ? pct : 20) + '%';
      track.appendChild(fill);
      root.appendChild(track);
    }

    S.runtimes.forEach(rt => {
      const wrap = document.createElement('div');
      wrap.className = 'path-row';
      wrap.style.flexDirection = 'column';
      wrap.style.alignItems = 'stretch';
      wrap.style.gap = '8px';

      const topRow = document.createElement('div');
      topRow.style.display = 'flex';
      topRow.style.alignItems = 'center';
      topRow.style.justifyContent = 'space-between';
      topRow.style.gap = '14px';

      const meta = document.createElement('div');
      meta.className = 'path-meta';
      const extra = rt.missing.length ? ` · ${L('Нет', 'Missing')}: ${rt.missing.join(', ')}` : rt.mismatched.length ? ` · SHA-256: ${rt.mismatched.join(', ')}` : '';
      meta.innerHTML = `<div class="path-name">${rt.title}</div><div class="path-val">${rt.detail}${extra}</div>`;

      const right = document.createElement('div');
      right.className = 'quick-row';
      right.style.alignItems = 'center';
      const isThis = S.rt_busy === rt.id;
      const badge = document.createElement('span');
      badge.id = `rt-badge-${rt.id}`;
      badge.className = rt.status === 'Verified' ? 'badge-ok' : 'badge-warn';
      badge.textContent = isThis ? T('downloading') : rt.status === 'Verified' ? T('verified') : rt.status === 'Installed' ? T('diffVer') : T('notInstalled');
      right.appendChild(badge);
      if (rt.status !== 'Verified') {
        const b = document.createElement('button');
        b.className = 'btn-sec';
        b.textContent = isThis ? T('downloading') : (rt.status === 'Installed' ? T('update') : T('install'));
        b.disabled = !!S.rt_busy;
        b.onclick = () => { S.rt_busy = rt.id; S.rt_err = ''; S.rt_done = 0; S.rt_total = 0; S.rt_msg = `${T('downloading')} ${rt.title}`; renderContent(); sendIpc({ cmd: 'install_runtime', id: rt.id }); };
        right.appendChild(b);
      }
      topRow.append(meta, right);
      wrap.appendChild(topRow);

      const progSlot = document.createElement('div');
      progSlot.id = `rt-prog-${rt.id}`;
      progSlot.style.display = isThis ? 'block' : 'none';
      const pct = S.rt_total > 0 ? Math.min(100, Math.round(S.rt_done * 100 / S.rt_total)) : 0;
      const mb = n => (n / (1024 * 1024)).toFixed(1);
      const sizeTxt = S.rt_total > 1024 ? `${mb(S.rt_done)} / ${mb(S.rt_total)} MB (${pct}%)` : S.rt_msg;
      progSlot.innerHTML = `
        <div class="path-val" id="rt-prog-lbl-${rt.id}" style="color:var(--cyan);margin-bottom:4px">${sizeTxt}</div>
        <div class="prog-track" style="margin:0"><div class="prog-fill" id="rt-prog-fill-${rt.id}" style="width:${S.rt_total > 0 ? pct : 20}%"></div></div>
      `;
      wrap.appendChild(progSlot);
      root.appendChild(wrap);
    });
    return;
  }
}

function formatStatusText() {
  if ((S.launch_state === 'checking' || S.launch_state === 'running') && S.launch_started) {
    const sec = Math.floor((Date.now() - S.launch_started) / 1000);
    const tStr = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    return `${S.launch_msg} · ${tStr}`;
  }
  if (S.launch_state === 'idle') return T('readyPlay');
  return S.launch_msg;
}

setInterval(() => {
  if (S.tab === 'system' && S.sysSubtab === 'logs') sendIpc({ cmd: 'refresh_logs' });
  if ((S.launch_state === 'checking' || S.launch_state === 'running') && S.launch_started) {
    const st = document.getElementById('status-text');
    if (st) st.textContent = formatStatusText();
    const el = document.getElementById('prep-time');
    if (el) {
      const sec = Math.floor((Date.now() - S.launch_started) / 1000);
      el.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    }
  }
}, 1000);

function parseLogLine(raw) {
  let s = raw.trimEnd();
  let time = '';
  const tm = s.match(/^\[?(\d{4}-\d{2}-\d{2}[T ])?(\d{2}:\d{2}:\d{2}(?:\.\d+)?)\]?\s*/);
  if (tm) { time = tm[2]; s = s.slice(tm[0].length); }
  let src = 'play';
  const sm = s.match(/^\[([A-Za-z0-9_.:-]{2,24})\]\s*/);
  if (sm) { src = sm[1]; s = s.slice(sm[0].length); }
  const level = /\b(error|fatal|panic|exception|failed)\b|0x887|\[err(or)?\]/i.test(raw)
    ? 'error'
    : /\b(warn(ing)?|timeout|retry|mismatch)\b|\[warn\]/i.test(raw)
      ? 'warn'
      : 'info';
  return { time, src, text: s || raw, level };
}

function renderLogPre() {
  const out = document.getElementById('log-console');
  if (!out) return;
  const raw = (S.log_tail || '').slice(S.log_cleared_at);
  const all = raw ? raw.split(/\r?\n/).filter(l => l.trim().length > 0).map(parseLogLine) : [];
  const counts = { all: all.length, warn: 0, err: 0 };
  all.forEach(r => { if (r.level === 'warn') counts.warn++; else if (r.level === 'error') counts.err++; });

  const pills = document.getElementById('log-filter-pills');
  if (pills) {
    pills.querySelectorAll('button').forEach(b => {
      const k = b.dataset.lvl;
      b.textContent = `${b.dataset.label} (${counts[k] ?? 0})`;
    });
  }

  let rows = all;
  if (S.log_level === 'err') rows = rows.filter(r => r.level === 'error');
  else if (S.log_level === 'warn') rows = rows.filter(r => r.level === 'warn');

  const q = S.log_filter.trim();
  const ql = q.toLowerCase();
  if (ql) rows = rows.filter(r => r.text.toLowerCase().includes(ql) || r.src.toLowerCase().includes(ql));

  const hl = q ? new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi') : null;
  out.innerHTML = '';
  if (!rows.length) {
    const emp = document.createElement('div');
    emp.className = 'console-empty';
    emp.textContent = T('consoleEmpty');
    out.appendChild(emp);
  } else {
    const frag = document.createDocumentFragment();
    rows.forEach(r => {
      const row = document.createElement('div');
      row.className = 'log-row';
      row.dataset.level = r.level;

      if (r.time) {
        const tm = document.createElement('span');
        tm.className = 'log-time';
        tm.textContent = r.time;
        row.appendChild(tm);
      }

      const src = document.createElement('span');
      src.className = 'log-src';
      src.textContent = r.src;
      if (r.level === 'warn' || r.level === 'error') {
        const sev = document.createElement('span');
        sev.className = 'log-severity';
        sev.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">${
          r.level === 'warn'
            ? '<path d="M8 1.5 15 14H1Z M8 6v3 M8 11.5v.1"/>'
            : '<circle cx="8" cy="8" r="6.5"/><path d="m5.5 5.5 5 5m0-5-5 5"/>'
        }</svg>`;
        src.appendChild(sev);
      }
      row.appendChild(src);

      const msg = document.createElement('span');
      msg.className = 'log-msg';
      if (hl) {
        let start = 0;
        for (const m of r.text.matchAll(hl)) {
          const mk = document.createElement('mark');
          mk.textContent = m[0];
          msg.append(r.text.slice(start, m.index), mk);
          start = m.index + m[0].length;
        }
        msg.append(r.text.slice(start));
      } else {
        msg.textContent = r.text;
      }
      row.appendChild(msg);
      frag.appendChild(row);
    });
    out.appendChild(frag);
  }

  const jumpBtn = document.getElementById('jump-latest');
  if (S.log_autoscroll) {
    out.scrollTop = out.scrollHeight;
    if (jumpBtn) jumpBtn.hidden = true;
  } else if (jumpBtn) {
    jumpBtn.hidden = out.scrollTop + out.clientHeight >= out.scrollHeight - 24;
  }
}

const ICON_PLAY = `<svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor"><path d="M4.2 2.7a1 1 0 0 1 1.5-.86l8.2 5.3a1 1 0 0 1 0 1.72l-8.2 5.3a1 1 0 0 1-1.5-.86V2.7Z"/></svg>`;
const ICON_STOP = `<svg width="17" height="17" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="3" width="10" height="10" rx="2.2"/></svg>`;
const launchMenu = document.getElementById('launch-menu');
function renderFooterBar() {
  const btn = document.getElementById('foot-play');
  const more = document.getElementById('foot-more');
  const winMin = document.getElementById('win-min');
  const winClose = document.getElementById('win-close');
  if (winMin) winMin.title = L('Свернуть', 'Minimize');
  if (winClose) winClose.title = L('Закрыть', 'Close');
  const running = S.launch_state === 'checking' || S.launch_state === 'running';
  if (btn) {
    btn.innerHTML = running ? `${ICON_STOP}<span>${L('Остановить', 'Stop')}</span>` : `${ICON_PLAY}<span>${T('playBtn')}</span>`;
    btn.style.background = running ? 'linear-gradient(135deg, rgba(16,44,68,.95), rgba(11,30,48,.95))' : '';
    btn.style.color = running ? '#f5f5f7' : '';
    btn.style.boxShadow = running ? 'inset 0 0 0 1px rgba(100,210,255,.5), 0 6px 20px rgba(10,132,255,.18)' : '';
    btn.onclick = () => running ? sendIpc({ cmd: 'stop' }) : sendIpc({ cmd: 'play', profile: detectActivePreset() });
  }
  if (more) {
    more.title = T('subAdvanced');
    more.disabled = running;
    more.style.background = running ? 'rgba(13,34,53,.9)' : '';
    more.style.color = running ? '#7f9cb3' : '';
    more.style.boxShadow = running ? 'inset 0 0 0 1px rgba(100,210,255,.28)' : '';
    more.style.opacity = running ? '0.6' : '1';
    more.onclick = e => {
      e.stopPropagation();
      if (launchMenu.classList.contains('open')) { launchMenu.classList.remove('open'); return; }
      launchMenu.innerHTML = '';
      [
        [T('prepPlay'), () => sendIpc({ cmd: 'prepare_shaders', play_after: true })],
        [T('prepShaders'), () => sendIpc({ cmd: 'prepare_shaders', play_after: false })],
        [T('clearCache'), () => sendIpc({ cmd: 'clear_shader_cache' })],
      ].forEach(([lbl, fn]) => {
        const b = document.createElement('button');
        b.textContent = lbl;
        b.onclick = () => { launchMenu.classList.remove('open'); fn(); };
        launchMenu.appendChild(b);
      });
      const r = more.getBoundingClientRect();
      launchMenu.classList.add('open');
      launchMenu.style.left = Math.min(window.innerWidth - launchMenu.offsetWidth - 12, r.right - launchMenu.offsetWidth) + 'px';
      launchMenu.style.top = (r.top - launchMenu.offsetHeight - 8) + 'px';
    };
  }
}
document.addEventListener('click', e => {
  if (launchMenu.classList.contains('open') && !launchMenu.contains(e.target) && e.target.id !== 'foot-more') {
    launchMenu.classList.remove('open');
  }
});

window.__onInit = payload => {
  Object.assign(S, payload);
  renderTabs();
  renderSysCard();
  renderFooterBar();
  renderContent();
};
window.__onUpdateInfo = info => {
  const wasManual = !!S.updateManual;
  S.updateChecking = false;
  S.updateManual = false;
  S.updateInfo = info;
  renderVersionBadge();
  if (wasManual && info && info.status === 'unconfigured') {
    const st = document.getElementById('status-text');
    if (st) st.textContent = L('Укажите update_repo = owner/repo в options.ini', 'Set update_repo = owner/repo in options.ini');
  }
  if (S.tab === 'system' && S.sysSubtab === 'status') renderContent();
};
window.__onSaved = () => {
  renderSysCard();
};
window.__onGameDir = data => {
  S.game_dir = data.game_dir;
  S.game_exe_ok = data.game_exe_ok;
  renderTabs();
  renderSysCard();
  renderContent();
};
window.__onLogs = text => {
  S.log_tail = text;
  if (S.tab === 'system' && S.sysSubtab === 'logs') renderLogPre();
};
window.__onSaves = saves => {
  S.saves = saves;
  if (S.tab === 'saves' || S.tab === 'play') renderContent();
};
window.__onMods = mods => {
  S.mods = mods;
  if (S.tab === 'mods') renderContent();
};
window.__onExtraModsDir = dir => {
  S.options.extra_mods_dir = dir;
  if (S.tab === 'mods') renderContent();
};
window.__onRuntimes = list => {
  S.runtimes = list;
  S.rt_busy = null;
  S.rt_msg = '';
  S.rt_done = 0;
  S.rt_total = 0;
  renderTabs();
  if (S.tab === 'system') renderContent();
};
window.__onRuntimeProgress = (id, done, total, msg) => {
  const switched = S.rt_busy !== id;
  S.rt_busy = id;
  S.rt_done = done;
  S.rt_total = total;
  S.rt_msg = msg;
  if (S.tab !== 'system') return;
  const pct = total > 0 ? Math.min(100, Math.round(done * 100 / total)) : 0;
  const mb = n => (n / (1024 * 1024)).toFixed(1);
  const sizeTxt = total > 1024 ? `${mb(done)} / ${mb(total)} MB (${pct}%)` : msg;
  const gNote = document.getElementById('rt-global-note');
  const gFill = document.getElementById('rt-global-fill');
  const rSlot = document.getElementById(`rt-prog-${id}`);
  const rLbl = document.getElementById(`rt-prog-lbl-${id}`);
  const rFill = document.getElementById(`rt-prog-fill-${id}`);
  if (switched || !gNote || !rSlot) {
    renderContent();
    return;
  }
  gNote.textContent = msg + (total > 1024 ? ` · ${sizeTxt}` : '');
  if (gFill) gFill.style.width = (total > 0 ? pct : 20) + '%';
  rSlot.style.display = 'block';
  if (rLbl) rLbl.textContent = `${msg}${total > 1024 ? ` · ${sizeTxt}` : ''}`;
  if (rFill) rFill.style.width = (total > 0 ? pct : 20) + '%';
};
window.__onRuntimeError = msg => {
  S.rt_busy = null;
  S.rt_msg = '';
  S.rt_err = msg || 'Unknown error';
  document.getElementById('status-text').textContent = S.rt_err;
  if (S.tab === 'system') renderContent();
};
window.__onLaunchState = (state, msg) => {
  const changed = S.launch_state !== state || S.launch_msg !== msg;
  if ((state === 'checking' || state === 'running') && S.launch_state !== 'checking' && S.launch_state !== 'running') {
    S.launch_started = Date.now();
  }
  S.launch_state = state;
  S.launch_msg = msg;
  const dot = document.getElementById('status-dot');
  dot.className = 'dot' + (state === 'checking' || state === 'running' ? ' busy' : state === 'error' ? ' warn' : '');
  document.getElementById('status-text').textContent = formatStatusText();
  renderFooterBar();
  if (changed) renderContent();
};
window.__onPrepStats = stats => {
  S.prep = stats;
  if (S.tab !== 'play') return;
  const box = document.getElementById('prep-stats-box');
  if (!box) { renderContent(); return; }
  const pct = stats.total > 0 ? Math.min(100, Math.round(stats.done * 100 / stats.total)) : 0;
  const elapsedSec = S.launch_started ? Math.floor((Date.now() - S.launch_started) / 1000) : 0;
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');
  document.getElementById('prep-msg').textContent = S.launch_msg;
  document.getElementById('prep-pct').textContent = stats.total > 0 ? pct + '%' : '';
  document.getElementById('prep-fill').style.width = (stats.total > 0 ? pct : 25) + '%';
  document.getElementById('prep-done').textContent = stats.total > 0 ? `${stats.done} / ${stats.total}` : (stats.done || '—');
  document.getElementById('prep-cached').textContent = stats.cached || '—';
  document.getElementById('prep-pipes').textContent = stats.pipelines || '—';
  document.getElementById('prep-time').textContent = `${mm}:${ss}`;
};

document.getElementById('win-min').onclick = () => sendIpc({ cmd: 'minimize' });
document.getElementById('win-close').onclick = () => sendIpc({ cmd: 'close' });
function getResizeEdge(e) {
  const EDGE = 8;
  const w = window.innerWidth, h = window.innerHeight;
  const x = e.clientX, y = e.clientY;
  const l = x <= EDGE, r = x >= w - EDGE, t = y <= EDGE, b = y >= h - EDGE;
  if (t && l) return ['nw', 'nwse-resize'];
  if (t && r) return ['ne', 'nesw-resize'];
  if (b && l) return ['sw', 'nesw-resize'];
  if (b && r) return ['se', 'nwse-resize'];
  if (t) return ['n', 'ns-resize'];
  if (b) return ['s', 'ns-resize'];
  if (l) return ['w', 'ew-resize'];
  if (r) return ['e', 'ew-resize'];
  return null;
}

document.addEventListener('mousemove', e => {
  const edge = getResizeEdge(e);
  document.documentElement.style.cursor = edge ? edge[1] : '';
});

document.addEventListener('mousedown', e => {
  if (e.button === 0) {
    const edge = getResizeEdge(e);
    if (edge) {
      e.preventDefault();
      sendIpc({ cmd: 'resize', dir: edge[0] });
      return;
    }
  }
  if (
    e.button === 0 &&
    !e.target.closest('button, input, select, textarea, a, .switch, .stepper, .sliderbox, .preset-card, .preset-pill, .seg-btn, .tab, .subtab, .dropdown, .launch-menu, .console-output, .path-val, .mod-path')
  ) {
    e.preventDefault();
    sendIpc({ cmd: 'drag' });
  }
});

function boot() {
  try {
    renderTabs();
    renderFooterBar();
    renderContent();
    sendIpc({ cmd: 'init' });
  } catch (e) {
    document.getElementById('content').innerHTML = `<pre class="logbox">${e && e.stack ? e.stack : e}</pre>`;
  }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
