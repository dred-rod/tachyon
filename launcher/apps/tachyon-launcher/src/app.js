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
    sys: 'Система', preset: 'Пресет', game: 'Игра', ready: 'Готов к запуску', readyPlay: 'Готов к запуску', setupNeeded: 'Требуется настройка',
    pickGame: 'Укажите папку с игрой', savedNote: 'Изменения сохраняются автоматически', savedKey: 'Сохранено',
    playBtn: 'ИГРАТЬ', prepShaders: 'Подготовить шейдеры', prepPlay: 'Подготовить и играть', clearCache: 'Очистить кэш',
    qualityPreset: 'Пресет качества', gameFound: 'game_scarlett_master.exe найден', gameMissing: 'game_scarlett_master.exe не найден',
    savesLabel: 'Сохранения', files: 'файлов', gameReady: 'Готова', gameNotSet: 'Не выбрана',
    subGraphics: 'Графика', subDisplay: 'Экран', subControls: 'Управление', subInterface: 'Интерфейс', subAdvanced: 'Дополнительно', subFolders: 'Папки',
    searchSettings: 'Поиск настроек...', pick: 'Выбрать', open: 'Открыть', openFolder: 'Открыть папку',
    curSaves: 'Текущие сохранения', createBackup: 'Создать бэкап', importFolder: 'Импорт из папки', backups: 'Резервные копии',
    noBackups: 'Резервных копий пока нет.', restore: 'Восстановить', del: 'Удалить',
    modsFolder: 'Папка модов', modsCount: 'Моды', noMods: 'В папке mods пока пусто.', folder: 'папка',
    sysCheck: 'Проверка системы и окружения', gpu: 'Видеокарта', ram: 'Оперативная память', gameExe: 'Исполняемый файл игры', runtimeExe: 'Рантайм (Tachyon.exe)',
    foundOk: 'Найден', notFound: 'Не найден', runtimesTitle: 'Компоненты',
    shortcut: 'Ярлык на рабочий стол', verifyAll: 'Проверить все', installMissing: 'Скачать недостающие компоненты',
    verified: 'Проверен', diffVer: 'Другая версия', notInstalled: 'Не установлен', install: 'Установить', update: 'Обновить', downloading: 'Скачивание...',
    benchTitle: 'Замер производительности', benchBtn: 'Запустить бенчмарк', benchSub: 'Запуск через launch.ps1 с timing-env.ini',
    logsAll: 'Все', logsErr: 'Ошибки', logsWarn: 'Предупреждения', logsFilter: 'Фильтр строк...', logsFolder: 'Папка логов',
    autoscroll: 'Автопрокрутка', refresh: 'Обновить', copy: 'Копировать', clear: 'Очистить', openLog: 'Открыть play.log', consoleEmpty: 'Консоль пуста',
    supportBtn: 'Поддержать', supportTitle: 'Поддержать разработку', supportSoon: 'Если проект оказался полезен, вы можете поддержать развитие и дальнейшие обновления Tachyon:', supportClose: 'Закрыть', supportCopied: 'Скопировано', defBadge: 'по умолч.',
    updTitle: 'Обновление Tachyon', updBtn: 'Обновить', updCancel: 'Отмена', updRecheck: 'Проверить', updDownloading: 'Скачивание обновления…', updInstalling: 'Распаковка и установка…', updRestarting: 'Перезапуск лаунчера…', updNoNotes: 'Описание изменений не указано.',
    chgBtn: 'История изменений', chgTitle: 'История изменений', chgLoading: 'Загрузка истории изменений…', chgEmpty: 'Опубликованных релизов пока нет.',
    setupTitle: 'Пошаговая настройка перед запуском', setupSub: 'Выполните шаги ниже, чтобы подготовить Tachyon к игре.',
    setupStep1Title: 'Укажите папку с игрой', setupStep1Desc: 'Выберите папку, где установлен исполняемый файл игры.',
    setupStep2Title: 'Установите компоненты (Runtimes)', setupStep2Desc: 'Скачайте и проверьте необходимые библиотеки',  setupCoreDesc: "Tachyon.exe не найден. Выберите его кнопкой «Выбрать» или распакуйте архив полностью.", setupComponentsFolderHint: "Укажите ОДНУ общую папку, где лежат ВСЕ компоненты: dlss, fsr, xess, streamline, D3D12 и др. Не выбирайте папку одного компонента — лаунчер сам найдёт нужные DLL по SHA-256.", runtimeDirPickerTitle: "Папка со всеми компонентами", updLatestBadge: "Актуальная версия", setupStep2Done: 'Все необходимые компоненты проверены.',
    setupStep3Title: 'Подготовьте шейдеры (рекомендуется)', setupStep3Desc: 'Предварительная компиляция уменьшает рывки в новых местах.',
  },
  en: {
    sys: 'System', preset: 'Preset', game: 'Game', ready: 'Ready to play', readyPlay: 'Ready to play', setupNeeded: 'Setup needed',
    pickGame: 'Select game folder', savedNote: 'Changes are saved automatically', savedKey: 'Saved',
    playBtn: 'PLAY', prepShaders: 'Prepare shaders', prepPlay: 'Prepare & play', clearCache: 'Clear cache',
    qualityPreset: 'Quality preset', gameFound: 'game_scarlett_master.exe found', gameMissing: 'game_scarlett_master.exe missing',
    savesLabel: 'Saves', files: 'files', gameReady: 'Ready', gameNotSet: 'Not set',
    subGraphics: 'Graphics', subDisplay: 'Display', subControls: 'Controls', subInterface: 'Interface', subAdvanced: 'Advanced', subFolders: 'Folders',
    searchSettings: 'Search settings...', pick: 'Browse', open: 'Open', openFolder: 'Open folder',
    curSaves: 'Current saves', createBackup: 'Create backup', importFolder: 'Import from folder', backups: 'Backups',
    noBackups: 'No backups yet.', restore: 'Restore', del: 'Delete',
    modsFolder: 'Mods folder', modsCount: 'Mods', noMods: 'Mods folder is empty.', folder: 'folder',
    sysCheck: 'System & environment check', gpu: 'GPU', ram: 'Memory (RAM)', gameExe: 'Game executable', runtimeExe: 'Runtime (Tachyon.exe)',
    foundOk: 'Found', notFound: 'Missing', runtimesTitle: 'Runtimes',
    shortcut: 'Desktop shortcut', verifyAll: 'Verify all', installMissing: 'Download missing components',
    verified: 'Verified', diffVer: 'Needs repair', notInstalled: 'Not installed', install: 'Install', update: 'Repair', downloading: 'Downloading...',
    benchTitle: 'Performance benchmark', benchBtn: 'Run benchmark', benchSub: 'Run via launch.ps1 with timing-env.ini',
    logsAll: 'All', logsErr: 'Errors', logsWarn: 'Warnings', logsFilter: 'Filter lines...', logsFolder: 'Open Logs Folder',
    autoscroll: 'Auto-scroll', refresh: 'Refresh', copy: 'Copy', clear: 'Clear', openLog: 'Open play.log', consoleEmpty: 'Console is empty',
    supportBtn: 'Support', supportTitle: 'Support development', supportSoon: 'If Tachyon helped you, you can support ongoing development and future updates:', supportClose: 'Close', supportCopied: 'Copied', defBadge: 'default',
    updTitle: 'Tachyon Update', updBtn: 'Update', updCancel: 'Cancel', updRecheck: 'Check', updDownloading: 'Downloading update…', updInstalling: 'Extracting and installing…', updRestarting: 'Restarting launcher…', updNoNotes: 'No changelog provided.',
    chgBtn: 'Changelog', chgTitle: 'Changelog', chgLoading: 'Loading changelog…', chgEmpty: 'No published releases yet.',
    setupTitle: 'First-run setup', setupSub: 'Complete the steps below to get Tachyon ready to play.',
    setupStep1Title: 'Choose your game folder', setupStep1Desc: 'Select the folder where the game is installed.',
    setupStep2Title: 'Install required runtimes', setupStep2Desc: 'Download and verify required libraries',  setupCoreDesc: "Tachyon.exe was not found. Choose it with Browse or extract the archive completely.", setupComponentsFolderHint: "Choose ONE common folder that contains ALL components: dlss, fsr, xess, streamline, D3D12, etc. Do not choose a folder for one component — the launcher finds the required DLLs by SHA-256.", runtimeDirPickerTitle: "Folder with all components", updLatestBadge: "Up to date", setupStep2Done: 'All required runtimes are verified.',
    setupStep3Title: 'Prepare shaders (recommended)', setupStep3Desc: 'Pre-compiling shaders reduces stutter in new areas.',
  },
  de: { sys: 'System', preset: 'Voreinstellung', game: 'Spiel', ready: 'Spielbereit', readyPlay: 'Spielbereit', setupNeeded: 'Einrichtung nötig', pickGame: 'Spielordner wählen', savedNote: 'Änderungen werden automatisch gespeichert', savedKey: 'Gespeichert', setupTitle: 'Ersteinrichtung', setupSub: 'Führen Sie die folgenden Schritte aus, um Tachyon spielbereit zu machen.', setupStep1Title: 'Spielordner wählen', setupStep1Desc: 'Wählen Sie den Ordner, in dem das Spiel installiert ist.', setupStep2Title: 'Runtimes installieren', setupStep2Desc: 'Erforderliche Bibliotheken herunterladen und prüfen',  setupCoreDesc: "Tachyon.exe wurde nicht gefunden. Wählen Sie sie mit Durchsuchen oder entpacken Sie das Archiv vollständig.", setupComponentsFolderHint: "Wählen Sie EINEN gemeinsamen Ordner mit ALLEN Komponenten: dlss, fsr, xess, streamline, D3D12 usw. Wählen Sie nicht den Ordner nur einer Komponente — der Launcher findet die benötigten DLLs per SHA-256.", runtimeDirPickerTitle: "Ordner mit allen Komponenten", updLatestBadge: "Aktuell", setupStep2Done: 'Alle erforderlichen Runtimes sind geprüft.', setupStep3Title: 'Shader vorbereiten (empfohlen)', setupStep3Desc: 'Vorab-Kompilierung reduziert Ruckler in neuen Bereichen.', playBtn: 'SPIELEN', prepShaders: 'Shader vorbereiten', prepPlay: 'Vorbereiten & spielen', clearCache: 'Cache leeren', qualityPreset: 'Qualitätsvoreinstellung', gameFound: 'game_scarlett_master.exe gefunden', gameMissing: 'game_scarlett_master.exe nicht gefunden', savesLabel: 'Spielstände', files: 'Dateien', gameReady: 'Bereit', gameNotSet: 'Nicht gewählt', subGraphics: 'Grafik', subDisplay: 'Anzeige', subControls: 'Steuerung', subInterface: 'Oberfläche', subAdvanced: 'Erweitert', subFolders: 'Ordner', searchSettings: 'Einstellungen suchen...', pick: 'Durchsuchen', open: 'Öffnen', openFolder: 'Ordner öffnen', curSaves: 'Aktuelle Spielstände', createBackup: 'Backup erstellen', importFolder: 'Aus Ordner importieren', backups: 'Backups', noBackups: 'Noch keine Backups.', restore: 'Wiederherstellen', del: 'Löschen', modsFolder: 'Mods-Ordner', modsCount: 'Mods', noMods: 'Mods-Ordner ist leer.', folder: 'Ordner', sysCheck: 'System- & Umgebungsprüfung', gpu: 'GPU', ram: 'Arbeitsspeicher (RAM)', gameExe: 'Spiel-Programmdatei', runtimeExe: 'Runtime (Tachyon.exe)', foundOk: 'Gefunden', notFound: 'Nicht gefunden', runtimesTitle: 'Runtimes', shortcut: 'Desktop-Verknüpfung', verifyAll: 'Alle prüfen', installMissing: 'Fehlende Komponenten herunterladen', verified: 'Geprüft', diffVer: 'Reparatur nötig', notInstalled: 'Nicht installiert', install: 'Installieren', update: 'Reparieren', downloading: 'Wird heruntergeladen...', benchTitle: 'Leistungstest', benchBtn: 'Benchmark starten', benchSub: 'Start über launch.ps1 mit timing-env.ini', logsAll: 'Alle', logsErr: 'Fehler', logsWarn: 'Warnungen', logsFilter: 'Zeilen filtern...', logsFolder: 'Log-Ordner öffnen', autoscroll: 'Auto-Scroll', refresh: 'Aktualisieren', copy: 'Kopieren', clear: 'Leeren', openLog: 'play.log öffnen', consoleEmpty: 'Konsole ist leer', supportBtn: 'Unterstützen', supportTitle: 'Entwicklung unterstützen', supportSoon: 'Wenn dir Tachyon geholfen hat, kannst du die Weiterentwicklung und künftige Updates unterstützen:', supportClose: 'Schließen', supportCopied: 'Kopiert', defBadge: 'Standard', updTitle: 'Tachyon-Update', updBtn: 'Aktualisieren', updCancel: 'Abbrechen', updRecheck: 'Prüfen', updDownloading: 'Update wird heruntergeladen…', updInstalling: 'Wird entpackt und installiert…', updRestarting: 'Launcher wird neu gestartet…', updNoNotes: 'Keine Änderungsliste angegeben.', chgBtn: 'Verlauf', chgTitle: 'Änderungsverlauf', chgLoading: 'Verlauf wird geladen…', chgEmpty: 'Noch keine Releases veröffentlicht.' },
  es: { sys: 'Sistema', preset: 'Preajuste', game: 'Juego', ready: 'Listo para jugar', readyPlay: 'Listo para jugar', setupNeeded: 'Requiere configuración', pickGame: 'Elegir carpeta del juego', savedNote: 'Los cambios se guardan automáticamente', savedKey: 'Guardado', setupTitle: 'Configuración inicial', setupSub: 'Completa los pasos siguientes para preparar Tachyon.', setupStep1Title: 'Elige la carpeta del juego', setupStep1Desc: 'Selecciona la carpeta donde está instalado el juego.', setupStep2Title: 'Instala los componentes', setupStep2Desc: 'Descarga y verifica las bibliotecas necesarias',  setupCoreDesc: "No se encontró Tachyon.exe. Selecciónalo con Examinar o extrae el archivo completo.", setupComponentsFolderHint: "Elige UNA carpeta común que contenga TODOS los componentes: dlss, fsr, xess, streamline, D3D12, etc. No elijas la carpeta de un solo componente: el lanzador encuentra las DLL necesarias por SHA-256.", runtimeDirPickerTitle: "Carpeta con todos los componentes", updLatestBadge: "Actualizado", setupStep2Done: 'Todos los componentes están verificados.', setupStep3Title: 'Prepara los shaders (recomendado)', setupStep3Desc: 'Compilar shaders por adelantado reduce tirones.', playBtn: 'JUGAR', prepShaders: 'Preparar shaders', prepPlay: 'Preparar y jugar', clearCache: 'Limpiar caché', qualityPreset: 'Preajuste de calidad', gameFound: 'game_scarlett_master.exe encontrado', gameMissing: 'game_scarlett_master.exe no encontrado', savesLabel: 'Partidas', files: 'archivos', gameReady: 'Listo', gameNotSet: 'Sin elegir', subGraphics: 'Gráficos', subDisplay: 'Pantalla', subControls: 'Controles', subInterface: 'Interfaz', subAdvanced: 'Avanzado', subFolders: 'Carpetas', searchSettings: 'Buscar ajustes...', pick: 'Examinar', open: 'Abrir', openFolder: 'Abrir carpeta', curSaves: 'Partidas actuales', createBackup: 'Crear copia', importFolder: 'Importar carpeta', backups: 'Copias de seguridad', noBackups: 'Aún no hay copias.', restore: 'Restaurar', del: 'Eliminar', modsFolder: 'Carpeta de mods', modsCount: 'Mods', noMods: 'La carpeta de mods está vacía.', folder: 'carpeta', sysCheck: 'Comprobación del sistema y entorno', gpu: 'GPU', ram: 'Memoria (RAM)', gameExe: 'Ejecutable del juego', runtimeExe: 'Runtime (Tachyon.exe)', foundOk: 'Encontrado', notFound: 'No encontrado', runtimesTitle: 'Componentes', shortcut: 'Acceso directo en escritorio', verifyAll: 'Verificar todo', installMissing: 'Descargar los componentes que faltan', verified: 'Verificado', diffVer: 'Requiere reparación', notInstalled: 'No instalado', install: 'Instalar', update: 'Reparar', downloading: 'Descargando...', benchTitle: 'Prueba de rendimiento', benchBtn: 'Ejecutar benchmark', benchSub: 'Ejecutar con launch.ps1 y timing-env.ini', logsAll: 'Todo', logsErr: 'Errores', logsWarn: 'Avisos', logsFilter: 'Filtrar líneas...', logsFolder: 'Abrir carpeta de registros', autoscroll: 'Desplazamiento auto.', refresh: 'Actualizar', copy: 'Copiar', clear: 'Limpiar', openLog: 'Abrir play.log', consoleEmpty: 'La consola está vacía', supportBtn: 'Apoyar', supportTitle: 'Apoyar el desarrollo', supportSoon: 'Si Tachyon te ha ayudado, puedes apoyar su desarrollo y futuras actualizaciones:', supportClose: 'Cerrar', supportCopied: 'Copiado', defBadge: 'por defecto', updTitle: 'Actualización de Tachyon', updBtn: 'Actualizar', updCancel: 'Cancelar', updRecheck: 'Comprobar', updDownloading: 'Descargando actualización…', updInstalling: 'Extrayendo e instalando…', updRestarting: 'Reiniciando lanzador…', updNoNotes: 'Sin lista de cambios.', chgBtn: 'Historial', chgTitle: 'Historial de cambios', chgLoading: 'Cargando historial…', chgEmpty: 'Aún no hay versiones publicadas.' },
  fr: { sys: 'Système', preset: 'Préréglage', game: 'Jeu', ready: 'Prêt à jouer', readyPlay: 'Prêt à jouer', setupNeeded: 'Configuration requise', pickGame: 'Choisir le dossier du jeu', savedNote: 'Les modifications sont enregistrées automatiquement', savedKey: 'Enregistré', setupTitle: 'Configuration initiale', setupSub: 'Suivez les étapes ci-dessous pour préparer Tachyon.', setupStep1Title: 'Choisissez le dossier du jeu', setupStep1Desc: 'Sélectionnez le dossier où le jeu est installé.', setupStep2Title: 'Installez les composants', setupStep2Desc: 'Téléchargez et vérifiez les bibliothèques requises',  setupCoreDesc: "Tachyon.exe est introuvable. Choisissez-le avec Parcourir ou extrayez entièrement l’archive.", setupComponentsFolderHint: "Choisissez UN dossier commun contenant TOUS les composants : dlss, fsr, xess, streamline, D3D12, etc. Ne choisissez pas le dossier d’un seul composant — le lanceur trouve les DLL nécessaires par SHA-256.", runtimeDirPickerTitle: "Dossier avec tous les composants", updLatestBadge: "À jour", setupStep2Done: 'Tous les composants requis sont vérifiés.', setupStep3Title: 'Préparez les shaders (recommandé)', setupStep3Desc: 'La précompilation réduit les saccades.', playBtn: 'JOUER', prepShaders: 'Préparer les shaders', prepPlay: 'Préparer et jouer', clearCache: 'Vider le cache', qualityPreset: 'Préréglage qualité', gameFound: 'game_scarlett_master.exe trouvé', gameMissing: 'game_scarlett_master.exe introuvable', savesLabel: 'Sauvegardes', files: 'fichiers', gameReady: 'Prêt', gameNotSet: 'Non défini', subGraphics: 'Graphismes', subDisplay: 'Affichage', subControls: 'Contrôles', subInterface: 'Interface', subAdvanced: 'Avancé', subFolders: 'Dossiers', searchSettings: 'Rechercher...', pick: 'Parcourir', open: 'Ouvrir', openFolder: 'Ouvrir le dossier', curSaves: 'Sauvegardes actuelles', createBackup: 'Créer une sauvegarde', importFolder: 'Importer un dossier', backups: 'Sauvegardes', noBackups: 'Aucune sauvegarde.', restore: 'Restaurer', del: 'Supprimer', modsFolder: 'Dossier des mods', modsCount: 'Mods', noMods: 'Le dossier des mods est vide.', folder: 'dossier', sysCheck: 'Vérification du système et de l’environnement', gpu: 'GPU', ram: 'Mémoire (RAM)', gameExe: 'Exécutable du jeu', runtimeExe: 'Runtime (Tachyon.exe)', foundOk: 'Trouvé', notFound: 'Introuvable', runtimesTitle: 'Composants', shortcut: 'Raccourci sur le bureau', verifyAll: 'Tout vérifier', installMissing: 'Télécharger les composants manquants', verified: 'Vérifié', diffVer: 'Réparation requise', notInstalled: 'Non installé', install: 'Installer', update: 'Réparer', downloading: 'Téléchargement...', benchTitle: 'Test de performance', benchBtn: 'Lancer le benchmark', benchSub: 'Lancer via launch.ps1 avec timing-env.ini', logsAll: 'Tout', logsErr: 'Erreurs', logsWarn: 'Avertissements', logsFilter: 'Filtrer les lignes...', logsFolder: 'Ouvrir le dossier des journaux', autoscroll: 'Défilement auto', refresh: 'Actualiser', copy: 'Copier', clear: 'Effacer', openLog: 'Ouvrir play.log', consoleEmpty: 'La console est vide', supportBtn: 'Soutenir', supportTitle: 'Soutenir le projet', supportSoon: 'Si Tachyon vous a aidé, vous pouvez soutenir son développement et les futures mises à jour :', supportClose: 'Fermer', supportCopied: 'Copié', defBadge: 'défaut', updTitle: 'Mise à jour Tachyon', updBtn: 'Mettre à jour', updCancel: 'Annuler', updRecheck: 'Vérifier', updDownloading: 'Téléchargement…', updInstalling: 'Extraction et installation…', updRestarting: 'Redémarrage du lanceur…', updNoNotes: 'Aucune note de version.', chgBtn: 'Historique', chgTitle: 'Historique des versions', chgLoading: 'Chargement…', chgEmpty: 'Aucune version publiée.' },
  pl: { sys: 'System', preset: 'Profil', game: 'Gra', ready: 'Gotowe do gry', readyPlay: 'Gotowe do gry', setupNeeded: 'Wymagana konfiguracja', pickGame: 'Wybierz folder gry', savedNote: 'Zmiany są zapisywane automatycznie', savedKey: 'Zapisano', setupTitle: 'Pierwsza konfiguracja', setupSub: 'Wykonaj poniższe kroki, aby przygotować Tachyon do gry.', setupStep1Title: 'Wybierz folder gry', setupStep1Desc: 'Wskaż folder, w którym zainstalowana jest gra.', setupStep2Title: 'Zainstaluj komponenty', setupStep2Desc: 'Pobierz i zweryfikuj wymagane biblioteki',  setupCoreDesc: "Nie znaleziono Tachyon.exe. Wybierz go przez Przeglądaj lub rozpakuj archiwum w całości.", setupComponentsFolderHint: "Wskaż JEDEN wspólny folder zawierający WSZYSTKIE komponenty: dlss, fsr, xess, streamline, D3D12 itd. Nie wybieraj folderu jednego komponentu — launcher znajdzie potrzebne DLL po SHA-256.", runtimeDirPickerTitle: "Folder ze wszystkimi komponentami", updLatestBadge: "Wersja aktualna", setupStep2Done: 'Wszystkie wymagane komponenty są zweryfikowane.', setupStep3Title: 'Przygotuj shadery (zalecane)', setupStep3Desc: 'Wstępna kompilacja zmniejsza zacięcia w nowych miejscach.', playBtn: 'GRAJ', prepShaders: 'Przygotuj shadery', prepPlay: 'Przygotuj i graj', clearCache: 'Wyczyść pamięć', qualityPreset: 'Profil jakości', gameFound: 'Znaleziono game_scarlett_master.exe', gameMissing: 'Brak game_scarlett_master.exe', savesLabel: 'Zapisy', files: 'plików', gameReady: 'Gotowa', gameNotSet: 'Nie wybrano', subGraphics: 'Grafika', subDisplay: 'Ekran', subControls: 'Sterowanie', subInterface: 'Interfejs', subAdvanced: 'Zaawansowane', subFolders: 'Foldery', searchSettings: 'Szukaj ustawień...', pick: 'Przeglądaj', open: 'Otwórz', openFolder: 'Otwórz folder', curSaves: 'Bieżące zapisy', createBackup: 'Utwórz kopię', importFolder: 'Importuj z folderu', backups: 'Kopie zapasowe', noBackups: 'Brak kopii zapasowych.', restore: 'Przywróć', del: 'Usuń', modsFolder: 'Folder modów', modsCount: 'Mody', noMods: 'Folder modów jest pusty.', folder: 'folder', sysCheck: 'Sprawdzenie systemu i środowiska', gpu: 'GPU', ram: 'Pamięć (RAM)', gameExe: 'Plik wykonywalny gry', runtimeExe: 'Runtime (Tachyon.exe)', foundOk: 'Znaleziono', notFound: 'Nie znaleziono', runtimesTitle: 'Komponenty', shortcut: 'Skrót na pulpicie', verifyAll: 'Sprawdź wszystko', installMissing: 'Pobierz brakujące komponenty', verified: 'Zweryfikowano', diffVer: 'Wymaga naprawy', notInstalled: 'Niezainstalowano', install: 'Zainstaluj', update: 'Napraw', downloading: 'Pobieranie...', benchTitle: 'Test wydajności', benchBtn: 'Uruchom benchmark', benchSub: 'Uruchom przez launch.ps1 z timing-env.ini', logsAll: 'Wszystko', logsErr: 'Błędy', logsWarn: 'Ostrzeżenia', logsFilter: 'Filtruj linie...', logsFolder: 'Otwórz folder logów', autoscroll: 'Autoprzewijanie', refresh: 'Odśwież', copy: 'Kopiuj', clear: 'Wyczyść', openLog: 'Otwórz play.log', consoleEmpty: 'Konsola jest pusta', supportBtn: 'Wesprzyj', supportTitle: 'Wesprzyj rozwój', supportSoon: 'Jeśli Tachyon Ci pomógł, możesz wesprzeć dalszy rozwój i kolejne aktualizacje:', supportClose: 'Zamknij', supportCopied: 'Skopiowano', defBadge: 'domyślny', updTitle: 'Aktualizacja Tachyon', updBtn: 'Aktualizuj', updCancel: 'Anuluj', updRecheck: 'Sprawdź', updDownloading: 'Pobieranie aktualizacji…', updInstalling: 'Rozpakowywanie i instalacja…', updRestarting: 'Ponowne uruchamianie…', updNoNotes: 'Brak opisu zmian.', chgBtn: 'Historia zmian', chgTitle: 'Historia zmian', chgLoading: 'Ładowanie historii…', chgEmpty: 'Brak opublikowanych wydań.' },
  'pt-BR': { sys: 'Sistema', preset: 'Predefinição', game: 'Jogo', ready: 'Pronto para jogar', readyPlay: 'Pronto para jogar', setupNeeded: 'Configuração necessária', pickGame: 'Selecionar pasta do jogo', savedNote: 'As alterações são salvas automaticamente', savedKey: 'Salvo', setupTitle: 'Configuração inicial', setupSub: 'Conclua as etapas abaixo para deixar o Tachyon pronto.', setupStep1Title: 'Escolha a pasta do jogo', setupStep1Desc: 'Selecione a pasta onde o jogo está instalado.', setupStep2Title: 'Instale os componentes', setupStep2Desc: 'Baixe e verifique as bibliotecas necessárias',  setupCoreDesc: "Tachyon.exe não foi encontrado. Escolha-o em Procurar ou extraia o arquivo completo.", setupComponentsFolderHint: "Escolha UMA pasta comum que contenha TODOS os componentes: dlss, fsr, xess, streamline, D3D12 etc. Não escolha a pasta de apenas um componente — o launcher encontra as DLLs necessárias pelo SHA-256.", runtimeDirPickerTitle: "Pasta com todos os componentes", updLatestBadge: "Atualizado", setupStep2Done: 'Todos os componentes necessários foram verificados.', setupStep3Title: 'Prepare os shaders (recomendado)', setupStep3Desc: 'Pré-compilar shaders reduz travamentos em novas áreas.', playBtn: 'JOGAR', prepShaders: 'Preparar shaders', prepPlay: 'Preparar e jogar', clearCache: 'Limpar cache', qualityPreset: 'Predefinição de qualidade', gameFound: 'game_scarlett_master.exe encontrado', gameMissing: 'game_scarlett_master.exe ausente', savesLabel: 'Saves', files: 'arquivos', gameReady: 'Pronto', gameNotSet: 'Não definido', subGraphics: 'Gráficos', subDisplay: 'Tela', subControls: 'Controles', subInterface: 'Interface', subAdvanced: 'Avançado', subFolders: 'Pastas', searchSettings: 'Buscar ajustes...', pick: 'Procurar', open: 'Abrir', openFolder: 'Abrir pasta', curSaves: 'Saves atuais', createBackup: 'Criar backup', importFolder: 'Importar da pasta', backups: 'Backups', noBackups: 'Nenhum backup ainda.', restore: 'Restaurar', del: 'Excluir', modsFolder: 'Pasta de mods', modsCount: 'Mods', noMods: 'A pasta de mods está vazia.', folder: 'pasta', sysCheck: 'Verificação do sistema e ambiente', gpu: 'GPU', ram: 'Memória (RAM)', gameExe: 'Executável do jogo', runtimeExe: 'Runtime (Tachyon.exe)', foundOk: 'Encontrado', notFound: 'Ausente', runtimesTitle: 'Componentes', shortcut: 'Atalho na área de trabalho', verifyAll: 'Verificar tudo', installMissing: 'Baixar os componentes que faltam', verified: 'Verificado', diffVer: 'Precisa de reparo', notInstalled: 'Não instalado', install: 'Instalar', update: 'Reparar', downloading: 'Baixando...', benchTitle: 'Teste de desempenho', benchBtn: 'Executar benchmark', benchSub: 'Executar via launch.ps1 com timing-env.ini', logsAll: 'Tudo', logsErr: 'Erros', logsWarn: 'Avisos', logsFilter: 'Filtrar linhas...', logsFolder: 'Abrir pasta de logs', autoscroll: 'Rolagem auto.', refresh: 'Atualizar', copy: 'Copiar', clear: 'Limpar', openLog: 'Abrir play.log', consoleEmpty: 'Console vazio', supportBtn: 'Apoiar', supportTitle: 'Apoiar o projeto', supportSoon: 'Se o Tachyon ajudou você, é possível apoiar o desenvolvimento e futuras atualizações:', supportClose: 'Fechar', supportCopied: 'Copiado', defBadge: 'padrão', updTitle: 'Atualização do Tachyon', updBtn: 'Atualizar', updCancel: 'Cancelar', updRecheck: 'Verificar', updDownloading: 'Baixando atualização…', updInstalling: 'Extraindo e instalando…', updRestarting: 'Reiniciando lançador…', updNoNotes: 'Nenhuma nota de versão.', chgBtn: 'Histórico', chgTitle: 'Histórico de versões', chgLoading: 'Carregando histórico…', chgEmpty: 'Nenhum lançamento publicado ainda.' },
  tr: { sys: 'Sistem', preset: 'Ön ayar', game: 'Oyun', ready: 'Oynamaya hazır', readyPlay: 'Oynamaya hazır', setupNeeded: 'Kurulum gerekli', pickGame: 'Oyun klasörünü seç', savedNote: 'Değişiklikler otomatik olarak kaydedilir', savedKey: 'Kaydedildi', setupTitle: 'İlk kurulum', setupSub: 'Tachyon’u oyuna hazırlamak için aşağıdaki adımları tamamlayın.', setupStep1Title: 'Oyun klasörünü seçin', setupStep1Desc: 'Oyunun yüklü olduğu klasörü seçin.', setupStep2Title: 'Bileşenleri yükleyin', setupStep2Desc: 'Gerekli kitaplıkları indirin ve doğrulayın',  setupCoreDesc: "Tachyon.exe bulunamadı. Gözat ile seçin veya arşivi tamamen çıkarın.", setupComponentsFolderHint: "TÜM bileşenleri içeren TEK bir ortak klasör seçin: dlss, fsr, xess, streamline, D3D12 vb. Yalnızca tek bir bileşenin klasörünü seçmeyin — başlatıcı gerekli DLL’leri SHA-256 ile bulur.", runtimeDirPickerTitle: "Tüm bileşenlerin bulunduğu klasör", updLatestBadge: "Güncel", setupStep2Done: 'Tüm gerekli bileşenler doğrulandı.', setupStep3Title: 'Gölgelendiricileri hazırlayın (önerilen)', setupStep3Desc: 'Önceden derleme yeni bölgelerdeki takılmaları azaltır.', playBtn: 'OYNA', prepShaders: 'Gölgelendiricileri hazırla', prepPlay: 'Hazırla ve oyna', clearCache: 'Önbelleği temizle', qualityPreset: 'Kalite ön ayarı', gameFound: 'game_scarlett_master.exe bulundu', gameMissing: 'game_scarlett_master.exe eksik', savesLabel: 'Kayıtlar', files: 'dosya', gameReady: 'Hazır', gameNotSet: 'Seçilmedi', subGraphics: 'Grafik', subDisplay: 'Ekran', subControls: 'Kontroller', subInterface: 'Arayüz', subAdvanced: 'Gelişmiş', subFolders: 'Klasörler', searchSettings: 'Ayar ara...', pick: 'Gözat', open: 'Aç', openFolder: 'Klasörü aç', curSaves: 'Mevcut kayıtlar', createBackup: 'Yedek oluştur', importFolder: 'Klasörden içe aktar', backups: 'Yedekler', noBackups: 'Henüz yedek yok.', restore: 'Geri yükle', del: 'Sil', modsFolder: 'Mod klasörü', modsCount: 'Modlar', noMods: 'Mod klasörü boş.', folder: 'klasör', sysCheck: 'Sistem ve ortam denetimi', gpu: 'GPU', ram: 'Bellek (RAM)', gameExe: 'Oyun yürütülebilir dosyası', runtimeExe: 'Çalışma zamanı (Tachyon.exe)', foundOk: 'Bulundu', notFound: 'Eksik', runtimesTitle: 'Bileşenler', shortcut: 'Masaüstü kısayolu', verifyAll: 'Tümünü doğrula', installMissing: 'Eksik bileşenleri indir', verified: 'Doğrulandı', diffVer: 'Onarım gerekli', notInstalled: 'Kurulu değil', install: 'Kur', update: 'Onar', downloading: 'İndiriliyor...', benchTitle: 'Performans testi', benchBtn: 'Kıyaslamayı başlat', benchSub: 'launch.ps1 ve timing-env.ini ile çalıştır', logsAll: 'Tümü', logsErr: 'Hatalar', logsWarn: 'Uyarılar', logsFilter: 'Satırları filtrele...', logsFolder: 'Günlük klasörünü aç', autoscroll: 'Otomatik kaydır', refresh: 'Yenile', copy: 'Kopyala', clear: 'Temizle', openLog: 'play.log aç', consoleEmpty: 'Konsol boş', supportBtn: 'Destekle', supportTitle: 'Geliştirmeyi destekle', supportSoon: 'Tachyon işinize yaradıysa geliştirilmesini ve yeni güncellemeleri destekleyebilirsiniz:', supportClose: 'Kapat', supportCopied: 'Kopyalandı', defBadge: 'varsayılan', updTitle: 'Tachyon Güncellemesi', updBtn: 'Güncelle', updCancel: 'İptal', updRecheck: 'Kontrol et', updDownloading: 'Güncelleme indiriliyor…', updInstalling: 'Çıkarılıyor ve kuruluyor…', updRestarting: 'Başlatıcı yeniden başlatılıyor…', updNoNotes: 'Değişiklik notu yok.', chgBtn: 'Değişiklik geçmişi', chgTitle: 'Değişiklik geçmişi', chgLoading: 'Geçmiş yükleniyor…', chgEmpty: 'Henüz yayınlanan sürüm yok.' },
  'zh-CN': { sys: '系统', preset: '预设', game: '游戏', ready: '准备就绪', readyPlay: '准备就绪', setupNeeded: '需要设置', pickGame: '选择游戏文件夹', savedNote: '更改会自动保存', savedKey: '已保存', setupTitle: '首次设置', setupSub: '完成以下步骤即可开始使用 Tachyon。', setupStep1Title: '选择游戏文件夹', setupStep1Desc: '请选择游戏安装所在的文件夹。', setupStep2Title: '安装运行组件', setupStep2Desc: '下载并校验所需运行库',  setupCoreDesc: "未找到 Tachyon.exe。请通过“浏览”选择它，或完整解压压缩包。", setupComponentsFolderHint: "请选择一个包含全部组件的公共文件夹：dlss、fsr、xess、streamline、D3D12 等。不要只选单个组件的文件夹——启动器会按 SHA-256 自动查找所需的 DLL。", runtimeDirPickerTitle: "包含所有组件的文件夹", updLatestBadge: "这是最新版本", setupStep2Done: '所有必需组件均已校验通过。', setupStep3Title: '预编译着色器（推荐）', setupStep3Desc: '提前编译可减少进入新区域时的卡顿。', playBtn: '开始游戏', prepShaders: '预编译着色器', prepPlay: '准备并开始', clearCache: '清除缓存', qualityPreset: '画质预设', gameFound: '已找到 game_scarlett_master.exe', gameMissing: '未找到 game_scarlett_master.exe', savesLabel: '存档', files: '个文件', gameReady: '就绪', gameNotSet: '未选择', subGraphics: '图形', subDisplay: '显示', subControls: '控制', subInterface: '界面', subAdvanced: '高级', subFolders: '文件夹', searchSettings: '搜索设置...', pick: '浏览', open: '打开', openFolder: '打开文件夹', curSaves: '当前存档', createBackup: '创建备份', importFolder: '从文件夹导入', backups: '备份列表', noBackups: '暂无备份。', restore: '恢复', del: '删除', modsFolder: '模组文件夹', modsCount: '模组', noMods: '模组文件夹为空。', folder: '文件夹', sysCheck: '系统与环境检查', gpu: '显卡', ram: '内存 (RAM)', gameExe: '游戏主程序', runtimeExe: '运行库 (Tachyon.exe)', foundOk: '已找到', notFound: '缺失', runtimesTitle: '运行组件', shortcut: '桌面快捷方式', verifyAll: '全部校验', installMissing: '下载缺少的组件', verified: '已校验', diffVer: '需要修复', notInstalled: '未安装', install: '安装', update: '修复', downloading: '正在下载...', benchTitle: '性能基准测试', benchBtn: '运行基准测试', benchSub: '通过 launch.ps1 与 timing-env.ini 运行', logsAll: '全部', logsErr: '错误', logsWarn: '警告', logsFilter: '筛选行...', logsFolder: '打开日志文件夹', autoscroll: '自动滚动', refresh: '刷新', copy: '复制', clear: '清空', openLog: '打开 play.log', consoleEmpty: '控制台为空', supportBtn: '支持作者', supportTitle: '支持开发', supportSoon: '如果 Tachyon 对您有帮助，欢迎支持项目开发与后续更新：', supportClose: '关闭', supportCopied: '已复制', defBadge: '默认', updTitle: 'Tachyon 更新', updBtn: '更新', updCancel: '取消', updRecheck: '检查更新', updDownloading: '正在下载更新…', updInstalling: '正在解压并安装…', updRestarting: '正在重启启动器…', updNoNotes: '暂无更新日志。', chgBtn: '更新历史', chgTitle: '更新历史', chgLoading: '正在加载更新历史…', chgEmpty: '暂无已发布版本。' },
  'zh-TW': { sys: '系統', preset: '預設', game: '遊戲', ready: '準備就緒', readyPlay: '準備就緒', setupNeeded: '需要設定', pickGame: '選擇遊戲資料夾', savedNote: '變更會自動儲存', savedKey: '已儲存', setupTitle: '首次設定', setupSub: '完成以下步驟即可開始使用 Tachyon。', setupStep1Title: '選擇遊戲資料夾', setupStep1Desc: '請選擇遊戲安裝所在的資料夾。', setupStep2Title: '安裝執行元件', setupStep2Desc: '下載並驗證所需執行庫',  setupCoreDesc: "找不到 Tachyon.exe。請透過「瀏覽」選擇它，或完整解壓縮封存檔。", setupComponentsFolderHint: "請選擇一個包含全部元件的公共資料夾：dlss、fsr、xess、streamline、D3D12 等。不要只選單一元件的資料夾——啟動器會依 SHA-256 自動尋找所需的 DLL。", runtimeDirPickerTitle: "包含所有元件的資料夾", updLatestBadge: "這是最新版本", setupStep2Done: '所有必需元件皆已驗證完成。', setupStep3Title: '預編譯著色器（建議）', setupStep3Desc: '提前編譯可減少進入新區域時的卡頓。', playBtn: '開始遊戲', prepShaders: '預編譯著色器', prepPlay: '準備並開始', clearCache: '清除快取', qualityPreset: '畫質預設', gameFound: '已找到 game_scarlett_master.exe', gameMissing: '未找到 game_scarlett_master.exe', savesLabel: '存檔', files: '個檔案', gameReady: '就緒', gameNotSet: '未選擇', subGraphics: '圖形', subDisplay: '顯示', subControls: '控制', subInterface: '介面', subAdvanced: '進階', subFolders: '資料夾', searchSettings: '搜尋設定...', pick: '瀏覽', open: '開啟', openFolder: '開啟資料夾', curSaves: '目前存檔', createBackup: '建立備份', importFolder: '從資料夾匯入', backups: '備份清單', noBackups: '尚無備份。', restore: '還原', del: '刪除', modsFolder: '模組資料夾', modsCount: '模組', noMods: '模組資料夾為空。', folder: '資料夾', sysCheck: '系統與環境檢查', gpu: '顯示卡', ram: '記憶體 (RAM)', gameExe: '遊戲主程式', runtimeExe: '執行庫 (Tachyon.exe)', foundOk: '已找到', notFound: '遺失', runtimesTitle: '執行元件', shortcut: '桌面捷徑', verifyAll: '全部驗證', installMissing: '下載缺少的元件', verified: '已驗證', diffVer: '需要修復', notInstalled: '未安裝', install: '安裝', update: '修復', downloading: '正在下載...', benchTitle: '效能基準測試', benchBtn: '執行基準測試', benchSub: '透過 launch.ps1 與 timing-env.ini 執行', logsAll: '全部', logsErr: '錯誤', logsWarn: '警告', logsFilter: '篩選行...', logsFolder: '開啟日誌資料夾', autoscroll: '自動捲動', refresh: '重新整理', copy: '複製', clear: '清除', openLog: '開啟 play.log', consoleEmpty: '主控台為空', supportBtn: '支持作者', supportTitle: '支持開發', supportSoon: '如果 Tachyon 對您有幫助，歡迎支持專案開發與後續更新：', supportClose: '關閉', supportCopied: '已複製', defBadge: '預設', updTitle: 'Tachyon 更新', updBtn: '更新', updCancel: '取消', updRecheck: '檢查更新', updDownloading: '正在下載更新…', updInstalling: '正在解壓並安裝…', updRestarting: '正在重新啟動啟動器…', updNoNotes: '暫無更新日誌。', chgBtn: '更新歷史', chgTitle: '更新歷史', chgLoading: '正在載入更新歷史…', chgEmpty: '尚無已發佈版本。' },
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
const L = (ru, en) => { const l = activeLang(); if (NEW_TR[l] && NEW_TR[l][ru]) return NEW_TR[l][ru]; if (l === 'ru') return ru; return (LANG_SCHEMA[l] && LANG_SCHEMA[l][ru]) || en; };

function formatPlaytime(seconds) {
  if (seconds == null) return '—';
  const n = Number(seconds);
  if (!Number.isFinite(n) || n < 0) return '—';
  const totalMinutes = Math.floor(n / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (activeLang() === 'ru') {
    return hours > 0 ? `${hours} ч ${minutes} мин` : `${totalMinutes} мин`;
  }
  return hours > 0 ? `${hours} h ${minutes} min` : `${totalMinutes} min`;
}

const getTabs = () => {
  const ids = ['settings', 'saves', 'mods', 'system'];
  const labels = LANG_MAP[activeLang()] || LANG_MAP.en;
  return ids.map((id, i) => ({ id, label: labels[i] }));
};

// Polished white outline category icons. The stroke uses currentColor, so the launcher
// can keep text contrast on the active cyan pill while idle icons stay white.
const TAB_ICON_BODIES = {
  settings: '<line x1="3" y1="6" x2="6" y2="6"/><line x1="11" y1="6" x2="21" y2="6"/><circle cx="8.5" cy="6" r="2.5"/><line x1="3" y1="12" x2="13" y2="12"/><line x1="18" y1="12" x2="21" y2="12"/><circle cx="15.5" cy="12" r="2.5"/><line x1="3" y1="18" x2="8" y2="18"/><line x1="13" y1="18" x2="21" y2="18"/><circle cx="10.5" cy="18" r="2.5"/>',
  saves: '<path d="M5 3h11.3a2 2 0 0 1 1.4.6l2.7 2.7a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M7.5 3v5.2a1 1 0 0 0 1 1h6.2a1 1 0 0 0 1-1V3"/><rect x="7" y="13.2" width="10" height="7.8" rx="1"/><line x1="13.2" y1="5.2" x2="13.2" y2="7.2"/>',
  mods: '<path d="M12 2.8 20.2 7a1 1 0 0 1 .55.9v8.2a1 1 0 0 1-.55.9L12 21.2a1 1 0 0 1-.9 0L3.8 17a1 1 0 0 1-.55-.9V7.9a1 1 0 0 1 .55-.9L11.1 2.8a1 1 0 0 1 .9 0Z"/><path d="m3.5 7.4 8.5 4.4 8.5-4.4"/><path d="M12 11.8v9.4"/><path d="M7.7 5.2 16.3 9.6"/>',
  system: '<rect x="5.5" y="5.5" width="13" height="13" rx="2.6"/><rect x="9" y="9" width="6" height="6" rx="1.2"/><path d="M9.2 2.5v3M12 2.5v3M14.8 2.5v3M9.2 18.5v3M12 18.5v3M14.8 18.5v3"/><path d="M2.5 9.2h3M2.5 12h3M2.5 14.8h3M18.5 9.2h3M18.5 12h3M18.5 14.8h3"/>',
  graphics: '<line x1="3" y1="6" x2="6" y2="6"/><line x1="11" y1="6" x2="21" y2="6"/><circle cx="8.5" cy="6" r="2.5"/><line x1="3" y1="12" x2="13" y2="12"/><line x1="18" y1="12" x2="21" y2="12"/><circle cx="15.5" cy="12" r="2.5"/><line x1="3" y1="18" x2="8" y2="18"/><line x1="13" y1="18" x2="21" y2="18"/><circle cx="10.5" cy="18" r="2.5"/>',
  display: '<rect x="2.5" y="3.5" width="19" height="13" rx="2.6"/><path d="M8.5 20.5h7"/><path d="M12 16.5v4"/><line x1="2.5" y1="13.5" x2="21.5" y2="13.5" stroke-opacity="0.45"/>',
  controls: '<rect x="6.5" y="2.5" width="11" height="19" rx="5.5"/><path d="M12 2.5v4.5"/><rect x="10.6" y="7" width="2.8" height="4.8" rx="1.4"/><path d="M6.5 11.5c1.8.4 3.6.6 5.5.6s3.7-.2 5.5-.6" stroke-opacity="0.4"/>',
  controller: '<path d="M6.5 6.5h11a4.5 4.5 0 0 1 4.4 3.6l.9 4.5a3.2 3.2 0 0 1-5.4 2.9l-2-1.8a2 2 0 0 0-1.4-.5h-4a2 2 0 0 0-1.4.5l-2 1.8a3.2 3.2 0 0 1-5.4-2.9l.9-4.5A4.5 4.5 0 0 1 6.5 6.5Z"/><path d="M7.5 10v3.5M5.75 11.75h3.5"/><circle cx="16.2" cy="10.3" r=".75" fill="currentColor" stroke="none"/><circle cx="16.2" cy="13.2" r=".75" fill="currentColor" stroke="none"/><circle cx="14.7" cy="11.75" r=".75" fill="currentColor" stroke="none"/><circle cx="17.7" cy="11.75" r=".75" fill="currentColor" stroke="none"/>',
  dualsense: '<path d="M6 6.2c1.2-.5 2.4-.7 3.5-.7h5c1.1 0 2.3.2 3.5.7a4.6 4.6 0 0 1 2.8 3.5l1.3 5.5a2.8 2.8 0 0 1-4.6 2.8l-2-1.6c-.5-.4-1.1-.6-1.8-.6h-3.4c-.7 0-1.3.2-1.8.6l-2 1.6a2.8 2.8 0 0 1-4.6-2.8l1.3-5.5A4.6 4.6 0 0 1 6 6.2Z"/><path d="M8.5 5.8h7l-.7 3.7H9.2L8.5 5.8Z"/><path d="M5.7 10.6v2.6M4.4 11.9H7"/><circle cx="9.6" cy="14" r="1.35"/><circle cx="14.4" cy="14" r="1.35"/><circle cx="17.5" cy="10.7" r=".6" fill="currentColor" stroke="none"/><circle cx="17.5" cy="13" r=".6" fill="currentColor" stroke="none"/><circle cx="16.35" cy="11.85" r=".6" fill="currentColor" stroke="none"/><circle cx="18.65" cy="11.85" r=".6" fill="currentColor" stroke="none"/>',
  keybinds: '<rect x="2" y="5" width="20" height="14" rx="2.6"/><path d="M5.8 9h1.4M9.4 9h1.4M13.2 9h1.4M16.8 9h1.4"/><path d="M5.8 12.2h1.4M9.4 12.2h1.4M13.2 12.2h1.4M16.8 12.2h1.4"/><path d="M6.2 15.6h1.2M9.5 15.6h5M16.6 15.6h1.2"/>',
  game: '<circle cx="12" cy="12" r="9.2"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r=".75" fill="currentColor" stroke="none"/><path d="M12 6.2a5.8 5.8 0 0 1 5 2.9"/><path d="M12 17.8a5.8 5.8 0 0 1-5-2.9"/>',
  interface: '<rect x="2.5" y="3.5" width="19" height="17" rx="2.6"/><line x1="2.5" y1="8" x2="21.5" y2="8"/><line x1="8.8" y1="8" x2="8.8" y2="20.5"/><line x1="12" y1="12" x2="18.2" y2="12"/><line x1="12" y1="16" x2="16.2" y2="16"/>',
  folders: '<path d="M3 7.5a2.5 2.5 0 0 1 2.5-2.5h4.2l2 2.4h6.8A2.5 2.5 0 0 1 21 9.9v7.6a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5V7.5Z"/><path d="M3 10.6h18"/>',
  advanced: '<path d="M10.4 2.7h3.2l.6 2.1a7.4 7.4 0 0 1 1.7.7l1.9-1.1 2.2 2.2-1.1 1.9c.3.5.5 1.1.7 1.7l2.1.6v3.2l-2.1.6a7.4 7.4 0 0 1-.7 1.7l1.1 1.9-2.2 2.2-1.9-1.1a7.4 7.4 0 0 1-1.7.7l-.6 2.1h-3.2l-.6-2.1a7.4 7.4 0 0 1-1.7-.7l-1.9 1.1-2.2-2.2 1.1-1.9a7.4 7.4 0 0 1-.7-1.7L2.3 14v-3.2l2.1-.6c.2-.6.4-1.2.7-1.7L4 6.6l2.2-2.2 1.9 1.1c.5-.3 1.1-.5 1.7-.7l.6-2.1Z"/><circle cx="12" cy="12.4" r="3.1"/>',
};

function tabIconSvg(id) {
  return `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${TAB_ICON_BODIES[id] || TAB_ICON_BODIES.settings}</svg>`;
}

const getSettingsSubtabs = () => [
  { id: 'graphics', label: T('subGraphics') },
  { id: 'display', label: T('subDisplay') },
  { id: 'controls', label: T('subControls') },
  { id: 'controller', label: L('Контроллер', 'Controller') },
  { id: 'dualsense', label: 'DualSense' },
  { id: 'keybinds', label: L('Клавиши', 'Key bindings') },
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
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '70%', traffic_density: '70%' } },
  { id: 'quality', label: 'Качество', labelEn: 'Quality',
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '100%', traffic_density: '100%' } },
  { id: 'custom', label: 'Свой вариант (не сохранён)', labelEn: 'Custom (unsaved)', match: null },
];

const CONSOLE_PROFILES = [
  { id: 'series-s', label: 'Series S' },
  { id: 'series-x', label: 'Series X' },
  { id: 'ps5-pro', label: 'PS5 Pro' },
];

function detectActivePreset() {
  const lp = S.options.launcher_preset || '';
  if (lp.startsWith('user:')) {
    const uid = lp.slice(5);
    if ((S.user_presets || []).some(p => p.id === uid)) return lp;
  }
  if (lp === 'custom') return 'custom';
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
  if (typeof id === 'string' && id.startsWith('user:')) {
    const uid = id.slice(5);
    const up = (S.user_presets || []).find(x => x.id === uid);
    if (up) return up.name;
  }
  const p = PRESETS.find(x => x.id === id);
  return p ? L(p.label, p.labelEn) : id;
}

function getConsoleDisplayName(id) {
  const c = CONSOLE_PROFILES.find(x => x.id === id);
  return c ? c.label : 'Series X';
}

const HDR_WHITE_CLIP_OPTS = [
  ...Array.from({ length: 100 }, (_, i) => [String(i + 1), String(i + 1)]),
  ...Array.from({ length: 80 }, (_, i) => [String(105 + i * 5), String(105 + i * 5)]),
];

const SCHEMA = {
  graphics: [
    { section: 'Апскейлинг', items: [
      { key: 'upscaler', label: 'Апскейлер', type: 'select', def: 'default', opts: [['default','Авто'],['dlss','DLSS'],['fsr','FSR'],['xess','XeSS'],['dittosr','DittoSR'],['off','TAAU / Выкл']] },
      { key: 'upscaler_mode', label: 'Режим апскейлера', type: 'select', def: 'default', when: o => (o.upscaler || 'default') !== 'off', opts: [['default','Авто'],['native','Native / DLAA'],['ultra-quality','Ultra quality'],['quality','Качество'],['balanced','Баланс'],['performance','Производительность'],['ultra-performance','Ultra Perf']] },
      { key: 'dlss_preset', label: 'Пресет DLSS', type: 'select', def: 'default', when: o => ['default', 'dlss'].includes(o.upscaler || 'default'), opts: [['default','Авто'],['m','Preset M'],['l','Preset L'],['k','Preset K'],['j','Preset J'],['e','Preset E'],['d','Preset D'],['c','Preset C'],['b','Preset B'],['a','Preset A']] },
      { key: 'ray_reconstruction', label: 'Ray Reconstruction', type: 'switch', on: 'on', off: 'off', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') },
      { key: 'rr_preset', label: 'Пресет Ray Reconstruction', type: 'select', def: 'auto', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') && o.ray_reconstruction === 'on', opts: [['auto','Авто'],['d','Preset D'],['e','Preset E'],['f','Preset F']] },
      { key: 'rr_mode', label: 'Режим Ray Reconstruction', type: 'select', def: 'default', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') && o.ray_reconstruction === 'on', opts: [['default','Авто (как апскейлер)'],['native','Native'],['quality','Качество'],['balanced','Баланс'],['performance','Производительность'],['ultra performance','Ultra Perf']] },
      { key: 'upscaler_sharpener', label: 'Метод резкости', type: 'select', def: 'rcas', when: o => (o.upscaler || 'default') !== 'off', opts: [['rcas','RCAS'],['cas','CAS'],['nis','NIS'],['luma','Luma']] },
      { key: 'upscaler_sharpening', label: 'Сила резкости', type: 'range', min: 0, max: 1, step: 0.1, def: 0, unit: '', offAtZero: true, when: o => (o.upscaler || 'default') !== 'off' },
    ]},
    { section: 'Генерация кадров и задержка', items: [
      { key: 'frame_generation', label: 'Генерация кадров', type: 'select', def: 'off', opts: [['off','Выкл'],['2x','2×'],['3x','3×'],['4x','4×']] },
      { key: 'frame_generator', label: 'Генератор кадров', type: 'select', def: 'default', when: o => (o.frame_generation || 'off') !== 'off', opts: [['default','Авто'],['dlss','DLSS'],['fsr','FSR'],['mvfg','MVFG'],['ditto','DittoSR'],['skodar','Skodar']] },
      { key: 'mfg_unlocker', label: 'MFG Unlocker (RTX 20/30/40)', type: 'select', def: 'auto', when: o => (o.frame_generation || 'off') !== 'off', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'reflex', label: 'NVIDIA Reflex', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['boost','Boost'],['off','Выкл']] },
      { key: 'frame_pacing', label: 'Плавный frame pacing', type: 'select', def: 'cap', opts: [['cap','Лимит'],['auto','Авто'],['off','Выкл']] },
    ]},
    { section: 'Детализация', items: [
      { key: 'texture_detail', label: 'Качество текстур', type: 'select', def: 'full', opts: [['full','Полная'],['1 level down','-1 уровень'],['2 levels down','-2 уровня']] },
      { key: 'texture_bias', label: 'Чёткость текстур', type: 'select', def: 'crisp', opts: [['crisp','Чёткие'],['balanced','Сбалансированные'],['soft','Мягкие']] },
      { key: 'aniso_16', label: 'Анизотропная фильтрация 16×', type: 'switch', on: 'on', off: 'off' },
      { key: 'view_distance', label: 'Дальность прорисовки', type: 'select', def: '1.00', opts: [['0.75','0.75×'],['0.85','0.85×'],['1.00','1.00×'],['1.15','1.15×'],['1.25','1.25×']] },
      { key: 'imposter_quality', label: 'Качество импостеров', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'reflection_quality', label: 'Качество отражений', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'full_reflections', label: 'Отражения полного качества', type: 'switch', on: 'on', off: 'off' },
      { key: 'crowd_density', label: 'Плотность пешеходов', type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
      { key: 'traffic_density', label: 'Плотность транспорта', type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
    ]},
    { section: 'Тени', items: [
      { key: 'tiled_shadows', label: 'Тайловые тени', type: 'select', def: 'default', opts: [['default','Авто'],['stripped','Упрощённые'],['pairs','Парные'],['all','Все']] },
      { key: 'hair_tile_shadows', label: 'Тени волос', type: 'switch', on: 'on', off: 'off' },
      { key: 'shadow_smoothing', label: 'Сглаживание теней', type: 'range', min: 0, max: 10, step: 1, def: 0, unit: '', offAtZero: true },
    ]},
    { section: 'Эффекты', items: [
      { key: 'motion_blur', label: 'Размытие в движении', type: 'switch', on: 'on', off: 'off' },
      { key: 'depth_of_field', label: 'Глубина резкости', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
      { key: 'vignette', label: 'Виньетка', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
      { key: 'aim_vignette', label: 'Виньетка при прицеливании', type: 'select', def: 'on', opts: [['on','Вкл'],['off','Выкл']] },
      { key: 'dark_edges', label: 'Тёмные края экрана', type: 'switch', on: 'on', off: 'off' },
      { key: 'heat_haze', label: 'Марево', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Frame Warp (Reflex 2)', experimental: true, items: [
      { key: 'frame_warp', label: 'Reflex 2 Frame Warp', type: 'switch', on: 'on', off: 'off' },
      { key: 'frame_warp_reach', label: 'Угол Frame Warp', type: 'select', def: '2.0', when: o => o.frame_warp === 'on', opts: [['0.5','0.5°'],['1.0','1.0°'],['1.5','1.5°'],['2.0','2.0°'],['2.5','2.5°'],['3.0','3.0°'],['3.5','3.5°'],['4.0','4.0°']] },
    ]},
    { section: 'Нейронный рендеринг (DLSS 5)', experimental: true, items: [
      { key: 'neural_rendering', label: 'Нейронный рендеринг (DLSS 5)', type: 'switch', on: 'on', off: 'off' },
      { key: 'neural_rendering_scale', label: 'Разрешение нейронного рендеринга', type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%']] },
      { key: 'neural_rendering_passes', label: 'Проходы нейронного рендеринга', type: 'select', def: '1x', when: o => o.neural_rendering === 'on', opts: [['1x','1×'],['2x','2×'],['3x','3×']] },
      { key: 'neural_rendering_style', label: 'Стиль нейронного рендеринга', type: 'select', def: 'natural', when: o => o.neural_rendering === 'on', opts: [['natural','Естественный'],['standard','Стандартный'],['cinematic','Кинематографичный']] },
      { key: 'neural_rendering_strength', label: 'Сила нейронного рендеринга', type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['80%','80%'],['60%','60%'],['40%','40%'],['20%','20%']] },
      { key: 'neural_rendering_detail', label: 'Детализация нейронного рендеринга', type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%'],['0%','0%']] },
      { key: 'neural_rendering_local_tone', label: 'Локальный тон', type: 'select', def: '0%', when: o => o.neural_rendering === 'on', opts: [['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_skin_detail', label: 'Детализация кожи', type: 'select', def: 'auto', when: o => o.neural_rendering === 'on', opts: [['auto','Авто'],['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_auto_mask', label: 'Автомаска', type: 'switch', on: 'on', off: 'off', when: o => o.neural_rendering === 'on' },
      { key: 'neural_rendering_preset', label: 'Пресет нейронного рендеринга', type: 'select', def: 'auto', when: o => o.neural_rendering === 'on', opts: [['auto','Авто'],['A','Preset A'],['B','Preset B']] },
    ]},
    { section: 'Трассировка лучей', experimental: true, items: [
      { key: 'rt_experimental', label: 'Экспериментальный RT', type: 'switch', on: 'on', off: 'off' },
      { key: 'rt_ultra', label: 'Трассировка лучей (RT Ultra)', type: 'select', def: 'off', when: o => o.rt_experimental === 'on', opts: [['off','Стандарт'],['auto','Авто'],['crisp','Чёткий'],['max','Макс'],['raw','Исходный']] },
    ]},
  ],
  display: [
    { section: 'Экран и частота кадров', items: [
      { key: 'resolution', label: 'Разрешение', type: 'select', def: 'monitor', opts: [['monitor','По монитору'],['default','Авто'],['5120x2160','5120×2160'],['5120x1440','5120×1440'],['3840x2400','3840×2400'],['3840x2160','3840×2160'],['3840x1600','3840×1600'],['3840x1080','3840×1080'],['3440x1440','3440×1440'],['2880x1920','2880×1920'],['2880x1800','2880×1800'],['2560x1600','2560×1600'],['2560x1440','2560×1440'],['2560x1080','2560×1080'],['2160x1440','2160×1440'],['1920x1200','1920×1200'],['1920x1080','1920×1080'],['1680x1050','1680×1050'],['1664x936','1664×936'],['1600x1200','1600×1200'],['1600x900','1600×900'],['1440x1080','1440×1080'],['1440x900','1440×900'],['1280x960','1280×960'],['1280x800','1280×800'],['1280x720','1280×720']] },
  { key: 'display_mode', label: 'Режим отображения', type: 'select', def: 'borderless', opts: [['borderless','Без рамок'],['windowed','Окно']] },
      { key: 'monitor', label: 'Монитор', type: 'select', def: 'primary', opts: [['primary','Основной'],['1','Монитор 1'],['2','Монитор 2']] },
      { key: 'frame_rate', label: 'Лимит FPS', type: 'select', def: 'menu', opts: [['menu','Из игры'],['20','20 FPS'],['30','30 FPS'],['40','40 FPS'],['60','60 FPS'],['120','120 FPS']] },
      { key: 'vsync', label: 'Вертикальная синхронизация', type: 'switch', on: 'on', off: 'off' },
      { key: 'no_tearing', label: 'Без разрывов', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'hud_placement', label: 'Позиция HUD', type: 'select', def: 'centered', opts: [['centered','По центру'],['screen edges','По краям']] },
      { key: 'hud_scale', label: 'Масштаб HUD', type: 'select', def: '100%', opts: [['50%','50%'],['75%','75%'],['100%','100%'],['125%','125%'],['150%','150%']] },
    ]},
    { section: 'HDR', items: [
      { key: 'gamma', label: 'Гамма', type: 'range', min: 0, max: 30, step: 1, def: 15, unit: '', when: o => o.hdr !== 'on' },
      { key: 'exposure', label: 'Экспозиция (EV)', type: 'range', min: -2, max: 2, step: 0.25, def: 0, unit: ' EV' },
      { key: 'color_filter', label: 'Цветовой фильтр', type: 'select', def: '0%', opts: [['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'color_temperature', label: 'Цветовая температура', type: 'select', def: '0%', opts: [['-100%','-100%'],['-90%','-90%'],['-80%','-80%'],['-70%','-70%'],['-60%','-60%'],['-50%','-50%'],['-40%','-40%'],['-30%','-30%'],['-20%','-20%'],['-10%','-10%'],['0%','0%'],['+10%','+10%'],['+20%','+20%'],['+30%','+30%'],['+40%','+40%'],['+50%','+50%'],['+60%','+60%'],['+70%','+70%'],['+80%','+80%'],['+90%','+90%'],['+100%','+100%']] },
      { key: 'hdr', label: 'HDR', type: 'switch', on: 'on', off: 'off' },
      { key: 'hdr_peak_nits', label: 'Пиковая яркость (nit)', type: 'select', def: 'display', when: o => o.hdr === 'on', opts: [['display','По дисплею'],['400','400 nit'],['600','600 nit'],['800','800 nit'],['1000','1000 nit'],['1200','1200 nit'],['1500','1500 nit'],['2000','2000 nit']] },
      { key: 'hdr_game_nits', label: 'Яркость картинки (nit)', type: 'range', min: 80, max: 500, step: 10, def: 200, unit: ' nit', when: o => o.hdr === 'on' },
      { key: 'hdr_paper_white', label: 'Яркость интерфейса (nit)', type: 'range', min: 80, max: 400, step: 10, def: 150, unit: ' nit', when: o => o.hdr === 'on' },
      { key: 'hdr_tonemap', label: 'Тонмаппинг HDR', type: 'select', def: 'renodrt', when: o => o.hdr === 'on', opts: [['renodrt','RenoDRT'],['aces','ACES'],['off','Выкл']] },
      { key: 'hdr_vignette', label: 'Виньетка HDR', type: 'range', min: 0, max: 2, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_black_floor', label: 'Чёрный уровень HDR', type: 'range', min: 0, max: 1, step: 0.001, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_exposure', label: 'Экспозиция HDR', type: 'range', min: 0.05, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_highlights', label: 'Светлые участки HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_shadows', label: 'Тёмные участки HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_contrast', label: 'Контраст HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_saturation', label: 'Насыщенность HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_highlight_saturation', label: 'Насыщенность светлых участков HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_blowout', label: 'Пересвет HDR', type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_hue_correction', label: 'Коррекция оттенков HDR', type: 'range', min: 0, max: 1, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_grade_strength', label: 'Сила цветокоррекции HDR', type: 'range', min: 0, max: 2, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_white_clip', label: 'Белая точка HDR (RenoDX)', type: 'select', def: '100', when: o => o.hdr === 'on', opts: HDR_WHITE_CLIP_OPTS },
      { key: 'hdr_gamma_correction', label: 'Гамма-коррекция HDR (RenoDX)', type: 'select', def: 'none', when: o => o.hdr === 'on', opts: [['none','Нет'],['2.2','2.2'],['2.4','2.4']] },
      { key: 'hdr_hue_processor', label: 'Цветовая модель HDR (RenoDX)', type: 'select', def: 'oklab', when: o => o.hdr === 'on', opts: [['oklab','OKLab'],['ictcp','ICtCp'],['dtucs','UCS']] },
      { key: 'hdr_per_channel', label: 'Поканальный тонмаппинг HDR (RenoDX)', type: 'switch', on: 'on', off: 'off', when: o => o.hdr === 'on' },
      { key: 'hdr_blowout_restoration', label: 'Восстановление пересветов HDR (RenoDX)', type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_saturation_correction', label: 'Коррекция насыщенности HDR (RenoDX)', type: 'range', min: 0, max: 1, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_grade_hue_correction', label: 'Коррекция оттенков цветокоррекции HDR (RenoDX)', type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_renodx_upgrade', label: 'Улучшение цветокоррекции HDR (RenoDX)', type: 'switch', on: 'on', off: 'off', def: 'on', when: o => o.hdr === 'on' },
      { key: 'hdr_dither', label: 'Дизеринг HDR', type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
    ]},
  ],
  controls: [
    { section: 'Основное', items: [
      { key: 'ctrl_Enabled', label: 'Клавиатура и мышь', type: 'switch', on: '1', off: '0' },
    ]},
    { section: 'Мышь', items: [
      { key: 'ctrl_NativeAim', label: 'Прямое прицеливание мышью 1:1', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AimSensitivity', label: 'Чувствительность прицеливания', type: 'select', def: '0.0015', opts: [['0.0004','0.0004'],['0.0006','0.0006'],['0.0008','0.0008'],['0.0010','0.0010'],['0.0012','0.0012'],['0.0015','0.0015'],['0.0018','0.0018'],['0.0022','0.0022'],['0.0026','0.0026'],['0.0030','0.0030'],['0.0040','0.0040'],['0.0050','0.0050'],['0.0060','0.0060']] },
      { key: 'ctrl_Sensitivity', label: 'Чувствительность колеса оружия', type: 'select', def: '0.135', opts: [['0.045','0.045'],['0.075','0.075'],['0.100','0.100'],['0.135','0.135'],['0.175','0.175'],['0.220','0.220'],['0.280','0.280'],['0.350','0.350']] },
      { key: 'ctrl_InvertY', label: 'Инверсия оси Y', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_MenuMouse', label: 'Курсор мыши в меню и на карте', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_WheelWeaponSwitch', label: 'Смена оружия колёсиком мыши', type: 'switch', on: '1', off: '0' },
    ]},
    { section: 'Клавиатура', items: [
      { key: 'ctrl_Prompts', label: 'Значки кнопок', type: 'select', def: 'auto', opts: [['auto','Авто'],['keys','Клавиатура'],['xbox','Xbox'],['playstation','PlayStation']] },
      { key: 'ctrl_NativeActions', label: 'Дополнительные клавиши на ПК', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AircraftBumperYaw', label: 'Рыскание на бамперах (авиация)', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AircraftTenkeyless', label: 'Полёт без NumPad', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AutoPadLayout', label: 'Совпадение раскладки геймпада', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_KeyboardDriving', label: 'Управление транспортом с клавиатуры', type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_VehicleAutoCenter', label: 'Автоцентрирование камеры транспорта', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ctrl_GasRiseMs', label: 'Нарастание газа на клавиатуре', type: 'select', def: '0', opts: [['0','Выкл'],['300','300 мс'],['500','500 мс'],['700','700 мс'],['1000','1000 мс'],['1500','1500 мс']] },
      { key: 'ctrl_SprintMode', label: 'Режим спринта', type: 'select', def: 'tap', opts: [['tap','Нажатие A'],['holda','Удержание A'],['click','Клик стика'],['hold','Удержание']] },
    ]},
  ],
  game: [
    { section: 'Общие', items: [
      { key: 'language', label: 'Язык игры', type: 'select', def: 'auto', opts: [['auto','Как в Windows'],['ru','Русский'],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'movies', label: 'Пропускать вступительные ролики', type: 'switch', on: 'on', off: 'off', def: 'on' },
      { key: 'skip_start', label: 'Пропускать стартовый экран', type: 'switch', on: 'on', off: 'off' },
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
    { section: 'Лаунчер', items: [
      { key: 'launcher_language', label: 'Язык', type: 'select', def: 'auto', opts: [['auto','Авто'],['ru','Русский'],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'auto_minimize', label: 'Сворачивать лаунчер при запуске', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Статистика (F9)', items: [
      { key: 'perf_overlay', label: 'Статистика при старте (F9)', type: 'select', def: 'small', opts: [['off','Выкл'],['small','Малая'],['medium','Средняя'],['full','Большая']] },
      { key: 'hide_pipeline_banner', label: 'Скрывать индикатор шейдеров', type: 'switch', on: 'on', off: 'off' },
      { key: 'panel_scale', label: 'Размер статистики (F9)', type: 'range', min: 50, max: 120, step: 10, def: 100, unit: '%' },
      { key: 'panel_opacity', label: 'Прозрачность статистики (F9)', type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
      { key: 'panel_offset_x', label: 'Отступ статистики по горизонтали (F9)', type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
      { key: 'panel_offset_y', label: 'Отступ статистики по вертикали (F9)', type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
    ]},
    { section: 'Меню (F10)', items: [
      { key: 'menu_scale', label: 'Размер меню (F10)', type: 'range', min: 80, max: 100, step: 5, def: 80, unit: '%' },
      { key: 'menu_opacity', label: 'Прозрачность меню (F10)', type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
    ]},
  ],
  advanced: [
    { section: 'Рендеринг', items: [
      { key: 'dlss_int8', label: 'Ускорение DLSS INT8 (RTX 20/30)', type: 'select', def: 'off', opts: [['off','Выкл'],['auto','Авто · Точность INT8'],['auto-perf','Авто · Производительность'],['m-int8','Preset M · INT8'],['m-perf','Preset M · Perf'],['l-int8','Preset L · INT8'],['l-perf','Preset L · Perf']] },
      { key: 'scaling_mode', label: 'Масштаб разрешения', type: 'select', def: '1/1', opts: [['1/1','Авто (1/1)'],['29/30','29/30'],['14/15','14/15'],['11/12','11/12'],['9/10','9/10'],['7/8','7/8'],['5/6','5/6'],['4/5','4/5'],['3/4','3/4'],['2/3','2/3'],['1/2','1/2']] },
      { key: 'taa', label: 'Временное сглаживание', type: 'select', def: 'default', opts: [['default','Авто'],['0','Выкл'],['1','TAA 1'],['2','TAA 2']] },
      { key: 'motion_blur_scale', label: 'Масштаб размытия в движении', type: 'select', def: 'default', when: o => o.motion_blur === 'on', opts: [['default','Авто'],['0.25','0.25×'],['0.5','0.5×'],['0.75','0.75×'],['1','1×'],['1.5','1.5×'],['2','2×']] },
      { key: 'motion_blur_limit', label: 'Предел размытия в движении', type: 'select', def: 'default', when: o => o.motion_blur === 'on', opts: [['default','Авто'],['4','4'],['8','8'],['12','12'],['16','16'],['24','24'],['32','32']] },
      { key: 'sync_interval', label: 'Интервал синхронизации', type: 'select', def: 'default', opts: [['default','Авто'],['1','1'],['2','2'],['3','3'],['4','4']] },
    ]},
    { section: 'Тени и трассировка лучей', items: [
      { key: 'directional_shadow_quality', label: 'Качество теней солнца', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'local_shadow_quality', label: 'Локальные тени', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'rt_directional_shadows', label: 'RT-тени солнца', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'rt_local_shadows', label: 'RT-тени локальные', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'rt_lod_light_shadows', label: 'RT-тени дальние', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'rt_dynamic_shadows', label: 'RT-тени динамики', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'bvh_quality', label: 'Качество структур RT (BVH)', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра'],['ultra+','Ультра+']] },
      { key: 'directional_screen_space_shadow_quality', label: 'Экранные тени солнца', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'world_height_shadow_quality', label: 'Тени карты высот', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'shadow_alpha_shadow_quality', label: 'Тени полупрозрачных', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'shadow_alpha_tinted_shadows', label: 'Цветные тени стекол', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'shadow_grass_shadows', label: 'Тени травы', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'shadow_long_shadows', label: 'Длинные тени', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'shadow_particle_shadows', label: 'Тени частиц', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'shadow_soft_shadows', label: 'Мягкие тени', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
    ]},
    { section: 'Освещение и туман', items: [
      { key: 'global_illumination_quality', label: 'Глобальное освещение', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'volumetrics_quality', label: 'Качество объёмных эффектов', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'lighting_quality', label: 'Качество освещения', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'volumetrics_lighting_quality', label: 'Освещение объёма', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'volumetrics_raymarch_resolution_unclamped', label: 'Полн. разр. объёма', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'alpha_transmission', label: 'Свет через листву/ткань', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'subsurface_scatter_quality', label: 'Рассеивание кожи (SSS)', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'lens_flares_screen_res_div_exponent', label: 'Разрешение бликов линз', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3'],['4','4']] },
      { key: 'timecycle_quality', label: 'Качество погоды/суток', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
    ]},
    { section: 'Вода и отражения', items: [
      { key: 'water_quality', label: 'Качество воды', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'mirror_quality', label: 'Качество зеркал', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'water_lighting_quality', label: 'Освещение воды', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'water_reflection_res_x', label: 'Отраж. воды: ширина', type: 'select', def: 'default', opts: [['default','Авто'],['256','256'],['512','512'],['1024','1024'],['2048','2048']] },
      { key: 'water_reflection_res_y', label: 'Отраж. воды: высота', type: 'select', def: 'default', opts: [['default','Авто'],['128','128'],['256','256'],['512','512'],['1024','1024']] },
      { key: 'water_reflection_ssr', label: 'SSR-отражения воды', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'water_simulation_quality', label: 'Симуляция воды', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'water_surface_wave_sim_quality', label: 'Симуляция волн', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'water_tessellation_quality', label: 'Тесселяция воды', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'ssro_sample_count', label: 'Сэмплы SSRO', type: 'select', def: 'default', opts: [['default','Авто'],['1','1'],['2','2'],['4','4'],['8','8']] },
    ]},
    { section: 'Текстуры и дальность', items: [
      { key: 'grass_lod', label: 'Дальность травы', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'lod_scale', label: 'Дальность детализации объектов', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_global', label: 'Дальн. текстур: общая', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_mat_high', label: 'Дальн. текст.: выс. мат.', type: 'select', def: 'default', opts: [['default','Авто'],['0.0625','0.0625'],['0.125','0.125'],['0.1875','0.1875'],['0.25','0.25'],['0.375','0.375'],['0.5','0.5'],['1','1']] },
      { key: 'tex_lod_scale_mat_med', label: 'Дальн. текст.: ср. мат.', type: 'select', def: 'default', opts: [['default','Авто'],['0.125','0.125'],['0.25','0.25'],['0.375','0.375'],['0.5','0.5'],['0.75','0.75'],['1','1'],['2','2']] },
      { key: 'tex_lod_scale_mat_low', label: 'Дальн. текст.: низ. мат.', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_buildings', label: 'Дальн. текстур: здания', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_objects', label: 'Дальн. текстур: объекты', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_hd', label: 'Дальн. текстур: HD', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_orphan_hd', label: 'Дальн. текст.: отд. HD', type: 'select', def: 'default', opts: [['default','Авто'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_lod', label: 'Дальн. текстур: LOD', type: 'select', def: 'default', opts: [['default','Авто'],['0.5','0.5'],['1','1'],['1.5','1.5'],['2','2'],['3','3'],['4','4'],['8','8']] },
      { key: 'tex_lod_scale_slod1', label: 'Дальн. текстур: SLOD 1', type: 'select', def: 'default', opts: [['default','Авто'],['1','1'],['2','2'],['3','3'],['4','4'],['6','6'],['8','8'],['16','16']] },
      { key: 'tex_lod_scale_slod2', label: 'Дальн. текстур: SLOD 2', type: 'select', def: 'default', opts: [['default','Авто'],['2','2'],['4','4'],['6','6'],['8','8'],['12','12'],['16','16'],['32','32']] },
      { key: 'tex_lod_scale_slod3', label: 'Дальн. текстур: SLOD 3', type: 'select', def: 'default', opts: [['default','Авто'],['4','4'],['8','8'],['12','12'],['16','16'],['24','24'],['32','32'],['64','64']] },
      { key: 'tex_lod_scale_slod4', label: 'Дальн. текстур: SLOD 4', type: 'select', def: 'default', opts: [['default','Авто'],['8','8'],['16','16'],['24','24'],['32','32'],['48','48'],['64','64'],['128','128']] },
      { key: 'texture_streaming_quality', label: 'Стриминг текстур', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'max_tex_upgrades_per_frame', label: 'Апгрейдов текстур/кадр', type: 'select', def: 'default', opts: [['default','Авто'],['1','1'],['2','2'],['5','5'],['10','10'],['20','20'],['40','40']] },
      { key: 'manual_mip_bias', label: 'Сдвиг MIP текстур', type: 'select', def: 'default', opts: [['default','Авто'],['-2','-2'],['-1','-1'],['-0.5','-0.5'],['0','0'],['0.5','0.5'],['1','1']] },
      { key: 'decoration_resolution_shift', label: 'Сдвиг текстур декора', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'small_cull_threshold', label: 'Отсечение мелочей', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['0.5','0.5'],['1','1'],['2','2'],['4','4']] },
      { key: 'sharpen_intensity', label: 'Резкость (доп.)', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.25','1.25'],['1.5','1.5'],['2','2']] },
    ]},
    { section: 'Мир, транспорт и люди', items: [
      { key: 'particle_quality', label: 'Качество частиц', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'tree_quality', label: 'Качество деревьев', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'vehicle_hd_count', label: 'Кол-во HD-машин', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3'],['4','4'],['6','6'],['8','8']] },
      { key: 'vehicle_lod_bias', label: 'Детализация транспорта', type: 'select', def: 'default', opts: [['default','Авто'],['-1','-1'],['-0.5','-0.5'],['0','0'],['0.5','0.5'],['1','1']] },
      { key: 'vehicle_max_texture_quality', label: 'Текстуры транспорта', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'damage_models_enabled', label: 'Модели повреждений', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ped_max_texture_quality', label: 'Текстуры персонажей', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'ped_prop_max_texture_quality', label: 'Текстуры аксессуаров', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'weapon_max_texture_quality', label: 'Текстуры оружия', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'hair_gpu_memory_budget', label: 'Память под волосы', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'hair_simulation_quality', label: 'Симуляция волос', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'fur_display_quality', label: 'Качество меха', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'tree_tessellation_enabled', label: 'Тесселяция деревьев', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'tessellation', label: 'Тесселяция', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'pom_quality', label: 'Качество POM-рельефа', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'decal_quality', label: 'Качество декалей', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'deepsurface_quality', label: 'Деформация поверхностей', type: 'select', def: 'default', opts: [['default','Авто'],['low','Низкое'],['medium','Среднее'],['high','Высокое'],['ultra','Ультра']] },
      { key: 'map_msaa', label: 'Сглаживание карты', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'vrs_enabled', label: 'VRS-затенение', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'transfer_queues_enabled', label: 'Очереди передачи', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'desired_fps', label: 'Желаемый FPS', type: 'select', def: 'default', opts: [['default','Авто'],['30','30'],['40','40'],['60','60']] },
      { key: 'graphics_quality_preset', label: 'Пресет графики', type: 'select', def: 'default', opts: [['default','Авто'],['0','0'],['1','1'],['2','2'],['3','3']] },
    ]},
    { section: 'Производительность и пайплайн', items: [
      { key: 'async_compute_enabled', label: 'Асинхронная очередь вычислений', type: 'switch', on: 'on', off: 'off' },
      { key: 'precompile', label: 'Авто-прекомпиляция шейдеров', type: 'switch', on: 'on', off: 'off' },
      { key: 'pipeline_wait', label: 'Ожидание пайплайнов', type: 'select', def: 'full', opts: [['full','Полная'],['drawn','Отрисованные'],['off','Выкл']] },
      { key: 'cpu_cores', label: 'Режим ядер CPU', type: 'select', def: 'fast', opts: [['fast','Быстрый'],['free','Свободный'],['title','Из игры']] },
      { key: 'compile_threads', label: 'Потоки компиляции', type: 'select', def: 'default', opts: [['default','Авто'],['4','4'],['8','8'],['16','16']] },
      { key: 'cull_first', label: 'Сначала отсечение', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_fast_heap_tables', label: 'Быстрые таблицы кучи', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_copy_batch', label: 'Пакетное копирование', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_view_mirror', label: 'Зеркало видов', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_list_reuse', label: 'Переиспользование списков', type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_release_held', label: 'Освобождать удержанные', type: 'switch', on: 'on', off: 'off' },
      { key: 'gpu_debug', label: 'Подробности сбоев видеокарты', type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Переопределения', items: [
      { key: 'shader_replace', label: 'Замена шейдеров', type: 'select', def: 'auto', opts: [['auto','Авто'],['on','Вкл'],['off','Выкл']] },
    ]},
    { section: 'Память и кэш', items: [
      { key: 'stream_budget', label: 'Бюджет стриминга', type: 'select', def: 'default', opts: [['default','Авто'],['title','Из игры'],['2048','2048 MB'],['4096','4096 MB'],['6144','6144 MB']] },
      { key: 'card_budget', label: 'Бюджет видеокарты', type: 'select', def: 'default', opts: [['default','Авто'],['8192','8192 MB'],['12288','12288 MB'],['16384','16384 MB']] },
      { key: 'kept_textures', label: 'Кэш текстур', type: 'select', def: 'default', opts: [['default','Авто'],['512','512 MB'],['1024','1024 MB'],['2048','2048 MB'],['4096','4096 MB']] },
      { key: 'vram_limit', label: 'Лимит VRAM', type: 'select', def: 'menu', opts: [['menu','Из игры'],['off','Выкл'],['90','90%'],['85','85%'],['80','80%'],['75','75%'],['70','70%']] },
      { key: 'vram_priority', label: 'Приоритет VRAM', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'ui_half', label: 'Половинное разрешение интерфейса', type: 'select', def: 'default', opts: [['default','Авто'],['on','Вкл'],['off','Выкл']] },
      { key: 'nvapi_cvv', label: 'Shader heap NVIDIA', type: 'switch', on: 'on', off: 'off' },
      { key: 'ds_cache_limit', label: 'Лимит кэша DirectStorage', type: 'select', def: 'auto', opts: [['auto','Авто'],['4','4 GB'],['8','8 GB'],['16','16 GB'],['32','32 GB']] },
    ]},
  ],
};

SCHEMA.controller = [
  { section: "Stick response", items: [
    { key: "left_stick_sensitivity", label: "Left stick sensitivity", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["25%", "25%"], ["50%", "50%"], ["60%", "60%"], ["70%", "70%"], ["80%", "80%"], ["90%", "90%"], ["100%", "100%"], ["110%", "110%"], ["120%", "120%"], ["130%", "130%"], ["140%", "140%"], ["150%", "150%"]] },
    { key: "left_stick_curve", label: "Left stick response", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["linear", "linear"], ["quadratic", "quadratic"]] },
    { key: "right_stick_sensitivity", label: "Right stick sensitivity", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["25%", "25%"], ["50%", "50%"], ["60%", "60%"], ["70%", "70%"], ["80%", "80%"], ["90%", "90%"], ["100%", "100%"], ["110%", "110%"], ["120%", "120%"], ["130%", "130%"], ["140%", "140%"], ["150%", "150%"]] },
    { key: "right_stick_curve", label: "Right stick response", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["linear", "linear"], ["quadratic", "quadratic"]] },
  ] },
  { section: "Connection", items: [
    { key: "controller_connection", label: "Controller connection", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["auto", "auto"], ["bluetooth", "bluetooth"], ["usb", "usb"]] },
  ] },
  { section: "Vibration and haptics", items: [
    { key: "controller_vibration_strength", label: "Vibration strength", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_haptics_boost", label: "Haptics boost", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["low", "low"], ["medium", "medium"], ["high", "high"], ["max", "max"]] },
  ] },
  { section: "Adaptive triggers", items: [
    { key: "controller_trigger_strength", label: "Trigger strength", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_aim", label: "Aim trigger", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_shoot", label: "Shoot trigger", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_brake", label: "Brake trigger", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_gas", label: "Gas trigger", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_stiffness", label: "Always on stiffness", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
  ] },
  { section: "Light bar", items: [
    { key: "controller_light_bar", label: "Light bar effect", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"]] },
    { key: "controller_light_bar_color", label: "Light bar color", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_light_bar_jason", label: "Jason's light bar color", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_light_bar_lucia", label: "Lucia's light bar color", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_wanted_stars", label: "Wanted stars on player lights", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"]] },
  ] },
  { section: "Touchpad", items: [
    { key: "controller_touchpad", label: "Touchpad", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["map", "map"], ["swipes", "swipes"], ["map and swipes", "map and swipes"]] },
    { key: "controller_touchpad_sensitivity", label: "Touchpad sensitivity", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_touchpad_invert", label: "Invert touchpad map", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"]] },
    { key: "controller_swipe_up", label: "Swipe up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_down", label: "Swipe down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_left", label: "Swipe left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_right", label: "Swipe right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_up_hold", label: "Swipe up and hold", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_down_hold", label: "Swipe down and hold", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_left_hold", label: "Swipe left and hold", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_right_hold", label: "Swipe right and hold", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
  ] },
  { section: "Speaker", items: [
    { key: "controller_speaker", label: "Controller speaker", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"], ["both", "both"]] },
    { key: "controller_speaker_volume", label: "Controller speaker volume", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_mute_button", label: "Mute button", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["controller speaker", "controller speaker"]] },
    { key: "controller_speaker_phone", label: "Controller phone and GPS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"]] },
    { key: "controller_cop_scanner", label: "Controller cop scanner", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["on", "on"]] },
  ] },
  { section: "DualSense Edge", items: [
    { key: "controller_edge_left_paddle", label: "Left paddle", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_right_paddle", label: "Right paddle", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_left_fn", label: "Left Fn", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_right_fn", label: "Right Fn", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
  ] },
  { section: "Buttons on foot", items: [
    { key: "controller_remap_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_square", label: "Square / X", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_up", label: "D-pad up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_down", label: "D-pad down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_left", label: "D-pad left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_right", label: "D-pad right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons driving", items: [
    { key: "controller_remap_drive_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_square", label: "Square / X", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_up", label: "D-pad up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_down", label: "D-pad down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_left", label: "D-pad left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_right", label: "D-pad right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons boats", items: [
    { key: "controller_remap_boat_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_square", label: "Square / X", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_up", label: "D-pad up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_down", label: "D-pad down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_left", label: "D-pad left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_right", label: "D-pad right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons aircraft", items: [
    { key: "controller_remap_fly_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_square", label: "Square / X", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_up", label: "D-pad up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_down", label: "D-pad down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_left", label: "D-pad left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_right", label: "D-pad right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons drones", items: [
    { key: "controller_remap_drone_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_square", label: "Square / X", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_up", label: "D-pad up", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_down", label: "D-pad down", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_left", label: "D-pad left", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_right", label: "D-pad right", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", 'По умолчанию'], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
];

// The F10 DualSense tab owns these sections; keep them out of the general
// Controller page so the launcher mirrors that split.
const DUAL_SENSE_SECTIONS = new Set([
  "Connection", "Vibration and haptics", "Adaptive triggers", "Light bar", "Touchpad", "Speaker",
]);
SCHEMA.dualsense = SCHEMA.controller.filter(sec => DUAL_SENSE_SECTIONS.has(sec.section));
SCHEMA.controller = SCHEMA.controller.filter(sec => !DUAL_SENSE_SECTIONS.has(sec.section));

SCHEMA.keybinds = [
  { section: "On foot", items: [
    { key: "bnd_MoveUp", label: "Move forward", type: "text", def: "W" },
    { key: "bnd_MoveDown", label: "Move backward", type: "text", def: "S" },
    { key: "bnd_MoveLeft", label: "Move left", type: "text", def: "A" },
    { key: "bnd_MoveRight", label: "Move right", type: "text", def: "D" },
    { key: "bnd_A", label: "Sprint / Confirm", type: "text", def: "Shift, Enter" },
    { key: "bnd_X", label: "Jump / Climb", type: "text", def: "Space, X" },
    { key: "bnd_LS", label: "Crouch", type: "text", def: "Ctrl" },
    { key: "bnd_RS", label: "Look behind", type: "text", def: "C, Mouse3" },
    { key: "bnd_Dive", label: "Dive underwater", type: "text", def: "Ctrl" },
    { key: "bnd_Sprint", label: "Auto-sprint", type: "text", def: "none" },
  ] },
  { section: "Combat", items: [
    { key: "bnd_RT", label: "Fire", type: "text", def: "Mouse1" },
    { key: "bnd_LT", label: "Aim", type: "text", def: "Mouse2" },
    { key: "bnd_B", label: "Reload / Cancel", type: "text", def: "R, Backspace" },
    { key: "bnd_LB", label: "Weapon wheel", type: "text", def: "Tab" },
    { key: "bnd_RB", label: "Take cover", type: "text", def: "Q, Mouse5" },
    { key: "bnd_QuickThrow", label: "Quick throw / Detonate", type: "text", def: "G" },
    { key: "bnd_SwitchShoulder", label: "Switch shoulder", type: "text", def: "X" },
    { key: "bnd_Focus", label: "Special ability", type: "text", def: "CapsLock, Mouse4" },
  ] },
  { section: "Vehicles", items: [
    { key: "bnd_Y", label: "Enter / Exit vehicle", type: "text", def: "F" },
    { key: "bnd_Handbrake", label: "Handbrake", type: "text", def: "Space" },
    { key: "bnd_Horn", label: "Horn", type: "text", def: "N" },
    { key: "bnd_Headlights", label: "Headlights", type: "text", def: "H" },
    { key: "bnd_VehicleAim", label: "Aim from vehicle", type: "text", def: "Mouse2" },
  ] },
  { section: "Aircraft", items: [
    { key: "bnd_AircraftYawLeft", label: "Turn left", type: "text", def: "Q" },
    { key: "bnd_AircraftYawRight", label: "Turn right", type: "text", def: "E" },
    { key: "bnd_AircraftPitchForward", label: "Pitch forward", type: "text", def: "Shift" },
    { key: "bnd_AircraftPitchBack", label: "Pitch back", type: "text", def: "Ctrl" },
    { key: "bnd_AircraftGear", label: "Landing gear", type: "text", def: "G" },
    { key: "bnd_AircraftRollLeft", label: "Aircraft roll left", type: "text", def: "none" },
    { key: "bnd_AircraftRollRight", label: "Aircraft roll right", type: "text", def: "none" },
    { key: "bnd_AircraftFire", label: "Aircraft fire override", type: "text", def: "none" },
  ] },
  { section: "Phone and menus", items: [
    { key: "bnd_DpadRight", label: "Interact", type: "text", def: "E, Right" },
    { key: "bnd_DpadUp", label: "Phone", type: "text", def: "Up" },
    { key: "bnd_View", label: "Map", type: "text", def: "V" },
    { key: "bnd_Menu", label: "Pause menu", type: "text", def: "Esc" },
    { key: "bnd_DpadDown", label: "Quick navigation", type: "text", def: "Down" },
    { key: "bnd_DpadLeft", label: "D-pad left", type: "text", def: "Left" },
  ] },
  { section: "Minigames", items: [
    { key: "bnd_RightStickMouse", label: "Mouse as right stick", type: "text", def: "Alt" },
    { key: "bnd_LookUp", label: "Right stick up", type: "text", def: "I" },
    { key: "bnd_LookDown", label: "Right stick down", type: "text", def: "K" },
    { key: "bnd_LookLeft", label: "Right stick left", type: "text", def: "J" },
    { key: "bnd_LookRight", label: "Right stick right", type: "text", def: "L" },
  ] },
];

const EN_SCHEMA = {
  "По умолчанию": "Default",
  "Апскейлинг и генерация кадров": "Upscaling & Frame Generation",
  "Трассировка лучей и качество": "Ray Tracing & Quality",
  "Экран и частота кадров": "Display & Frame Rate",
  "Клавиатура и мышь": "Keyboard & Mouse",
  "Язык и оверлеи (F9 / F10)": "Language & Overlays (F9 / F10)",
  "Память": "Memory",
  "Производительность и пайплайн": "Performance & Pipeline",
  "Тени и трассировка лучей": "Shadows & Ray Tracing",
  "Освещение и туман": "Lighting & Fog",
  "Вода и отражения": "Water & Reflections",
  "Текстуры и дальность": "Textures & Distance",
  "Мир, транспорт и люди": "World, Vehicles & People",
  "Качество теней солнца": "Sun shadow quality",
  "Локальные тени": "Local shadow quality",
  "RT-тени солнца": "Ray-traced sun shadows",
  "RT-тени локальные": "Ray-traced local shadows",
  "RT-тени дальние": "Ray-traced distant lights",
  "RT-тени динамики": "Ray-traced moving shadows",
  "Качество структур RT (BVH)": "Ray-tracing structure quality",
  "Экранные тени солнца": "Sun screen-space shadows",
  "Тени карты высот": "Height-map shadow quality",
  "Тени полупрозрачных": "See-through shadow quality",
  "Цветные тени стекол": "Tinted see-through shadows",
  "Тени травы": "Grass shadows",
  "Длинные тени": "Long shadows",
  "Тени частиц": "Particle shadows",
  "Мягкие тени": "Soft shadows",
  "Глобальное освещение": "Global illumination quality",
  "Качество объёмных эффектов": "Volumetrics quality",
  "Качество освещения": "Lighting quality",
  "Освещение объёма": "Volumetric lighting quality",
  "Полн. разр. объёма": "Volumetric full resolution",
  "Свет через листву/ткань": "Light through thin surfaces",
  "Рассеивание кожи (SSS)": "Subsurface scattering",
  "Разрешение бликов линз": "Lens flare resolution shift",
  "Качество погоды/суток": "Time-of-day quality",
  "Качество воды": "Water quality",
  "Качество зеркал": "Mirror quality",
  "Освещение воды": "Water lighting quality",
  "Отраж. воды: ширина": "Water reflection width",
  "Отраж. воды: высота": "Water reflection height",
  "SSR-отражения воды": "Water screen-space reflection",
  "Симуляция воды": "Water simulation quality",
  "Симуляция волн": "Water wave simulation",
  "Тесселяция воды": "Water tessellation",
  "Сэмплы SSRO": "Screen-space samples",
  "Дальность травы": "Grass detail distance",
  "Дальность детализации объектов": "Object detail distance",
  "Дальн. текстур: общая": "Texture distance, all",
  "Дальн. текст.: выс. мат.": "Texture distance, high mat.",
  "Дальн. текст.: ср. мат.": "Texture distance, medium mat.",
  "Дальн. текст.: низ. мат.": "Texture distance, low mat.",
  "Дальн. текстур: здания": "Texture distance, buildings",
  "Дальн. текстур: объекты": "Texture distance, objects",
  "Дальн. текстур: HD": "Texture distance, HD models",
  "Дальн. текст.: отд. HD": "Texture distance, lone HD",
  "Дальн. текстур: LOD": "Texture distance, distant",
  "Дальн. текстур: SLOD 1": "Texture distance, far 1",
  "Дальн. текстур: SLOD 2": "Texture distance, far 2",
  "Дальн. текстур: SLOD 3": "Texture distance, far 3",
  "Дальн. текстур: SLOD 4": "Texture distance, far 4",
  "Качество текстур": "Texture quality",
  "Стриминг текстур": "Texture streaming quality",
  "Апгрейдов текстур/кадр": "Texture upgrades a frame",
  "Сдвиг MIP текстур": "Texture level bias",
  "Сдвиг текстур декора": "Decoration texture shift",
  "Отсечение мелочей": "Small object cull size",
  "Резкость (доп.)": "Sharpening strength (adv.)",
  "Качество частиц": "Particle quality",
  "Качество деревьев": "Tree quality",
  "Кол-во HD-машин": "High-detail vehicles",
  "Детализация транспорта": "Vehicle detail bias",
  "Текстуры транспорта": "Vehicle texture limit",
  "Модели повреждений": "Damage models",
  "Текстуры персонажей": "People texture limit",
  "Текстуры аксессуаров": "People props texture limit",
  "Текстуры оружия": "Weapon texture limit",
  "Память под волосы": "Hair memory budget",
  "Симуляция волос": "Hair simulation quality",
  "Качество меха": "Fur display quality",
  "Тесселяция деревьев": "Tree tessellation",
  "Тесселяция": "Tessellation",
  "Качество POM-рельефа": "Parallax occlusion quality",
  "Качество декалей": "Decal quality",
  "Деформация поверхностей": "Deep surface quality",
  "Сглаживание карты": "Map multisampling",
  "VRS-затенение": "Variable-rate shading",
  "Очереди передачи": "Transfer queues",
  "Желаемый FPS": "Desired frame rate",
  "Пресет графики": "Graphics quality preset",
  "Ультра+": "Ultra+",
  "Пресет DLSS": "DLSS Preset",
  "Метод резкости": "Sharpener",
  "Сила резкости": "Sharpening",
  "Чёткость текстур": "Texture crispness",
  "Чёткие": "Crisp",
  "Сбалансированные": "Balanced",
  "Мягкие": "Soft",
  "Резкость текстур": "Texture sharpness",
  "0.0 (Макс)": "0.0 (Max)",
  "Угол Frame Warp": "Frame Warp Reach",
  "Frame Warp с Frame Gen": "Frame Warp with Frame Gen",
  "Пресет Neural Rendering": "Neural Rendering Preset",
  "Разрешение Neural Rendering": "Neural Rendering Resolution",
  "Проходы Neural Rendering": "Neural Rendering Passes",
  "Стиль Neural Rendering": "Neural Rendering Style",
  "Сила Neural Rendering": "Neural Rendering Strength",
  "Детализация Neural Rendering": "Neural Rendering Detail",
  "Локальный тон Neural Rendering": "Neural Rendering Local Tone",
  "Детализация кожи (DLSS 5)": "Neural Rendering Skin Detail",
  "Авто-маска персонажей (DLSS 5)": "Neural Rendering Auto Mask",
  "Трассировка лучей (RT Ultra)": "Ray Tracing (RT Ultra)",
  "Экспериментальный RT": "Experimental RT",
  "Смешивание RR RT": "RR RT Blend",
  "Анизотропная фильтрация 16×": "Anisotropic Filtering 16×",
  "Тени волос": "Hair Tile Shadows",
  "Сглаживание теней": "Shadow smoothing",
  "Без авто и пешеходов (F4)": "Empty streets hotkey (F4)",
  "Дальность прорисовки": "View Distance",
  "Замена шейдеров": "Shader Replace",
  "Разрешение": "Resolution",
  "Режим отображения": "Display Mode",
  "Окно без рамок (legacy)": "Borderless (legacy)",
  "Монитор": "Monitor",
  "Лимит FPS": "FPS Limit",
  "Вертикальная синхронизация": "VSync",
  "Без разрывов": "No Tearing",
  "FPS в фоне": "Background FPS",
  "Авто-прекомпиляция шейдеров": "Auto Precompile Shaders",
  "Пропуск заставок": "Skip Intro Movies",
  "Пропускать заставку": "Skip Startup & Intro",
  "Только 4K-интро": "4K Intro Only",
  "Пропускать все": "Skip All",
  "Не пропускать": "Off",
  "Ожидание пайплайнов": "Pipeline Wait",
  "Режим ядер CPU": "CPU Cores",
  "Яркость меню HDR (nit)": "HDR Paper White (nit)",
  "Тонмаппинг HDR": "HDR Tonemap",
  "Режим Ray Reconstruction": "Ray Reconstruction mode",
  "Виньетка HDR": "HDR vignette",
  "Чёрный уровень HDR": "HDR black floor",
  "Экспозиция HDR": "HDR exposure",
  "Светлые участки HDR": "HDR highlights",
  "Тёмные участки HDR": "HDR shadows",
  "Контраст HDR": "HDR contrast",
  "Насыщенность HDR": "HDR saturation",
  "Насыщенность светлых участков HDR": "HDR highlight saturation",
  "Пересвет HDR": "HDR blowout",
  "Коррекция оттенков HDR": "HDR hue correction",
  "Сила цветокоррекции HDR": "HDR colour grade",
  "Белая точка HDR (RenoDX)": "HDR white clip (RenoDX)",
  "Гамма-коррекция HDR (RenoDX)": "HDR gamma correction (RenoDX)",
  "Цветовая модель HDR (RenoDX)": "HDR hue processor (RenoDX)",
  "Поканальный тонмаппинг HDR (RenoDX)": "HDR per-channel tone mapping (RenoDX)",
  "Восстановление пересветов HDR (RenoDX)": "HDR blowout restoration (RenoDX)",
  "Коррекция насыщенности HDR (RenoDX)": "HDR saturation correction (RenoDX)",
  "Коррекция оттенков цветокоррекции HDR (RenoDX)": "HDR grade hue correction (RenoDX)",
  "Улучшение цветокоррекции HDR (RenoDX)": "HDR grade upgrade (RenoDX)",
  "Дизеринг HDR": "HDR dither",
  "Авто-настройка HDR": "Auto HDR",
  "Управление с клавиатуры и мыши": "Keyboard & Mouse Controls",
  "Совмещённый ввод (мышь + геймпад)": "Mixed Input (Mouse + Pad)",
  "Иконки кнопок": "Button Prompts",
  "Адаптивные курки": "Adaptive Triggers",
  "Тактильная отдача": "Haptics",
  "Сила отдачи": "Haptics Gain",
  "Статистика при старте (F9)": "Stats Overlay on Start (F9)",
  "Сворачивать лаунчер при запуске": "Minimize Launcher on Launch",
  "Размер статистики (F9)": "Stats Scale (F9)",
  "Размер меню (F10)": "Menu Scale (F10)",
  "Прозрачность меню (F10)": "Menu Opacity (F10)",
  "Прозрачность статистики (F9)": "Stats Opacity (F9)",
  "Отступ статистики по горизонтали (F9)": "Stats Horizontal Offset (F9)",
  "Отступ статистики по вертикали (F9)": "Stats Vertical Offset (F9)",
  "Бюджет стриминга": "Streaming Budget",
  "Лимит VRAM": "VRAM Limit",
  "По умолч.": "Default",
  "Авто": "Auto",
  "Вкл": "On",
  "Выкл": "Off",
  "Стандарт": "Stock",
  "Ультра": "Ultra",
  "Из игры": "In-game",
  "Без рамок": "Borderless",
  "Полный экран": "Fullscreen",
  "Окно": "Windowed",
  "Окно / Экран": "Window / Fullscreen",
  "Без лимита": "Uncapped",
  "Основной": "Primary",
  "Малая": "Mini",
  "Средняя": "Medium",
  "Большая": "Full",
  "Низкий": "Low",
  "Средний": "Medium",
  "Высокий": "High",
  "Клавиатура": "Keyboard",
  "Показывать": "Show",
  "Пропускать": "Skip",
  "Апскейлер": "Upscaler",
  "TAAU / Выкл": "TAAU / Off",
  "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Lightweight temporal upscaler for low-end and handheld PCs.",
  "Режим апскейлера": "Upscaler Mode",
  "Генерация кадров": "Frame Generation",
  "Генератор кадров": "Frame Generator",
  "Трассировка лучей, детализация и эффекты": "Ray Tracing, Detail & Effects",
  "Зонды RT (rt_q3_probes)": "RT Probes (rt_q3_probes)",
  "Тайловые тени": "Tiled Shadows",
  "Все": "All",
  "Глубина резкости": "Depth of Field",
  "Виньетка": "Vignette",
  "Виньетка при прицеливании": "Aim Vignette",
  "Тёмные края экрана": "Dark screen edges",
  "Марево": "Heat haze",
  "Цветовой фильтр": "Colour filter",
  "Цветовая температура": "Color temperature",
  "Монитор 1": "Monitor 1",
  "Монитор 2": "Monitor 2",
  "Целевой FPS (pacing_fps)": "Target FPS (pacing_fps)",
  "Макс. яркость HDR": "HDR Peak Brightness",
  "По дисплею": "Display Peak",
  "По монитору": "Match monitor",
  "Совмещённый ввод": "Combined Input",
  "Вибрация курков": "Trigger Vibration",
  "Вибрация": "Vibration",
  "Сила курков": "Trigger Strength",
  "Слабая": "Weak",
  "Сильная": "Strong",
  "Подсветка DualSense": "DualSense Lightbar",
  "Общее и фиксы": "General & Fixes",
  "Интро": "Intro",
  "Один раз": "Once",
  "Дополнительный контент (DLC)": "Additional Content (DLC)",
  "Бюджет видеокарты": "Card Budget",
  "Кэш текстур": "Texture Cache (kept_textures)",
  "Приоритет VRAM": "VRAM Priority",
  "Половинное разрешение интерфейса": "Half-res UI (ui_half)",
  "Потоки компиляции": "Compiler Threads",
  "Язык": "Language",
  "Апскейлинг": "Upscaling",
  "Генерация кадров и задержка": "Frame Generation & Latency",
  "Трассировка лучей": "Ray Tracing",
  "Тени": "Shadows",
  "Детализация": "Detail",
  "Качество текстур": "Texture Detail",
  "Полная": "Full",
  "-1 уровень": "1 level down",
  "-2 уровня": "2 levels down",
  "Плотность пешеходов": "Crowd Density",
  "Плотность транспорта": "Traffic Density",
  "Эффекты": "Effects",
  "Качество": "Quality",
  "Баланс": "Balanced",
  "Производительность": "Performance",
  "Ультра-произв.": "Ultra Perf",
  "Естественный": "Natural",
  "Стандартный": "Standard",
  "Кинематографичный": "Cinematic",
  "Чёткий": "Crisp",
  "Исходный": "Raw",
  "Упрощённые": "Stripped",
  "Парные": "Pairs",
  "Лимит": "Cap",
  "Куча шейдеров NVIDIA": "Shader heap NVIDIA",
  "Сначала отсечение": "Cull First",
  "Быстрые таблицы кучи": "Fast Heap Tables",
  "Пакетное копирование": "Copy Batch",
  "Зеркало видов": "View Mirror",
  "Переиспользование списков": "List Reuse",
  "Освобождать удержанные": "Release Held",
  "Нейронный рендеринг (DLSS 5)": "Neural Rendering (DLSS 5)",
  "Разрешение нейронного рендеринга": "Neural Rendering Resolution",
  "Проходы нейронного рендеринга": "Neural Rendering Passes",
  "Стиль нейронного рендеринга": "Neural Rendering Style",
  "Сила нейронного рендеринга": "Neural Rendering Strength",
  "Детализация нейронного рендеринга": "Neural Rendering Detail",
  "Локальный тон": "Local Tone",
  "Детализация кожи": "Skin Detail",
  "Автомаска": "Auto Mask",
  "Пресет нейронного рендеринга": "Neural Rendering Preset",
  "Макс": "Max",
  "Плавный frame pacing": "Smooth Frame Pacing",
  "Прямое прицеливание мышью 1:1": "1:1 Direct Mouse Aim",
  "Чувствительность прицеливания": "Aim sensitivity",
  "Инверсия оси Y": "Invert Y-Axis",
  "Курсор мыши в меню и на карте": "Menu & Map Mouse Cursor",
  "Смена оружия колёсиком мыши": "Mouse Wheel Weapon Switch",
  "Значки кнопок": "Button Prompts",
  "Дополнительные клавиши на ПК": "Extra PC Keys",
  "Управление транспортом с клавиатуры": "Keyboard Vehicle Steering",
  "Автоцентрирование камеры транспорта": "Vehicle Camera Auto-Center",
  "Режим спринта": "Sprint Mode",
  "Нажатие A": "Tap A",
  "Удержание A": "Hold A",
  "Клик стика": "Stick Click",
  "Удержание": "Hold",
  "Адаптивные курки DualSense": "DualSense Adaptive Triggers",
  "Сопротивление курков": "Trigger Resistance",
  "Слабое": "Weak",
  "Среднее": "Medium",
  "Сильное (PS5)": "Strong (PS5)",
  "Тактильная отдача DualSense (USB)": "DualSense Haptics (USB)",
  "Световая панель": "DualSense Lightbar",
  "Общие": "General",
  "Камера": "Camera",
  "Приобретённый контент": "Owned Content",
  "Язык игры": "Game Language",
  "Как в Windows": "Same as Windows",
  "Русский": "Russian",
  "Пропускать вступительные ролики": "Skip Intro Movies",
  "Пропускать стартовый экран": "Skip start screen",
  "Вид от первого лица": "First-Person View",
  "Издание Ultimate": "Ultimate Edition",
  "Набор Vice City": "Vice City Pack",
  "Скрывать индикатор шейдеров": "Hide Shader Banner",
  "Рендеринг": "Rendering",
  "Ускорение DLSS INT8 (RTX 20/30)": "DLSS INT8 Acceleration (RTX 20/30)",
  "Авто · Точность INT8": "Auto · INT8 Precision",
  "Авто · Производительность": "Auto · Performance",
  "Масштаб разрешения": "Resolution Scale",
  "Авто (1/1)": "Auto (1/1)",
  "Временное сглаживание": "Temporal Anti-Aliasing",
  "Размытие в движении": "Motion Blur",
  "Качество импостеров": "Imposter quality",
  "Режим Ray Reconstruction": "Ray Reconstruction mode",
  "Пресет Ray Reconstruction": "Ray Reconstruction preset",
  "Качество отражений": "Reflection quality",
  "Frame Warp + FG": "Frame Warp + FG",
  "Позиция HUD": "HUD placement",
  "По центру": "Centered",
  "По краям": "Screen edges",
  "Масштаб HUD": "HUD scale",
  "Экспозиция (EV)": "Exposure (EV)",
  "Яркость сцены HDR (nit)": "HDR scene paper white (nit)",
  "Пиковая яркость HDR": "HDR peak brightness",
  "Вид от первого лица": "First-person view",
  "Гамма": "Gamma",
  "Низкое": "Low",
  "Среднее": "Medium",
  "Высокое": "High",
  "Масштаб размытия в движении": "Motion Blur Scale",
  "Предел размытия в движении": "Motion Blur Cap",
  "Интервал синхронизации": "Sync Interval",
  "Асинхронная очередь вычислений": "Async Compute Queue",
  "Отрисованные": "Rendered",
  "Быстрый": "Fast",
  "Свободный": "Free",
  "Подробности сбоев видеокарты": "GPU Crash Details",
  "Память и кэш": "Memory & Cache",
  "Смещение MIP-уровня текстур": "Texture MIP Bias",
  "По умолчанию (выкл.)": "Default (off)",
  "Лимит кэша DirectStorage": "DirectStorage Cache Limit",
  "Переопределения": "Overrides",
  "Чувствительность колеса оружия": "Weapon Wheel Sensitivity",
  "Рыскание на бамперах (авиация)": "Bumper Yaw (Aircraft)",
  "Полёт без NumPad": "Flight without NumPad",
  "Совпадение раскладки геймпада": "Match Gamepad Layout",
  "Нарастание газа на клавиатуре": "Keyboard Gas Ramp"
};
const LANG_SCHEMA = {
  "fr": {
    "Качество объёмных эффектов": "Qualité des effets volumétriques",
    "Апскейлинг": "Mise à l’échelle",
    "Генерация кадров и задержка": "Génération d’images et latence",
    "Тени": "Ombres",
    "Детализация": "Détails",
    "Эффекты": "Effets",
    "Трассировка лучей": "Ray tracing",
    "Геймпад (DualSense)": "Manette (DualSense)",
    "Тени и трассировка лучей": "Ombres et ray tracing",
    "Освещение и туман": "Éclairage et brouillard",
    "Вода и отражения": "Eau et reflets",
    "Текстуры и дальность": "Textures et distance",
    "Мир, транспорт и люди": "Monde, véhicules et piétons",
    "Установлена версия": "Version installée",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon vérifiera le fichier téléchargé par SHA-256 avant l’installation.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Vos paramètres, sauvegardes et cache de shaders seront conservés.",
    "Обновить и перезапустить": "Mettre à jour et redémarrer",
    "Трансляция шейдеров…": "Traduction des shaders…",
    "Компиляция шейдеров…": "Compilation des shaders…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Ombres du soleil",
    "Локальные тени": "Ombres locales",
    "RT-тени солнца": "Ombres solaires RT",
    "RT-тени локальные": "Ombres locales RT",
    "RT-тени дальние": "Lumières lointaines RT",
    "RT-тени динамики": "Ombres dynamiques RT",
    "Качество структур RT (BVH)": "Structure ray tracing",
    "Экранные тени солнца": "Ombres solaires écran",
    "Тени карты высот": "Ombres relief monde",
    "Тени полупрозрачных": "Ombres translucides",
    "Цветные тени стекол": "Ombres teintées alpha",
    "Тени травы": "Ombres de l'herbe",
    "Длинные тени": "Ombres longues",
    "Тени частиц": "Ombres particules",
    "Мягкие тени": "Ombres douces",
    "Глобальное освещение": "Illumination globale",
    "Качество освещения": "Qualité éclairage",
    "Освещение объёма": "Éclairage volumétrique",
    "Полн. разр. объёма": "Volumétrie pleine rés.",
    "Свет через листву/ткань": "Lumière surfaces fines",
    "Рассеивание кожи (SSS)": "Diffusion sous-surf.",
    "Разрешение бликов линз": "Résolution lens flare",
    "Качество погоды/суток": "Qualité cycle jour/nuit",
    "Качество воды": "Qualité de l'eau",
    "Качество зеркал": "Qualité miroirs",
    "Освещение воды": "Éclairage de l'eau",
    "Отраж. воды: ширина": "Larg. reflets eau",
    "Отраж. воды: высота": "Haut. reflets eau",
    "SSR-отражения воды": "SSR sur l'eau",
    "Симуляция воды": "Simulation de l'eau",
    "Симуляция волн": "Simulation des vagues",
    "Тесселяция воды": "Tessellation de l'eau",
    "Сэмплы SSRO": "Échantillons SSRO",
    "Дальность травы": "Distance détails herbe",
    "Дальность детализации объектов": "Distance d’affichage",
    "Дальн. текстур: общая": "Dist. textures, toutes",
    "Дальн. текст.: выс. мат.": "Dist. tex., mat. haut",
    "Дальн. текст.: ср. мат.": "Dist. tex., mat. moy.",
    "Дальн. текст.: низ. мат.": "Dist. tex., mat. bas",
    "Дальн. текстур: здания": "Dist. textures, bât.",
    "Дальн. текстур: объекты": "Dist. textures, objets",
    "Дальн. текстур: HD": "Dist. textures, HD",
    "Дальн. текст.: отд. HD": "Dist. tex., HD isolés",
    "Дальн. текстур: LOD": "Dist. textures, loin",
    "Дальн. текстур: SLOD 1": "Dist. tex., loin 1",
    "Дальн. текстур: SLOD 2": "Dist. tex., loin 2",
    "Дальн. текстур: SLOD 3": "Dist. tex., loin 3",
    "Дальн. текстур: SLOD 4": "Dist. tex., loin 4",
    "Стриминг текстур": "Streaming textures",
    "Апгрейдов текстур/кадр": "Hausses texture/image",
    "Сдвиг MIP текстур": "Biais mip textures",
    "Сдвиг текстур декора": "Réduction textures déco",
    "Отсечение мелочей": "Seuil petits objets",
    "Резкость (доп.)": "Netteté (avancé)",
    "Качество частиц": "Qualité particules",
    "Качество деревьев": "Qualité des arbres",
    "Кол-во HD-машин": "Véhicules HD",
    "Детализация транспорта": "Biais LOD véhicules",
    "Текстуры транспорта": "Textures véhicules",
    "Модели повреждений": "Modèles de dégâts",
    "Текстуры персонажей": "Textures personnages",
    "Текстуры аксессуаров": "Textures accessoires",
    "Текстуры оружия": "Textures armes",
    "Память под волосы": "Budget VRAM cheveux",
    "Симуляция волос": "Simulation cheveux",
    "Качество меха": "Qualité fourrure",
    "Тесселяция деревьев": "Tessellation arbres",
    "Тесселяция": "Tessellation",
    "Качество POM-рельефа": "Qualité POM",
    "Качество декалей": "Qualité décalcomanies",
    "Деформация поверхностей": "Surfaces profondes",
    "Сглаживание карты": "MSAA carte",
    "VRS-затенение": "Variable-Rate Shading",
    "Очереди передачи": "Files de transfert",
    "Желаемый FPS": "IPS souhaités",
    "Пресет графики": "Préréglage graphique",
    "Отступ статистики по горизонтали (F9)": "Décalage horizontal des stats (F9)",
    "Отступ статистики по вертикали (F9)": "Décalage vertical des stats (F9)",
    "Макс. FPS": "FPS max",
    "Производительность": "Performance",
    "Сбалансированный": "Équilibré",
    "Качество": "Qualité",
    "Лаунчер": "Lanceur",
    "Статистика (F9)": "Statistiques (F9)",
    "Меню (F10)": "Menu (F10)",
    "Пиковая яркость (nit)": "Luminosité de crête (nit)",
    "Яркость картинки (nit)": "Luminosité de l'image (nit)",
    "Яркость интерфейса (nit)": "Luminosité de l'interface (nit)",
    "Свой": "Personnalisé",
    "Свой вариант (не сохранён)": "Personnalisé (non enregistré)",
    "Профиль консоли": "Profil de console",
    "Базовые пресеты": "Préréglages intégrés",
    "Мои пресеты": "Mes préréglages",
    "Сохранить": "Enregistrer",
    "Сохранить как новый…": "Enregistrer sous…",
    "Сохранить пресет": "Enregistrer le préréglage",
    "Перезаписать существующий": "Écraser l'existant",
    "Переименовать": "Renommer",
    "Переименовать пресет": "Renommer le préréglage",
    "Удалить": "Supprimer",
    "Название пресета...": "Nom du préréglage...",
    "Отмена": "Annuler",
    "Язык и оверлеи (F9 / F10)": "Langue et superpositions (F9 / F10)",
    "Язык": "Langue",
    "Статистика при старте (F9)": "Statistiques au démarrage (F9)",
    "Размер статистики (F9)": "Taille des stats (F9)",
    "Размер меню (F10)": "Taille du menu (F10)",
    "Непрозрачность меню (F10)": "Opacité du menu (F10)",
    "Непрозрачность статистики (F9)": "Opacité des stats (F9)",
    "Отступ статистики (X)": "Décalage stats (X)",
    "Отступ статистики (Y)": "Décalage stats (Y)",
    "Память": "Mémoire",
    "Бюджет стриминга": "Budget de streaming",
    "Лимит VRAM": "Limite VRAM",
    "Малая": "Mini",
    "Средняя": "Moyenne",
    "Большая": "Complète",
    "Выкл": "Désactivé",
    "Вкл": "Activé",
    "Авто": "Auto",
    "По умолч.": "Défaut",
    "Из игры": "En jeu",
    "Апскейлинг и генерация кадров": "Mise à l’échelle et génération d’images",
    "Апскейлер": "Mise à l’échelle",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Mise à l’échelle temporelle légère pour PC modestes et portables.",
    "Режим апскейлера": "Mode d’upscaling",
    "Пресет DLSS": "Préréglage DLSS",
    "Метод резкости": "Netteté",
    "Сила резкости": "Intensité de netteté",
    "Чёткость текстур": "Netteté des textures",
    "Чёткие": "Nettes",
    "Сбалансированные": "Équilibrées",
    "Мягкие": "Douces",
    "Резкость текстур": "Netteté des textures",
    "0.0 (Макс)": "0.0 (Max)",
    "Генерация кадров": "Génération d’images",
    "Генератор кадров": "Générateur d’images",
    "Угол Frame Warp": "Portée Frame Warp",
    "Нейронный рендеринг (DLSS 5)": "Rendu neuronal (DLSS 5)",
    "Разрешение нейронного рендеринга": "Résolution neuronale",
    "Проходы нейронного рендеринга": "Passes neuronales",
    "Стиль нейронного рендеринга": "Style neuronal",
    "Сила нейронного рендеринга": "Intensité neuronale",
    "Детализация нейронного рендеринга": "Détail neuronal",
    "Локальный тон": "Ton local",
    "Детализация кожи": "Détail de la peau",
    "Автомаска": "Masque auto",
    "Пресет нейронного рендеринга": "Préréglage neuronal",
    "Трассировка лучей и качество": "Ray tracing et qualité",
    "Трассировка лучей (RT Ultra)": "Ray tracing (RT Ultra)",
    "Экспериментальный RT": "RT expérimental",
    "Смешивание RR RT": "Mélange RR RT",
    "Качество текстур": "Qualité des textures",
    "Дальность прорисовки": "Distance d’affichage",
    "Плотность пешеходов": "Densité des piétons",
    "Плотность транспорта": "Densité du trafic",
    "Анизотропная фильтрация 16×": "Filtrage anisotrope 16×",
    "Тени волос": "Ombres des cheveux",
    "Сглаживание теней": "Lissage des ombres",
    "Без авто и пешеходов (F4)": "Rues vides (F4)",
    "Экран и частота кадров": "Affichage et fréquence d’images",
    "Разрешение": "Résolution",
    "По монитору": "Selon l’écran",
    "Режим отображения": "Mode d’affichage",
    "Монитор": "Écran",
    "Лимит FPS": "Limite de FPS",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Sans déchirement",
    "Плавный frame pacing": "Frame pacing fluide",
    "FPS в фоне": "FPS en arrière-plan",
    "Мышь": "Souris",
    "Прямое прицеливание мышью 1:1": "Visée souris directe 1:1",
    "Чувствительность прицеливания": "Sensibilité de visée",
    "Инверсия оси Y": "Inverser l’axe Y",
    "Курсор мыши в меню и на карте": "Curseur dans menus et carte",
    "Смена оружия колёсиком мыши": "Changement d’arme à la molette",
    "Клавиатура и мышь": "Clavier et souris",
    "Управление с клавиатуры и мыши": "Contrôles clavier et souris",
    "Совмещённый ввод (мышь + геймпад)": "Entrée mixte (souris + manette)",
    "Значки кнопок": "Icônes des boutons",
    "Дополнительные клавиши на ПК": "Touches PC supplémentaires",
    "Управление транспортом с клавиатуры": "Conduite au clavier",
    "Автоцентрирование камеры транспорта": "Recentrage caméra véhicule",
    "Режим спринта": "Mode de sprint",
    "Адаптивные курки DualSense": "Gâchettes adaptatives DualSense",
    "Вибрация курков": "Vibration des gâchettes",
    "Сопротивление курков": "Résistance des gâchettes",
    "Тактильная отдача DualSense (USB)": "Retour haptique DualSense (USB)",
    "Сила отдачи": "Intensité haptique",
    "Световая панель": "Barre lumineuse DualSense",
    "Общие": "Général",
    "Язык игры": "Langue du jeu",
    "Пропускать вступительные ролики": "Passer les intros",
    "Пропускать стартовый экран": "Passer l’écran d’accueil",
    "Камера": "Caméra",
    "Вид от первого лица": "Vue à la première personne",
    "Приобретённый контент": "Contenu possédé",
    "Издание Ultimate": "Édition Ultimate",
    "Набор Vice City": "Pack Vice City",
    "Сворачивать лаунчер при запуске": "Réduire au lancement",
    "Скрывать индикатор шейдеров": "Masquer la bannière shaders",
    "Рендеринг": "Rendu",
    "Ускорение DLSS INT8 (RTX 20/30)": "Accélération DLSS INT8 (RTX 20/30)",
    "Масштаб разрешения": "Échelle de résolution",
    "Временное сглаживание": "Anticrénelage temporel",
    "Размытие в движении": "Flou de mouvement",
    "Качество импостеров": "Qualité des imposteurs",
    "Режим Ray Reconstruction": "Mode Ray Reconstruction",
    "Пресет Ray Reconstruction": "Préréglage Ray Reconstruction",
    "Качество отражений": "Qualité des reflets",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "Position du HUD",
    "По центру": "Centré",
    "По краям": "Bords de l'écran",
    "Масштаб HUD": "Échelle du HUD",
    "Экспозиция (EV)": "Exposition (EV)",
    "Яркость сцены HDR (nit)": "Luminosité scène HDR (nit)",
    "Пиковая яркость HDR": "Luminosité max HDR",
    "Вид от первого лица": "Vue à la première personne",
    "Гамма": "Gamma",
    "Низкое": "Bas",
    "Среднее": "Moyen",
    "Высокое": "Élevé",
    "Масштаб размытия в движении": "Échelle du flou",
    "Предел размытия в движении": "Limite du flou",
    "Интервал синхронизации": "Intervalle de synchro",
    "Производительность и пайплайн": "Performances et pipeline",
    "Асинхронная очередь вычислений": "Calcul asynchrone",
    "Авто-прекомпиляция шейдеров": "Précompilation shaders auto",
    "Ожидание пайплайнов": "Attente des pipelines",
    "Режим ядер CPU": "Cœurs CPU",
    "Подробности сбоев видеокарты": "Détails crash GPU",
    "Память и кэш": "Mémoire et cache",
    "Смещение MIP-уровня текстур": "Décalage MIP textures",
    "Лимит кэша DirectStorage": "Limite cache DirectStorage",
    "Переопределения": "Remplacements",
    "Замена шейдеров": "Remplacement de shaders",
    "По умолчанию (выкл.)": "Défaut (désactivé)",
    "Качество": "Qualité",
    "Баланс": "Équilibré",
    "Производительность": "Performances",
    "Ультра-произв.": "Ultra perf.",
    "Полный экран": "Plein écran",
    "Без рамок": "Sans bordure",
    "Окно": "Fenêtré",
    "Основной": "Principal",
    "Без лимита": "Illimité",
    "Полная": "Complète",
    "-1 уровень": "-1 niveau",
    "-2 уровня": "-2 niveaux",
    "Естественный": "Naturel",
    "Стандартный": "Standard",
    "Кинематографичный": "Cinématique",
    "Чёткий": "Net",
    "Исходный": "Brut",
    "Упрощённые": "Simplifiés",
    "Парные": "Paires",
    "Лимит": "Limite",
    "Слабое": "Faible",
    "Среднее": "Moyen",
    "Сильное (PS5)": "Fort (PS5)",
    "Вибрация": "Vibration",
    "Как в Windows": "Comme Windows",
    "Русский": "Russe",
    "Пропускать заставку": "Passer l’intro",
    "Только 4K-интро": "Intro 4K seule",
    "Пропускать все": "Tout passer",
    "Не пропускать": "Ne pas passer",
    "Нажатие A": "Appui A",
    "Удержание A": "Maintenir A",
    "Клик стика": "Clic stick",
    "Удержание": "Maintenir",
    "Авто · Точность INT8": "Auto · Précision INT8",
    "Авто · Производительность": "Auto · Performances",
    "Авто (1/1)": "Auto (1/1)",
    "Отрисованные": "Rendus",
    "Быстрый": "Rapide",
    "Свободный": "Libre",
    "Куча шейдеров NVIDIA": "Tas shaders NVIDIA",
    "Сначала отсечение": "Cull First",
    "Быстрые таблицы кучи": "Tables heap rapides",
    "Пакетное копирование": "Copie par lots",
    "Зеркало видов": "Miroir de vues",
    "Переиспользование списков": "Réutilisation listes",
    "Освобождать удержанные": "Libérer retenus",
    "Макс": "Max",
    "Остановить": "Arrêter",
    "Игра": "Jeu",
    "Профиль консоли": "Profil console",
    "Изменить": "Modifier",
    "Экспериментально": "Expérimental",
    "TAAU / Выкл": "TAAU / Désactivé",
    "Стандарт": "Standard",
    "Тайловые тени": "Ombres en tuiles",
    "Все": "Tout",
    "Глубина резкости": "Profundeur de champ",
    "Виньетка": "Vignette",
    "Виньетка при прицеливании": "Vignette de visée",
    "Тёмные края экрана": "Bords sombres",
    "Марево": "Brume de chaleur",
    "Цветовой фильтр": "Filtre de couleur",
    "Цветовая температура": "Température de couleur",
    "Монитор 1": "Écran 1",
    "Монитор 2": "Écran 2",
    "Авто-настройка HDR": "HDR automatique",
    "Яркость меню HDR (nit)": "Luminosité UI HDR (nit)",
    "Тонмаппинг HDR": "Tonemapping HDR",
    "Макс. яркость HDR": "Luminosité max HDR",
    "По дисплею": "Pic de l’écran",
    "Клавиатура": "Clavier",
    "Прозрачность меню (F10)": "Opacité du menu (F10)",
    "Прозрачность статистики (F9)": "Opacité des stats (F9)",
    "Бюджет видеокарты": "Budget GPU",
    "Кэш текстур": "Cache textures (kept_textures)",
    "Приоритет VRAM": "Priorité VRAM",
    "Половинное разрешение интерфейса": "UI demi-résolution (ui_half)",
    "Потоки компиляции": "Threads de compilation",
    "+ Добавить папку": "+ Ajouter un dossier",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Vérifiez dans « Journaux » quels mods ne se sont pas chargés.",
    "Всё готово к игре": "Tout est prêt pour jouer",
    "Выберите папку": "Choisir un dossier",
    "Высокая нагрузка на видеопамять": "Utilisation élevée de la VRAM",
    "ГБ": "Go",
    "ГБ VRAM": "Go VRAM",
    "ГБ VRAM рекомендуется": "Go VRAM recommandé :",
    "Готово": "Prêt",
    "Графика": "Graphismes",
    "Для": "Pour",
    "Добавить мод": "Ajouter un mod",
    "Добавить файл...": "Ajouter un fichier...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "N’ajoutez que des mods de confiance. Copiez les fichiers .dll ou .asi directement dans le dossier mods.",
    "Дополнительная папка модов": "Dossier de mods supplémentaire",
    "Доступна версия": "Mise à jour disponible :",
    "Доступна новая версия": "Nouvelle version disponible",
    "Доступно обновление": "Mise à jour disponible",
    "Журналы": "Journaux",
    "Закрыть": "Fermer",
    "Изменения вступят в силу при следующем запуске игры.": "Les modifications prendront effet au prochain lancement.",
    "Импорт из другой установки": "Importer depuis une autre installation",
    "К последним": "Aller à la fin",
    "Компоненты": "Composants",
    "Моды выключены": "Mods désactivés",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Ajoutez des dossiers contenant des DLL : les correspondances SHA-256 seront liées automatiquement.",
    "Назначения клавиш и кнопок мыши": "Raccourcis clavier et souris",
    "Нативные моды": "Mods natifs",
    "Нативные моды не найдены.": "Aucun mod natif trouvé.",
    "Не проверено": "Non préparé",
    "Не удалось загрузить": "Échec du chargement",
    "Не удалось проверить": "Échec de la vérification",
    "Необязательно. Моды из этой папки загружаются первыми.": "Optionnel. Les mods de ce dossier sont chargés en premier.",
    "Нет": "Manquant :",
    "ОЗУ": "RAM",
    "ОС": "OS",
    "Обзор": "Parcourir",
    "Обновления Tachyon": "Mises à jour Tachyon",
    "Открыть папку кэша шейдеров": "Ouvrir le dossier du cache",
    "Открыть папку модов": "Ouvrir le dossier mods",
    "Ошибка обновления": "Erreur de mise à jour",
    "Ошибка установки": "Erreur d’installation",
    "Папка игры": "Dossier du jeu",
    "Папка кэша шейдеров": "Dossier du cache shaders",
    "Папки с компонентами": "Dossiers locaux des composants",
    "Перепроверить всё": "Tout revérifier",
    "Подготовка…": "Préparation…",
    "Показать": "Afficher",
    "Последнее сохранение:": "Dernière sauvegarde :",
    "Потоков": "Threads",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "La précompilation des shaders réduit les saccades dans les nouvelles zones.",
    "Применить": "Appliquer",
    "Применить рекомендуемый": "Appliquer recommandé",
    "Проверено": "Vérifié",
    "Проверить": "Vérifier",
    "Проверить обновления": "Vérifier les mises à jour",
    "Проверка обновлений…": "Recherche de mises à jour…",
    "Проверка…": "Vérification…",
    "Профиль под видеокарту": "Vérification du préréglage VRAM",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "Le dépôt de mise à jour n’est pas encore configuré.",
    "Свернуть": "Réduire",
    "Свой файл bindings.ini (необязательно)": "bindings.ini personnalisé (optionnel)",
    "Скачать": "Télécharger",
    "Слотов сохранения:": "Emplacements :",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Une sauvegarde sera d’abord créée. Choisissez un autre dossier.",
    "Создать копию": "Créer une sauvegarde",
    "Состояние": "État",
    "Сохранения и данные": "Sauvegardes et données",
    "Текущая версия": "Version actuelle",
    "Требуется настройка": "Configuration requise",
    "Укажите update_repo = owner/repo в launcher.ini": "Définissez update_repo = owner/repo dans launcher.ini",
    "Указать папку": "Choisir un dossier",
    "Установлена актуальная версия": "À jour",
    "ЦП": "CPU",
    "Что нового в": "Nouveautés dans",
    "Шейдеры": "Shaders",
    "Ядро Tachyon": "Noyau Tachyon",
    "подходит для": "adapté pour",
    "текущая": "actuelle",
    "укажите update_repo в launcher.ini для GitHub": "définir update_repo dans launcher.ini",
  },
  "de": {
    "Качество объёмных эффектов": "Qualität der Volumeneffekte",
    "Апскейлинг": "Upscaling",
    "Генерация кадров и задержка": "Frame-Generierung & Latenz",
    "Тени": "Schatten",
    "Детализация": "Details",
    "Эффекты": "Effekte",
    "Трассировка лучей": "Raytracing",
    "Геймпад (DualSense)": "Controller (DualSense)",
    "Тени и трассировка лучей": "Schatten & Raytracing",
    "Освещение и туман": "Beleuchtung & Nebel",
    "Вода и отражения": "Wasser & Reflexionen",
    "Текстуры и дальность": "Texturen & Sichtweite",
    "Мир, транспорт и люди": "Welt, Fahrzeuge & Passanten",
    "Установлена версия": "Installierte Version",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon prüft die heruntergeladene Datei vor der Installation per SHA-256.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Einstellungen, Spielstände und Shader-Cache bleiben erhalten.",
    "Обновить и перезапустить": "Aktualisieren & neu starten",
    "Трансляция шейдеров…": "Shader werden übersetzt…",
    "Компиляция шейдеров…": "Shader werden kompiliert…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Sonnenschatten",
    "Локальные тени": "Lokale Schatten",
    "RT-тени солнца": "RT-Sonnenschatten",
    "RT-тени локальные": "RT-Lokalschatten",
    "RT-тени дальние": "RT-Fernlichter",
    "RT-тени динамики": "RT-Dynamikschatten",
    "Качество структур RT (BVH)": "Raytracing-Struktur",
    "Экранные тени солнца": "Sonnen-SS-Schatten",
    "Тени карты высот": "Höhenkarten-Schatten",
    "Тени полупрозрачных": "Alpha-Schattenqualität",
    "Цветные тени стекол": "Gefärbte Alpha-Schatten",
    "Тени травы": "Grasschatten",
    "Длинные тени": "Lange Schatten",
    "Тени частиц": "Partikelschatten",
    "Мягкие тени": "Weiche Schatten",
    "Глобальное освещение": "Globale Beleuchtung",
    "Качество освещения": "Beleuchtungsqualität",
    "Освещение объёма": "Volumen-Beleuchtung",
    "Полн. разр. объёма": "Volumen volle Auflös.",
    "Свет через листву/ткань": "Lichtdurchlässigkeit",
    "Рассеивание кожи (SSS)": "Subsurface Scattering",
    "Разрешение бликов линз": "Lens-Flare-Auflösung",
    "Качество погоды/суток": "Tageszeit-Qualität",
    "Качество воды": "Wasserqualität",
    "Качество зеркал": "Spiegelqualität",
    "Освещение воды": "Wasser-Beleuchtung",
    "Отраж. воды: ширина": "Wasserreflexion Breite",
    "Отраж. воды: высота": "Wasserreflexion Höhe",
    "SSR-отражения воды": "Wasser-SSR",
    "Симуляция воды": "Wassersimulation",
    "Симуляция волн": "Wasserwellen-Sim.",
    "Тесселяция воды": "Wasser-Tessellation",
    "Сэмплы SSRO": "SSRO-Samples",
    "Дальность травы": "Gras-Detaildistanz",
    "Дальность детализации объектов": "Sichtweite",
    "Дальн. текстур: общая": "Texturdistanz, alle",
    "Дальн. текст.: выс. мат.": "Texturdistanz, hoch Mat.",
    "Дальн. текст.: ср. мат.": "Texturdistanz, mittl. Mat.",
    "Дальн. текст.: низ. мат.": "Texturdistanz, niedr. Mat.",
    "Дальн. текстур: здания": "Texturdistanz, Gebäude",
    "Дальн. текстур: объекты": "Texturdistanz, Objekte",
    "Дальн. текстур: HD": "Texturdistanz, HD",
    "Дальн. текст.: отд. HD": "Texturdistanz, Solo-HD",
    "Дальн. текстур: LOD": "Texturdistanz, fern",
    "Дальн. текстур: SLOD 1": "Texturdistanz, fern 1",
    "Дальн. текстур: SLOD 2": "Texturdistanz, fern 2",
    "Дальн. текстур: SLOD 3": "Texturdistanz, fern 3",
    "Дальн. текстур: SLOD 4": "Texturdistanz, fern 4",
    "Стриминг текстур": "Textur-Streaming",
    "Апгрейдов текстур/кадр": "Textur-Upgrades/Frame",
    "Сдвиг MIP текстур": "Textur-Mip-Bias",
    "Сдвиг текстур декора": "Dekor-Textur-Stufe",
    "Отсечение мелочей": "Kleinteil-Culling",
    "Резкость (доп.)": "Schärfe (Erweitert)",
    "Качество частиц": "Partikelqualität",
    "Качество деревьев": "Baumqualität",
    "Кол-во HD-машин": "HD-Fahrzeuge",
    "Детализация транспорта": "Fahrzeug-LOD-Bias",
    "Текстуры транспорта": "Fahrzeug-Texturen",
    "Модели повреждений": "Schadensmodelle",
    "Текстуры персонажей": "Personen-Texturen",
    "Текстуры аксессуаров": "Accessoire-Texturen",
    "Текстуры оружия": "Waffen-Texturen",
    "Память под волосы": "Haar-Speicherbudget",
    "Симуляция волос": "Haarsimulation",
    "Качество меха": "Fellqualität",
    "Тесселяция деревьев": "Baum-Tessellation",
    "Тесселяция": "Tessellation",
    "Качество POM-рельефа": "POM-Qualität",
    "Качество декалей": "Decal-Qualität",
    "Деформация поверхностей": "Tiefe Oberflächen",
    "Сглаживание карты": "Karten-MSAA",
    "VRS-затенение": "Variable-Rate Shading",
    "Очереди передачи": "Transfer-Queues",
    "Желаемый FPS": "Ziel-Bildrate",
    "Пресет графики": "Grafik-Preset",
    "Отступ статистики по горизонтали (F9)": "Statistik-Versatz horizontal (F9)",
    "Отступ статистики по вертикали (F9)": "Statistik-Versatz vertikal (F9)",
    "Макс. FPS": "Max. FPS",
    "Производительность": "Leistung",
    "Сбалансированный": "Ausgewogen",
    "Качество": "Qualität",
    "Лаунчер": "Launcher",
    "Статистика (F9)": "Statistik (F9)",
    "Меню (F10)": "Menü (F10)",
    "Пиковая яркость (nit)": "Spitzenhelligkeit (nit)",
    "Яркость картинки (nit)": "Bildhelligkeit (nit)",
    "Яркость интерфейса (nit)": "UI-Helligkeit (nit)",
    "Свой": "Benutzerdefiniert",
    "Свой вариант (не сохранён)": "Benutzerdefiniert (ungespeichert)",
    "Профиль консоли": "Konsolenprofil",
    "Базовые пресеты": "Integrierte Voreinstellungen",
    "Мои пресеты": "Eigene Voreinstellungen",
    "Сохранить": "Speichern",
    "Сохранить как новый…": "Als neu speichern…",
    "Сохранить пресет": "Voreinstellung speichern",
    "Перезаписать существующий": "Vorhandene überschreiben",
    "Переименовать": "Umbenennen",
    "Переименовать пресет": "Voreinstellung umbenennen",
    "Удалить": "Löschen",
    "Название пресета...": "Name der Voreinstellung...",
    "Отмена": "Abbrechen",
    "Язык и оверлеи (F9 / F10)": "Sprache & Overlays (F9 / F10)",
    "Язык": "Sprache",
    "Статистика при старте (F9)": "Statistik beim Start (F9)",
    "Размер статистики (F9)": "Statistik-Größe (F9)",
    "Размер меню (F10)": "Menü-Größe (F10)",
    "Непрозрачность меню (F10)": "Menü-Deckkraft (F10)",
    "Непрозрачность статистики (F9)": "Statistik-Deckkraft (F9)",
    "Отступ статистики (X)": "Statistik-Versatz (X)",
    "Отступ статистики (Y)": "Statistik-Versatz (Y)",
    "Память": "Speicher",
    "Бюджет стриминга": "Streaming-Budget",
    "Лимит VRAM": "VRAM-Limit",
    "Малая": "Mini",
    "Средняя": "Mittel",
    "Большая": "Voll",
    "Выкл": "Aus",
    "Вкл": "Ein",
    "Авто": "Auto",
    "По умолч.": "Standard",
    "Из игры": "Im Spiel",
    "Апскейлинг и генерация кадров": "Upscaling & Frame Generation",
    "Апскейлер": "Upscaler",
    "Режим апскейлера": "Upscaler-Modus",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Leichter temporaler Upscaler für schwächere PCs und Handhelds.",
    "Пресет DLSS": "DLSS-Voreinstellung",
    "Метод резкости": "Schärfemethode",
    "Сила резкости": "Schärfe",
    "Чёткость текстур": "Texturschärfe",
    "Чёткие": "Scharf",
    "Сбалансированные": "Ausgewogen",
    "Мягкие": "Weich",
    "Резкость текстур": "Texturschärfe",
    "0.0 (Макс)": "0.0 (Max)",
    "Генерация кадров": "Frame Generation",
    "Генератор кадров": "Frame-Generator",
    "Угол Frame Warp": "Frame-Warp-Reichweite",
    "Нейронный рендеринг (DLSS 5)": "Neural Rendering (DLSS 5)",
    "Разрешение нейронного рендеринга": "Neural-Rendering-Auflösung",
    "Проходы нейронного рендеринга": "Neural-Rendering-Durchgänge",
    "Стиль нейронного рендеринга": "Neural-Rendering-Stil",
    "Сила нейронного рендеринга": "Neural-Rendering-Stärke",
    "Детализация нейронного рендеринга": "Neural-Rendering-Details",
    "Локальный тон": "Lokaler Ton",
    "Детализация кожи": "Hautdetails",
    "Автомаска": "Auto-Maske",
    "Пресет нейронного рендеринга": "Neural-Rendering-Profil",
    "Трассировка лучей и качество": "Raytracing & Qualität",
    "Трассировка лучей (RT Ultra)": "Raytracing (RT Ultra)",
    "Экспериментальный RT": "Experimentelles RT",
    "Смешивание RR RT": "RR-RT-Mischung",
    "Качество текстур": "Texturqualität",
    "Дальность прорисовки": "Sichtweite",
    "Плотность пешеходов": "Fußgängerdichte",
    "Плотность транспорта": "Verkehrsdichte",
    "Анизотропная фильтрация 16×": "Anisotrope Filterung 16×",
    "Тени волос": "Haarschatten",
    "Сглаживание теней": "Schattenglättung",
    "Без авто и пешеходов (F4)": "Leere Straßen (F4)",
    "Экран и частота кадров": "Anzeige & Bildrate",
    "Разрешение": "Auflösung",
    "По монитору": "Wie Monitor",
    "Режим отображения": "Anzeigemodus",
    "Монитор": "Monitor",
    "Лимит FPS": "FPS-Limit",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Kein Tearing",
    "Плавный frame pacing": "Gleichmäßiges Frame-Pacing",
    "FPS в фоне": "Hintergrund-FPS",
    "Мышь": "Maus",
    "Прямое прицеливание мышью 1:1": "Direktes 1:1-Mauszielen",
    "Чувствительность прицеливания": "Zielempfindlichkeit",
    "Инверсия оси Y": "Y-Achse invertieren",
    "Курсор мыши в меню и на карте": "Mauszeiger in Menüs & Karte",
    "Смена оружия колёсиком мыши": "Waffenwechsel per Mausrad",
    "Клавиатура и мышь": "Tastatur & Maus",
    "Управление с клавиатуры и мыши": "Tastatur- & Maussteuerung",
    "Совмещённый ввод (мышь + геймпад)": "Kombinierte Eingabe (Maus + Pad)",
    "Значки кнопок": "Tastensymbole",
    "Дополнительные клавиши на ПК": "Zusätzliche PC-Tasten",
    "Управление транспортом с клавиатуры": "Fahrzeugsteuerung per Tastatur",
    "Автоцентрирование камеры транспорта": "Fahrzeugkamera zentrieren",
    "Режим спринта": "Sprint-Modus",
    "Адаптивные курки DualSense": "DualSense Adaptive Trigger",
    "Вибрация курков": "Trigger-Vibration",
    "Сопротивление курков": "Trigger-Widerstand",
    "Тактильная отдача DualSense (USB)": "DualSense-Haptik (USB)",
    "Сила отдачи": "Haptik-Stärke",
    "Световая панель": "DualSense-Leuchtstreifen",
    "Общие": "Allgemein",
    "Язык игры": "Spielsprache",
    "Пропускать вступительные ролики": "Intro-Videos überspringen",
    "Пропускать стартовый экран": "Startbildschirm überspringen",
    "Камера": "Kamera",
    "Вид от первого лица": "Ego-Perspektive",
    "Приобретённый контент": "Besessene Inhalte",
    "Издание Ultimate": "Ultimate Edition",
    "Набор Vice City": "Vice City Paket",
    "Сворачивать лаунчер при запуске": "Launcher beim Start minimieren",
    "Скрывать индикатор шейдеров": "Shader-Anzeige ausblenden",
    "Рендеринг": "Rendering",
    "Ускорение DLSS INT8 (RTX 20/30)": "DLSS INT8-Beschleunigung (RTX 20/30)",
    "Масштаб разрешения": "Auflösungsskalierung",
    "Временное сглаживание": "Temporales Anti-Aliasing",
    "Размытие в движении": "Bewegungsunschärfe",
    "Качество импостеров": "Impostor-Qualität",
    "Режим Ray Reconstruction": "Ray-Reconstruction-Modus",
    "Пресет Ray Reconstruction": "Ray-Reconstruction-Preset",
    "Качество отражений": "Reflexionsqualität",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "HUD-Position",
    "По центру": "Zentriert",
    "По краям": "Bildschirmränder",
    "Масштаб HUD": "HUD-Skalierung",
    "Экспозиция (EV)": "Belichtung (EV)",
    "Яркость сцены HDR (nit)": "HDR-Szenenhelligkeit (nit)",
    "Пиковая яркость HDR": "HDR-Spitzenhelligkeit",
    "Вид от первого лица": "Ego-Perspektive",
    "Гамма": "Gamma",
    "Низкое": "Niedrig",
    "Среднее": "Mittel",
    "Высокое": "Hoch",
    "Масштаб размытия в движении": "Bewegungsunschärfe-Skala",
    "Предел размытия в движении": "Bewegungsunschärfe-Limit",
    "Интервал синхронизации": "Sync-Intervall",
    "Производительность и пайплайн": "Leistung & Pipeline",
    "Асинхронная очередь вычислений": "Asynchrone Compute-Queue",
    "Авто-прекомпиляция шейдеров": "Shader automatisch vorkompilieren",
    "Ожидание пайплайнов": "Pipeline-Wartezeit",
    "Режим ядер CPU": "CPU-Kernmodus",
    "Подробности сбоев видеокарты": "GPU-Absturzdetails",
    "Память и кэш": "Speicher & Cache",
    "Смещение MIP-уровня текстур": "Textur-MIP-Bias",
    "Лимит кэша DirectStorage": "DirectStorage-Cache-Limit",
    "Переопределения": "Überschreibungen",
    "Замена шейдеров": "Shader-Ersetzung",
    "По умолчанию (выкл.)": "Standard (Aus)",
    "Качество": "Qualität",
    "Баланс": "Ausgewogen",
    "Производительность": "Leistung",
    "Ультра-произв.": "Ultra-Leistung",
    "Полный экран": "Vollbild",
    "Без рамок": "Rahmenlos",
    "Окно": "Fenster",
    "Основной": "Primär",
    "Без лимита": "Unbegrenzt",
    "Полная": "Voll",
    "-1 уровень": "-1 Stufe",
    "-2 уровня": "-2 Stufen",
    "Естественный": "Natürlich",
    "Стандартный": "Standard",
    "Кинематографичный": "Kino",
    "Чёткий": "Scharf",
    "Исходный": "Roh",
    "Упрощённые": "Reduziert",
    "Парные": "Paare",
    "Лимит": "Limit",
    "Слабое": "Schwach",
    "Среднее": "Mittel",
    "Сильное (PS5)": "Stark (PS5)",
    "Вибрация": "Vibration",
    "Как в Windows": "Wie Windows",
    "Русский": "Russisch",
    "Пропускать заставку": "Intro überspringen",
    "Только 4K-интро": "Nur 4K-Intro",
    "Пропускать все": "Alle überspringen",
    "Не пропускать": "Nicht überspringen",
    "Нажатие A": "A tippen",
    "Удержание A": "A halten",
    "Клик стика": "Stick-Klick",
    "Удержание": "Halten",
    "Авто · Точность INT8": "Auto · INT8-Präzision",
    "Авто · Производительность": "Auto · Leistung",
    "Авто (1/1)": "Auto (1/1)",
    "Отрисованные": "Gerendert",
    "Быстрый": "Schnell",
    "Свободный": "Frei",
    "Куча шейдеров NVIDIA": "NVIDIA-Shader-Heap",
    "Сначала отсечение": "Zuerst verwerfen (Cull First)",
    "Быстрые таблицы кучи": "Schnelle Heap-Tabellen",
    "Пакетное копирование": "Stapelkopie",
    "Зеркало видов": "Ansichtsspiegel",
    "Переиспользование списков": "Listen-Wiederverwendung",
    "Освобождать удержанные": "Gehaltene freigeben",
    "Макс": "Max",
    "Остановить": "Stoppen",
    "Игра": "Spiel",
    "Профиль консоли": "Konsolenprofil",
    "Изменить": "Ändern",
    "Экспериментально": "Experimentell",
    "TAAU / Выкл": "TAAU / Aus",
    "Стандарт": "Standard",
    "Тайловые тени": "Gekachelte Schatten",
    "Все": "Alle",
    "Глубина резкости": "Tiefenschärfe",
    "Виньетка": "Vignette",
    "Виньетка при прицеливании": "Ziel-Vignette",
    "Тёмные края экрана": "Dunkle Bildschirmränder",
    "Марево": "Hitzeflimmern",
    "Цветовой фильтр": "Farbfilter",
    "Цветовая температура": "Farbtemperatur",
    "Монитор 1": "Monitor 1",
    "Монитор 2": "Monitor 2",
    "Авто-настройка HDR": "Auto-HDR",
    "Яркость меню HDR (nit)": "HDR-UI-Helligkeit (nit)",
    "Тонмаппинг HDR": "HDR-Tonemapping",
    "Макс. яркость HDR": "HDR-Spitzenhelligkeit",
    "По дисплею": "Display-Maximum",
    "Клавиатура": "Tastatur",
    "Прозрачность меню (F10)": "Menü-Deckkraft (F10)",
    "Прозрачность статистики (F9)": "Statistik-Deckkraft (F9)",
    "Бюджет видеокарты": "GPU-Speicherbudget",
    "Кэш текстур": "Textur-Cache (kept_textures)",
    "Приоритет VRAM": "VRAM-Priorität",
    "Половинное разрешение интерфейса": "Halbe UI-Auflösung (ui_half)",
    "Потоки компиляции": "Compiler-Threads",
    "+ Добавить папку": "+ Ordner hinzufügen",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Prüfen Sie unter „Protokolle“, welche Mods nicht geladen wurden.",
    "Всё готово к игре": "Alles spielbereit",
    "Выберите папку": "Ordner wählen",
    "Высокая нагрузка на видеопамять": "Hohe VRAM-Auslastung",
    "ГБ": "GB",
    "ГБ VRAM": "GB VRAM",
    "ГБ VRAM рекомендуется": "GB VRAM empfohlen:",
    "Готово": "Bereit",
    "Графика": "Grafik",
    "Для": "Für",
    "Добавить мод": "Mod hinzufügen",
    "Добавить файл...": "Datei hinzufügen...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "Fügen Sie nur vertrauenswürdige Mods hinzu. Kopieren Sie .dll- oder .asi-Dateien direkt in den Mods-Ordner.",
    "Дополнительная папка модов": "Zusätzlicher Mods-Ordner",
    "Доступна версия": "Update verfügbar:",
    "Доступна новая версия": "Neue Version verfügbar",
    "Доступно обновление": "Update verfügbar",
    "Журналы": "Protokolle",
    "Закрыть": "Schließen",
    "Изменения вступят в силу при следующем запуске игры.": "Änderungen werden beim nächsten Spielstart wirksam.",
    "Импорт из другой установки": "Aus anderer Installation importieren",
    "К последним": "Zum Ende",
    "Компоненты": "Komponenten",
    "Моды выключены": "Mods deaktiviert",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Ordner mit vorhandenen DLLs hinzufügen — SHA-256-Treffer werden automatisch per Hardlink verknüpft.",
    "Назначения клавиш и кнопок мыши": "Tastatur- & Mausbelegung",
    "Нативные моды": "Native Mods",
    "Нативные моды не найдены.": "Keine nativen Mods gefunden.",
    "Не проверено": "Nicht vorbereitet",
    "Не удалось загрузить": "Laden fehlgeschlagen",
    "Не удалось проверить": "Prüfung fehlgeschlagen",
    "Необязательно. Моды из этой папки загружаются первыми.": "Optional. Mods aus diesem Ordner werden zuerst geladen.",
    "Нет": "Fehlt:",
    "ОЗУ": "RAM",
    "ОС": "OS",
    "Обзор": "Durchsuchen",
    "Обновления Tachyon": "Tachyon-Updates",
    "Открыть папку кэша шейдеров": "Shader-Cache-Ordner öffnen",
    "Открыть папку модов": "Mods-Ordner öffnen",
    "Ошибка обновления": "Update-Fehler",
    "Ошибка установки": "Installationsfehler",
    "Папка игры": "Spielordner",
    "Папка кэша шейдеров": "Shader-Cache-Ordner",
    "Папки с компонентами": "Lokale Komponenten-Ordner",
    "Перепроверить всё": "Alles neu prüfen",
    "Подготовка…": "Vorbereitung…",
    "Показать": "Anzeigen",
    "Последнее сохранение:": "Letzter Spielstand:",
    "Потоков": "Threads",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "Vorab-Kompilierung der Shader reduziert Ruckler in neuen Bereichen.",
    "Применить": "Anwenden",
    "Применить рекомендуемый": "Empfehlung anwenden",
    "Проверено": "Geprüft",
    "Проверить": "Prüfen",
    "Проверить обновления": "Auf Updates prüfen",
    "Проверка обновлений…": "Suche nach Updates…",
    "Проверка…": "Prüfung…",
    "Профиль под видеокарту": "VRAM-Preset-Prüfung",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "Update-Repository ist noch nicht konfiguriert (update_repo in launcher.ini).",
    "Свернуть": "Minimieren",
    "Свой файл bindings.ini (необязательно)": "Eigene bindings.ini (optional)",
    "Скачать": "Herunterladen",
    "Слотов сохранения:": "Speicherplätze:",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Zuerst wird ein Backup der aktuellen Spielstände erstellt. Wählen Sie einen anderen Ordner.",
    "Создать копию": "Backup erstellen",
    "Состояние": "Status",
    "Сохранения и данные": "Spielstände & Daten",
    "Текущая версия": "Aktuelle Version",
    "Требуется настройка": "Einrichtung nötig",
    "Укажите update_repo = owner/repo в launcher.ini": "Setzen Sie update_repo = owner/repo in launcher.ini",
    "Указать папку": "Ordner wählen",
    "Установлена актуальная версия": "Aktuell",
    "ЦП": "CPU",
    "Что нового в": "Neu in",
    "Шейдеры": "Shader",
    "Ядро Tachyon": "Tachyon-Kern",
    "подходит для": "passend für",
    "текущая": "aktuell",
    "укажите update_repo в launcher.ini для GitHub": "update_repo in launcher.ini für GitHub setzen",
  },
  "es": {
    "Качество объёмных эффектов": "Calidad de efectos volumétricos",
    "Апскейлинг": "Reescalado",
    "Генерация кадров и задержка": "Generación de fotogramas y latencia",
    "Тени": "Sombras",
    "Детализация": "Detalle",
    "Эффекты": "Efectos",
    "Трассировка лучей": "Trazado de rayos",
    "Геймпад (DualSense)": "Mando (DualSense)",
    "Тени и трассировка лучей": "Sombras y trazado de rayos",
    "Освещение и туман": "Iluminación y niebla",
    "Вода и отражения": "Agua y reflejos",
    "Текстуры и дальность": "Texturas y distancia",
    "Мир, транспорт и люди": "Mundo, vehículos y peatones",
    "Установлена версия": "Versión instalada",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon verificará el archivo descargado con SHA-256 antes de instalar.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Tus ajustes, partidas y caché de shaders se conservarán.",
    "Обновить и перезапустить": "Actualizar y reiniciar",
    "Трансляция шейдеров…": "Traduciendo shaders…",
    "Компиляция шейдеров…": "Compilando shaders…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Calidad de sombras del sol",
    "Локальные тени": "Calidad de sombras locales",
    "RT-тени солнца": "Sombras del sol con trazado",
    "RT-тени локальные": "Sombras locales con trazado",
    "RT-тени дальние": "Luces lejanas con trazado",
    "RT-тени динамики": "Sombras móviles con trazado",
    "Качество структур RT (BVH)": "Calidad de estructuras de trazado",
    "Экранные тени солнца": "Sombras del sol en pantalla",
    "Тени карты высот": "Sombras del mapa de alturas",
    "Тени полупрозрачных": "Sombras de transparencias",
    "Цветные тени стекол": "Sombras teñidas de transparencias",
    "Тени травы": "Sombras de hierba",
    "Длинные тени": "Sombras largas",
    "Тени частиц": "Sombras de partículas",
    "Мягкие тени": "Sombras suaves",
    "Глобальное освещение": "Calidad de iluminación global",
    "Качество освещения": "Calidad de iluminación",
    "Освещение объёма": "Calidad de luz volumétrica",
    "Полн. разр. объёма": "Volumétricos a resolución completa",
    "Свет через листву/ткань": "Luz a través de superficies finas",
    "Рассеивание кожи (SSS)": "Dispersión subsuperficial",
    "Разрешение бликов линз": "Reducción de destellos de lente",
    "Качество погоды/суток": "Calidad de la hora del día",
    "Качество воды": "Calidad del agua",
    "Качество зеркал": "Calidad de espejos",
    "Освещение воды": "Calidad de luz del agua",
    "Отраж. воды: ширина": "Ancho del reflejo del agua",
    "Отраж. воды: высота": "Alto del reflejo del agua",
    "SSR-отражения воды": "Reflejos de pantalla en el agua",
    "Симуляция воды": "Calidad de simulación del agua",
    "Симуляция волн": "Simulación de olas",
    "Тесселяция воды": "Teselado del agua",
    "Сэмплы SSRO": "Muestras en pantalla",
    "Дальность травы": "Distancia de detalle de hierba",
    "Дальность детализации объектов": "Distancia de visión",
    "Дальн. текстур: общая": "Distancia de texturas, todas",
    "Дальн. текст.: выс. мат.": "Distancia de texturas, mat. alto",
    "Дальн. текст.: ср. мат.": "Distancia de texturas, mat. medio",
    "Дальн. текст.: низ. мат.": "Distancia de texturas, mat. bajo",
    "Дальн. текстур: здания": "Distancia de texturas, edificios",
    "Дальн. текстур: объекты": "Distancia de texturas, objetos",
    "Дальн. текстур: HD": "Distancia de texturas, modelos HD",
    "Дальн. текст.: отд. HD": "Distancia de texturas, HD sueltos",
    "Дальн. текстур: LOD": "Distancia de texturas, lejanos",
    "Дальн. текстур: SLOD 1": "Distancia de texturas, lejos 1",
    "Дальн. текстур: SLOD 2": "Distancia de texturas, lejos 2",
    "Дальн. текстур: SLOD 3": "Distancia de texturas, lejos 3",
    "Дальн. текстур: SLOD 4": "Distancia de texturas, lejos 4",
    "Стриминг текстур": "Calidad del streaming de texturas",
    "Апгрейдов текстур/кадр": "Mejoras de textura por fotograma",
    "Сдвиг MIP текстур": "Sesgo de nivel de textura",
    "Сдвиг текстур декора": "Reducción de texturas de decoración",
    "Отсечение мелочей": "Descarte de objetos pequeños",
    "Резкость (доп.)": "Fuerza de nitidez (avanz.)",
    "Качество частиц": "Calidad de partículas",
    "Качество деревьев": "Calidad de árboles",
    "Кол-во HD-машин": "Vehículos en alto detalle",
    "Детализация транспорта": "Sesgo de detalle de vehículos",
    "Текстуры транспорта": "Límite de textura de vehículos",
    "Модели повреждений": "Modelos de daños",
    "Текстуры персонажей": "Límite de textura de personas",
    "Текстуры аксессуаров": "Límite de textura de accesorios",
    "Текстуры оружия": "Límite de textura de armas",
    "Память под волосы": "Memoria para el pelo",
    "Симуляция волос": "Calidad de simulación del pelo",
    "Качество меха": "Calidad del pelaje",
    "Тесселяция деревьев": "Teselado de árboles",
    "Тесселяция": "Teselado",
    "Качество POM-рельефа": "Calidad de oclusión por paralaje",
    "Качество декалей": "Calidad de calcomanías",
    "Деформация поверхностей": "Calidad de superficies profundas",
    "Сглаживание карты": "Multimuestreo del mapa",
    "VRS-затенение": "Sombreado de tasa variable",
    "Очереди передачи": "Colas de transferencia",
    "Желаемый FPS": "Tasa de fotogramas deseada",
    "Пресет графики": "Preajuste de calidad gráfica",
    "Отступ статистики по горизонтали (F9)": "Desplazamiento horizontal de estadísticas (F9)",
    "Отступ статистики по вертикали (F9)": "Desplazamiento vertical de estadísticas (F9)",
    "Макс. FPS": "FPS máx.",
    "Производительность": "Rendimiento",
    "Сбалансированный": "Equilibrado",
    "Лаунчер": "Lanzador",
    "Статистика (F9)": "Estadísticas (F9)",
    "Меню (F10)": "Menú (F10)",
    "Пиковая яркость (nit)": "Brillo máximo (nit)",
    "Яркость картинки (nit)": "Brillo de imagen (nit)",
    "Яркость интерфейса (nit)": "Brillo de interfaz (nit)",
    "Качество": "Calidad",
    "Свой": "Personalizado",
    "Свой вариант (не сохранён)": "Personalizado (sin guardar)",
    "Профиль консоли": "Perfil de consola",
    "Базовые пресеты": "Preajustes integrados",
    "Мои пресеты": "Mis preajustes",
    "Сохранить": "Guardar",
    "Сохранить как новый…": "Guardar como nuevo…",
    "Сохранить пресет": "Guardar preajuste",
    "Перезаписать существующий": "Sobrescribir existente",
    "Переименовать": "Renombrar",
    "Переименовать пресет": "Renombrar preajuste",
    "Удалить": "Eliminar",
    "Название пресета...": "Nombre del preajuste...",
    "Отмена": "Cancelar",
    "Язык и оверлеи (F9 / F10)": "Idioma y superposiciones (F9 / F10)",
    "Язык": "Idioma",
    "Статистика при старте (F9)": "Estadísticas al inicio (F9)",
    "Размер статистики (F9)": "Tamaño de estadísticas (F9)",
    "Размер меню (F10)": "Tamaño del menú (F10)",
    "Непрозрачность меню (F10)": "Opacidad del menú (F10)",
    "Непрозрачность статистики (F9)": "Opacidad de estadísticas (F9)",
    "Отступ статистики (X)": "Desplazamiento (X)",
    "Отступ статистики (Y)": "Desplazamiento (Y)",
    "Память": "Memoria",
    "Бюджет стриминга": "Presupuesto de streaming",
    "Лимит VRAM": "Límite de VRAM",
    "Малая": "Mini",
    "Средняя": "Media",
    "Большая": "Completa",
    "Выкл": "Desactivado",
    "Вкл": "Activado",
    "Авто": "Auto",
    "По умолч.": "Predet.",
    "Из игры": "Del juego",
    "Апскейлинг и генерация кадров": "Escalado y generación de fotogramas",
    "Апскейлер": "Escalador",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Escalador temporal ligero para PC de gama baja y portátiles.",
    "Режим апскейлера": "Modo de escalado",
    "Пресет DLSS": "Preajuste DLSS",
    "Метод резкости": "Método de nitidez",
    "Сила резкости": "Nitidez",
    "Чёткость текстур": "Nitidez de texturas",
    "Чёткие": "Nítidas",
    "Сбалансированные": "Equilibradas",
    "Мягкие": "Suaves",
    "Резкость текстур": "Nitidez de texturas",
    "0.0 (Макс)": "0.0 (Máx)",
    "Генерация кадров": "Generación de fotogramas",
    "Генератор кадров": "Generador de fotogramas",
    "Угол Frame Warp": "Alcance Frame Warp",
    "Нейронный рендеринг (DLSS 5)": "Renderizado neuronal (DLSS 5)",
    "Разрешение нейронного рендеринга": "Resolución neuronal",
    "Проходы нейронного рендеринга": "Pasadas neuronales",
    "Стиль нейронного рендеринга": "Estilo neuronal",
    "Сила нейронного рендеринга": "Intensidad neuronal",
    "Детализация нейронного рендеринга": "Detalle neuronal",
    "Локальный тон": "Tono local",
    "Детализация кожи": "Detalle de piel",
    "Автомаска": "Máscara automática",
    "Пресет нейронного рендеринга": "Preajuste neuronal",
    "Трассировка лучей и качество": "Trazado de rayos y calidad",
    "Трассировка лучей (RT Ultra)": "Trazado de rayos (RT Ultra)",
    "Экспериментальный RT": "RT experimental",
    "Смешивание RR RT": "Mezcla RR RT",
    "Качество текстур": "Calidad de texturas",
    "Дальность прорисовки": "Distancia de visión",
    "Плотность пешеходов": "Densidad de peatones",
    "Плотность транспорта": "Densidad de tráfico",
    "Анизотропная фильтрация 16×": "Filtrado anisotrópico 16×",
    "Тени волос": "Sombras del cabello",
    "Сглаживание теней": "Suavizado de sombras",
    "Без авто и пешеходов (F4)": "Calles vacías (F4)",
    "Экран и частота кадров": "Pantalla y fotogramas",
    "Разрешение": "Resolución",
    "По монитору": "Según monitor",
    "Режим отображения": "Modo de pantalla",
    "Монитор": "Monitor",
    "Лимит FPS": "Límite de FPS",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Sin tearing",
    "Плавный frame pacing": "Frame pacing suave",
    "FPS в фоне": "FPS en segundo plano",
    "Мышь": "Ratón",
    "Прямое прицеливание мышью 1:1": "Apuntado directo 1:1",
    "Чувствительность прицеливания": "Sensibilidad al apuntar",
    "Инверсия оси Y": "Invertir eje Y",
    "Курсор мыши в меню и на карте": "Cursor en menús y mapa",
    "Смена оружия колёсиком мыши": "Cambio de arma con rueda",
    "Клавиатура и мышь": "Teclado y ratón",
    "Управление с клавиатуры и мыши": "Controles teclado y ratón",
    "Совмещённый ввод (мышь + геймпад)": "Entrada mixta (ratón + mando)",
    "Значки кнопок": "Iconos de botones",
    "Дополнительные клавиши на ПК": "Teclas extra de PC",
    "Управление транспортом с клавиатуры": "Conducción con teclado",
    "Автоцентрирование камеры транспорта": "Autocentrado de cámara",
    "Режим спринта": "Modo de esprint",
    "Адаптивные курки DualSense": "Gatillos adaptativos DualSense",
    "Вибрация курков": "Vibración de gatillos",
    "Сопротивление курков": "Resistencia de gatillos",
    "Тактильная отдача DualSense (USB)": "Háptica DualSense (USB)",
    "Сила отдачи": "Intensidad háptica",
    "Световая панель": "Barra de luz DualSense",
    "Общие": "General",
    "Язык игры": "Idioma del juego",
    "Пропускать вступительные ролики": "Saltar intros",
    "Пропускать стартовый экран": "Saltar pantalla de inicio",
    "Камера": "Cámara",
    "Вид от первого лица": "Primera persona",
    "Приобретённый контент": "Contenido adquirido",
    "Издание Ultimate": "Edición Ultimate",
    "Набор Vice City": "Pack Vice City",
    "Сворачивать лаунчер при запуске": "Minimizar al iniciar",
    "Скрывать индикатор шейдеров": "Ocultar banner de shaders",
    "Рендеринг": "Renderizado",
    "Ускорение DLSS INT8 (RTX 20/30)": "Aceleración DLSS INT8 (RTX 20/30)",
    "Масштаб разрешения": "Escala de resolución",
    "Временное сглаживание": "Antialiasing temporal",
    "Размытие в движении": "Desenfoque de movimiento",
    "Качество импостеров": "Calidad de impostores",
    "Режим Ray Reconstruction": "Modo de Ray Reconstruction",
    "Пресет Ray Reconstruction": "Preajuste de Ray Reconstruction",
    "Качество отражений": "Calidad de reflejos",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "Posición del HUD",
    "По центру": "Centrado",
    "По краям": "Bordes de pantalla",
    "Масштаб HUD": "Escala del HUD",
    "Экспозиция (EV)": "Exposición (EV)",
    "Яркость сцены HDR (nit)": "Brillo escena HDR (nit)",
    "Пиковая яркость HDR": "Brillo máximo HDR",
    "Вид от первого лица": "Vista en primera persona",
    "Гамма": "Gamma",
    "Низкое": "Bajo",
    "Среднее": "Medio",
    "Высокое": "Alto",
    "Масштаб размытия в движении": "Escala de desenfoque",
    "Предел размытия в движении": "Límite de desenfoque",
    "Интервал синхронизации": "Intervalo de sincronización",
    "Производительность и пайплайн": "Rendimiento y pipeline",
    "Асинхронная очередь вычислений": "Cola de cómputo asíncrona",
    "Авто-прекомпиляция шейдеров": "Precompilar shaders auto",
    "Ожидание пайплайнов": "Espera de pipelines",
    "Режим ядер CPU": "Núcleos de CPU",
    "Подробности сбоев видеокарты": "Detalles de fallos GPU",
    "Память и кэш": "Memoria y caché",
    "Смещение MIP-уровня текстур": "Sesgo MIP de texturas",
    "Лимит кэша DirectStorage": "Límite caché DirectStorage",
    "Переопределения": "Anulaciones",
    "Замена шейдеров": "Reemplazo de shaders",
    "По умолчанию (выкл.)": "Predet. (desactivado)",
    "Качество": "Calidad",
    "Баланс": "Equilibrado",
    "Производительность": "Rendimiento",
    "Ультра-произв.": "Ultra rend.",
    "Полный экран": "Pantalla completa",
    "Без рамок": "Sin bordes",
    "Окно": "Ventana",
    "Основной": "Principal",
    "Без лимита": "Sin límite",
    "Полная": "Completa",
    "-1 уровень": "-1 nivel",
    "-2 уровня": "-2 niveles",
    "Естественный": "Natural",
    "Стандартный": "Estándar",
    "Кинематографичный": "Cinematográfico",
    "Чёткий": "Nítido",
    "Исходный": "Original",
    "Упрощённые": "Simplificados",
    "Парные": "Pares",
    "Лимит": "Límite",
    "Слабое": "Débil",
    "Среднее": "Medio",
    "Сильное (PS5)": "Fuerte (PS5)",
    "Вибрация": "Vibración",
    "Как в Windows": "Como Windows",
    "Русский": "Ruso",
    "Пропускать заставку": "Saltar intro",
    "Только 4K-интро": "Solo intro 4K",
    "Пропускать все": "Saltar todo",
    "Не пропускать": "No saltar",
    "Нажатие A": "Pulsar A",
    "Удержание A": "Mantener A",
    "Клик стика": "Clic stick",
    "Удержание": "Mantener",
    "Авто · Точность INT8": "Auto · Precisión INT8",
    "Авто · Производительность": "Auto · Rendimiento",
    "Авто (1/1)": "Auto (1/1)",
    "Отрисованные": "Renderizados",
    "Быстрый": "Rápido",
    "Свободный": "Libre",
    "Куча шейдеров NVIDIA": "Heap shaders NVIDIA",
    "Сначала отсечение": "Cull First",
    "Быстрые таблицы кучи": "Tablas heap rápidas",
    "Пакетное копирование": "Copia por lotes",
    "Зеркало видов": "Espejo de vistas",
    "Переиспользование списков": "Reutilizar listas",
    "Освобождать удержанные": "Liberar retenidos",
    "Макс": "Máx",
    "Остановить": "Detener",
    "Игра": "Juego",
    "Профиль консоли": "Perfil de consola",
    "Изменить": "Cambiar",
    "Экспериментально": "Experimental",
    "TAAU / Выкл": "TAAU / Desactivado",
    "Стандарт": "Estándar",
    "Тайловые тени": "Sombras en mosaico",
    "Все": "Todo",
    "Глубина резкости": "Profundidad de campo",
    "Виньетка": "Viñeta",
    "Тёмные края экрана": "Bordes oscuros",
    "Марево": "Calima",
    "Цветовой фильтр": "Filtro de color",
    "Цветовая температура": "Temperatura de color",
    "Виньетка при прицеливании": "Viñeta al apuntar",
    "Монитор 1": "Monitor 1",
    "Монитор 2": "Monitor 2",
    "Авто-настройка HDR": "HDR automático",
    "Яркость меню HDR (nit)": "Brillo UI HDR (nit)",
    "Тонмаппинг HDR": "Mapeo de tonos HDR",
    "Макс. яркость HDR": "Brillo máximo HDR",
    "По дисплею": "Pico del monitor",
    "Клавиатура": "Teclado",
    "Прозрачность меню (F10)": "Opacidad del menú (F10)",
    "Прозрачность статистики (F9)": "Opacidad de estadísticas (F9)",
    "Бюджет видеокарты": "Presupuesto de GPU",
    "Кэш текстур": "Caché de texturas (kept_textures)",
    "Приоритет VRAM": "Prioridad de VRAM",
    "Половинное разрешение интерфейса": "UI a mitad de resolución (ui_half)",
    "Потоки компиляции": "Hilos de compilación",
    "+ Добавить папку": "+ Añadir carpeta",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Revisa en «Registros» qué mods no se cargaron.",
    "Всё готово к игре": "Todo listo para jugar",
    "Выберите папку": "Elegir carpeta",
    "Высокая нагрузка на видеопамять": "Alto uso de VRAM",
    "ГБ": "GB",
    "ГБ VRAM": "GB VRAM",
    "ГБ VRAM рекомендуется": "GB VRAM recomendado:",
    "Готово": "Listo",
    "Графика": "Gráficos",
    "Для": "Para",
    "Добавить мод": "Añadir mod",
    "Добавить файл...": "Añadir archivo...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "Añade solo mods de confianza. Copia los archivos .dll o .asi directamente a la carpeta de mods.",
    "Дополнительная папка модов": "Carpeta extra de mods",
    "Доступна версия": "Actualización disponible:",
    "Доступна новая версия": "Nueva versión disponible",
    "Доступно обновление": "Actualización disponible",
    "Журналы": "Registros",
    "Закрыть": "Cerrar",
    "Изменения вступят в силу при следующем запуске игры.": "Los cambios surtirán efecto la próxima vez que inicies el juego.",
    "Импорт из другой установки": "Importar de otra instalación",
    "К последним": "Ir al final",
    "Компоненты": "Componentes",
    "Моды выключены": "Mods desactivados",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Añade carpetas con DLLs existentes: las coincidencias SHA-256 se enlazarán automáticamente.",
    "Назначения клавиш и кнопок мыши": "Teclas y ratón",
    "Нативные моды": "Mods nativos",
    "Нативные моды не найдены.": "No se encontraron mods nativos.",
    "Не проверено": "Sin preparar",
    "Не удалось загрузить": "Error al cargar",
    "Не удалось проверить": "Error al comprobar",
    "Необязательно. Моды из этой папки загружаются первыми.": "Opcional. Los mods de esta carpeta se cargan primero.",
    "Нет": "Falta:",
    "ОЗУ": "RAM",
    "ОС": "SO",
    "Обзор": "Examinar",
    "Обновления Tachyon": "Actualizaciones de Tachyon",
    "Открыть папку кэша шейдеров": "Abrir carpeta de caché de shaders",
    "Открыть папку модов": "Abrir carpeta de mods",
    "Ошибка обновления": "Error de actualización",
    "Ошибка установки": "Error de instalación",
    "Папка игры": "Carpeta del juego",
    "Папка кэша шейдеров": "Carpeta de caché de shaders",
    "Папки с компонентами": "Carpetas locales de componentes",
    "Перепроверить всё": "Volver a comprobar todo",
    "Подготовка…": "Preparando…",
    "Показать": "Mostrar",
    "Последнее сохранение:": "Última partida:",
    "Потоков": "Hilos",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "Preparar los shaders con antelación reduce tirones en zonas nuevas.",
    "Применить": "Aplicar",
    "Применить рекомендуемый": "Aplicar recomendado",
    "Проверено": "Comprobado",
    "Проверить": "Comprobar",
    "Проверить обновления": "Buscar actualizaciones",
    "Проверка обновлений…": "Buscando actualizaciones…",
    "Проверка…": "Comprobando…",
    "Профиль под видеокарту": "Comprobación de VRAM",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "El repositorio de actualizaciones aún no está configurado.",
    "Свернуть": "Minimizar",
    "Свой файл bindings.ini (необязательно)": "bindings.ini personalizado (opcional)",
    "Скачать": "Descargar",
    "Слотов сохранения:": "Ranuras de guardado:",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Primero se creará una copia de seguridad. Elige otra carpeta para buscar.",
    "Создать копию": "Crear copia",
    "Состояние": "Estado",
    "Сохранения и данные": "Partidas y datos",
    "Текущая версия": "Versión actual",
    "Требуется настройка": "Requiere configuración",
    "Укажите update_repo = owner/repo в launcher.ini": "Define update_repo = owner/repo en launcher.ini",
    "Указать папку": "Elegir carpeta",
    "Установлена актуальная версия": "Actualizado",
    "ЦП": "CPU",
    "Что нового в": "Novedades en",
    "Шейдеры": "Shaders",
    "Ядро Tachyon": "Núcleo Tachyon",
    "подходит для": "adecuado para",
    "текущая": "actual",
    "укажите update_repo в launcher.ini для GitHub": "define update_repo en launcher.ini para GitHub",
  },
  "pl": {
    "Качество объёмных эффектов": "Jakość efektów wolumetrycznych",
    "Апскейлинг": "Skalowanie",
    "Генерация кадров и задержка": "Generowanie klatek i opóźnienie",
    "Тени": "Cienie",
    "Детализация": "Szczegóły",
    "Эффекты": "Efekty",
    "Трассировка лучей": "Śledzenie promieni",
    "Геймпад (DualSense)": "Kontroler (DualSense)",
    "Тени и трассировка лучей": "Cienie i śledzenie promieni",
    "Освещение и туман": "Oświetlenie i mgła",
    "Вода и отражения": "Woda i odbicia",
    "Текстуры и дальность": "Tekstury i zasięg",
    "Мир, транспорт и люди": "Świat, pojazdy i przechodnie",
    "Установлена версия": "Zainstalowana wersja",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon zweryfikuje pobrany plik sumą SHA-256 przed instalacją.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Ustawienia, zapisy i pamięć podręczna shaderów pozostaną na miejscu.",
    "Обновить и перезапустить": "Zaktualizuj i uruchom ponownie",
    "Трансляция шейдеров…": "Tłumaczenie shaderów…",
    "Компиляция шейдеров…": "Kompilacja shaderów…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Cienie słońca",
    "Локальные тени": "Cienie lokalne",
    "RT-тени солнца": "Cienie słońca RT",
    "RT-тени локальные": "Cienie lokalne RT",
    "RT-тени дальние": "Dalekie światła RT",
    "RT-тени динамики": "Cienie ruchomych obiektów RT",
    "Качество структур RT (BVH)": "Struktury ray tracingu",
    "Экранные тени солнца": "Cienie słońca (ekranowe)",
    "Тени карты высот": "Cienie mapy wysokości",
    "Тени полупрозрачных": "Cienie półprzezroczyste",
    "Цветные тени стекол": "Cienie barwne półprzezroczyste",
    "Тени травы": "Cienie trawy",
    "Длинные тени": "Długie cienie",
    "Тени частиц": "Cienie cząsteczek",
    "Мягкие тени": "Miękkie cienie",
    "Глобальное освещение": "Oświetlenie globalne",
    "Качество освещения": "Jakość oświetlenia",
    "Освещение объёма": "Oświetlenie wolumetryczne",
    "Полн. разр. объёма": "Wolumetria, pełna rozdzielczość",
    "Свет через листву/ткань": "Przenikanie światła",
    "Рассеивание кожи (SSS)": "Rozpraszanie podpowierzchniowe",
    "Разрешение бликов линз": "Rozdzielczość flar",
    "Качество погоды/суток": "Jakość pory dnia",
    "Качество воды": "Jakość wody",
    "Качество зеркал": "Jakość luster",
    "Освещение воды": "Oświetlenie wody",
    "Отраж. воды: ширина": "Szerokość odbić wody",
    "Отраж. воды: высота": "Wysokość odbić wody",
    "SSR-отражения воды": "SSR na wodzie",
    "Симуляция воды": "Symulacja wody",
    "Симуляция волн": "Symulacja fal",
    "Тесселяция воды": "Teselacja wody",
    "Сэмплы SSRO": "Próbki odbić i okluzji",
    "Дальность травы": "Zasięg szczegółów trawy",
    "Дальность детализации объектов": "Zasięg rysowania",
    "Дальн. текстур: общая": "Zasięg tekstur, wszystkie",
    "Дальн. текст.: выс. мат.": "Zasięg tekstur, mat. wysokie",
    "Дальн. текст.: ср. мат.": "Zasięg tekstur, mat. średnie",
    "Дальн. текст.: низ. мат.": "Zasięg tekstur, mat. niskie",
    "Дальн. текстур: здания": "Zasięg tekstur, budynki",
    "Дальн. текстур: объекты": "Zasięg tekstur, obiekty",
    "Дальн. текстур: HD": "Zasięg tekstur, modele HD",
    "Дальн. текст.: отд. HD": "Zasięg tekstur, osobne HD",
    "Дальн. текстур: LOD": "Zasięg tekstur, dalekie",
    "Дальн. текстур: SLOD 1": "Zasięg tekstur, dalekie 1",
    "Дальн. текстур: SLOD 2": "Zasięg tekstur, dalekie 2",
    "Дальн. текстур: SLOD 3": "Zasięg tekstur, dalekie 3",
    "Дальн. текстур: SLOD 4": "Zasięg tekstur, dalekie 4",
    "Стриминг текстур": "Strumieniowanie tekstur",
    "Апгрейдов текстур/кадр": "Ulepszenia tekstur na klatkę",
    "Сдвиг MIP текстур": "Przesunięcie mipmap",
    "Сдвиг текстур декора": "Przesunięcie tekstur dekoracji",
    "Отсечение мелочей": "Próg pomijania małych obiektów",
    "Резкость (доп.)": "Siła wyostrzania (zaaw.)",
    "Качество частиц": "Jakość cząsteczek",
    "Качество деревьев": "Jakość drzew",
    "Кол-во HD-машин": "Pojazdy HD",
    "Детализация транспорта": "Przesunięcie LOD pojazdów",
    "Текстуры транспорта": "Limit tekstur pojazdów",
    "Модели повреждений": "Modele zniszczeń",
    "Текстуры персонажей": "Limit tekstur postaci",
    "Текстуры аксессуаров": "Limit tekstur akcesoriów",
    "Текстуры оружия": "Limit tekstur broni",
    "Память под волосы": "Budżet pamięci włosów",
    "Симуляция волос": "Symulacja włosów",
    "Качество меха": "Jakość futra",
    "Тесселяция деревьев": "Teselacja drzew",
    "Тесселяция": "Teselacja",
    "Качество POM-рельефа": "Jakość POM",
    "Качество декалей": "Jakość decali",
    "Деформация поверхностей": "Głębokie powierzchnie",
    "Сглаживание карты": "MSAA mapy",
    "VRS-затенение": "Variable-Rate Shading",
    "Очереди передачи": "Kolejki transferu",
    "Желаемый FPS": "Docelowe FPS",
    "Пресет графики": "Preset graficzny",
    "Отступ статистики по горизонтали (F9)": "Poziome przesunięcie statystyk (F9)",
    "Отступ статистики по вертикали (F9)": "Pionowe przesunięcie statystyk (F9)",
    "Макс. FPS": "Maks. FPS",
    "Производительность": "Wydajność",
    "Сбалансированный": "Zrównoważony",
    "Качество": "Jakość",
    "Лаунчер": "Launcher",
    "Статистика (F9)": "Statystyki (F9)",
    "Меню (F10)": "Menu (F10)",
    "Пиковая яркость (nit)": "Szczytowa jasność (nit)",
    "Яркость картинки (nit)": "Jasność obrazu (nit)",
    "Яркость интерфейса (nit)": "Jasność interfejsu (nit)",
    "Свой": "Własny",
    "Свой вариант (не сохранён)": "Własny (niezapisany)",
    "Профиль консоли": "Profil konsoli",
    "Базовые пресеты": "Wbudowane ustawienia",
    "Мои пресеты": "Moje ustawienia",
    "Сохранить": "Zapisz",
    "Сохранить как новый…": "Zapisz jako nowy…",
    "Сохранить пресет": "Zapisz ustawienie",
    "Перезаписать существующий": "Nadpisz istniejące",
    "Переименовать": "Zmień nazwę",
    "Переименовать пресет": "Zmień nazwę ustawienia",
    "Удалить": "Usuń",
    "Название пресета...": "Nazwa ustawienia...",
    "Отмена": "Anuluj",
    "Язык и оверлеи (F9 / F10)": "Język i nakładki (F9 / F10)",
    "Язык": "Język",
    "Статистика при старте (F9)": "Statystyki na starcie (F9)",
    "Размер статистики (F9)": "Rozmiar statystyk (F9)",
    "Размер меню (F10)": "Rozmiar menu (F10)",
    "Непрозрачность меню (F10)": "Nieprzezroczystość menu (F10)",
    "Непрозрачность статистики (F9)": "Nieprzezroczystość statystyk (F9)",
    "Отступ статистики (X)": "Przesunięcie (X)",
    "Отступ статистики (Y)": "Przesunięcie (Y)",
    "Память": "Pamięć",
    "Бюджет стриминга": "Budżet strumieniowania",
    "Лимит VRAM": "Limit VRAM",
    "Малая": "Mini",
    "Средняя": "Średnia",
    "Большая": "Pełna",
    "Выкл": "Wył.",
    "Вкл": "Wł.",
    "Авто": "Auto",
    "По умолч.": "Domyślne",
    "Из игры": "Z gry",
    "Апскейлинг и генерация кадров": "Skalowanie i generowanie klatek",
    "Апскейлер": "Skaler",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Lekki skaler czasowy dla słabszych PC i konsol przenośnych.",
    "Режим апскейлера": "Tryb skalowania",
    "Пресет DLSS": "Profil DLSS",
    "Метод резкости": "Wyostrzanie",
    "Сила резкости": "Siła wyostrzania",
    "Чёткость текстур": "Ostrość tekstur",
    "Чёткие": "Wyraźne",
    "Сбалансированные": "Zrównoważone",
    "Мягкие": "Miękkie",
    "Резкость текстур": "Ostrość tekstur",
    "0.0 (Макс)": "0.0 (Maks.)",
    "Генерация кадров": "Generowanie klatek",
    "Генератор кадров": "Generator klatek",
    "Угол Frame Warp": "Zasięg Frame Warp",
    "Нейронный рендеринг (DLSS 5)": "Renderowanie neuronowe (DLSS 5)",
    "Разрешение нейронного рендеринга": "Rozdzielczość neuronowa",
    "Проходы нейронного рендеринга": "Przebiegi neuronowe",
    "Стиль нейронного рендеринга": "Styl neuronowy",
    "Сила нейронного рендеринга": "Siła neuronowa",
    "Детализация нейронного рендеринга": "Szczegóły neuronowe",
    "Локальный тон": "Ton lokalny",
    "Детализация кожи": "Detale skóry",
    "Автомаска": "Automaska",
    "Пресет нейронного рендеринга": "Profil neuronowy",
    "Трассировка лучей и качество": "Ray tracing i jakość",
    "Трассировка лучей (RT Ultra)": "Ray tracing (RT Ultra)",
    "Экспериментальный RT": "Eksperymentalny RT",
    "Смешивание RR RT": "Mieszanie RR RT",
    "Качество текстур": "Jakość tekstur",
    "Дальность прорисовки": "Zasięg rysowania",
    "Плотность пешеходов": "Gęstość pieszych",
    "Плотность транспорта": "Gęstość ruchu",
    "Анизотропная фильтрация 16×": "Filtrowanie anizotropowe 16×",
    "Тени волос": "Cienie włosów",
    "Сглаживание теней": "Wygładzanie cieni",
    "Без авто и пешеходов (F4)": "Puste ulice (F4)",
    "Экран и частота кадров": "Ekran i klatkaż",
    "Разрешение": "Rozdzielczość",
    "По монитору": "Jak monitor",
    "Режим отображения": "Tryb wyświetlania",
    "Монитор": "Monitor",
    "Лимит FPS": "Limit FPS",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Bez tearingu",
    "Плавный frame pacing": "Płynny frame pacing",
    "FPS в фоне": "FPS w tle",
    "Мышь": "Mysz",
    "Прямое прицеливание мышью 1:1": "Celowanie myszą 1:1",
    "Чувствительность прицеливания": "Czułość celowania",
    "Инверсия оси Y": "Odwróć oś Y",
    "Курсор мыши в меню и на карте": "Kursor w menu i na mapie",
    "Смена оружия колёсиком мыши": "Zmiana broni kółkiem",
    "Клавиатура и мышь": "Klawiatura i mysz",
    "Управление с клавиатуры и мыши": "Sterowanie klawiaturą i myszą",
    "Совмещённый ввод (мышь + геймпад)": "Tryb mieszany (mysz + pad)",
    "Значки кнопок": "Ikony przycisków",
    "Дополнительные клавиши на ПК": "Dodatkowe klawisze PC",
    "Управление транспортом с клавиатуры": "Sterowanie pojazdem klawiaturą",
    "Автоцентрирование камеры транспорта": "Centrowanie kamery pojazdu",
    "Режим спринта": "Tryb sprintu",
    "Адаптивные курки DualSense": "Adaptacyjne spusty DualSense",
    "Вибрация курков": "Wibracje spustów",
    "Сопротивление курков": "Opór spustów",
    "Тактильная отдача DualSense (USB)": "Haptyka DualSense (USB)",
    "Сила отдачи": "Siła haptyki",
    "Световая панель": "Pasek świetlny DualSense",
    "Общие": "Ogólne",
    "Язык игры": "Język gry",
    "Пропускать вступительные ролики": "Pomiń intra",
    "Пропускать стартовый экран": "Pomiń ekran startowy",
    "Камера": "Kamera",
    "Вид от первого лица": "Widok z pierwszej osoby",
    "Приобретённый контент": "Posiadana zawartość",
    "Издание Ultimate": "Edycja Ultimate",
    "Набор Vice City": "Pakiet Vice City",
    "Сворачивать лаунчер при запуске": "Minimalizuj przy starcie",
    "Скрывать индикатор шейдеров": "Ukryj baner shaderów",
    "Рендеринг": "Renderowanie",
    "Ускорение DLSS INT8 (RTX 20/30)": "Akceleracja DLSS INT8 (RTX 20/30)",
    "Масштаб разрешения": "Skala rozdzielczości",
    "Временное сглаживание": "Antyaliasing czasowy",
    "Размытие в движении": "Rozmycie ruchu",
    "Качество импостеров": "Jakość imposterów",
    "Режим Ray Reconstruction": "Tryb Ray Reconstruction",
    "Пресет Ray Reconstruction": "Preset Ray Reconstruction",
    "Качество отражений": "Jakość odbić",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "Pozycja HUD",
    "По центру": "Wyśrodkowany",
    "По краям": "Krawędzie ekranu",
    "Масштаб HUD": "Skala HUD",
    "Экспозиция (EV)": "Ekspozycja (EV)",
    "Яркость сцены HDR (nit)": "Jasność sceny HDR (nit)",
    "Пиковая яркость HDR": "Szczytowa jasność HDR",
    "Вид от первого лица": "Widok z pierwszej osoby",
    "Гамма": "Gamma",
    "Низкое": "Niska",
    "Среднее": "Średnia",
    "Высокое": "Wysoka",
    "Масштаб размытия в движении": "Skala rozmycia ruchu",
    "Предел размытия в движении": "Limit rozmycia ruchu",
    "Интервал синхронизации": "Interwał synchronizacji",
    "Производительность и пайплайн": "Wydajność i pipeline",
    "Асинхронная очередь вычислений": "Asynchroniczne obliczenia",
    "Авто-прекомпиляция шейдеров": "Auto prekompilacja shaderów",
    "Ожидание пайплайнов": "Oczekiwanie na pipeline",
    "Режим ядер CPU": "Rdzenie CPU",
    "Подробности сбоев видеокарты": "Szczegóły awarii GPU",
    "Память и кэш": "Pamięć i pamięć podręczna",
    "Смещение MIP-уровня текстур": "Przesunięcie MIP tekstur",
    "Лимит кэша DirectStorage": "Limit cache DirectStorage",
    "Переопределения": "Nadpisania",
    "Замена шейдеров": "Podmiana shaderów",
    "По умолчанию (выкл.)": "Domyślne (wył.)",
    "Качество": "Jakość",
    "Баланс": "Balans",
    "Производительность": "Wydajność",
    "Ультра-произв.": "Ultra wyd.",
    "Полный экран": "Pełny ekran",
    "Без рамок": "Bez ramek",
    "Окно": "Okno",
    "Основной": "Główny",
    "Без лимита": "Bez limitu",
    "Полная": "Pełna",
    "-1 уровень": "-1 poziom",
    "-2 уровня": "-2 poziomy",
    "Естественный": "Naturalny",
    "Стандартный": "Standardowy",
    "Кинематографичный": "Kinowy",
    "Чёткий": "Ostry",
    "Исходный": "Surowy",
    "Упрощённые": "Uproszczone",
    "Парные": "Pary",
    "Лимит": "Limit",
    "Слабое": "Słabe",
    "Среднее": "Średnie",
    "Сильное (PS5)": "Mocne (PS5)",
    "Вибрация": "Wibracje",
    "Как в Windows": "Jak w Windows",
    "Русский": "Rosyjski",
    "Пропускать заставку": "Pomiń intro",
    "Только 4K-интро": "Tylko intro 4K",
    "Пропускать все": "Pomiń wszystko",
    "Не пропускать": "Nie pomijaj",
    "Нажатие A": "Naciśnij A",
    "Удержание A": "Przytrzymaj A",
    "Клик стика": "Klik drążka",
    "Удержание": "Przytrzymaj",
    "Авто · Точность INT8": "Auto · Precyzja INT8",
    "Авто · Производительность": "Auto · Wydajność",
    "Авто (1/1)": "Auto (1/1)",
    "Отрисованные": "Wyrenderowane",
    "Быстрый": "Szybki",
    "Свободный": "Swobodny",
    "Куча шейдеров NVIDIA": "Sterta shaderów NVIDIA",
    "Сначала отсечение": "Cull First",
    "Быстрые таблицы кучи": "Szybkie tabele sterty",
    "Пакетное копирование": "Kopiowanie wsadowe",
    "Зеркало видов": "Lustro widoków",
    "Переиспользование списков": "Ponowne użycie list",
    "Освобождать удержанные": "Zwalniaj wstrzymane",
    "Макс": "Maks",
    "Остановить": "Zatrzymaj",
    "Игра": "Gra",
    "Профиль консоли": "Profil konsoli",
    "Изменить": "Zmień",
    "Экспериментально": "Eksperymentalne",
    "TAAU / Выкл": "TAAU / Wył.",
    "Стандарт": "Standard",
    "Тайловые тени": "Cienie kafelkowe",
    "Все": "Wszystko",
    "Глубина резкости": "Głębia ostrości",
    "Виньетка": "Winieta",
    "Тёмные края экрана": "Ciemne krawędzie ekranu",
    "Марево": "Drganie powietrza",
    "Цветовой фильтр": "Filtr kolorów",
    "Цветовая температура": "Temperatura barwowa",
    "Виньетка при прицеливании": "Winieta celowania",
    "Монитор 1": "Monitor 1",
    "Монитор 2": "Monitor 2",
    "Авто-настройка HDR": "Auto HDR",
    "Яркость меню HDR (nit)": "Jasność UI HDR (nit)",
    "Тонмаппинг HDR": "Mapowanie tonów HDR",
    "Макс. яркость HDR": "Szczytowa jasność HDR",
    "По дисплею": "Szczyt ekranu",
    "Клавиатура": "Klawiatura",
    "Прозрачность меню (F10)": "Nieprzezroczystość menu (F10)",
    "Прозрачность статистики (F9)": "Nieprzezroczystość statystyk (F9)",
    "Бюджет видеокарты": "Budżet GPU",
    "Кэш текстур": "Pamięć tekstur (kept_textures)",
    "Приоритет VRAM": "Priorytet VRAM",
    "Половинное разрешение интерфейса": "UI w połowie rozdz. (ui_half)",
    "Потоки компиляции": "Wątki kompilatora",
    "+ Добавить папку": "+ Dodaj folder",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Sprawdź w sekcji „Dzienniki”, które mody nie zostały załadowane.",
    "Всё готово к игре": "Wszystko gotowe do gry",
    "Выберите папку": "Wybierz folder",
    "Высокая нагрузка на видеопамять": "Wysokie zużycie pamięci VRAM",
    "ГБ": "GB",
    "ГБ VRAM": "GB VRAM",
    "ГБ VRAM рекомендуется": "GB VRAM zalecane:",
    "Готово": "Gotowe",
    "Графика": "Grafika",
    "Для": "Dla",
    "Добавить мод": "Dodaj mod",
    "Добавить файл...": "Dodaj plik...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "Dodawaj tylko zaufane mody. Skopiuj pliki .dll lub .asi bezpośrednio do folderu modów.",
    "Дополнительная папка модов": "Dodatkowy folder modów",
    "Доступна версия": "Dostępna aktualizacja:",
    "Доступна новая версия": "Dostępna nowa wersja",
    "Доступно обновление": "Dostępna aktualizacja",
    "Журналы": "Dzienniki",
    "Закрыть": "Zamknij",
    "Изменения вступят в силу при следующем запуске игры.": "Zmiany zaczną obowiązywać przy następnym uruchomieniu gry.",
    "Импорт из другой установки": "Importuj z innej instalacji",
    "К последним": "Do najnowszych",
    "Компоненты": "Komponenty",
    "Моды выключены": "Mody wyłączone",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Dodaj foldery z istniejącymi plikami DLL — zgodne pliki (SHA-256) zostaną podpięte automatycznie.",
    "Назначения клавиш и кнопок мыши": "Przypisania klawiszy i myszy",
    "Нативные моды": "Mody natywne",
    "Нативные моды не найдены.": "Nie znaleziono natywnych modów.",
    "Не проверено": "Nieprzygotowane",
    "Не удалось загрузить": "Nie udało się załadować",
    "Не удалось проверить": "Błąd sprawdzania",
    "Необязательно. Моды из этой папки загружаются первыми.": "Opcjonalne. Mody z tego folderu są ładowane jako pierwsze.",
    "Нет": "Brak:",
    "ОЗУ": "RAM",
    "ОС": "System",
    "Обзор": "Przeglądaj",
    "Обновления Tachyon": "Aktualizacje Tachyon",
    "Открыть папку кэша шейдеров": "Otwórz folder pamięci shaderów",
    "Открыть папку модов": "Otwórz folder modów",
    "Ошибка обновления": "Błąd aktualizacji",
    "Ошибка установки": "Błąd instalacji",
    "Папка игры": "Folder gry",
    "Папка кэша шейдеров": "Folder pamięci shaderów",
    "Папки с компонентами": "Lokalne foldery komponentów",
    "Перепроверить всё": "Sprawdź wszystko ponownie",
    "Подготовка…": "Przygotowywanie…",
    "Показать": "Pokaż",
    "Последнее сохранение:": "Ostatni zapis:",
    "Потоков": "Wątki",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "Wstępne przygotowanie shaderów zmniejsza zacięcia w nowych miejscach.",
    "Применить": "Zastosuj",
    "Применить рекомендуемый": "Zastosuj zalecany",
    "Проверено": "Sprawdzono",
    "Проверить": "Sprawdź",
    "Проверить обновления": "Sprawdź aktualizacje",
    "Проверка обновлений…": "Sprawdzanie aktualizacji…",
    "Проверка…": "Sprawdzanie…",
    "Профиль под видеокарту": "Dopasowanie do VRAM",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "Repozytorium aktualizacji nie jest jeszcze skonfigurowane.",
    "Свернуть": "Minimalizuj",
    "Свой файл bindings.ini (необязательно)": "Własny plik bindings.ini (opcjonalnie)",
    "Скачать": "Pobierz",
    "Слотов сохранения:": "Miejsca zapisu:",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Najpierw zostanie utworzona kopia zapasowa. Wybierz inny folder.",
    "Создать копию": "Utwórz kopię",
    "Состояние": "Stan",
    "Сохранения и данные": "Zapisy i dane",
    "Текущая версия": "Bieżąca wersja",
    "Требуется настройка": "Wymagana konfiguracja",
    "Укажите update_repo = owner/repo в launcher.ini": "Ustaw update_repo = owner/repo w launcher.ini",
    "Указать папку": "Wskaż folder",
    "Установлена актуальная версия": "Wersja aktualna",
    "ЦП": "CPU",
    "Что нового в": "Nowości w",
    "Шейдеры": "Shadery",
    "Ядро Tachyon": "Rdzeń Tachyon",
    "подходит для": "odpowiedni dla",
    "текущая": "obecna",
    "укажите update_repo в launcher.ini для GitHub": "ustaw update_repo w launcher.ini",
  },
  "pt-BR": {
    "Качество объёмных эффектов": "Qualidade dos efeitos volumétricos",
    "Апскейлинг": "Upscaling",
    "Генерация кадров и задержка": "Geração de quadros e latência",
    "Тени": "Sombras",
    "Детализация": "Detalhes",
    "Эффекты": "Efeitos",
    "Трассировка лучей": "Ray Tracing",
    "Геймпад (DualSense)": "Controle (DualSense)",
    "Тени и трассировка лучей": "Sombras e Ray Tracing",
    "Освещение и туман": "Iluminação e neblina",
    "Вода и отражения": "Água e reflexos",
    "Текстуры и дальность": "Texturas e distância",
    "Мир, транспорт и люди": "Mundo, veículos e pedestres",
    "Установлена версия": "Versão instalada",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "O Tachyon verificará o arquivo baixado com SHA-256 antes de instalar.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Suas configurações, saves e cache de shaders serão mantidos.",
    "Обновить и перезапустить": "Atualizar e reiniciar",
    "Трансляция шейдеров…": "Traduzindo shaders…",
    "Компиляция шейдеров…": "Compilando shaders…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Qualidade de sombra do sol",
    "Локальные тени": "Qualidade de sombra local",
    "RT-тени солнца": "Sombras do sol por ray tracing",
    "RT-тени локальные": "Sombras locais por ray tracing",
    "RT-тени дальние": "Sombras de luzes distantes RT",
    "RT-тени динамики": "Sombras móveis por RT",
    "Качество структур RT (BVH)": "Qualidade de estruturas RT",
    "Экранные тени солнца": "Sombras do sol em tela",
    "Тени карты высот": "Qualidade sombra do relevo",
    "Тени полупрозрачных": "Qualidade sombras translúcidas",
    "Цветные тени стекол": "Sombras translúcidas coloridas",
    "Тени травы": "Sombras da grama",
    "Длинные тени": "Sombras longas",
    "Тени частиц": "Sombras de partículas",
    "Мягкие тени": "Sombras suaves",
    "Глобальное освещение": "Qualidade da iluminação global",
    "Качество освещения": "Qualidade da iluminação",
    "Освещение объёма": "Qualidade de luz volumétrica",
    "Полн. разр. объёма": "Volumetria em resolução total",
    "Свет через листву/ткань": "Luz em superfícies finas",
    "Рассеивание кожи (SSS)": "Espalhamento subsuperficial",
    "Разрешение бликов линз": "Resol. de reflexos de lente",
    "Качество погоды/суток": "Qualidade do ciclo de horário",
    "Качество воды": "Qualidade da água",
    "Качество зеркал": "Qualidade de espelhos",
    "Освещение воды": "Qualidade de iluminação da água",
    "Отраж. воды: ширина": "Largura do reflexo da água",
    "Отраж. воды: высота": "Altura do reflexo da água",
    "SSR-отражения воды": "Reflexo da água em tela",
    "Симуляция воды": "Qualidade da simulação da água",
    "Симуляция волн": "Simulação de ondas da água",
    "Тесселяция воды": "Tesselação da água",
    "Сэмплы SSRO": "Amostras em espaço de tela",
    "Дальность травы": "Distância de detalhe da grama",
    "Дальность детализации объектов": "Distância de visão",
    "Дальн. текстур: общая": "Distância de textura, todas",
    "Дальн. текст.: выс. мат.": "Distância de textura, mat. alta",
    "Дальн. текст.: ср. мат.": "Dist. de textura, mat. média",
    "Дальн. текст.: низ. мат.": "Dist. de textura, mat. baixa",
    "Дальн. текстур: здания": "Distância de textura, edifícios",
    "Дальн. текстур: объекты": "Distância de textura, objetos",
    "Дальн. текстур: HD": "Dist. de textura, modelos HD",
    "Дальн. текст.: отд. HD": "Dist. de textura, HD sem pai",
    "Дальн. текстур: LOD": "Distância de textura, distantes",
    "Дальн. текстур: SLOD 1": "Dist. de textura, distante 1",
    "Дальн. текстур: SLOD 2": "Dist. de textura, distante 2",
    "Дальн. текстур: SLOD 3": "Dist. de textura, distante 3",
    "Дальн. текстур: SLOD 4": "Dist. de textura, distante 4",
    "Стриминг текстур": "Streaming de texturas",
    "Апгрейдов текстур/кадр": "Atualiz. de textura/quadro",
    "Сдвиг MIP текстур": "Viés de nível de textura",
    "Сдвиг текстур декора": "Redução textura decorativa",
    "Отсечение мелочей": "Descarte de objetos pequenos",
    "Резкость (доп.)": "Intensidade de nitidez (av.)",
    "Качество частиц": "Qualidade de partículas",
    "Качество деревьев": "Qualidade de árvores",
    "Кол-во HD-машин": "Veículos em alta definição",
    "Детализация транспорта": "Viés de detalhe de veículos",
    "Текстуры транспорта": "Limite de textura de veículos",
    "Модели повреждений": "Modelos de dano",
    "Текстуры персонажей": "Limite de textura de pedestres",
    "Текстуры аксессуаров": "Limite textura props pedestres",
    "Текстуры оружия": "Limite de textura de armas",
    "Память под волосы": "Orçamento de memória de cabelo",
    "Симуляция волос": "Qualidade de cabelo simulado",
    "Качество меха": "Qualidade de pelagem",
    "Тесселяция деревьев": "Tesselação de árvores",
    "Тесселяция": "Tesselação",
    "Качество POM-рельефа": "Qualidade oclusão paralaxe",
    "Качество декалей": "Qualidade de decalques",
    "Деформация поверхностей": "Qualidade superfície profunda",
    "Сглаживание карты": "Multiamostragem do mapa",
    "VRS-затенение": "Sombreamento de taxa variável",
    "Очереди передачи": "Filas de transferência",
    "Желаемый FPS": "Taxa de quadros desejada",
    "Пресет графики": "Predefinição gráfica",
    "Отступ статистики по горизонтали (F9)": "Deslocamento horizontal das estatísticas (F9)",
    "Отступ статистики по вертикали (F9)": "Deslocamento vertical das estatísticas (F9)",
    "Макс. FPS": "FPS máx.",
    "Производительность": "Desempenho",
    "Сбалансированный": "Equilibrado",
    "Лаунчер": "Inicializador",
    "Статистика (F9)": "Estatísticas (F9)",
    "Меню (F10)": "Menu (F10)",
    "Пиковая яркость (nit)": "Brilho de pico (nit)",
    "Яркость картинки (nit)": "Brilho da imagem (nit)",
    "Яркость интерфейса (nit)": "Brilho da interface (nit)",
    "Качество": "Qualidade",
    "Свой": "Personalizado",
    "Свой вариант (не сохранён)": "Personalizado (não salvo)",
    "Профиль консоли": "Perfil de console",
    "Базовые пресеты": "Predefinições integradas",
    "Мои пресеты": "Minhas predefinições",
    "Сохранить": "Salvar",
    "Сохранить как новый…": "Salvar como novo…",
    "Сохранить пресет": "Salvar predefinição",
    "Перезаписать существующий": "Substituir existente",
    "Переименовать": "Renomear",
    "Переименовать пресет": "Renomear predefinição",
    "Удалить": "Excluir",
    "Название пресета...": "Nome da predefinição...",
    "Отмена": "Cancelar",
    "Язык и оверлеи (F9 / F10)": "Idioma e sobreposições (F9 / F10)",
    "Язык": "Idioma",
    "Статистика при старте (F9)": "Estatísticas ao iniciar (F9)",
    "Размер статистики (F9)": "Tamanho das estatísticas (F9)",
    "Размер меню (F10)": "Tamanho do menu (F10)",
    "Непрозрачность меню (F10)": "Opacidade do menu (F10)",
    "Непрозрачность статистики (F9)": "Opacidade das estatísticas (F9)",
    "Отступ статистики (X)": "Deslocamento (X)",
    "Отступ статистики (Y)": "Deslocamento (Y)",
    "Память": "Memória",
    "Бюджет стриминга": "Orçamento de streaming",
    "Лимит VRAM": "Limite de VRAM",
    "Малая": "Mini",
    "Средняя": "Média",
    "Большая": "Completa",
    "Выкл": "Desligado",
    "Вкл": "Ligado",
    "Авто": "Auto",
    "По умолч.": "Padrão",
    "Из игры": "Do jogo",
    "Апскейлинг и генерация кадров": "Upscaling e geração de quadros",
    "Апскейлер": "Upscaler",
    "Режим апскейлера": "Modo de upscaling",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Upscaler temporal leve para PCs básicos e portáteis.",
    "Пресет DLSS": "Predefinição DLSS",
    "Метод резкости": "Nitidez",
    "Сила резкости": "Força da nitidez",
    "Чёткость текстур": "Nitidez das texturas",
    "Чёткие": "Nítidas",
    "Сбалансированные": "Equilibradas",
    "Мягкие": "Suaves",
    "Резкость текстур": "Nitidez das texturas",
    "0.0 (Макс)": "0.0 (Máx)",
    "Генерация кадров": "Geração de quadros",
    "Генератор кадров": "Gerador de quadros",
    "Угол Frame Warp": "Alcance Frame Warp",
    "Нейронный рендеринг (DLSS 5)": "Renderização neural (DLSS 5)",
    "Разрешение нейронного рендеринга": "Resolução neural",
    "Проходы нейронного рендеринга": "Passagens neurais",
    "Стиль нейронного рендеринга": "Estilo neural",
    "Сила нейронного рендеринга": "Força neural",
    "Детализация нейронного рендеринга": "Detalhe neural",
    "Локальный тон": "Tom local",
    "Детализация кожи": "Detalhe da pele",
    "Автомаска": "Máscara automática",
    "Пресет нейронного рендеринга": "Predefinição neural",
    "Трассировка лучей и качество": "Ray tracing e qualidade",
    "Трассировка лучей (RT Ultra)": "Ray tracing (RT Ultra)",
    "Экспериментальный RT": "RT experimental",
    "Смешивание RR RT": "Mistura RR RT",
    "Качество текстур": "Qualidade das texturas",
    "Дальность прорисовки": "Distância de visão",
    "Плотность пешеходов": "Densidade de pedestres",
    "Плотность транспорта": "Densidade de tráfego",
    "Анизотропная фильтрация 16×": "Filtragem anisotrópica 16×",
    "Тени волос": "Sombras do cabelo",
    "Сглаживание теней": "Suavização de sombras",
    "Без авто и пешеходов (F4)": "Ruas vazias (F4)",
    "Экран и частота кадров": "Tela e taxa de quadros",
    "Разрешение": "Resolução",
    "По монитору": "Igual ao monitor",
    "Режим отображения": "Modo de exibição",
    "Монитор": "Monitor",
    "Лимит FPS": "Limite de FPS",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Sem tearing",
    "Плавный frame pacing": "Frame pacing suave",
    "FPS в фоне": "FPS em segundo plano",
    "Мышь": "Mouse",
    "Прямое прицеливание мышью 1:1": "Mira direta 1:1",
    "Чувствительность прицеливания": "Sensibilidade de mira",
    "Инверсия оси Y": "Inverter eixo Y",
    "Курсор мыши в меню и на карте": "Cursor em menus e mapa",
    "Смена оружия колёсиком мыши": "Trocar arma na roda",
    "Клавиатура и мышь": "Teclado e mouse",
    "Управление с клавиатуры и мыши": "Controles teclado e mouse",
    "Совмещённый ввод (мышь + геймпад)": "Entrada mista (mouse + controle)",
    "Значки кнопок": "Ícones dos botões",
    "Дополнительные клавиши на ПК": "Teclas extras de PC",
    "Управление транспортом с клавиатуры": "Dirigir pelo teclado",
    "Автоцентрирование камеры транспорта": "Centralizar câmera do veículo",
    "Режим спринта": "Modo de corrida",
    "Адаптивные курки DualSense": "Gatilhos adaptáveis DualSense",
    "Вибрация курков": "Vibração dos gatilhos",
    "Сопротивление курков": "Resistência dos gatilhos",
    "Тактильная отдача DualSense (USB)": "Resposta tátil DualSense (USB)",
    "Сила отдачи": "Intensidade tátil",
    "Световая панель": "Barra de luz DualSense",
    "Общие": "Geral",
    "Язык игры": "Idioma do jogo",
    "Пропускать вступительные ролики": "Pular intros",
    "Пропускать стартовый экран": "Pular tela inicial",
    "Камера": "Câmera",
    "Вид от первого лица": "Primeira pessoa",
    "Приобретённый контент": "Conteúdo adquirido",
    "Издание Ultimate": "Edição Ultimate",
    "Набор Vice City": "Pacote Vice City",
    "Сворачивать лаунчер при запуске": "Minimizar ao iniciar",
    "Скрывать индикатор шейдеров": "Ocultar aviso de shaders",
    "Рендеринг": "Renderização",
    "Ускорение DLSS INT8 (RTX 20/30)": "Aceleração DLSS INT8 (RTX 20/30)",
    "Масштаб разрешения": "Escala de resolução",
    "Временное сглаживание": "Antialiasing temporal",
    "Размытие в движении": "Desfoque de movimento",
    "Качество импостеров": "Qualidade de impostores",
    "Режим Ray Reconstruction": "Modo Ray Reconstruction",
    "Пресет Ray Reconstruction": "Predefinição Ray Reconstruction",
    "Качество отражений": "Qualidade dos reflexos",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "Posição do HUD",
    "По центру": "Centralizado",
    "По краям": "Bordas da tela",
    "Масштаб HUD": "Escala do HUD",
    "Экспозиция (EV)": "Exposição (EV)",
    "Яркость сцены HDR (nit)": "Brilho da cena HDR (nit)",
    "Пиковая яркость HDR": "Brilho máximo HDR",
    "Вид от первого лица": "Visão em primeira pessoa",
    "Гамма": "Gama",
    "Низкое": "Baixo",
    "Среднее": "Médio",
    "Высокое": "Alto",
    "Масштаб размытия в движении": "Escala do desfoque",
    "Предел размытия в движении": "Limite do desfoque",
    "Интервал синхронизации": "Intervalo de sincronização",
    "Производительность и пайплайн": "Desempenho e pipeline",
    "Асинхронная очередь вычислений": "Fila de computação assíncrona",
    "Авто-прекомпиляция шейдеров": "Pré-compilar shaders auto",
    "Ожидание пайплайнов": "Espera de pipelines",
    "Режим ядер CPU": "Núcleos da CPU",
    "Подробности сбоев видеокарты": "Detalhes de falhas da GPU",
    "Память и кэш": "Memória e cache",
    "Смещение MIP-уровня текстур": "Viés MIP das texturas",
    "Лимит кэша DirectStorage": "Limite cache DirectStorage",
    "Переопределения": "Substituições",
    "Замена шейдеров": "Substituição de shaders",
    "По умолчанию (выкл.)": "Padrão (desligado)",
    "Качество": "Qualidade",
    "Баланс": "Equilibrado",
    "Производительность": "Desempenho",
    "Ультра-произв.": "Ultra desemp.",
    "Полный экран": "Tela cheia",
    "Без рамок": "Sem bordas",
    "Окно": "Janela",
    "Основной": "Principal",
    "Без лимита": "Sem limite",
    "Полная": "Completa",
    "-1 уровень": "-1 nível",
    "-2 уровня": "-2 níveis",
    "Естественный": "Natural",
    "Стандартный": "Padrão",
    "Кинематографичный": "Cinematográfico",
    "Чёткий": "Nítido",
    "Исходный": "Original",
    "Упрощённые": "Simplificados",
    "Парные": "Pares",
    "Лимит": "Limite",
    "Слабое": "Fraco",
    "Среднее": "Médio",
    "Сильное (PS5)": "Forte (PS5)",
    "Вибрация": "Vibração",
    "Как в Windows": "Como no Windows",
    "Русский": "Russo",
    "Пропускать заставку": "Pular intro",
    "Только 4K-интро": "Só intro 4K",
    "Пропускать все": "Pular tudo",
    "Не пропускать": "Não pular",
    "Нажатие A": "Tocar A",
    "Удержание A": "Segurar A",
    "Клик стика": "Clique analógico",
    "Удержание": "Segurar",
    "Авто · Точность INT8": "Auto · Precisão INT8",
    "Авто · Производительность": "Auto · Desempenho",
    "Авто (1/1)": "Auto (1/1)",
    "Отрисованные": "Renderizados",
    "Быстрый": "Rápido",
    "Свободный": "Livre",
    "Куча шейдеров NVIDIA": "Heap shaders NVIDIA",
    "Сначала отсечение": "Cull First",
    "Быстрые таблицы кучи": "Tabelas heap rápidas",
    "Пакетное копирование": "Cópia em lote",
    "Зеркало видов": "Espelho de vistas",
    "Переиспользование списков": "Reutilizar listas",
    "Освобождать удержанные": "Liberar retidos",
    "Макс": "Máx",
    "Остановить": "Parar",
    "Игра": "Jogo",
    "Профиль консоли": "Perfil do console",
    "Изменить": "Alterar",
    "Экспериментально": "Experimental",
    "TAAU / Выкл": "TAAU / Desligado",
    "Стандарт": "Padrão",
    "Тайловые тени": "Sombras em blocos",
    "Все": "Tudo",
    "Глубина резкости": "Profundidade de campo",
    "Виньетка": "Vinheta",
    "Тёмные края экрана": "Bordas escuras",
    "Марево": "Ondulação de calor",
    "Цветовой фильтр": "Filtro de cor",
    "Цветовая температура": "Temperatura de cor",
    "Виньетка при прицеливании": "Vinheta ao mirar",
    "Монитор 1": "Monitor 1",
    "Монитор 2": "Monitor 2",
    "Авто-настройка HDR": "HDR automático",
    "Яркость меню HDR (nit)": "Brilho UI HDR (nit)",
    "Тонмаппинг HDR": "Mapeamento de tons HDR",
    "Макс. яркость HDR": "Brilho máximo HDR",
    "По дисплею": "Pico da tela",
    "Клавиатура": "Teclado",
    "Прозрачность меню (F10)": "Opacidade do menu (F10)",
    "Прозрачность статистики (F9)": "Opacidade das estatísticas (F9)",
    "Бюджет видеокарты": "Orçamento da GPU",
    "Кэш текстур": "Cache de texturas (kept_textures)",
    "Приоритет VRAM": "Prioridade de VRAM",
    "Половинное разрешение интерфейса": "UI meia resolução (ui_half)",
    "Потоки компиляции": "Threads do compilador",
    "+ Добавить папку": "+ Adicionar pasta",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Verifique em «Registros» quais mods não foram carregados.",
    "Всё готово к игре": "Tudo pronto para jogar",
    "Выберите папку": "Escolher pasta",
    "Высокая нагрузка на видеопамять": "Alto uso de VRAM",
    "ГБ": "GB",
    "ГБ VRAM": "GB VRAM",
    "ГБ VRAM рекомендуется": "GB VRAM recomendado:",
    "Готово": "Pronto",
    "Графика": "Gráficos",
    "Для": "Para",
    "Добавить мод": "Adicionar mod",
    "Добавить файл...": "Adicionar arquivo...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "Adicione apenas mods confiáveis. Copie arquivos .dll ou .asi diretamente para a pasta de mods.",
    "Дополнительная папка модов": "Pasta extra de mods",
    "Доступна версия": "Atualização disponível:",
    "Доступна новая версия": "Nova versão disponível",
    "Доступно обновление": "Atualização disponível",
    "Журналы": "Registros",
    "Закрыть": "Fechar",
    "Изменения вступят в силу при следующем запуске игры.": "As alterações terão efeito na próxima vez que o jogo iniciar.",
    "Импорт из другой установки": "Importar de outra instalação",
    "К последним": "Ir para o final",
    "Компоненты": "Componentes",
    "Моды выключены": "Mods desativados",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Adicione pastas com DLLs existentes — correspondências SHA-256 serão vinculadas automaticamente.",
    "Назначения клавиш и кнопок мыши": "Teclas e mouse",
    "Нативные моды": "Mods nativos",
    "Нативные моды не найдены.": "Nenhum mod nativo encontrado.",
    "Не проверено": "Não preparado",
    "Не удалось загрузить": "Falha ao carregar",
    "Не удалось проверить": "Falha ao verificar",
    "Необязательно. Моды из этой папки загружаются первыми.": "Opcional. Mods desta pasta são carregados primeiro.",
    "Нет": "Faltando:",
    "ОЗУ": "RAM",
    "ОС": "SO",
    "Обзор": "Procurar",
    "Обновления Tachyon": "Atualizações do Tachyon",
    "Открыть папку кэша шейдеров": "Abrir pasta do cache",
    "Открыть папку модов": "Abrir pasta de mods",
    "Ошибка обновления": "Erro de atualização",
    "Ошибка установки": "Erro de instalação",
    "Папка игры": "Pasta do jogo",
    "Папка кэша шейдеров": "Pasta do cache de shaders",
    "Папки с компонентами": "Pastas locais de componentes",
    "Перепроверить всё": "Verificar tudo novamente",
    "Подготовка…": "Preparando…",
    "Показать": "Mostrar",
    "Последнее сохранение:": "Último save:",
    "Потоков": "Threads",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "Preparar shaders com antecedência reduz travamentos em novas áreas.",
    "Применить": "Aplicar",
    "Применить рекомендуемый": "Aplicar recomendado",
    "Проверено": "Verificado",
    "Проверить": "Verificar",
    "Проверить обновления": "Verificar atualizações",
    "Проверка обновлений…": "Verificando atualizações…",
    "Проверка…": "Verificando…",
    "Профиль под видеокарту": "Verificação de VRAM",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "Repositório de atualizações ainda não configurado.",
    "Свернуть": "Minimizar",
    "Свой файл bindings.ini (необязательно)": "bindings.ini personalizado (opcional)",
    "Скачать": "Baixar",
    "Слотов сохранения:": "Slots de save:",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Um backup será criado primeiro. Escolha outra pasta para buscar.",
    "Создать копию": "Criar backup",
    "Состояние": "Status",
    "Сохранения и данные": "Saves e dados",
    "Текущая версия": "Versão atual",
    "Требуется настройка": "Configuração necessária",
    "Укажите update_repo = owner/repo в launcher.ini": "Defina update_repo = owner/repo em launcher.ini",
    "Указать папку": "Escolher pasta",
    "Установлена актуальная версия": "Atualizado",
    "ЦП": "CPU",
    "Что нового в": "Novidades em",
    "Шейдеры": "Shaders",
    "Ядро Tachyon": "Núcleo Tachyon",
    "подходит для": "ideal para",
    "текущая": "atual",
    "укажите update_repo в launcher.ini для GitHub": "defina update_repo em launcher.ini",
  },
  "tr": {
    "Качество объёмных эффектов": "Hacimsel efekt kalitesi",
    "Апскейлинг": "Ölçekleme",
    "Генерация кадров и задержка": "Kare oluşturma ve gecikme",
    "Тени": "Gölgeler",
    "Детализация": "Ayrıntı",
    "Эффекты": "Efektler",
    "Трассировка лучей": "Işın izleme",
    "Геймпад (DualSense)": "Oyun kumandası (DualSense)",
    "Тени и трассировка лучей": "Gölgeler ve ışın izleme",
    "Освещение и туман": "Aydınlatma ve sis",
    "Вода и отражения": "Su ve yansımalar",
    "Текстуры и дальность": "Dokular ve mesafe",
    "Мир, транспорт и люди": "Dünya, araçlar ve yayalar",
    "Установлена версия": "Yüklü sürüm",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon kurulumdan önce indirilen dosyayı SHA-256 ile doğrulayacaktır.",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "Ayarlarınız, kayıtlarınız ve gölgelendirici önbelleğiniz korunacaktır.",
    "Обновить и перезапустить": "Güncelle ve yeniden başlat",
    "Трансляция шейдеров…": "Gölgelendiriciler çevriliyor…",
    "Компиляция шейдеров…": "Gölgelendiriciler derleniyor…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "Güneş gölge kalitesi",
    "Локальные тени": "Yerel gölge kalitesi",
    "RT-тени солнца": "RT güneş gölgeleri",
    "RT-тени локальные": "RT yerel gölgeler",
    "RT-тени дальние": "RT uzak ışıklar",
    "RT-тени динамики": "RT dinamik gölgeler",
    "Качество структур RT (BVH)": "Işın izleme yapısı",
    "Экранные тени солнца": "Güneş ekran gölgeleri",
    "Тени карты высот": "Yükseklik gölgeleri",
    "Тени полупрозрачных": "Saydam gölge kalitesi",
    "Цветные тени стекол": "Renkli alfa gölgeler",
    "Тени травы": "Çimen gölgeleri",
    "Длинные тени": "Uzun gölgeler",
    "Тени частиц": "Parçacık gölgeleri",
    "Мягкие тени": "Yumuşak gölgeler",
    "Глобальное освещение": "Küresel aydınlatma",
    "Качество освещения": "Aydınlatma kalitesi",
    "Освещение объёма": "Hacimsel aydınlatma",
    "Полн. разр. объёма": "Hacimsel tam çöz.",
    "Свет через листву/ткань": "İnce yüzey ışığı",
    "Рассеивание кожи (SSS)": "Yüzey altı saçılım",
    "Разрешение бликов линз": "Mercek parlaması çöz.",
    "Качество погоды/суток": "Günün saati kalitesi",
    "Качество воды": "Su kalitesi",
    "Качество зеркал": "Ayna kalitesi",
    "Освещение воды": "Su aydınlatması",
    "Отраж. воды: ширина": "Su yansıma genişliği",
    "Отраж. воды: высота": "Su yansıma yüksekliği",
    "SSR-отражения воды": "Su SSR",
    "Симуляция воды": "Su simülasyonu",
    "Симуляция волн": "Dalga simülasyonu",
    "Тесселяция воды": "Su mozaiklemesi",
    "Сэмплы SSRO": "SSRO örnekleri",
    "Дальность травы": "Çimen ayrıntı mesafesi",
    "Дальность детализации объектов": "Çizim Mesafesi",
    "Дальн. текстур: общая": "Doku mesafesi, tümü",
    "Дальн. текст.: выс. мат.": "Doku mes., yük. malz.",
    "Дальн. текст.: ср. мат.": "Doku mes., ort. malz.",
    "Дальн. текст.: низ. мат.": "Doku mes., düş. malz.",
    "Дальн. текстур: здания": "Doku mesafesi, bina",
    "Дальн. текстур: объекты": "Doku mesafesi, nesne",
    "Дальн. текстур: HD": "Doku mesafesi, HD",
    "Дальн. текст.: отд. HD": "Doku mes., tekil HD",
    "Дальн. текстур: LOD": "Doku mesafesi, uzak",
    "Дальн. текстур: SLOD 1": "Doku mes., uzak 1",
    "Дальн. текстур: SLOD 2": "Doku mes., uzak 2",
    "Дальн. текстур: SLOD 3": "Doku mes., uzak 3",
    "Дальн. текстур: SLOD 4": "Doku mes., uzak 4",
    "Стриминг текстур": "Doku akış kalitesi",
    "Апгрейдов текстур/кадр": "Kare başı doku yüks.",
    "Сдвиг MIP текстур": "Doku mip sapması",
    "Сдвиг текстур декора": "Dekor doku ölçeği",
    "Отсечение мелочей": "Küçük nesne eleme",
    "Резкость (доп.)": "Keskinleştirme (gel.)",
    "Качество частиц": "Parçacık kalitesi",
    "Качество деревьев": "Ağaç kalitesi",
    "Кол-во HD-машин": "HD araç sayısı",
    "Детализация транспорта": "Araç LOD sapması",
    "Текстуры транспорта": "Araç doku sınırı",
    "Модели повреждений": "Hasar modelleri",
    "Текстуры персонажей": "Karakter doku sınırı",
    "Текстуры аксессуаров": "Aksesuar doku sınırı",
    "Текстуры оружия": "Silah doku sınırı",
    "Память под волосы": "Saç bellek bütçesi",
    "Симуляция волос": "Saç simülasyonu",
    "Качество меха": "Kürk kalitesi",
    "Тесселяция деревьев": "Ağaç mozaiklemesi",
    "Тесселяция": "Mozaikleme",
    "Качество POM-рельефа": "POM kalitesi",
    "Качество декалей": "Çıkartma kalitesi",
    "Деформация поверхностей": "Derin yüzey kalitesi",
    "Сглаживание карты": "Harita MSAA",
    "VRS-затенение": "Variable-Rate Shading",
    "Очереди передачи": "Aktarım kuyrukları",
    "Желаемый FPS": "Hedef kare hızı",
    "Пресет графики": "Grafik ön ayarı",
    "Отступ статистики по горизонтали (F9)": "İstatistik yatay kaydırma (F9)",
    "Отступ статистики по вертикали (F9)": "İstatistik dikey kaydırma (F9)",
    "Макс. FPS": "Maks. FPS",
    "Производительность": "Performans",
    "Сбалансированный": "Dengeli",
    "Качество": "Kalite",
    "Лаунчер": "Başlatıcı",
    "Статистика (F9)": "İstatistikler (F9)",
    "Меню (F10)": "Menü (F10)",
    "Пиковая яркость (nit)": "Tepe parlaklığı (nit)",
    "Яркость картинки (nit)": "Görüntü parlaklığı (nit)",
    "Яркость интерфейса (nit)": "Arayüz parlaklığı (nit)",
    "Свой": "Özel",
    "Свой вариант (не сохранён)": "Özel (kaydedilmedi)",
    "Профиль консоли": "Konsol profili",
    "Базовые пресеты": "Yerleşik ön ayarlar",
    "Мои пресеты": "Ön ayarlarım",
    "Сохранить": "Kaydet",
    "Сохранить как новый…": "Yeni olarak kaydet…",
    "Сохранить пресет": "Ön ayarı kaydet",
    "Перезаписать существующий": "Mevcut olanın üzerine yaz",
    "Переименовать": "Yeniden adlandır",
    "Переименовать пресет": "Ön ayarı yeniden adlandır",
    "Удалить": "Sil",
    "Название пресета...": "Ön ayar adı...",
    "Отмена": "İptal",
    "Язык и оверлеи (F9 / F10)": "Dil ve Katmanlar (F9 / F10)",
    "Язык": "Dil",
    "Статистика при старте (F9)": "Başlangıçta İstatistikler (F9)",
    "Размер статистики (F9)": "İstatistik Boyutu (F9)",
    "Размер меню (F10)": "Menü Boyutu (F10)",
    "Непрозрачность меню (F10)": "Menü Opaklığı (F10)",
    "Непрозрачность статистики (F9)": "İstatistik Opaklığı (F9)",
    "Отступ статистики (X)": "İstatistik Konumu (X)",
    "Отступ статистики (Y)": "İstatistik Konumu (Y)",
    "Память": "Bellek",
    "Бюджет стриминга": "Akış Bütçesi",
    "Лимит VRAM": "VRAM Limiti",
    "Малая": "Mini",
    "Средняя": "Orta",
    "Большая": "Tam",
    "Выкл": "Kapalı",
    "Вкл": "Açık",
    "Авто": "Oto",
    "По умолч.": "Varsayılan",
    "Из игры": "Oyundan",
    "Апскейлинг и генерация кадров": "Ölçekleme ve Kare Oluşturma",
    "Апскейлер": "Ölçekleyici",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "Düşük sistemli ve el tipi PC'ler için hafif zamansal ölçekleyici.",
    "Режим апскейлера": "Ölçekleme Modu",
    "Пресет DLSS": "DLSS Ön Ayarı",
    "Метод резкости": "Keskinleştirme",
    "Сила резкости": "Keskinlik Gücü",
    "Чёткость текстур": "Doku netliği",
    "Чёткие": "Net",
    "Сбалансированные": "Dengeli",
    "Мягкие": "Yumuşak",
    "Резкость текстур": "Doku Keskinliği",
    "0.0 (Макс)": "0.0 (Maks)",
    "Генерация кадров": "Kare Oluşturma",
    "Генератор кадров": "Kare Üretici",
    "Угол Frame Warp": "Frame Warp Açısı",
    "Нейронный рендеринг (DLSS 5)": "Nöral İşleme (DLSS 5)",
    "Разрешение нейронного рендеринга": "Nöral Çözünürlük",
    "Проходы нейронного рендеринга": "Nöral Geçişler",
    "Стиль нейронного рендеринга": "Nöral Stil",
    "Сила нейронного рендеринга": "Nöral Güç",
    "Детализация нейронного рендеринга": "Nöral Detay",
    "Локальный тон": "Yerel Ton",
    "Детализация кожи": "Cilt Detayı",
    "Автомаска": "Otomatik Maske",
    "Пресет нейронного рендеринга": "Nöral Ön Ayar",
    "Трассировка лучей и качество": "Işın İzleme ve Kalite",
    "Трассировка лучей (RT Ultra)": "Işın İzleme (RT Ultra)",
    "Экспериментальный RT": "Deneysel RT",
    "Смешивание RR RT": "RR RT Karışımı",
    "Качество текстур": "Doku Kalitesi",
    "Дальность прорисовки": "Çizim Mesafesi",
    "Плотность пешеходов": "Yaya Yoğunluğu",
    "Плотность транспорта": "Trafik Yoğunluğu",
    "Анизотропная фильтрация 16×": "Anizotropik Filtreleme 16×",
    "Тени волос": "Saç Gölgeleri",
    "Сглаживание теней": "Gölge yumuşatma",
    "Без авто и пешеходов (F4)": "Boş Sokaklar (F4)",
    "Экран и частота кадров": "Ekran ve Kare Hızı",
    "Разрешение": "Çözünürlük",
    "По монитору": "Monitörle aynı",
    "Режим отображения": "Görüntü Modu",
    "Монитор": "Monitör",
    "Лимит FPS": "FPS Limiti",
    "Вертикальная синхронизация": "VSync",
    "Без разрывов": "Yırtılmasız",
    "Плавный frame pacing": "Akıcı Frame Pacing",
    "FPS в фоне": "Arka Plan FPS",
    "Мышь": "Fare",
    "Прямое прицеливание мышью 1:1": "1:1 Doğrudan Fare Nişanı",
    "Чувствительность прицеливания": "Nişan hassasiyeti",
    "Инверсия оси Y": "Y Eksenini Ters Çevir",
    "Курсор мыши в меню и на карте": "Menü ve Harita İmleci",
    "Смена оружия колёсиком мыши": "Fare Tekerleği ile Silah",
    "Клавиатура и мышь": "Klavye ve Fare",
    "Управление с клавиатуры и мыши": "Klavye ve Fare Kontrolleri",
    "Совмещённый ввод (мышь + геймпад)": "Karma Giriş (Fare + Kol)",
    "Значки кнопок": "Tuş Simgeleri",
    "Дополнительные клавиши на ПК": "Ek PC Tuşları",
    "Управление транспортом с клавиатуры": "Klavye ile Araç Sürme",
    "Автоцентрирование камеры транспорта": "Araç Kamerası Ortalama",
    "Режим спринта": "Depar Modu",
    "Адаптивные курки DualSense": "DualSense Uyarlanabilir Tetikler",
    "Вибрация курков": "Tetik Titreşimi",
    "Сопротивление курков": "Tetik Direnci",
    "Тактильная отдача DualSense (USB)": "DualSense Dokunsal (USB)",
    "Сила отдачи": "Dokunsal Güç",
    "Световая панель": "DualSense Işık Çubuğu",
    "Общие": "Genel",
    "Язык игры": "Oyun Dili",
    "Пропускать вступительные ролики": "Giriş Videolarını Atla",
    "Пропускать стартовый экран": "Başlangıç ekranını atla",
    "Камера": "Kamera",
    "Вид от первого лица": "Birinci Şahıs Görünümü",
    "Приобретённый контент": "Sahip Olunan İçerik",
    "Издание Ultimate": "Ultimate Sürüm",
    "Набор Vice City": "Vice City Paketi",
    "Сворачивать лаунчер при запуске": "Başlatınca Küçült",
    "Скрывать индикатор шейдеров": "Gölgelendirici Uyarısını Gizle",
    "Рендеринг": "İşleme",
    "Ускорение DLSS INT8 (RTX 20/30)": "DLSS INT8 Hızlandırma (RTX 20/30)",
    "Масштаб разрешения": "Çözünürlük Ölçeği",
    "Временное сглаживание": "Zamansal Kenar Yumuşatma",
    "Размытие в движении": "Hareket Bulanıklığı",
    "Качество импостеров": "İmpostor Kalitesi",
    "Режим Ray Reconstruction": "Ray Reconstruction Modu",
    "Пресет Ray Reconstruction": "Ray Reconstruction Ön Ayarı",
    "Качество отражений": "Yansıma Kalitesi",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "HUD Konumu",
    "По центру": "Ortalanmış",
    "По краям": "Ekran Kenarları",
    "Масштаб HUD": "HUD Ölçeği",
    "Экспозиция (EV)": "Pozlama (EV)",
    "Яркость сцены HDR (nit)": "HDR Sahne Parlaklığı (nit)",
    "Пиковая яркость HDR": "HDR Tepe Parlaklığı",
    "Вид от первого лица": "Birinci Şahıs Görünümü",
    "Гамма": "Gama",
    "Низкое": "Düşük",
    "Среднее": "Orta",
    "Высокое": "Yüksek",
    "Масштаб размытия в движении": "Bulanıklık Ölçeği",
    "Предел размытия в движении": "Bulanıklık Limiti",
    "Интервал синхронизации": "Eşitleme Aralığı",
    "Производительность и пайплайн": "Performans ve Pipeline",
    "Асинхронная очередь вычислений": "Eşzamansız Hesaplama",
    "Авто-прекомпиляция шейдеров": "Oto Gölgelendirici Derleme",
    "Ожидание пайплайнов": "Pipeline Bekleme",
    "Режим ядер CPU": "CPU Çekirdekleri",
    "Подробности сбоев видеокарты": "GPU Çökme Detayları",
    "Память и кэш": "Bellek ve Önbellek",
    "Смещение MIP-уровня текстур": "Doku MIP Sapması",
    "Лимит кэша DirectStorage": "DirectStorage Önbellek Limiti",
    "Переопределения": "Geçersiz Kılmalar",
    "Замена шейдеров": "Gölgelendirici Değiştirme",
    "По умолчанию (выкл.)": "Varsayılan (kapalı)",
    "Качество": "Kalite",
    "Баланс": "Dengeli",
    "Производительность": "Performans",
    "Ультра-произв.": "Ultra Perf.",
    "Полный экран": "Tam Ekran",
    "Без рамок": "Çerçevesiz",
    "Окно": "Pencere",
    "Основной": "Birincil",
    "Без лимита": "Limitsiz",
    "Полная": "Tam",
    "-1 уровень": "-1 Seviye",
    "-2 уровня": "-2 Seviye",
    "Естественный": "Doğal",
    "Стандартный": "Standart",
    "Кинематографичный": "Sinematik",
    "Чёткий": "Keskin",
    "Исходный": "Ham",
    "Упрощённые": "Basitleştirilmiş",
    "Парные": "Çiftler",
    "Лимит": "Limit",
    "Слабое": "Zayıf",
    "Среднее": "Orta",
    "Сильное (PS5)": "Güçlü (PS5)",
    "Вибрация": "Titreşim",
    "Как в Windows": "Windows ile Aynı",
    "Русский": "Rusça",
    "Пропускать заставку": "Girişi Atla",
    "Только 4K-интро": "Sadece 4K Giriş",
    "Пропускать все": "Tümünü Atla",
    "Не пропускать": "Atlama",
    "Нажатие A": "A Bas",
    "Удержание A": "A Basılı Tut",
    "Клик стика": "Çubuk Tıkı",
    "Удержание": "Basılı Tut",
    "Авто · Точность INT8": "Oto · INT8 Hassasiyet",
    "Авто · Производительность": "Oto · Performans",
    "Авто (1/1)": "Oto (1/1)",
    "Отрисованные": "İşlenen",
    "Быстрый": "Hızlı",
    "Свободный": "Serbest",
    "Куча шейдеров NVIDIA": "NVIDIA Gölgelendirici Yığını",
    "Сначала отсечение": "Önce Ayıkla (Cull First)",
    "Быстрые таблицы кучи": "Hızlı Yığın Tabloları",
    "Пакетное копирование": "Toplu Kopyalama",
    "Зеркало видов": "Görünüm Aynası",
    "Переиспользование списков": "Liste Yeniden Kullanımı",
    "Освобождать удержанные": "Tutulanları Bırak",
    "Макс": "Maks",
    "Остановить": "Durdur",
    "Игра": "Oyun",
    "Профиль консоли": "Konsol Profili",
    "Изменить": "Değiştir",
    "Экспериментально": "Deneysel",
    "TAAU / Выкл": "TAAU / Kapalı",
    "Стандарт": "Standart",
    "Тайловые тени": "Karo Gölgeler",
    "Все": "Tümü",
    "Глубина резкости": "Alan Derinliği",
    "Виньетка": "Vinyet",
    "Тёмные края экрана": "Koyu ekran kenarları",
    "Марево": "Isı puslanması",
    "Цветовой фильтр": "Renk filtresi",
    "Цветовая температура": "Renk sıcaklığı",
    "Виньетка при прицеливании": "Nişan Vinyeti",
    "Монитор 1": "Monitör 1",
    "Монитор 2": "Monitör 2",
    "Авто-настройка HDR": "Otomatik HDR",
    "Яркость меню HDR (nit)": "HDR Arayüz Parlaklığı (nit)",
    "Тонмаппинг HDR": "HDR Ton Eşleme",
    "Макс. яркость HDR": "HDR Tepe Parlaklığı",
    "По дисплею": "Ekran Zirvesi",
    "Клавиатура": "Klavye",
    "Прозрачность меню (F10)": "Menü Opaklığı (F10)",
    "Прозрачность статистики (F9)": "İstatistik Opaklığı (F9)",
    "Бюджет видеокарты": "GPU Bellek Bütçesi",
    "Кэш текстур": "Doku Önbelleği (kept_textures)",
    "Приоритет VRAM": "VRAM Önceliği",
    "Половинное разрешение интерфейса": "Yarı Çözünürlük UI (ui_half)",
    "Потоки компиляции": "Derleyici İş Parçacıkları",
    "+ Добавить папку": "+ Klasör ekle",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "Hangi modların yüklenmediğini «Günlükler» bölümünden kontrol edin.",
    "Всё готово к игре": "Her şey oynamaya hazır",
    "Выберите папку": "Klasör seç",
    "Высокая нагрузка на видеопамять": "Yüksek VRAM kullanımı",
    "ГБ": "GB",
    "ГБ VRAM": "GB VRAM",
    "ГБ VRAM рекомендуется": "GB VRAM için önerilen:",
    "Готово": "Hazır",
    "Графика": "Grafik",
    "Для": "İçin:",
    "Добавить мод": "Mod ekle",
    "Добавить файл...": "Dosya ekle...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "Yalnızca güvendiğiniz modları ekleyin. .dll veya .asi dosyalarını doğrudan mod klasörüne kopyalayın.",
    "Дополнительная папка модов": "Ek mod klasörü",
    "Доступна версия": "Güncelleme mevcut:",
    "Доступна новая версия": "Yeni sürüm mevcut",
    "Доступно обновление": "Güncelleme var",
    "Журналы": "Günlükler",
    "Закрыть": "Kapat",
    "Изменения вступят в силу при следующем запуске игры.": "Değişiklikler oyunu bir sonraki başlatışınızda geçerli olur.",
    "Импорт из другой установки": "Başka kurulumdan içe aktar",
    "К последним": "En sona git",
    "Компоненты": "Bileşenler",
    "Моды выключены": "Modlar kapalı",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "Mevcut DLL klasörlerini ekleyin — SHA-256 eşleşmeleri otomatik olarak bağlanır.",
    "Назначения клавиш и кнопок мыши": "Tuş ve fare atamaları",
    "Нативные моды": "Yerel modlar",
    "Нативные моды не найдены.": "Yerel mod bulunamadı.",
    "Не проверено": "Hazırlanmadı",
    "Не удалось загрузить": "Yüklenemedi",
    "Не удалось проверить": "Denetlenemedi",
    "Необязательно. Моды из этой папки загружаются первыми.": "İsteğe bağlı. Bu klasördeki modlar önce yüklenir.",
    "Нет": "Eksik:",
    "ОЗУ": "RAM",
    "ОС": "İS",
    "Обзор": "Gözat",
    "Обновления Tachyon": "Tachyon güncellemeleri",
    "Открыть папку кэша шейдеров": "Gölgelendirici önbellek klasörünü aç",
    "Открыть папку модов": "Mod klasörünü aç",
    "Ошибка обновления": "Güncelleme hatası",
    "Ошибка установки": "Kurulum hatası",
    "Папка игры": "Oyun klasörü",
    "Папка кэша шейдеров": "Gölgelendirici önbellek klasörü",
    "Папки с компонентами": "Yerel bileşen klasörleri",
    "Перепроверить всё": "Tümünü yeniden denetle",
    "Подготовка…": "Hazırlanıyor…",
    "Показать": "Göster",
    "Последнее сохранение:": "Son kayıt:",
    "Потоков": "İş parçacığı",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "Gölgelendiricileri önceden hazırlamak yeni bölgelerde takılmaları azaltır.",
    "Применить": "Uygula",
    "Применить рекомендуемый": "Önerileni uygula",
    "Проверено": "Denetlendi",
    "Проверить": "Kontrol et",
    "Проверить обновления": "Güncellemeleri denetle",
    "Проверка обновлений…": "Güncellemeler denetleniyor…",
    "Проверка…": "Denetleniyor…",
    "Профиль под видеокарту": "VRAM ön ayar kontrolü",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "Güncelleme deposu henüz yapılandırılmadı.",
    "Свернуть": "Küçült",
    "Свой файл bindings.ini (необязательно)": "Özel bindings.ini (isteğe bağlı)",
    "Скачать": "İndir",
    "Слотов сохранения:": "Kayıt yuvası:",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "Önce mevcut kayıtların yedeği oluşturulur. Başka bir klasör seçin.",
    "Создать копию": "Yedek oluştur",
    "Состояние": "Durum",
    "Сохранения и данные": "Kayıtlar ve veriler",
    "Текущая версия": "Geçerli sürüm",
    "Требуется настройка": "Kurulum gerekli",
    "Укажите update_repo = owner/repo в launcher.ini": "launcher.ini içinde update_repo = owner/repo ayarlayın",
    "Указать папку": "Klasör seç",
    "Установлена актуальная версия": "Güncel",
    "ЦП": "CPU",
    "Что нового в": "Yenilikler:",
    "Шейдеры": "Gölgelendiriciler",
    "Ядро Tachyon": "Tachyon çekirdeği",
    "подходит для": "uygun:",
    "текущая": "mevcut",
    "укажите update_repo в launcher.ini для GitHub": "GitHub için launcher.ini içinde update_repo ayarlayın",
  },
  "zh-CN": {
    "Качество объёмных эффектов": "体积效果质量",
    "Апскейлинг": "超分辨率",
    "Генерация кадров и задержка": "帧生成与延迟",
    "Тени": "阴影",
    "Детализация": "细节",
    "Эффекты": "特效",
    "Трассировка лучей": "光线追踪",
    "Геймпад (DualSense)": "手柄 (DualSense)",
    "Тени и трассировка лучей": "阴影与光线追踪",
    "Освещение и туман": "光照与雾效",
    "Вода и отражения": "水面与反射",
    "Текстуры и дальность": "纹理与距离",
    "Мир, транспорт и люди": "世界、载具与行人",
    "Установлена версия": "当前安装版本",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon 将在安装前使用 SHA-256 校验下载的文件。",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "您的设置、存档和着色器缓存将保持不变。",
    "Обновить и перезапустить": "更新并重启",
    "Трансляция шейдеров…": "正在转换着色器…",
    "Компиляция шейдеров…": "正在编译着色器…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "太阳阴影品质",
    "Локальные тени": "局部阴影品质",
    "RT-тени солнца": "光追太阳阴影",
    "RT-тени локальные": "光追局部阴影",
    "RT-тени дальние": "光追远景灯光",
    "RT-тени динамики": "光追动态阴影",
    "Качество структур RT (BVH)": "光追结构品质",
    "Экранные тени солнца": "太阳屏幕阴影",
    "Тени карты высот": "高度图阴影品质",
    "Тени полупрозрачных": "半透明阴影品质",
    "Цветные тени стекол": "半透明染色阴影",
    "Тени травы": "草地阴影",
    "Длинные тени": "长阴影",
    "Тени частиц": "粒子阴影",
    "Мягкие тени": "软阴影",
    "Глобальное освещение": "全局光照品质",
    "Качество освещения": "光照品质",
    "Освещение объёма": "体积光照品质",
    "Полн. разр. объёма": "体积全分辨率",
    "Свет через листву/ткань": "薄表面透光",
    "Рассеивание кожи (SSS)": "次表面散射",
    "Разрешение бликов линз": "镜头光晕分辨率",
    "Качество погоды/суток": "昼夜效果品质",
    "Качество воды": "水面品质",
    "Качество зеркал": "镜面反射品质",
    "Освещение воды": "水面光照品质",
    "Отраж. воды: ширина": "水面反射宽度",
    "Отраж. воды: высота": "水面反射高度",
    "SSR-отражения воды": "水面屏幕反射",
    "Симуляция воды": "水体模拟品质",
    "Симуляция волн": "水面波浪模拟",
    "Тесселяция воды": "水面曲面细分",
    "Сэмплы SSRO": "屏幕空间采样",
    "Дальность травы": "草地细节距离",
    "Дальность детализации объектов": "视距",
    "Дальн. текстур: общая": "纹理距离 (全部)",
    "Дальн. текст.: выс. мат.": "纹理距离 (高材质)",
    "Дальн. текст.: ср. мат.": "纹理距离 (中材质)",
    "Дальн. текст.: низ. мат.": "纹理距离 (低材质)",
    "Дальн. текстур: здания": "纹理距离 (建筑)",
    "Дальн. текстур: объекты": "纹理距离 (物体)",
    "Дальн. текстур: HD": "纹理距离 (高清)",
    "Дальн. текст.: отд. HD": "纹理距离 (独立高清)",
    "Дальн. текстур: LOD": "纹理距离 (远景)",
    "Дальн. текстур: SLOD 1": "纹理距离 (超远 1)",
    "Дальн. текстур: SLOD 2": "纹理距离 (超远 2)",
    "Дальн. текстур: SLOD 3": "纹理距离 (超远 3)",
    "Дальн. текстур: SLOD 4": "纹理距离 (超远 4)",
    "Стриминг текстур": "纹理流式加载",
    "Апгрейдов текстур/кадр": "每帧纹理升级数",
    "Сдвиг MIP текстур": "纹理层级偏移",
    "Сдвиг текстур декора": "装饰纹理降级",
    "Отсечение мелочей": "小物体剔除阈值",
    "Резкость (доп.)": "锐化强度 (高级)",
    "Качество частиц": "粒子品质",
    "Качество деревьев": "树木品质",
    "Кол-во HD-машин": "高精度载具数",
    "Детализация транспорта": "载具细节偏移",
    "Текстуры транспорта": "载具纹理上限",
    "Модели повреждений": "损毁模型",
    "Текстуры персонажей": "行人纹理上限",
    "Текстуры аксессуаров": "行人配饰纹理",
    "Текстуры оружия": "武器纹理上限",
    "Память под волосы": "毛发显存预算",
    "Симуляция волос": "毛发模拟品质",
    "Качество меха": "毛发显示品质",
    "Тесселяция деревьев": "树木曲面细分",
    "Тесселяция": "曲面细分",
    "Качество POM-рельефа": "视差遮蔽品质",
    "Качество декалей": "贴花品质",
    "Деформация поверхностей": "深层地表品质",
    "Сглаживание карты": "地图抗锯齿",
    "VRS-затенение": "可变速率着色",
    "Очереди передачи": "传输队列",
    "Желаемый FPS": "期望帧率",
    "Пресет графики": "画质预设",
    "Отступ статистики по горизонтали (F9)": "统计信息水平偏移 (F9)",
    "Отступ статистики по вертикали (F9)": "统计信息垂直偏移 (F9)",
    "Макс. FPS": "最高帧率",
    "Производительность": "性能",
    "Сбалансированный": "平衡",
    "Качество": "画质",
    "Лаунчер": "启动器",
    "Статистика (F9)": "性能统计 (F9)",
    "Меню (F10)": "菜单 (F10)",
    "Пиковая яркость (nit)": "峰值亮度 (nit)",
    "Яркость картинки (nit)": "画面亮度 (nit)",
    "Яркость интерфейса (nit)": "界面亮度 (nit)",
    "Свой": "自定义",
    "Свой вариант (не сохранён)": "自定义（未保存）",
    "Профиль консоли": "主机配置文件",
    "Базовые пресеты": "内置预设",
    "Мои пресеты": "我的预设",
    "Сохранить": "保存",
    "Сохранить как новый…": "另存为新预设…",
    "Сохранить пресет": "保存预设",
    "Перезаписать существующий": "覆盖现有预设",
    "Переименовать": "重命名",
    "Переименовать пресет": "重命名预设",
    "Удалить": "删除",
    "Название пресета...": "预设名称...",
    "Отмена": "取消",
    "Язык и оверлеи (F9 / F10)": "语言与叠加层 (F9 / F10)",
    "Язык": "语言",
    "Статистика при старте (F9)": "启动时显示统计 (F9)",
    "Размер статистики (F9)": "统计面板大小 (F9)",
    "Размер меню (F10)": "菜单大小 (F10)",
    "Непрозрачность меню (F10)": "菜单不透明度 (F10)",
    "Непрозрачность статистики (F9)": "统计不透明度 (F9)",
    "Отступ статистики (X)": "统计偏移 (X)",
    "Отступ статистики (Y)": "统计偏移 (Y)",
    "Память": "内存",
    "Бюджет стриминга": "流式传输预算",
    "Лимит VRAM": "显存上限",
    "Малая": "迷你",
    "Средняя": "中等",
    "Большая": "完整",
    "Выкл": "关",
    "Вкл": "开",
    "Авто": "自动",
    "По умолч.": "默认",
    "Из игры": "游戏内",
    "Апскейлинг и генерация кадров": "超分辨率与帧生成",
    "Апскейлер": "超分技术",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "适用于低配 PC 与掌机的轻量时间超分技术。",
    "Режим апскейлера": "超分模式",
    "Пресет DLSS": "DLSS 预设",
    "Метод резкости": "锐化方式",
    "Сила резкости": "锐化强度",
    "Чёткость текстур": "纹理清晰度",
    "Чёткие": "清晰",
    "Сбалансированные": "均衡",
    "Мягкие": "柔和",
    "Резкость текстур": "纹理锐度",
    "0.0 (Макс)": "0.0 (最高)",
    "Генерация кадров": "帧生成",
    "Генератор кадров": "帧生成器",
    "Угол Frame Warp": "Frame Warp 范围",
    "Нейронный рендеринг (DLSS 5)": "神经渲染 (DLSS 5)",
    "Разрешение нейронного рендеринга": "神经渲染分辨率",
    "Проходы нейронного рендеринга": "神经渲染遍数",
    "Стиль нейронного рендеринга": "神经渲染风格",
    "Сила нейронного рендеринга": "神经渲染强度",
    "Детализация нейронного рендеринга": "神经渲染细节",
    "Локальный тон": "局部色调",
    "Детализация кожи": "皮肤细节",
    "Автомаска": "自动遮罩",
    "Пресет нейронного рендеринга": "神经渲染预设",
    "Трассировка лучей и качество": "光线追踪与画质",
    "Трассировка лучей (RT Ultra)": "光线追踪 (RT Ultra)",
    "Экспериментальный RT": "实验性光追",
    "Смешивание RR RT": "RR 光追混合",
    "Качество текстур": "纹理质量",
    "Дальность прорисовки": "视距",
    "Плотность пешеходов": "行人密度",
    "Плотность транспорта": "交通密度",
    "Анизотропная фильтрация 16×": "各向异性过滤 16×",
    "Тени волос": "毛发阴影",
    "Сглаживание теней": "阴影平滑",
    "Без авто и пешеходов (F4)": "清空街道快捷键 (F4)",
    "Экран и частота кадров": "显示与帧率",
    "Разрешение": "分辨率",
    "По монитору": "匹配显示器",
    "Режим отображения": "显示模式",
    "Монитор": "显示器",
    "Лимит FPS": "帧率上限",
    "Вертикальная синхронизация": "垂直同步",
    "Без разрывов": "无撕裂",
    "Плавный frame pacing": "平滑帧节奏",
    "FPS в фоне": "后台帧率",
    "Мышь": "鼠标",
    "Прямое прицеливание мышью 1:1": "1:1 鼠标直接瞄准",
    "Чувствительность прицеливания": "瞄准灵敏度",
    "Инверсия оси Y": "反转 Y 轴",
    "Курсор мыши в меню и на карте": "菜单与地图鼠标指针",
    "Смена оружия колёсиком мыши": "滚轮切换武器",
    "Клавиатура и мышь": "键盘与鼠标",
    "Управление с клавиатуры и мыши": "键鼠控制",
    "Совмещённый ввод (мышь + геймпад)": "混合输入 (键鼠 + 手柄)",
    "Значки кнопок": "按键提示",
    "Дополнительные клавиши на ПК": "额外 PC 按键",
    "Управление транспортом с клавиатуры": "键盘驾驶载具",
    "Автоцентрирование камеры транспорта": "载具视角自动回正",
    "Режим спринта": "冲刺模式",
    "Адаптивные курки DualSense": "DualSense 自适应扳机",
    "Вибрация курков": "扳机震动",
    "Сопротивление курков": "扳机阻力",
    "Тактильная отдача DualSense (USB)": "DualSense 触觉反馈 (USB)",
    "Сила отдачи": "触觉强度",
    "Световая панель": "DualSense 灯条",
    "Общие": "常规",
    "Язык игры": "游戏语言",
    "Пропускать вступительные ролики": "跳过开场动画",
    "Пропускать стартовый экран": "跳过开始画面",
    "Камера": "视角",
    "Вид от первого лица": "第一人称视角",
    "Приобретённый контент": "已拥有内容",
    "Издание Ultimate": "终极版",
    "Набор Vice City": "罪恶都市组合包",
    "Сворачивать лаунчер при запуске": "启动时最小化",
    "Скрывать индикатор шейдеров": "隐藏着色器横幅",
    "Рендеринг": "渲染",
    "Ускорение DLSS INT8 (RTX 20/30)": "DLSS INT8 加速 (RTX 20/30)",
    "Масштаб разрешения": "分辨率缩放",
    "Временное сглаживание": "时间抗锯齿",
    "Размытие в движении": "动态模糊",
    "Качество импостеров": "远景替身质量",
    "Режим Ray Reconstruction": "光线重建模式",
    "Пресет Ray Reconstruction": "光线重建预设",
    "Качество отражений": "反射质量",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "HUD 位置",
    "По центру": "居中",
    "По краям": "屏幕边缘",
    "Масштаб HUD": "HUD 缩放",
    "Экспозиция (EV)": "曝光 (EV)",
    "Яркость сцены HDR (nit)": "HDR 场景亮度 (nit)",
    "Пиковая яркость HDR": "HDR 峰值亮度",
    "Вид от первого лица": "第一人称视角",
    "Гамма": "伽马",
    "Низкое": "低",
    "Среднее": "中",
    "Высокое": "高",
    "Масштаб размытия в движении": "动态模糊比例",
    "Предел размытия в движении": "动态模糊上限",
    "Интервал синхронизации": "同步间隔",
    "Производительность и пайплайн": "性能与管线",
    "Асинхронная очередь вычислений": "异步计算队列",
    "Авто-прекомпиляция шейдеров": "自动预编译着色器",
    "Ожидание пайплайнов": "管线等待",
    "Режим ядер CPU": "CPU 核心模式",
    "Подробности сбоев видеокарты": "GPU 崩溃详情",
    "Память и кэш": "内存与缓存",
    "Смещение MIP-уровня текстур": "纹理 MIP 偏移",
    "Лимит кэша DirectStorage": "DirectStorage 缓存上限",
    "Переопределения": "覆盖设置",
    "Замена шейдеров": "着色器替换",
    "По умолчанию (выкл.)": "默认 (关)",
    "Качество": "画质",
    "Баланс": "平衡",
    "Производительность": "性能",
    "Ультра-произв.": "超高性能",
    "Полный экран": "全屏",
    "Без рамок": "无边框",
    "Окно": "窗口",
    "Основной": "主显示器",
    "Без лимита": "无限制",
    "Полная": "最高",
    "-1 уровень": "降 1 级",
    "-2 уровня": "降 2 级",
    "Естественный": "自然",
    "Стандартный": "标准",
    "Кинематографичный": "电影",
    "Чёткий": "清晰",
    "Исходный": "原始",
    "Упрощённые": "简化",
    "Парные": "成对",
    "Лимит": "限制",
    "Слабое": "弱",
    "Среднее": "中",
    "Сильное (PS5)": "强 (PS5)",
    "Вибрация": "震动",
    "Как в Windows": "跟随系统",
    "Русский": "俄语",
    "Пропускать заставку": "跳过开场",
    "Только 4K-интро": "仅 4K 片头",
    "Пропускать все": "全部跳过",
    "Не пропускать": "不跳过",
    "Нажатие A": "点按 A",
    "Удержание A": "长按 A",
    "Клик стика": "按下摇杆",
    "Удержание": "长按",
    "Авто · Точность INT8": "自动 · INT8 精度",
    "Авто · Производительность": "自动 · 性能",
    "Авто (1/1)": "自动 (1/1)",
    "Отрисованные": "已渲染",
    "Быстрый": "快速",
    "Свободный": "自由",
    "Куча шейдеров NVIDIA": "NVIDIA 着色器堆",
    "Сначала отсечение": "优先剔除 (Cull First)",
    "Быстрые таблицы кучи": "快速堆表",
    "Пакетное копирование": "批量复制",
    "Зеркало видов": "视图镜像",
    "Переиспользование списков": "列表复用",
    "Освобождать удержанные": "释放保留",
    "Макс": "最大",
    "Остановить": "停止",
    "Игра": "游戏",
    "Профиль консоли": "主机配置",
    "Изменить": "更改",
    "Экспериментально": "实验性",
    "TAAU / Выкл": "TAAU / 关",
    "Стандарт": "标准",
    "Тайловые тени": "分块阴影",
    "Все": "全部",
    "Глубина резкости": "景深",
    "Виньетка": "暗角",
    "Виньетка при прицеливании": "瞄准暗角",
    "Тёмные края экрана": "屏幕暗边",
    "Марево": "热浪",
    "Цветовой фильтр": "色彩滤镜",
    "Цветовая температура": "色温",
    "Монитор 1": "显示器 1",
    "Монитор 2": "显示器 2",
    "Авто-настройка HDR": "自动 HDR",
    "Яркость меню HDR (nit)": "HDR 界面亮度 (nit)",
    "Тонмаппинг HDR": "HDR 色调映射",
    "Макс. яркость HDR": "HDR 峰值亮度",
    "По дисплею": "显示器峰值",
    "Клавиатура": "键盘",
    "Прозрачность меню (F10)": "菜单不透明度 (F10)",
    "Прозрачность статистики (F9)": "统计不透明度 (F9)",
    "Бюджет видеокарты": "显卡显存预算",
    "Кэш текстур": "纹理缓存 (kept_textures)",
    "Приоритет VRAM": "显存优先级",
    "Половинное разрешение интерфейса": "半分辨率 UI (ui_half)",
    "Потоки компиляции": "编译线程数",
    "+ Добавить папку": "+ 添加文件夹",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "请在“日志”中查看哪些模组未能加载。",
    "Всё готово к игре": "一切准备就绪",
    "Выберите папку": "选择文件夹",
    "Высокая нагрузка на видеопамять": "显存占用过高",
    "ГБ": "GB",
    "ГБ VRAM": "GB 显存",
    "ГБ VRAM рекомендуется": "GB 显存推荐：",
    "Готово": "就绪",
    "Графика": "显卡",
    "Для": "对于",
    "Добавить мод": "添加模组",
    "Добавить файл...": "添加文件...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "仅添加受信任的模组。请将 .dll 或 .asi 文件直接复制到模组文件夹。",
    "Дополнительная папка модов": "额外模组文件夹",
    "Доступна версия": "发现新版本",
    "Доступна новая версия": "有新版本可用",
    "Доступно обновление": "有可用更新",
    "Журналы": "日志",
    "Закрыть": "关闭",
    "Изменения вступят в силу при следующем запуске игры.": "更改将在下次启动游戏时生效。",
    "Импорт из другой установки": "从其他安装导入",
    "К последним": "跳至最新",
    "Компоненты": "运行组件",
    "Моды выключены": "模组已关闭",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "可添加包含现有 DLL 的文件夹 — SHA-256 匹配的文件将自动硬链接。",
    "Назначения клавиш и кнопок мыши": "键位与鼠标绑定",
    "Нативные моды": "原生模组",
    "Нативные моды не найдены.": "未找到原生模组。",
    "Не проверено": "未准备",
    "Не удалось загрузить": "加载失败",
    "Не удалось проверить": "检查失败",
    "Необязательно. Моды из этой папки загружаются первыми.": "可选。此文件夹中的模组会优先加载。",
    "Нет": "缺少：",
    "ОЗУ": "内存",
    "ОС": "系统",
    "Обзор": "浏览",
    "Обновления Tachyon": "Tachyon 更新",
    "Открыть папку кэша шейдеров": "打开着色器缓存文件夹",
    "Открыть папку модов": "打开模组文件夹",
    "Ошибка обновления": "更新出错",
    "Ошибка установки": "安装出错",
    "Папка игры": "游戏文件夹",
    "Папка кэша шейдеров": "着色器缓存文件夹",
    "Папки с компонентами": "本地组件文件夹",
    "Перепроверить всё": "全部重新检查",
    "Подготовка…": "准备中…",
    "Показать": "查看",
    "Последнее сохранение:": "最近存档：",
    "Потоков": "线程",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "提前编译着色器可减少进入新区域时的卡顿。",
    "Применить": "应用",
    "Применить рекомендуемый": "应用推荐预设",
    "Проверено": "已检查",
    "Проверить": "检查",
    "Проверить обновления": "检查更新",
    "Проверка обновлений…": "正在检查更新…",
    "Проверка…": "检查中…",
    "Профиль под видеокарту": "显存预设检查",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "尚未配置更新仓库（launcher.ini 中的 update_repo）。",
    "Свернуть": "最小化",
    "Свой файл bindings.ini (необязательно)": "自定义 bindings.ini（可选）",
    "Скачать": "下载",
    "Слотов сохранения:": "存档槽位：",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "将先备份当前存档，然后选择要搜索的其他文件夹。",
    "Создать копию": "创建备份",
    "Состояние": "状态",
    "Сохранения и данные": "存档与数据",
    "Текущая версия": "当前版本",
    "Требуется настройка": "需要设置",
    "Укажите update_repo = owner/repo в launcher.ini": "请在 launcher.ini 中设置 update_repo = owner/repo",
    "Указать папку": "选择文件夹",
    "Установлена актуальная версия": "已是最新版本",
    "ЦП": "处理器",
    "Что нового в": "更新内容",
    "Шейдеры": "着色器",
    "Ядро Tachyon": "Tachyon 核心",
    "подходит для": "适用于",
    "текущая": "当前",
    "укажите update_repo в launcher.ini для GitHub": "请在 launcher.ini 中设置 update_repo",
  },
  "zh-TW": {
    "Качество объёмных эффектов": "體積效果畫質",
    "Апскейлинг": "超解析度",
    "Генерация кадров и задержка": "影格生成與延遲",
    "Тени": "陰影",
    "Детализация": "細節",
    "Эффекты": "特效",
    "Трассировка лучей": "光線追蹤",
    "Геймпад (DualSense)": "控制器 (DualSense)",
    "Тени и трассировка лучей": "陰影與光線追蹤",
    "Освещение и туман": "光照與霧效",
    "Вода и отражения": "水面與反射",
    "Текстуры и дальность": "紋理與距離",
    "Мир, транспорт и люди": "世界、載具與行人",
    "Установлена версия": "目前安裝版本",
    "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.": "Tachyon 將在安裝前使用 SHA-256 驗證下載的檔案。",
    "Настройки, сохранения и кэш шейдеров останутся на месте.": "您的設定、存檔與著色器快取將保持不變。",
    "Обновить и перезапустить": "更新並重新啟動",
    "Трансляция шейдеров…": "正在轉換著色器…",
    "Компиляция шейдеров…": "正在編譯著色器…",
    "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
    "HDR": "HDR",
    "Ray Reconstruction": "Ray Reconstruction",
    "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
    "XeSS Frame Generation": "XeSS Frame Generation",
    "NVIDIA Reflex": "NVIDIA Reflex",
    "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
    "Native HDR": "Native HDR",
    "Shader heap NVIDIA": "Shader heap NVIDIA",
    "Качество теней солнца": "太陽陰影品質",
    "Локальные тени": "局部陰影品質",
    "RT-тени солнца": "光追太陽陰影",
    "RT-тени локальные": "光追局部陰影",
    "RT-тени дальние": "光追遠景燈光",
    "RT-тени динамики": "光追動態陰影",
    "Качество структур RT (BVH)": "光追結構品質",
    "Экранные тени солнца": "太陽螢幕陰影",
    "Тени карты высот": "高度圖陰影品質",
    "Тени полупрозрачных": "半透明陰影品質",
    "Цветные тени стекол": "半透明染色陰影",
    "Тени травы": "草地陰影",
    "Длинные тени": "長陰影",
    "Тени частиц": "粒子陰影",
    "Мягкие тени": "柔陰影",
    "Глобальное освещение": "全域光照品質",
    "Качество освещения": "光照品質",
    "Освещение объёма": "體積光照品質",
    "Полн. разр. объёма": "體積全解析度",
    "Свет через листву/ткань": "薄表面透光",
    "Рассеивание кожи (SSS)": "次表面散射",
    "Разрешение бликов линз": "鏡頭光暈解析度",
    "Качество погоды/суток": "晝夜效果品質",
    "Качество воды": "水面品質",
    "Качество зеркал": "鏡面反射品質",
    "Освещение воды": "水面光照品質",
    "Отраж. воды: ширина": "水面反射寬度",
    "Отраж. воды: высота": "水面反射高度",
    "SSR-отражения воды": "水面螢幕反射",
    "Симуляция воды": "水體模擬品質",
    "Симуляция волн": "水面波浪模擬",
    "Тесселяция воды": "水面曲面細分",
    "Сэмплы SSRO": "螢幕空間取樣",
    "Дальность травы": "草地細節距離",
    "Дальность детализации объектов": "可視距離",
    "Дальн. текстур: общая": "紋理距離 (全部)",
    "Дальн. текст.: выс. мат.": "紋理距離 (高材質)",
    "Дальн. текст.: ср. мат.": "紋理距離 (中材質)",
    "Дальн. текст.: низ. мат.": "紋理距離 (低材質)",
    "Дальн. текстур: здания": "紋理距離 (建築)",
    "Дальн. текстур: объекты": "紋理距離 (物件)",
    "Дальн. текстур: HD": "紋理距離 (高畫質)",
    "Дальн. текст.: отд. HD": "紋理距離 (獨立高清)",
    "Дальн. текстур: LOD": "紋理距離 (遠景)",
    "Дальн. текстур: SLOD 1": "紋理距離 (超遠 1)",
    "Дальн. текстур: SLOD 2": "紋理距離 (超遠 2)",
    "Дальн. текстур: SLOD 3": "紋理距離 (超遠 3)",
    "Дальн. текстур: SLOD 4": "紋理距離 (超遠 4)",
    "Стриминг текстур": "紋理串流載入",
    "Апгрейдов текстур/кадр": "每幀紋理升級數",
    "Сдвиг MIP текстур": "紋理層級偏移",
    "Сдвиг текстур декора": "裝飾紋理降級",
    "Отсечение мелочей": "小物件剔除閾值",
    "Резкость (доп.)": "銳化強度 (進階)",
    "Качество частиц": "粒子品質",
    "Качество деревьев": "樹木品質",
    "Кол-во HD-машин": "高精度載具數",
    "Детализация транспорта": "載具細節偏移",
    "Текстуры транспорта": "載具紋理上限",
    "Модели повреждений": "損毀模型",
    "Текстуры персонажей": "行人紋理上限",
    "Текстуры аксессуаров": "行人配件紋理",
    "Текстуры оружия": "武器紋理上限",
    "Память под волосы": "毛髮記憶體預算",
    "Симуляция волос": "毛髮模擬品質",
    "Качество меха": "毛髮顯示品質",
    "Тесселяция деревьев": "樹木曲面細分",
    "Тесселяция": "曲面細分",
    "Качество POM-рельефа": "視差遮蔽品質",
    "Качество декалей": "貼花品質",
    "Деформация поверхностей": "深層地表品質",
    "Сглаживание карты": "地圖反鋸齒",
    "VRS-затенение": "可變速率著色",
    "Очереди передачи": "傳輸佇列",
    "Желаемый FPS": "期望幀率",
    "Пресет графики": "畫質預設",
    "Отступ статистики по горизонтали (F9)": "統計資訊水平偏移 (F9)",
    "Отступ статистики по вертикали (F9)": "統計資訊垂直偏移 (F9)",
    "Макс. FPS": "最高幀率",
    "Производительность": "效能",
    "Сбалансированный": "平衡",
    "Качество": "畫質",
    "Лаунчер": "啟動器",
    "Статистика (F9)": "效能統計 (F9)",
    "Меню (F10)": "選單 (F10)",
    "Пиковая яркость (nit)": "峰值亮度 (nit)",
    "Яркость картинки (nit)": "畫面亮度 (nit)",
    "Яркость интерфейса (nit)": "介面亮度 (nit)",
    "Свой": "自訂",
    "Свой вариант (не сохранён)": "自訂（未儲存）",
    "Профиль консоли": "主機設定檔",
    "Базовые пресеты": "內建預設",
    "Мои пресеты": "我的預設",
    "Сохранить": "儲存",
    "Сохранить как новый…": "另存為新預設…",
    "Сохранить пресет": "儲存預設",
    "Перезаписать существующий": "覆蓋現有預設",
    "Переименовать": "重新命名",
    "Переименовать пресет": "重新命名預設",
    "Удалить": "刪除",
    "Название пресета...": "預設名稱...",
    "Отмена": "取消",
    "Язык и оверлеи (F9 / F10)": "語言與疊加層 (F9 / F10)",
    "Язык": "語言",
    "Статистика при старте (F9)": "啟動時顯示統計 (F9)",
    "Размер статистики (F9)": "統計面板大小 (F9)",
    "Размер меню (F10)": "選單大小 (F10)",
    "Непрозрачность меню (F10)": "選單不透明度 (F10)",
    "Непрозрачность статистики (F9)": "統計不透明度 (F9)",
    "Отступ статистики (X)": "統計偏移 (X)",
    "Отступ статистики (Y)": "統計偏移 (Y)",
    "Память": "記憶體",
    "Бюджет стриминга": "串流預算",
    "Лимит VRAM": "顯存上限",
    "Малая": "迷你",
    "Средняя": "中等",
    "Большая": "完整",
    "Выкл": "關",
    "Вкл": "開",
    "Авто": "自動",
    "По умолч.": "預設",
    "Из игры": "遊戲內",
    "Апскейлинг и генерация кадров": "超解析度與畫格生成",
    "Апскейлер": "超分技術",
    "Лёгкий темпоральный апскейлер для слабых и портативных ПК.": "適用於低階 PC 與掌機的輕量時間超解析度技術。",
    "Режим апскейлера": "超分模式",
    "Пресет DLSS": "DLSS 預設",
    "Метод резкости": "銳化方式",
    "Сила резкости": "銳化強度",
    "Чёткость текстур": "紋理清晰度",
    "Чёткие": "清晰",
    "Сбалансированные": "均衡",
    "Мягкие": "柔和",
    "Резкость текстур": "紋理銳度",
    "0.0 (Макс)": "0.0 (最高)",
    "Генерация кадров": "畫格生成",
    "Генератор кадров": "畫格產生器",
    "Угол Frame Warp": "Frame Warp 範圍",
    "Нейронный рендеринг (DLSS 5)": "神經渲染 (DLSS 5)",
    "Разрешение нейронного рендеринга": "神經渲染解析度",
    "Проходы нейронного рендеринга": "神經渲染遍數",
    "Стиль нейронного рендеринга": "神經渲染風格",
    "Сила нейронного рендеринга": "神經渲染強度",
    "Детализация нейронного рендеринга": "神經渲染細節",
    "Локальный тон": "局部色調",
    "Детализация кожи": "皮膚細節",
    "Автомаска": "自動遮罩",
    "Пресет нейронного рендеринга": "神經渲染預設",
    "Трассировка лучей и качество": "光線追蹤與畫質",
    "Трассировка лучей (RT Ultra)": "光線追蹤 (RT Ultra)",
    "Экспериментальный RT": "實驗性光追",
    "Смешивание RR RT": "RR 光追混合",
    "Качество текстур": "材質品質",
    "Дальность прорисовки": "可視距離",
    "Плотность пешеходов": "行人密度",
    "Плотность транспорта": "車流密度",
    "Анизотропная фильтрация 16×": "非等向過濾 16×",
    "Тени волос": "毛髮陰影",
    "Сглаживание теней": "陰影平滑",
    "Без авто и пешеходов (F4)": "清空街道快捷鍵 (F4)",
    "Экран и частота кадров": "顯示與幀率",
    "Разрешение": "解析度",
    "По монитору": "符合顯示器",
    "Режим отображения": "顯示模式",
    "Монитор": "顯示器",
    "Лимит FPS": "幀率上限",
    "Вертикальная синхронизация": "垂直同步",
    "Без разрывов": "無撕裂",
    "Плавный frame pacing": "平滑幀節奏",
    "FPS в фоне": "背景幀率",
    "Мышь": "滑鼠",
    "Прямое прицеливание мышью 1:1": "1:1 滑鼠直接瞄準",
    "Чувствительность прицеливания": "瞄準靈敏度",
    "Инверсия оси Y": "反轉 Y 軸",
    "Курсор мыши в меню и на карте": "選單與地圖滑鼠游標",
    "Смена оружия колёсиком мыши": "滾輪切換武器",
    "Клавиатура и мышь": "鍵盤與滑鼠",
    "Управление с клавиатуры и мыши": "鍵鼠控制",
    "Совмещённый ввод (мышь + геймпад)": "混合輸入 (鍵鼠 + 手把)",
    "Значки кнопок": "按鍵圖示",
    "Дополнительные клавиши на ПК": "額外 PC 按鍵",
    "Управление транспортом с клавиатуры": "鍵盤駕駛載具",
    "Автоцентрирование камеры транспорта": "載具視角自動回正",
    "Режим спринта": "衝刺模式",
    "Адаптивные курки DualSense": "DualSense 自適應扳機",
    "Вибрация курков": "扳機震動",
    "Сопротивление курков": "扳機阻力",
    "Тактильная отдача DualSense (USB)": "DualSense 觸覺回饋 (USB)",
    "Сила отдачи": "觸覺強度",
    "Световая панель": "DualSense 燈條",
    "Общие": "一般",
    "Язык игры": "遊戲語言",
    "Пропускать вступительные ролики": "跳過開場動畫",
    "Пропускать стартовый экран": "跳過開始畫面",
    "Камера": "視角",
    "Вид от первого лица": "第一人稱視角",
    "Приобретённый контент": "已擁有內容",
    "Издание Ultimate": "終極版",
    "Набор Vice City": "罪惡都市組合包",
    "Сворачивать лаунчер при запуске": "啟動時最小化",
    "Скрывать индикатор шейдеров": "隱藏著色器橫幅",
    "Рендеринг": "渲染",
    "Ускорение DLSS INT8 (RTX 20/30)": "DLSS INT8 加速 (RTX 20/30)",
    "Масштаб разрешения": "解析度縮放",
    "Временное сглаживание": "時間抗鋸齒",
    "Размытие в движении": "動態模糊",
    "Качество импостеров": "遠景替身品質",
    "Режим Ray Reconstruction": "光線重建模式",
    "Пресет Ray Reconstruction": "光線重建預設",
    "Качество отражений": "反射品質",
    "Frame Warp + FG": "Frame Warp + FG",
    "Позиция HUD": "HUD 位置",
    "По центру": "置中",
    "По краям": "螢幕邊緣",
    "Масштаб HUD": "HUD 縮放",
    "Экспозиция (EV)": "曝光 (EV)",
    "Яркость сцены HDR (nit)": "HDR 場景亮度 (nit)",
    "Пиковая яркость HDR": "HDR 峰值亮度",
    "Вид от первого лица": "第一人稱視角",
    "Гамма": "伽馬",
    "Низкое": "低",
    "Среднее": "中",
    "Высокое": "高",
    "Масштаб размытия в движении": "動態模糊比例",
    "Предел размытия в движении": "動態模糊上限",
    "Интервал синхронизации": "同步間隔",
    "Производительность и пайплайн": "效能與管線",
    "Асинхронная очередь вычислений": "非同步計算佇列",
    "Авто-прекомпиляция шейдеров": "自動預編譯著色器",
    "Ожидание пайплайнов": "管線等待",
    "Режим ядер CPU": "CPU 核心模式",
    "Подробности сбоев видеокарты": "GPU 崩潰詳情",
    "Память и кэш": "記憶體與快取",
    "Смещение MIP-уровня текстур": "材質 MIP 偏移",
    "Лимит кэша DirectStorage": "DirectStorage 快取上限",
    "Переопределения": "覆寫設定",
    "Замена шейдеров": "著色器替換",
    "По умолчанию (выкл.)": "預設 (關)",
    "Качество": "畫質",
    "Баланс": "平衡",
    "Производительность": "效能",
    "Ультра-произв.": "極致效能",
    "Полный экран": "全螢幕",
    "Без рамок": "無邊框",
    "Окно": "視窗",
    "Основной": "主顯示器",
    "Без лимита": "無限制",
    "Полная": "最高",
    "-1 уровень": "降 1 級",
    "-2 уровня": "降 2 級",
    "Естественный": "自然",
    "Стандартный": "標準",
    "Кинематографичный": "電影",
    "Чёткий": "清晰",
    "Исходный": "原始",
    "Упрощённые": "簡化",
    "Парные": "成對",
    "Лимит": "限制",
    "Слабое": "弱",
    "Среднее": "中",
    "Сильное (PS5)": "強 (PS5)",
    "Вибрация": "震動",
    "Как в Windows": "跟隨系統",
    "Русский": "俄語",
    "Пропускать заставку": "跳過開場",
    "Только 4K-интро": "僅 4K 片頭",
    "Пропускать все": "全部跳過",
    "Не пропускать": "不跳過",
    "Нажатие A": "點按 A",
    "Удержание A": "長按 A",
    "Клик стика": "按下搖桿",
    "Удержание": "長按",
    "Авто · Точность INT8": "自動 · INT8 精度",
    "Авто · Производительность": "自動 · 效能",
    "Авто (1/1)": "自動 (1/1)",
    "Отрисованные": "已渲染",
    "Быстрый": "快速",
    "Свободный": "自由",
    "Куча шейдеров NVIDIA": "NVIDIA 著色器堆積",
    "Сначала отсечение": "優先剔除 (Cull First)",
    "Быстрые таблицы кучи": "快速堆積表",
    "Пакетное копирование": "批次複製",
    "Зеркало видов": "視圖鏡像",
    "Переиспользование списков": "列表複用",
    "Освобождать удержанные": "釋放保留",
    "Макс": "最大",
    "Остановить": "停止",
    "Игра": "遊戲",
    "Профиль консоли": "主機設定檔",
    "Изменить": "變更",
    "Экспериментально": "實驗性",
    "TAAU / Выкл": "TAAU / 關",
    "Стандарт": "標準",
    "Тайловые тени": "分塊陰影",
    "Все": "全部",
    "Глубина резкости": "景深",
    "Виньетка": "暗角",
    "Виньетка при прицеливании": "瞄準暗角",
    "Тёмные края экрана": "螢幕暗邊",
    "Марево": "熱浪",
    "Цветовой фильтр": "色彩濾鏡",
    "Цветовая температура": "色溫",
    "Монитор 1": "顯示器 1",
    "Монитор 2": "顯示器 2",
    "Авто-настройка HDR": "自動 HDR",
    "Яркость меню HDR (nit)": "HDR 介面亮度 (nit)",
    "Тонмаппинг HDR": "HDR 色調映射",
    "Макс. яркость HDR": "HDR 峰值亮度",
    "По дисплею": "顯示器峰值",
    "Клавиатура": "鍵盤",
    "Прозрачность меню (F10)": "選單不透明度 (F10)",
    "Прозрачность статистики (F9)": "統計不透明度 (F9)",
    "Бюджет видеокарты": "顯示卡顯存預算",
    "Кэш текстур": "材質快取 (kept_textures)",
    "Приоритет VRAM": "顯存優先級",
    "Половинное разрешение интерфейса": "半解析度 UI (ui_half)",
    "Потоки компиляции": "編譯執行緒數",
    "+ Добавить папку": "+ 新增資料夾",
    "В разделе «Журналы» проверьте, какие моды не загрузились.": "請在「日誌」中查看哪些模組未能載入。",
    "Всё готово к игре": "一切準備就緒",
    "Выберите папку": "選擇資料夾",
    "Высокая нагрузка на видеопамять": "顯示記憶體佔用過高",
    "ГБ": "GB",
    "ГБ VRAM": "GB 顯示記憶體",
    "ГБ VRAM рекомендуется": "GB 顯示記憶體建議：",
    "Готово": "就緒",
    "Графика": "顯示卡",
    "Для": "對於",
    "Добавить мод": "新增模組",
    "Добавить файл...": "新增檔案...",
    "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.": "僅新增受信任的模組。請將 .dll 或 .asi 檔案直接複製到模組資料夾。",
    "Дополнительная папка модов": "額外模組資料夾",
    "Доступна версия": "有可用更新",
    "Доступна новая версия": "有新版本可用",
    "Доступно обновление": "有可用更新",
    "Журналы": "日誌",
    "Закрыть": "關閉",
    "Изменения вступят в силу при следующем запуске игры.": "變更將在下次啟動遊戲時生效。",
    "Импорт из другой установки": "從其他安裝匯入",
    "К последним": "跳至最新",
    "Компоненты": "執行元件",
    "Моды выключены": "模組已關閉",
    "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.": "可新增包含現有 DLL 的資料夾 — SHA-256 相符的檔案將自動硬連結。",
    "Назначения клавиш и кнопок мыши": "按鍵與滑鼠綁定",
    "Нативные моды": "原生模組",
    "Нативные моды не найдены.": "找不到原生模組。",
    "Не проверено": "未準備",
    "Не удалось загрузить": "載入失敗",
    "Не удалось проверить": "檢查失敗",
    "Необязательно. Моды из этой папки загружаются первыми.": "選用。此資料夾中的模組會優先載入。",
    "Нет": "缺少：",
    "ОЗУ": "記憶體",
    "ОС": "系統",
    "Обзор": "瀏覽",
    "Обновления Tachyon": "Tachyon 更新",
    "Открыть папку кэша шейдеров": "開啟著色器快取資料夾",
    "Открыть папку модов": "開啟模組資料夾",
    "Ошибка обновления": "更新錯誤",
    "Ошибка установки": "安裝錯誤",
    "Папка игры": "遊戲資料夾",
    "Папка кэша шейдеров": "著色器快取資料夾",
    "Папки с компонентами": "本機元件資料夾",
    "Перепроверить всё": "全部重新檢查",
    "Подготовка…": "準備中…",
    "Показать": "顯示",
    "Последнее сохранение:": "最近存檔：",
    "Потоков": "執行緒",
    "Предварительная подготовка шейдеров уменьшает рывки в новых местах.": "提前編譯著色器可減少進入新區域時的卡頓。",
    "Применить": "套用",
    "Применить рекомендуемый": "套用建議預設",
    "Проверено": "已檢查",
    "Проверить": "檢查",
    "Проверить обновления": "檢查更新",
    "Проверка обновлений…": "正在檢查更新…",
    "Проверка…": "檢查中…",
    "Профиль под видеокарту": "顯示記憶體預設檢查",
    "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).": "尚未設定更新儲存庫（launcher.ini 中的 update_repo）。",
    "Свернуть": "最小化",
    "Свой файл bindings.ini (необязательно)": "自訂 bindings.ini（選用）",
    "Скачать": "下載",
    "Слотов сохранения:": "存檔欄位：",
    "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.": "將先備份目前存檔，然後選擇要搜尋的其他資料夾。",
    "Создать копию": "建立備份",
    "Состояние": "狀態",
    "Сохранения и данные": "存檔與資料",
    "Текущая версия": "目前版本",
    "Требуется настройка": "需要設定",
    "Укажите update_repo = owner/repo в launcher.ini": "請在 launcher.ini 中設定 update_repo = owner/repo",
    "Указать папку": "選擇資料夾",
    "Установлена актуальная версия": "已是最新版本",
    "ЦП": "處理器",
    "Что нового в": "更新內容",
    "Шейдеры": "著色器",
    "Ядро Tachyon": "Tachyon 核心",
    "подходит для": "適用於",
    "текущая": "目前",
    "укажите update_repo в launcher.ini для GitHub": "請在 launcher.ini 中設定 update_repo",
  }
};
const NEW_TR = {
 "en": {
  "Left stick sensitivity": "Left stick sensitivity",
  "Left stick response": "Left stick response",
  "Right stick sensitivity": "Right stick sensitivity",
  "Right stick response": "Right stick response",
  "Controller connection": "Controller connection",
  "Vibration strength": "Vibration strength",
  "Haptics boost": "Haptics boost",
  "Trigger strength": "Trigger strength",
  "Aim trigger": "Aim trigger",
  "Shoot trigger": "Shoot trigger",
  "Brake trigger": "Brake trigger",
  "Gas trigger": "Gas trigger",
  "Always on stiffness": "Always on stiffness",
  "Light bar effect": "Light bar effect",
  "Light bar color": "Light bar color",
  "Jason's light bar color": "Jason's light bar color",
  "Lucia's light bar color": "Lucia's light bar color",
  "Wanted stars on player lights": "Wanted stars on player lights",
  "Touchpad": "Touchpad",
  "Touchpad sensitivity": "Touchpad sensitivity",
  "Invert touchpad map": "Invert touchpad map",
  "Swipe up": "Swipe up",
  "Swipe down": "Swipe down",
  "Swipe left": "Swipe left",
  "Swipe right": "Swipe right",
  "Swipe up and hold": "Swipe up and hold",
  "Swipe down and hold": "Swipe down and hold",
  "Swipe left and hold": "Swipe left and hold",
  "Swipe right and hold": "Swipe right and hold",
  "Controller speaker": "Controller speaker",
  "Controller speaker volume": "Controller speaker volume",
  "Mute button": "Mute button",
  "Controller phone and GPS": "Controller phone and GPS",
  "Controller cop scanner": "Controller cop scanner",
  "Left paddle": "Left paddle",
  "Right paddle": "Right paddle",
  "Left Fn": "Left Fn",
  "Right Fn": "Right Fn",
  "Cross / A": "Cross / A",
  "Circle / B": "Circle / B",
  "Square / X": "Square / X",
  "Triangle / Y": "Triangle / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "D-pad up",
  "D-pad down": "D-pad down",
  "D-pad left": "D-pad left",
  "D-pad right": "D-pad right",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Touchpad click / View",
  "Stick response": "Stick response",
  "Connection": "Connection",
  "Vibration and haptics": "Vibration and haptics",
  "Adaptive triggers": "Adaptive triggers",
  "Light bar": "Light bar",
  "Speaker": "Speaker",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Buttons on foot",
  "Buttons driving": "Buttons driving",
  "Buttons boats": "Buttons boats",
  "Buttons aircraft": "Buttons aircraft",
  "Buttons drones": "Buttons drones",
  "linear": "linear",
  "quadratic": "quadratic",
  "auto": "auto",
  "bluetooth": "bluetooth",
  "usb": "usb",
  "off": "off",
  "low": "low",
  "medium": "medium",
  "high": "high",
  "max": "max",
  "on": "on",
  "blue": "blue",
  "red": "red",
  "amber": "amber",
  "magenta": "magenta",
  "green": "green",
  "purple": "purple",
  "white": "white",
  "map": "map",
  "swipes": "swipes",
  "map and swipes": "map and swipes",
  "cross": "cross",
  "circle": "circle",
  "square": "square",
  "triangle": "triangle",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "d-pad up",
  "d-pad down": "d-pad down",
  "d-pad left": "d-pad left",
  "d-pad right": "d-pad right",
  "options": "options",
  "touchpad click": "touchpad click",
  "both": "both",
  "controller speaker": "controller speaker",
  "cross / A": "cross / A",
  "circle / B": "circle / B",
  "square / X": "square / X",
  "triangle / Y": "triangle / Y",
  "options / Menu": "options / Menu",
  "touchpad click / View": "touchpad click / View",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Move forward",
  "Move backward": "Move backward",
  "Move left": "Move left",
  "Move right": "Move right",
  "Sprint / Confirm": "Sprint / Confirm",
  "Jump / Climb": "Jump / Climb",
  "Crouch": "Crouch",
  "Look behind": "Look behind",
  "Dive underwater": "Dive underwater",
  "Auto-sprint": "Auto-sprint",
  "Fire": "Fire",
  "Aim": "Aim",
  "Reload / Cancel": "Reload / Cancel",
  "Weapon wheel": "Weapon wheel",
  "Take cover": "Take cover",
  "Quick throw / Detonate": "Quick throw / Detonate",
  "Switch shoulder": "Switch shoulder",
  "Special ability": "Special ability",
  "Enter / Exit vehicle": "Enter / Exit vehicle",
  "Handbrake": "Handbrake",
  "Horn": "Horn",
  "Headlights": "Headlights",
  "Aim from vehicle": "Aim from vehicle",
  "Turn left": "Turn left",
  "Turn right": "Turn right",
  "Pitch forward": "Pitch forward",
  "Pitch back": "Pitch back",
  "Landing gear": "Landing gear",
  "Aircraft roll left": "Aircraft roll left",
  "Aircraft roll right": "Aircraft roll right",
  "Aircraft fire override": "Aircraft fire override",
  "Interact": "Interact",
  "Phone": "Phone",
  "Map": "Map",
  "Pause menu": "Pause menu",
  "Quick navigation": "Quick navigation",
  "Mouse as right stick": "Mouse as right stick",
  "Right stick up": "Right stick up",
  "Right stick down": "Right stick down",
  "Right stick left": "Right stick left",
  "Right stick right": "Right stick right",
  "On foot": "On foot",
  "Combat": "Combat",
  "Vehicles": "Vehicles",
  "Aircraft": "Aircraft",
  "Phone and menus": "Phone and menus",
  "Minigames": "Minigames",
  "Контроллер": "Controller",
  "Клавиши": "Key bindings"
 },
 "de": {
  "Left stick sensitivity": "Empfindlichkeit linker Stick",
  "Left stick response": "Kurve linker Stick",
  "Right stick sensitivity": "Empfindlichkeit rechter Stick",
  "Right stick response": "Kurve rechter Stick",
  "Controller connection": "Controller-Verbindung",
  "Vibration strength": "Vibrationsstärke",
  "Haptics boost": "Haptik-Verstärkung",
  "Trigger strength": "Triggerstärke",
  "Aim trigger": "Zielen-Trigger",
  "Shoot trigger": "Schießen-Trigger",
  "Brake trigger": "Brems-Trigger",
  "Gas trigger": "Gas-Trigger",
  "Always on stiffness": "Dauerhafte Steifigkeit",
  "Light bar effect": "Leuchtleisten-Effekt",
  "Light bar color": "Leuchtleistenfarbe",
  "Jason's light bar color": "Leuchtleistenfarbe für Jason",
  "Lucia's light bar color": "Leuchtleistenfarbe für Lucia",
  "Wanted stars on player lights": "Fahndungssterne auf den Spieler-LEDs",
  "Touchpad": "Touchpad",
  "Touchpad sensitivity": "Touchpad-Empfindlichkeit",
  "Invert touchpad map": "Touchpad-Karte umkehren",
  "Swipe up": "Nach oben wischen",
  "Swipe down": "Nach unten wischen",
  "Swipe left": "Nach links wischen",
  "Swipe right": "Nach rechts wischen",
  "Swipe up and hold": "Nach oben wischen und halten",
  "Swipe down and hold": "Nach unten wischen und halten",
  "Swipe left and hold": "Nach links wischen und halten",
  "Swipe right and hold": "Nach rechts wischen und halten",
  "Controller speaker": "Controller-Lautsprecher",
  "Controller speaker volume": "Lautstärke des Controller-Lautsprechers",
  "Mute button": "Stummtaste",
  "Controller phone and GPS": "Telefon und GPS am Controller",
  "Controller cop scanner": "Polizeifunk am Controller",
  "Left paddle": "Linkes Paddle",
  "Right paddle": "Rechtes Paddle",
  "Left Fn": "Linke Fn-Taste",
  "Right Fn": "Rechte Fn-Taste",
  "Cross / A": "Kreuz / A",
  "Circle / B": "Kreis / B",
  "Square / X": "Quadrat / X",
  "Triangle / Y": "Dreieck / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Steuerkreuz oben",
  "D-pad down": "Steuerkreuz unten",
  "D-pad left": "Steuerkreuz links",
  "D-pad right": "Steuerkreuz rechts",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Touchpad-Klick / View",
  "Stick response": "Stick-Reaktion",
  "Connection": "Verbindung",
  "Vibration and haptics": "Vibration und Haptik",
  "Adaptive triggers": "Adaptive Trigger",
  "Light bar": "Lichtleiste",
  "Speaker": "Lautsprecher",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Tasten zu Fuß",
  "Buttons driving": "Tasten beim Fahren",
  "Buttons boats": "Tasten auf Booten",
  "Buttons aircraft": "Tasten im Flugzeug",
  "Buttons drones": "Tasten für Drohnen",
  "linear": "Linear",
  "quadratic": "Quadratisch",
  "auto": "Auto",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Aus",
  "low": "Niedrig",
  "medium": "Mittel",
  "high": "Hoch",
  "max": "Max",
  "on": "Ein",
  "blue": "Blau",
  "red": "Rot",
  "amber": "Bernstein",
  "magenta": "Magenta",
  "green": "Grün",
  "purple": "Lila",
  "white": "Weiß",
  "map": "Karte",
  "swipes": "Wischen",
  "map and swipes": "Karte und Wischen",
  "cross": "Kreuz",
  "circle": "Kreis",
  "square": "Quadrat",
  "triangle": "Dreieck",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Steuerkreuz oben",
  "d-pad down": "Steuerkreuz unten",
  "d-pad left": "Steuerkreuz links",
  "d-pad right": "Steuerkreuz rechts",
  "options": "Options",
  "touchpad click": "Touchpad-Klick",
  "both": "Beide",
  "controller speaker": "Controller-Lautsprecher",
  "cross / A": "Kreuz / A",
  "circle / B": "Kreis / B",
  "square / X": "Quadrat / X",
  "triangle / Y": "Dreieck / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Touchpad-Klick / View",
  "Клавиатура и мышь": "Tastatur und Maus",
  "Прямое прицеливание мышью 1:1": "Natives 1:1-Zielen mit der Maus",
  "Чувствительность колеса оружия": "Empfindlichkeit des Waffenrads",
  "Инверсия оси Y": "Y-Achse umkehren",
  "Курсор мыши в меню и на карте": "Mauszeiger in Menüs und auf der Karte",
  "Смена оружия колёсиком мыши": "Waffenwechsel per Mausrad",
  "Значки кнопок": "Tastensymbole",
  "Дополнительные клавиши на ПК": "Zusätzliche PC-Tasten",
  "Рыскание на бамперах (авиация)": "Flugzeug-Bumper-Gieren",
  "Полёт без NumPad": "Flugzeug ohne NumPad",
  "Совпадение раскладки геймпада": "Automatische Controller-Belegung",
  "Управление транспортом с клавиатуры": "Tastatursteuerung pro Sitz (Fahren & Fliegen)",
  "Автоцентрирование камеры транспорта": "Fahrzeugkamera automatisch zentrieren",
  "Нарастание газа на клавиатуре": "Gas-Anstieg per Tastatur",
  "Режим спринта": "Sprintmodus",
  "Нажатие A": "Tippen A",
  "Удержание A": "A halten",
  "Удержание": "Halten",
  "Выкл": "Aus",
  "Вкл": "Ein",
  "Авто": "Auto",
  "Клавиатура": "Tastatur",
  "Клик стика": "Stick-Klick",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Vorwärts bewegen",
  "Move backward": "Rückwärts bewegen",
  "Move left": "Nach links bewegen",
  "Move right": "Nach rechts bewegen",
  "Sprint / Confirm": "Sprinten / Bestätigen",
  "Jump / Climb": "Springen / Klettern",
  "Crouch": "Ducken",
  "Look behind": "Nach hinten schauen",
  "Dive underwater": "Tauchen",
  "Auto-sprint": "Auto-Sprint",
  "Fire": "Feuern",
  "Aim": "Zielen",
  "Reload / Cancel": "Nachladen / Abbrechen",
  "Weapon wheel": "Waffenrad",
  "Take cover": "Deckung suchen",
  "Quick throw / Detonate": "Schnellwurf / Zünden",
  "Switch shoulder": "Schulter wechseln",
  "Special ability": "Spezialfähigkeit",
  "Enter / Exit vehicle": "Einsteigen / Aussteigen",
  "Handbrake": "Handbremse",
  "Horn": "Hupe",
  "Headlights": "Scheinwerfer",
  "Aim from vehicle": "Aus Fahrzeug zielen",
  "Turn left": "Links gieren",
  "Turn right": "Rechts gieren",
  "Pitch forward": "Nase nach unten",
  "Pitch back": "Nase nach oben",
  "Landing gear": "Fahrwerk",
  "Aircraft roll left": "Links rollen",
  "Aircraft roll right": "Rechts rollen",
  "Aircraft fire override": "Flugzeugfeuer",
  "Interact": "Interagieren",
  "Phone": "Telefon",
  "Map": "Karte",
  "Pause menu": "Pausenmenü",
  "Quick navigation": "Schnellnavigation",
  "Mouse as right stick": "Maus als rechter Stick",
  "Right stick up": "Rechter Stick hoch",
  "Right stick down": "Rechter Stick runter",
  "Right stick left": "Rechter Stick links",
  "Right stick right": "Rechter Stick rechts",
  "On foot": "Zu Fuß",
  "Combat": "Kampf",
  "Vehicles": "Fahrzeuge",
  "Aircraft": "Flugzeuge",
  "Phone and menus": "Telefon & Menüs",
  "Minigames": "Minispiele",
  "Контроллер": "Controller",
  "Клавиши": "Tastenbelegung"
 },
 "es": {
  "Left stick sensitivity": "Sensibilidad del stick izquierdo",
  "Left stick response": "Curva del stick izquierdo",
  "Right stick sensitivity": "Sensibilidad del stick derecho",
  "Right stick response": "Curva del stick derecho",
  "Controller connection": "Conexión del mando",
  "Vibration strength": "Intensidad de la vibración",
  "Haptics boost": "Refuerzo háptico",
  "Trigger strength": "Intensidad de los gatillos",
  "Aim trigger": "Gatillo de apuntar",
  "Shoot trigger": "Gatillo de disparar",
  "Brake trigger": "Gatillo de freno",
  "Gas trigger": "Gatillo de acelerador",
  "Always on stiffness": "Rigidez permanente",
  "Light bar effect": "Efecto de la barra luminosa",
  "Light bar color": "Color de la barra luminosa",
  "Jason's light bar color": "Color de la barra luminosa de Jason",
  "Lucia's light bar color": "Color de la barra luminosa de Lucia",
  "Wanted stars on player lights": "Estrellas de búsqueda en las luces de jugador",
  "Touchpad": "Panel táctil",
  "Touchpad sensitivity": "Sensibilidad del panel táctil",
  "Invert touchpad map": "Invertir mapa del panel táctil",
  "Swipe up": "Deslizar hacia arriba",
  "Swipe down": "Deslizar hacia abajo",
  "Swipe left": "Deslizar a la izquierda",
  "Swipe right": "Deslizar a la derecha",
  "Swipe up and hold": "Deslizar hacia arriba y mantener",
  "Swipe down and hold": "Deslizar hacia abajo y mantener",
  "Swipe left and hold": "Deslizar a la izquierda y mantener",
  "Swipe right and hold": "Deslizar a la derecha y mantener",
  "Controller speaker": "Altavoz del mando",
  "Controller speaker volume": "Volumen del altavoz del mando",
  "Mute button": "Botón de silencio",
  "Controller phone and GPS": "Teléfono y GPS en el mando",
  "Controller cop scanner": "Radio policial en el mando",
  "Left paddle": "Paleta izquierda",
  "Right paddle": "Paleta derecha",
  "Left Fn": "Fn izquierdo",
  "Right Fn": "Fn derecho",
  "Cross / A": "Cruz / A",
  "Circle / B": "Círculo / B",
  "Square / X": "Cuadrado / X",
  "Triangle / Y": "Triángulo / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Cruceta arriba",
  "D-pad down": "Cruceta abajo",
  "D-pad left": "Cruceta izquierda",
  "D-pad right": "Cruceta derecha",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Clic del panel táctil / View",
  "Stick response": "Respuesta de los sticks",
  "Connection": "Conexión",
  "Vibration and haptics": "Vibración y háptica",
  "Adaptive triggers": "Gatillos adaptativos",
  "Light bar": "Barra de luz",
  "Speaker": "Altavoz",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Botones a pie",
  "Buttons driving": "Botones al conducir",
  "Buttons boats": "Botones en barcos",
  "Buttons aircraft": "Botones en aeronaves",
  "Buttons drones": "Botones de drones",
  "linear": "Lineal",
  "quadratic": "Cuadrática",
  "auto": "Auto",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Desactivado",
  "low": "Bajo",
  "medium": "Medio",
  "high": "Alto",
  "max": "Máx.",
  "on": "Activado",
  "blue": "Azul",
  "red": "Rojo",
  "amber": "Ámbar",
  "magenta": "Magenta",
  "green": "Verde",
  "purple": "Morado",
  "white": "Blanco",
  "map": "Mapa",
  "swipes": "Deslizamientos",
  "map and swipes": "Mapa y deslizamientos",
  "cross": "Cruz",
  "circle": "Círculo",
  "square": "Cuadrado",
  "triangle": "Triángulo",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Cruceta arriba",
  "d-pad down": "Cruceta abajo",
  "d-pad left": "Cruceta izquierda",
  "d-pad right": "Cruceta derecha",
  "options": "Options",
  "touchpad click": "Clic del panel táctil",
  "both": "Ambos",
  "controller speaker": "Altavoz del mando",
  "cross / A": "Cruz / A",
  "circle / B": "Círculo / B",
  "square / X": "Cuadrado / X",
  "triangle / Y": "Triángulo / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Clic del panel táctil / View",
  "Клавиатура и мышь": "Teclado y ratón",
  "Прямое прицеливание мышью 1:1": "Apuntado nativo 1:1 con ratón",
  "Чувствительность колеса оружия": "Sensibilidad de la rueda de armas",
  "Инверсия оси Y": "Invertir eje Y",
  "Курсор мыши в меню и на карте": "Cursor del ratón en menús y mapa",
  "Смена оружия колёсиком мыши": "Cambiar de arma con la rueda",
  "Значки кнопок": "Iconos de botones",
  "Дополнительные клавиши на ПК": "Teclas adicionales de PC",
  "Рыскание на бамперах (авиация)": "Guiñada con botones L/R",
  "Полёт без NumPad": "Vuelo sin teclado numérico",
  "Совпадение раскладки геймпада": "Distribución automática del mando",
  "Управление транспортом с клавиатуры": "Conducción y vuelo con teclado según el asiento",
  "Автоцентрирование камеры транспорта": "Centrado automático de cámara en vehículos",
  "Нарастание газа на клавиатуре": "Rampa de acelerador del teclado",
  "Режим спринта": "Modo de carrera",
  "Нажатие A": "Tocar A",
  "Удержание A": "Mantener A",
  "Удержание": "Mantener",
  "Выкл": "Desactivado",
  "Вкл": "Activado",
  "Авто": "Auto",
  "Клавиатура": "Teclado",
  "Клик стика": "Clic del stick",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Avanzar",
  "Move backward": "Retroceder",
  "Move left": "Mover a la izquierda",
  "Move right": "Mover a la derecha",
  "Sprint / Confirm": "Esprintar / Confirmar",
  "Jump / Climb": "Saltar / Trepar",
  "Crouch": "Agacharse",
  "Look behind": "Mirar atrás",
  "Dive underwater": "Bucear",
  "Auto-sprint": "Esprint automático",
  "Fire": "Disparar",
  "Aim": "Apuntar",
  "Reload / Cancel": "Recargar / Cancelar",
  "Weapon wheel": "Rueda de armas",
  "Take cover": "Cubrirse",
  "Quick throw / Detonate": "Lanzamiento rápido / Detonar",
  "Switch shoulder": "Cambiar de hombro",
  "Special ability": "Habilidad especial",
  "Enter / Exit vehicle": "Subir / Bajar del vehículo",
  "Handbrake": "Freno de mano",
  "Horn": "Claxon",
  "Headlights": "Luces",
  "Aim from vehicle": "Apuntar desde vehículo",
  "Turn left": "Virar a la izquierda",
  "Turn right": "Virar a la derecha",
  "Pitch forward": "Cabeceo abajo",
  "Pitch back": "Cabeceo arriba",
  "Landing gear": "Tren de aterrizaje",
  "Aircraft roll left": "Alabeo izquierda",
  "Aircraft roll right": "Alabeo derecha",
  "Aircraft fire override": "Disparo de aeronave",
  "Interact": "Interactuar",
  "Phone": "Teléfono",
  "Map": "Mapa",
  "Pause menu": "Menú de pausa",
  "Quick navigation": "Navegación rápida",
  "Mouse as right stick": "Ratón como stick derecho",
  "Right stick up": "Stick derecho arriba",
  "Right stick down": "Stick derecho abajo",
  "Right stick left": "Stick derecho izquierda",
  "Right stick right": "Stick derecho derecha",
  "On foot": "A pie",
  "Combat": "Combate",
  "Vehicles": "Vehículos",
  "Aircraft": "Aeronaves",
  "Phone and menus": "Teléfono y menús",
  "Minigames": "Minijuegos",
  "Контроллер": "Mando",
  "Клавиши": "Teclas"
 },
 "fr": {
  "Left stick sensitivity": "Sensibilité du stick gauche",
  "Left stick response": "Courbe du stick gauche",
  "Right stick sensitivity": "Sensibilité du stick droit",
  "Right stick response": "Courbe du stick droit",
  "Controller connection": "Connexion de la manette",
  "Vibration strength": "Intensité des vibrations",
  "Haptics boost": "Renfort haptique",
  "Trigger strength": "Force des gâchettes",
  "Aim trigger": "Gâchette de visée",
  "Shoot trigger": "Gâchette de tir",
  "Brake trigger": "Gâchette de frein",
  "Gas trigger": "Gâchette d'accélérateur",
  "Always on stiffness": "Rigidité permanente",
  "Light bar effect": "Effet de la barre lumineuse",
  "Light bar color": "Couleur de la barre lumineuse",
  "Jason's light bar color": "Couleur de la barre lumineuse de Jason",
  "Lucia's light bar color": "Couleur de la barre lumineuse de Lucia",
  "Wanted stars on player lights": "Étoiles de recherche sur les voyants joueur",
  "Touchpad": "Pavé tactile",
  "Touchpad sensitivity": "Sensibilité du pavé tactile",
  "Invert touchpad map": "Inverser la carte au pavé tactile",
  "Swipe up": "Balayer vers le haut",
  "Swipe down": "Balayer vers le bas",
  "Swipe left": "Balayer vers la gauche",
  "Swipe right": "Balayer vers la droite",
  "Swipe up and hold": "Balayer vers le haut et maintenir",
  "Swipe down and hold": "Balayer vers le bas et maintenir",
  "Swipe left and hold": "Balayer vers la gauche et maintenir",
  "Swipe right and hold": "Balayer vers la droite et maintenir",
  "Controller speaker": "Haut-parleur de la manette",
  "Controller speaker volume": "Volume du haut-parleur de la manette",
  "Mute button": "Bouton muet",
  "Controller phone and GPS": "Téléphone et GPS sur la manette",
  "Controller cop scanner": "Radio de police sur la manette",
  "Left paddle": "Palette gauche",
  "Right paddle": "Palette droite",
  "Left Fn": "Fn gauche",
  "Right Fn": "Fn droite",
  "Cross / A": "Croix / A",
  "Circle / B": "Cercle / B",
  "Square / X": "Carré / X",
  "Triangle / Y": "Triangle / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Croix directionnelle haut",
  "D-pad down": "Croix directionnelle bas",
  "D-pad left": "Croix gauche",
  "D-pad right": "Croix directionnelle droite",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Clic du pavé tactile / View",
  "Stick response": "Réponse des sticks",
  "Connection": "Connexion",
  "Vibration and haptics": "Vibration et haptique",
  "Adaptive triggers": "Gâchettes adaptatives",
  "Light bar": "Barre lumineuse",
  "Speaker": "Haut-parleur",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Boutons à pied",
  "Buttons driving": "Boutons en conduite",
  "Buttons boats": "Boutons en bateau",
  "Buttons aircraft": "Boutons en avion",
  "Buttons drones": "Boutons de drone",
  "linear": "Linéaire",
  "quadratic": "Quadratique",
  "auto": "Automatique",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Désactivé",
  "low": "Bas",
  "medium": "Moyen",
  "high": "Élevé",
  "max": "Max",
  "on": "Activé",
  "blue": "Bleu",
  "red": "Rouge",
  "amber": "Ambre",
  "magenta": "Magenta",
  "green": "Vert",
  "purple": "Violet",
  "white": "Blanc",
  "map": "Carte",
  "swipes": "Balayages",
  "map and swipes": "Carte et balayages",
  "cross": "Croix",
  "circle": "Cercle",
  "square": "Carré",
  "triangle": "Triangle",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Croix directionnelle haut",
  "d-pad down": "Croix directionnelle bas",
  "d-pad left": "Croix directionnelle gauche",
  "d-pad right": "Croix directionnelle droite",
  "options": "Options",
  "touchpad click": "Clic du pavé tactile",
  "both": "Les deux",
  "controller speaker": "Haut-parleur de la manette",
  "cross / A": "Croix / A",
  "circle / B": "Cercle / B",
  "square / X": "Carré / X",
  "triangle / Y": "Triangle / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Clic du pavé tactile / View",
  "Клавиатура и мышь": "Clavier et souris",
  "Прямое прицеливание мышью 1:1": "Visée souris native 1:1",
  "Чувствительность колеса оружия": "Sensibilité de la roue des armes",
  "Инверсия оси Y": "Inverser l’axe Y",
  "Курсор мыши в меню и на карте": "Curseur de souris des menus et de la carte",
  "Смена оружия колёсиком мыши": "Changer d’arme à la molette",
  "Значки кнопок": "Icônes des boutons",
  "Дополнительные клавиши на ПК": "Touches PC supplémentaires",
  "Рыскание на бамперах (авиация)": "Lacet sur gâchettes LB/RB",
  "Полёт без NumPad": "Vol sans pavé numérique",
  "Совпадение раскладки геймпада": "Configuration automatique de la manette",
  "Управление транспортом с клавиатуры": "Conduite et pilotage au clavier par siège",
  "Автоцентрирование камеры транспорта": "Recentrage auto de la caméra en véhicule",
  "Нарастание газа на клавиатуре": "Montée de l’accélérateur au clavier",
  "Режим спринта": "Mode sprint",
  "Нажатие A": "Appui A",
  "Удержание A": "Maintenir A",
  "Удержание": "Maintenir",
  "Выкл": "Désactivé",
  "Вкл": "Activé",
  "Авто": "Automatique",
  "Клавиатура": "Clavier",
  "Клик стика": "Clic du stick",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Avancer",
  "Move backward": "Reculer",
  "Move left": "Aller à gauche",
  "Move right": "Aller à droite",
  "Sprint / Confirm": "Sprinter / Confirmer",
  "Jump / Climb": "Sauter / Grimper",
  "Crouch": "S’accroupir",
  "Look behind": "Regarder derrière",
  "Dive underwater": "Plonger",
  "Auto-sprint": "Sprint auto",
  "Fire": "Tirer",
  "Aim": "Viser",
  "Reload / Cancel": "Recharger / Annuler",
  "Weapon wheel": "Roue des armes",
  "Take cover": "Se mettre à couvert",
  "Quick throw / Detonate": "Lancer rapide / Détoner",
  "Switch shoulder": "Changer d’épaule",
  "Special ability": "Capacité spéciale",
  "Enter / Exit vehicle": "Monter / Descendre",
  "Handbrake": "Frein à main",
  "Horn": "Klaxon",
  "Headlights": "Phares",
  "Aim from vehicle": "Viser en véhicule",
  "Turn left": "Lacet gauche",
  "Turn right": "Lacet droite",
  "Pitch forward": "Piquer",
  "Pitch back": "Cabrer",
  "Landing gear": "Train d’atterrissage",
  "Aircraft roll left": "Roulis gauche",
  "Aircraft roll right": "Roulis droite",
  "Aircraft fire override": "Tir aérien",
  "Interact": "Interagir",
  "Phone": "Téléphone",
  "Map": "Carte",
  "Pause menu": "Menu pause",
  "Quick navigation": "Navigation rapide",
  "Mouse as right stick": "Souris comme stick droit",
  "Right stick up": "Stick droit haut",
  "Right stick down": "Stick droit bas",
  "Right stick left": "Stick droit gauche",
  "Right stick right": "Stick droit droite",
  "On foot": "À pied",
  "Combat": "Combat",
  "Vehicles": "Véhicules",
  "Aircraft": "Aéronefs",
  "Phone and menus": "Téléphone et menus",
  "Minigames": "Mini-jeux",
  "Контроллер": "Manette",
  "Клавиши": "Raccourcis"
 },
 "pl": {
  "Left stick sensitivity": "Czułość lewej gałki",
  "Left stick response": "Krzywa lewej gałki",
  "Right stick sensitivity": "Czułość prawej gałki",
  "Right stick response": "Krzywa prawej gałki",
  "Controller connection": "Połączenie kontrolera",
  "Vibration strength": "Siła wibracji",
  "Haptics boost": "Wzmocnienie haptyki",
  "Trigger strength": "Siła oporu spustów",
  "Aim trigger": "Spust celowania",
  "Shoot trigger": "Spust strzału",
  "Brake trigger": "Spust hamulca",
  "Gas trigger": "Spust gazu",
  "Always on stiffness": "Stała sztywność",
  "Light bar effect": "Efekt listwy świetlnej",
  "Light bar color": "Kolor listwy świetlnej",
  "Jason's light bar color": "Kolor listwy świetlnej Jasona",
  "Lucia's light bar color": "Kolor listwy świetlnej Lucii",
  "Wanted stars on player lights": "Gwiazdki poszukiwania na diodach gracza",
  "Touchpad": "Panel dotykowy",
  "Touchpad sensitivity": "Czułość touchpada",
  "Invert touchpad map": "Odwróć mapę touchpada",
  "Swipe up": "Przesunięcie w górę",
  "Swipe down": "Przesunięcie w dół",
  "Swipe left": "Przesunięcie w lewo",
  "Swipe right": "Przesunięcie w prawo",
  "Swipe up and hold": "Przesunięcie w górę i przytrzymanie",
  "Swipe down and hold": "Przesunięcie w dół i przytrzymanie",
  "Swipe left and hold": "Przesunięcie w lewo i przytrzymanie",
  "Swipe right and hold": "Przesunięcie w prawo i przytrzymanie",
  "Controller speaker": "Głośnik kontrolera",
  "Controller speaker volume": "Głośność głośnika kontrolera",
  "Mute button": "Przycisk wyciszenia",
  "Controller phone and GPS": "Telefon i GPS na kontrolerze",
  "Controller cop scanner": "Radio policyjne w kontrolerze",
  "Left paddle": "Lewa łopatka",
  "Right paddle": "Prawa łopatka",
  "Left Fn": "Lewy Fn",
  "Right Fn": "Prawy Fn",
  "Cross / A": "Krzyżyk / A",
  "Circle / B": "Kółko / B",
  "Square / X": "Kwadrat / X",
  "Triangle / Y": "Trójkąt / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Krzyżak w górę",
  "D-pad down": "Krzyżak w dół",
  "D-pad left": "Krzyżak w lewo",
  "D-pad right": "Krzyżak w prawo",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Kliknięcie touchpada / View",
  "Stick response": "Reakcja drążków",
  "Connection": "Połączenie",
  "Vibration and haptics": "Wibracje i haptyka",
  "Adaptive triggers": "Adaptacyjne spusty",
  "Light bar": "Pasek świetlny",
  "Speaker": "Głośnik",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Przyciski pieszo",
  "Buttons driving": "Przyciski podczas jazdy",
  "Buttons boats": "Przyciski na łodziach",
  "Buttons aircraft": "Przyciski w samolocie",
  "Buttons drones": "Przyciski dronów",
  "linear": "Liniowa",
  "quadratic": "Kwadratowa",
  "auto": "Auto",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Wył.",
  "low": "Niska",
  "medium": "Średnia",
  "high": "Wysoka",
  "max": "Maks.",
  "on": "Wł.",
  "blue": "Niebieski",
  "red": "Czerwony",
  "amber": "Bursztynowy",
  "magenta": "Magenta",
  "green": "Zielony",
  "purple": "Fioletowy",
  "white": "Biały",
  "map": "Mapa",
  "swipes": "Przesunięcia",
  "map and swipes": "Mapa i przesunięcia",
  "cross": "Krzyżyk",
  "circle": "Kółko",
  "square": "Kwadrat",
  "triangle": "Trójkąt",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Krzyżak w górę",
  "d-pad down": "Krzyżak w dół",
  "d-pad left": "Krzyżak w lewo",
  "d-pad right": "Krzyżak w prawo",
  "options": "Options",
  "touchpad click": "Kliknięcie touchpada",
  "both": "Oba",
  "controller speaker": "Głośnik kontrolera",
  "cross / A": "Krzyżyk / A",
  "circle / B": "Kółko / B",
  "square / X": "Kwadrat / X",
  "triangle / Y": "Trójkąt / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Kliknięcie touchpada / View",
  "Клавиатура и мышь": "Klawiatura i mysz",
  "Прямое прицеливание мышью 1:1": "Natywne celowanie myszą 1:1",
  "Чувствительность колеса оружия": "Czułość koła broni",
  "Инверсия оси Y": "Odwróć oś Y",
  "Курсор мыши в меню и на карте": "Kursor myszy w menu i na mapie",
  "Смена оружия колёсиком мыши": "Zmiana broni kółkiem myszy",
  "Значки кнопок": "Ikony przycisków",
  "Дополнительные клавиши на ПК": "Dodatkowe klawisze na PC",
  "Рыскание на бамперах (авиация)": "Odchylanie na bumperach",
  "Полёт без NumPad": "Lot bez NumPada",
  "Совпадение раскладки геймпада": "Automatyczny układ kontrolera",
  "Управление транспортом с клавиатуры": "Jazda i lot z klawiatury zależnie od miejsca w pojeździe",
  "Автоцентрирование камеры транспорта": "Automatyczne centrowanie kamery w pojeździe",
  "Нарастание газа на клавиатуре": "Narastanie gazu z klawiatury",
  "Режим спринта": "Tryb sprintu",
  "Нажатие A": "Stuknięcie A",
  "Удержание A": "Przytrzymaj A",
  "Удержание": "Przytrzymaj",
  "Выкл": "Wył.",
  "Вкл": "Wł.",
  "Авто": "Auto",
  "Клавиатура": "Klawiatura",
  "Клик стика": "Kliknięcie drążka",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Ruch do przodu",
  "Move backward": "Ruch do tyłu",
  "Move left": "Ruch w lewo",
  "Move right": "Ruch w prawo",
  "Sprint / Confirm": "Sprint / Zatwierdź",
  "Jump / Climb": "Skok / Wspinaczka",
  "Crouch": "Kucnięcie",
  "Look behind": "Spójrz za siebie",
  "Dive underwater": "Nurkowanie",
  "Auto-sprint": "Auto-sprint",
  "Fire": "Strzał",
  "Aim": "Celowanie",
  "Reload / Cancel": "Przeładuj / Anuluj",
  "Weapon wheel": "Koło broni",
  "Take cover": "Osłona",
  "Quick throw / Detonate": "Szybki rzut / Detonacja",
  "Switch shoulder": "Zmiana ramienia",
  "Special ability": "Zdolność specjalna",
  "Enter / Exit vehicle": "Wejdź / Wyjdź z pojazdu",
  "Handbrake": "Hamulec ręczny",
  "Horn": "Klakson",
  "Headlights": "Reflektory",
  "Aim from vehicle": "Celowanie z pojazdu",
  "Turn left": "Odchylenie w lewo",
  "Turn right": "Odchylenie w prawo",
  "Pitch forward": "Pochylenie w dół",
  "Pitch back": "Pochylenie w górę",
  "Landing gear": "Podwozie",
  "Aircraft roll left": "Przechył w lewo",
  "Aircraft roll right": "Przechył w prawo",
  "Aircraft fire override": "Ogień z samolotu",
  "Interact": "Interakcja",
  "Phone": "Telefon",
  "Map": "Mapa",
  "Pause menu": "Menu pauzy",
  "Quick navigation": "Szybka nawigacja",
  "Mouse as right stick": "Mysz jako prawy drążek",
  "Right stick up": "Prawy drążek w górę",
  "Right stick down": "Prawy drążek w dół",
  "Right stick left": "Prawy drążek w lewo",
  "Right stick right": "Prawy drążek w prawo",
  "On foot": "Pieszo",
  "Combat": "Walka",
  "Vehicles": "Pojazdy",
  "Aircraft": "Lotnictwo",
  "Phone and menus": "Telefon i menu",
  "Minigames": "Minigry",
  "Контроллер": "Kontroler",
  "Клавиши": "Przypisanie klawiszy"
 },
 "pt-BR": {
  "Left stick sensitivity": "Sensibilidade do analógico esquerdo",
  "Left stick response": "Curva do analógico esquerdo",
  "Right stick sensitivity": "Sensibilidade do analógico direito",
  "Right stick response": "Curva do analógico direito",
  "Controller connection": "Conexão do controle",
  "Vibration strength": "Intensidade da vibração",
  "Haptics boost": "Reforço háptico",
  "Trigger strength": "Força dos gatilhos",
  "Aim trigger": "Gatilho de mirar",
  "Shoot trigger": "Gatilho de atirar",
  "Brake trigger": "Gatilho de freio",
  "Gas trigger": "Gatilho de acelerador",
  "Always on stiffness": "Rigidez sempre ativa",
  "Light bar effect": "Efeito da barra de luz",
  "Light bar color": "Cor da barra de luz",
  "Jason's light bar color": "Cor da barra de luz do Jason",
  "Lucia's light bar color": "Cor da barra de luz da Lucia",
  "Wanted stars on player lights": "Estrelas de procurado nas luzes de jogador",
  "Touchpad": "Touchpad",
  "Touchpad sensitivity": "Sensibilidade do touchpad",
  "Invert touchpad map": "Inverter mapa do touchpad",
  "Swipe up": "Deslizar para cima",
  "Swipe down": "Deslizar para baixo",
  "Swipe left": "Deslizar para a esquerda",
  "Swipe right": "Deslizar para a direita",
  "Swipe up and hold": "Deslizar para cima e segurar",
  "Swipe down and hold": "Deslizar para baixo e segurar",
  "Swipe left and hold": "Deslizar para a esquerda e segurar",
  "Swipe right and hold": "Deslizar para a direita e segurar",
  "Controller speaker": "Alto-falante do controle",
  "Controller speaker volume": "Volume do alto-falante do controle",
  "Mute button": "Botão de mudo",
  "Controller phone and GPS": "Telefone e GPS no controle",
  "Controller cop scanner": "Rádio da polícia no controle",
  "Left paddle": "Paleta esquerda",
  "Right paddle": "Paleta direita",
  "Left Fn": "Fn esquerdo",
  "Right Fn": "Fn direito",
  "Cross / A": "Cruz / A",
  "Circle / B": "Círculo / B",
  "Square / X": "Quadrado / X",
  "Triangle / Y": "Triângulo / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Direcional para cima",
  "D-pad down": "Direcional para baixo",
  "D-pad left": "Direcional esquerda",
  "D-pad right": "Direcional para a direita",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Clique do touchpad / View",
  "Stick response": "Resposta dos analógicos",
  "Connection": "Conexão",
  "Vibration and haptics": "Vibração e háptica",
  "Adaptive triggers": "Gatilhos adaptativos",
  "Light bar": "Barra de luz",
  "Speaker": "Alto-falante",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Botões a pé",
  "Buttons driving": "Botões ao dirigir",
  "Buttons boats": "Botões em barcos",
  "Buttons aircraft": "Botões em aeronaves",
  "Buttons drones": "Botões de drones",
  "linear": "Linear",
  "quadratic": "Quadrática",
  "auto": "Auto",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Desativado",
  "low": "Baixo",
  "medium": "Médio",
  "high": "Alto",
  "max": "Máx.",
  "on": "Ativado",
  "blue": "Azul",
  "red": "Vermelho",
  "amber": "Âmbar",
  "magenta": "Magenta",
  "green": "Verde",
  "purple": "Roxo",
  "white": "Branco",
  "map": "Mapa",
  "swipes": "Deslizes",
  "map and swipes": "Mapa e deslizes",
  "cross": "Cruz",
  "circle": "Círculo",
  "square": "Quadrado",
  "triangle": "Triângulo",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Direcional para cima",
  "d-pad down": "Direcional para baixo",
  "d-pad left": "Direcional para a esquerda",
  "d-pad right": "Direcional para a direita",
  "options": "Options",
  "touchpad click": "Clique do touchpad",
  "both": "Ambos",
  "controller speaker": "Alto-falante do controle",
  "cross / A": "Cruz / A",
  "circle / B": "Círculo / B",
  "square / X": "Quadrado / X",
  "triangle / Y": "Triângulo / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Clique do touchpad / View",
  "Клавиатура и мышь": "Teclado e mouse",
  "Прямое прицеливание мышью 1:1": "Mira nativa 1:1 com o mouse",
  "Чувствительность колеса оружия": "Sensibilidade da roda de armas",
  "Инверсия оси Y": "Inverter eixo Y",
  "Курсор мыши в меню и на карте": "Cursor do mouse nos menus e no mapa",
  "Смена оружия колёсиком мыши": "Trocar de arma com a roda do mouse",
  "Значки кнопок": "Ícones dos botões",
  "Дополнительные клавиши на ПК": "Teclas extras no PC",
  "Рыскание на бамперах (авиация)": "Guinada nos botões L/R",
  "Полёт без NumPad": "Voo sem teclado numérico",
  "Совпадение раскладки геймпада": "Layout automático do controle",
  "Управление транспортом с клавиатуры": "Controles de veículos no teclado",
  "Автоцентрирование камеры транспорта": "Centralização automática da câmera em veículos",
  "Нарастание газа на клавиатуре": "Rampa do acelerador no teclado",
  "Режим спринта": "Modo de corrida",
  "Нажатие A": "Toque A",
  "Удержание A": "Segurar A",
  "Удержание": "Segurar",
  "Выкл": "Desativado",
  "Вкл": "Ativado",
  "Авто": "Auto",
  "Клавиатура": "Teclado",
  "Клик стика": "Clique do analógico",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "Mover para frente",
  "Move backward": "Mover para trás",
  "Move left": "Mover para a esquerda",
  "Move right": "Mover para a direita",
  "Sprint / Confirm": "Correr / Confirmar",
  "Jump / Climb": "Pular / Escalar",
  "Crouch": "Agachar",
  "Look behind": "Olhar para trás",
  "Dive underwater": "Mergulhar",
  "Auto-sprint": "Corrida automática",
  "Fire": "Atirar",
  "Aim": "Mirar",
  "Reload / Cancel": "Recarregar / Cancelar",
  "Weapon wheel": "Roda de armas",
  "Take cover": "Proteger-se",
  "Quick throw / Detonate": "Arremesso rápido / Detonar",
  "Switch shoulder": "Trocar ombro",
  "Special ability": "Habilidade especial",
  "Enter / Exit vehicle": "Entrar / Sair do veículo",
  "Handbrake": "Freio de mão",
  "Horn": "Buzina",
  "Headlights": "Faróis",
  "Aim from vehicle": "Mirar do veículo",
  "Turn left": "Virar à esquerda",
  "Turn right": "Virar à direita",
  "Pitch forward": "Inclinar para baixo",
  "Pitch back": "Inclinar para cima",
  "Landing gear": "Trem de pouso",
  "Aircraft roll left": "Rolar à esquerda",
  "Aircraft roll right": "Rolar à direita",
  "Aircraft fire override": "Disparo aéreo",
  "Interact": "Interagir",
  "Phone": "Celular",
  "Map": "Mapa",
  "Pause menu": "Menu de pausa",
  "Quick navigation": "Navegação rápida",
  "Mouse as right stick": "Mouse como analógico direito",
  "Right stick up": "Analógico direito cima",
  "Right stick down": "Analógico direito baixo",
  "Right stick left": "Analógico direito esquerda",
  "Right stick right": "Analógico direito direita",
  "On foot": "A pé",
  "Combat": "Combate",
  "Vehicles": "Veículos",
  "Aircraft": "Aeronaves",
  "Phone and menus": "Celular e menus",
  "Minigames": "Minijogos",
  "Контроллер": "Controle",
  "Клавиши": "Atalhos"
 },
 "ru": {
  "Left stick sensitivity": "Чувствительность левого стика",
  "Left stick response": "Кривая левого стика",
  "Right stick sensitivity": "Чувствительность правого стика",
  "Right stick response": "Кривая правого стика",
  "Controller connection": "Подключение контроллера",
  "Vibration strength": "Сила вибрации",
  "Haptics boost": "Усиление вибрации",
  "Trigger strength": "Сопротивление курков",
  "Aim trigger": "Курок прицела",
  "Shoot trigger": "Курок стрельбы",
  "Brake trigger": "Курок тормоза",
  "Gas trigger": "Курок газа",
  "Always on stiffness": "Постоянная жёсткость",
  "Light bar effect": "Эффект световой панели",
  "Light bar color": "Цвет световой панели",
  "Jason's light bar color": "Цвет световой панели Джейсона",
  "Lucia's light bar color": "Цвет световой панели Лусии",
  "Wanted stars on player lights": "Звёзды розыска на индикаторах игрока",
  "Touchpad": "Тачпад",
  "Touchpad sensitivity": "Чувствительность сенсорной панели",
  "Invert touchpad map": "Инвертировать карту на панели",
  "Swipe up": "Смахивание вверх",
  "Swipe down": "Смахивание вниз",
  "Swipe left": "Смахивание влево",
  "Swipe right": "Смахивание вправо",
  "Swipe up and hold": "Смахнуть вверх и удерживать",
  "Swipe down and hold": "Смахнуть вниз и удерживать",
  "Swipe left and hold": "Смахнуть влево и удерживать",
  "Swipe right and hold": "Смахнуть вправо и удерживать",
  "Controller speaker": "Динамик контроллера",
  "Controller speaker volume": "Громкость динамика контроллера",
  "Mute button": "Кнопка отключения звука",
  "Controller phone and GPS": "Телефон и GPS на контроллере",
  "Controller cop scanner": "Полицейская рация в контроллере",
  "Left paddle": "Левый лепесток",
  "Right paddle": "Правый лепесток",
  "Left Fn": "Левая Fn",
  "Right Fn": "Правая Fn",
  "Cross / A": "Крестик / A",
  "Circle / B": "Круг / B",
  "Square / X": "Квадрат / X",
  "Triangle / Y": "Треугольник / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Крестовина вверх",
  "D-pad down": "Крестовина вниз",
  "D-pad left": "Крестовина влево",
  "D-pad right": "Крестовина вправо",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Клик тачпада / View",
  "Stick response": "Отклик стиков",
  "Connection": "Подключение",
  "Vibration and haptics": "Вибрация и тактильная отдача",
  "Adaptive triggers": "Адаптивные курки",
  "Light bar": "Подсветка",
  "Speaker": "Динамик",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Кнопки пешком",
  "Buttons driving": "Кнопки за рулём",
  "Buttons boats": "Кнопки на лодке",
  "Buttons aircraft": "Кнопки в самолёте",
  "Buttons drones": "Кнопки дрона",
  "linear": "Линейная",
  "quadratic": "Квадратичная",
  "auto": "Авто",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Выкл",
  "low": "Низкий",
  "medium": "Средний",
  "high": "Высокий",
  "max": "Макс.",
  "on": "Вкл",
  "blue": "Синий",
  "red": "Красный",
  "amber": "Янтарь",
  "magenta": "Магента",
  "green": "Зелёный",
  "purple": "Фиолетовый",
  "white": "Белый",
  "map": "Карта",
  "swipes": "Жесты",
  "map and swipes": "Карта и жесты",
  "cross": "Крестик",
  "circle": "Круг",
  "square": "Квадрат",
  "triangle": "Треугольник",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Крестовина вверх",
  "d-pad down": "Крестовина вниз",
  "d-pad left": "Крестовина влево",
  "d-pad right": "Крестовина вправо",
  "options": "Options",
  "touchpad click": "Нажатие сенсорной панели",
  "both": "Оба",
  "controller speaker": "Динамик контроллера",
  "cross / A": "Крестик / A",
  "circle / B": "Круг / B",
  "square / X": "Квадрат / X",
  "triangle / Y": "Треугольник / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Клик тачпада / View",
  "Клавиатура и мышь": "Клавиатура и мышь",
  "Прямое прицеливание мышью 1:1": "Прямое прицеливание мышью 1:1",
  "Чувствительность колеса оружия": "Чувствительность колеса оружия",
  "Инверсия оси Y": "Инверсия оси Y",
  "Курсор мыши в меню и на карте": "Курсор мыши в меню и на карте",
  "Смена оружия колёсиком мыши": "Смена оружия колёсиком мыши",
  "Значки кнопок": "Значки кнопок",
  "Дополнительные клавиши на ПК": "Дополнительные клавиши на ПК",
  "Рыскание на бамперах (авиация)": "Рыскание на бамперах (авиация)",
  "Полёт без NumPad": "Полёт без NumPad",
  "Совпадение раскладки геймпада": "Совпадение раскладки геймпада",
  "Управление транспортом с клавиатуры": "Управление транспортом с клавиатуры",
  "Автоцентрирование камеры транспорта": "Автоцентрирование камеры транспорта",
  "Нарастание газа на клавиатуре": "Нарастание газа на клавиатуре",
  "Режим спринта": "Режим спринта",
  "Нажатие A": "Нажатие A",
  "Удержание A": "Удержание A",
  "Клик стика": "Клик стика",
  "Удержание": "Удержание",
  "Выкл": "Выкл",
  "Вкл": "Вкл",
  "Авто": "Авто",
  "Клавиатура": "Клавиатура",
  "300 мс": "300 мс",
  "500 мс": "500 мс",
  "700 мс": "700 мс",
  "1000 мс": "1000 мс",
  "1500 мс": "1500 мс",
  "Move forward": "Движение вперёд / Газ",
  "Move backward": "Движение назад / Тормоз",
  "Move left": "Влево / Поворот налево",
  "Move right": "Вправо / Поворот направо",
  "Sprint / Confirm": "Спринт / Подтвердить (A)",
  "Jump / Climb": "Прыжок / Залезть (X)",
  "Crouch": "Присесть (LS)",
  "Look behind": "Оглянуться (RS)",
  "Dive underwater": "Нырнуть",
  "Auto-sprint": "Авто-спринт",
  "Fire": "Огонь (RT)",
  "Aim": "Прицел (LT)",
  "Reload / Cancel": "Перезарядка / Отмена (B)",
  "Weapon wheel": "Колесо оружия (LB)",
  "Take cover": "Укрытие / Огонь из авто (RB)",
  "Quick throw / Detonate": "Быстрый бросок / Взрыв",
  "Switch shoulder": "Смена плеча",
  "Special ability": "Особая способность",
  "Enter / Exit vehicle": "Сесть / Выйти из авто (Y)",
  "Handbrake": "Ручной тормоз",
  "Horn": "Сигнал",
  "Headlights": "Фары",
  "Aim from vehicle": "Прицел из транспорта",
  "Turn left": "Рыскание влево",
  "Turn right": "Рыскание вправо",
  "Pitch forward": "Тангаж вперёд (нос вниз)",
  "Pitch back": "Тангаж назад (нос вверх)",
  "Landing gear": "Шасси",
  "Aircraft roll left": "Крен влево",
  "Aircraft roll right": "Крен вправо",
  "Aircraft fire override": "Огонь в авиации",
  "Interact": "Взаимодействие (Вправо)",
  "Phone": "Телефон (Вверх)",
  "Map": "Карта / Вид",
  "Pause menu": "Меню паузы",
  "Quick navigation": "Быстрая навигация (Вниз)",
  "Mouse as right stick": "Мышь как правый стик",
  "Right stick up": "Правый стик вверх",
  "Right stick down": "Правый стик вниз",
  "Right stick left": "Правый стик влево",
  "Right stick right": "Правый стик вправо",
  "On foot": "Пешком",
  "Combat": "Бой",
  "Vehicles": "Транспорт",
  "Aircraft": "Авиация",
  "Phone and menus": "Телефон и меню",
  "Minigames": "Мини-игры",
  "Контроллер": "Геймпад",
  "Клавиши": "Назначение клавиш"
 },
 "tr": {
  "Left stick sensitivity": "Sol çubuk hassasiyeti",
  "Left stick response": "Sol çubuk eğrisi",
  "Right stick sensitivity": "Sağ çubuk hassasiyeti",
  "Right stick response": "Sağ çubuk eğrisi",
  "Controller connection": "Kumanda bağlantısı",
  "Vibration strength": "Titreşim gücü",
  "Haptics boost": "Dokunsal güçlendirme",
  "Trigger strength": "Tetik gücü",
  "Aim trigger": "Nişan tetiği",
  "Shoot trigger": "Ateş tetiği",
  "Brake trigger": "Fren tetiği",
  "Gas trigger": "Gaz tetiği",
  "Always on stiffness": "Sürekli sertlik",
  "Light bar effect": "Işık çubuğu efekti",
  "Light bar color": "Işık çubuğu rengi",
  "Jason's light bar color": "Jason'ın ışık çubuğu rengi",
  "Lucia's light bar color": "Lucia'nın ışık çubuğu rengi",
  "Wanted stars on player lights": "Oyuncu ışıklarında arananlık yıldızları",
  "Touchpad": "Dokunmatik yüzey",
  "Touchpad sensitivity": "Dokunmatik yüzey hassasiyeti",
  "Invert touchpad map": "Dokunmatik haritayı ters çevir",
  "Swipe up": "Yukarı Kaydırma",
  "Swipe down": "Aşağı Kaydırma",
  "Swipe left": "Sola Kaydırma",
  "Swipe right": "Sağa Kaydırma",
  "Swipe up and hold": "Yukarı Kaydır ve Tut",
  "Swipe down and hold": "Aşağı Kaydır ve Tut",
  "Swipe left and hold": "Sola Kaydır ve Tut",
  "Swipe right and hold": "Sağa Kaydır ve Tut",
  "Controller speaker": "Kumanda hoparlörü",
  "Controller speaker volume": "Kumanda hoparlörü sesi",
  "Mute button": "Sessiz düğmesi",
  "Controller phone and GPS": "Kumandada Telefon ve GPS",
  "Controller cop scanner": "Kumandada polis telsizi",
  "Left paddle": "Sol kanatçık",
  "Right paddle": "Sağ kanatçık",
  "Left Fn": "Sol Fn",
  "Right Fn": "Sağ Fn",
  "Cross / A": "Çarpı / A",
  "Circle / B": "Daire / B",
  "Square / X": "Kare / X",
  "Triangle / Y": "Üçgen / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "Yön tuşu yukarı",
  "D-pad down": "Yön tuşu aşağı",
  "D-pad left": "Yön tuşu sol",
  "D-pad right": "Yön tuşu sağ",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / Touchpad tıklaması / View",
  "Stick response": "Çubuk yanıtı",
  "Connection": "Bağlantı",
  "Vibration and haptics": "Titreşim ve dokunsal geri bildirim",
  "Adaptive triggers": "Uyarlanabilir tetikler",
  "Light bar": "Işık çubuğu",
  "Speaker": "Hoparlör",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "Yürüyerek düğmeler",
  "Buttons driving": "Sürerken düğmeler",
  "Buttons boats": "Teknelerde düğmeler",
  "Buttons aircraft": "Uçakta düğmeler",
  "Buttons drones": "Dron düğmeleri",
  "linear": "Doğrusal",
  "quadratic": "Karesel",
  "auto": "Otomatik",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "Kapalı",
  "low": "Düşük",
  "medium": "Orta",
  "high": "Yüksek",
  "max": "Maks.",
  "on": "Açık",
  "blue": "Mavi",
  "red": "Kırmızı",
  "amber": "Kehribar",
  "magenta": "Macenta",
  "green": "Yeşil",
  "purple": "Mor",
  "white": "Beyaz",
  "map": "Harita",
  "swipes": "Kaydırmalar",
  "map and swipes": "Harita ve kaydırmalar",
  "cross": "Çarpı",
  "circle": "Daire",
  "square": "Kare",
  "triangle": "Üçgen",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "Yön tuşu yukarı",
  "d-pad down": "Yön tuşu aşağı",
  "d-pad left": "Yön tuşu sol",
  "d-pad right": "Yön tuşu sağ",
  "options": "Options",
  "touchpad click": "Dokunmatik yüzey tıklaması",
  "both": "Her ikisi",
  "controller speaker": "Kumanda hoparlörü",
  "cross / A": "Çarpı / A",
  "circle / B": "Daire / B",
  "square / X": "Kare / X",
  "triangle / Y": "Üçgen / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "Touchpad tıklaması / View",
  "Клавиатура и мышь": "Klavye ve fare",
  "Прямое прицеливание мышью 1:1": "Fareyle doğrudan 1:1 nişan",
  "Чувствительность колеса оружия": "Silah çarkı hassasiyeti",
  "Инверсия оси Y": "Y eksenini ters çevir",
  "Курсор мыши в меню и на карте": "Menü ve haritada fare imleci",
  "Смена оружия колёсиком мыши": "Fare tekerleğiyle silah değiştir",
  "Значки кнопок": "Tuş simgeleri",
  "Дополнительные клавиши на ПК": "Ek PC tuşları",
  "Рыскание на бамперах (авиация)": "Uçak bumper sapma",
  "Полёт без NumPad": "NumPad olmadan uçuş",
  "Совпадение раскладки геймпада": "Otomatik kontrolcü düzeni",
  "Управление транспортом с клавиатуры": "Koltuk konumuna göre klavyeyle sürüş ve uçuş",
  "Автоцентрирование камеры транспорта": "Araç kamerasını otomatik ortala",
  "Нарастание газа на клавиатуре": "Klavye Gaz Rampası",
  "Режим спринта": "Depar modu",
  "Нажатие A": "Dokun A",
  "Удержание A": "A Basılı",
  "Удержание": "Basılı tut",
  "Выкл": "Kapalı",
  "Вкл": "Açık",
  "Авто": "Otomatik",
  "Клавиатура": "Klavye",
  "Клик стика": "Çubuk tıklaması",
  "300 мс": "300 ms",
  "500 мс": "500 ms",
  "700 мс": "700 ms",
  "1000 мс": "1000 ms",
  "1500 мс": "1500 ms",
  "Move forward": "İleri git",
  "Move backward": "Geri git",
  "Move left": "Sola git",
  "Move right": "Sağa git",
  "Sprint / Confirm": "Depar / Onayla",
  "Jump / Climb": "Zıpla / Tırman",
  "Crouch": "Eğil",
  "Look behind": "Arkaya bak",
  "Dive underwater": "Dal",
  "Auto-sprint": "Otomatik depar",
  "Fire": "Ateş et",
  "Aim": "Nişan al",
  "Reload / Cancel": "Şarjör değiştir / İptal",
  "Weapon wheel": "Silah çarkı",
  "Take cover": "Siper al",
  "Quick throw / Detonate": "Hızlı fırlatma / Patlat",
  "Switch shoulder": "Omuz değiştir",
  "Special ability": "Özel yetenek",
  "Enter / Exit vehicle": "Araca bin / İn",
  "Handbrake": "El freni",
  "Horn": "Korna",
  "Headlights": "Farlar",
  "Aim from vehicle": "Araçtan nişan al",
  "Turn left": "Sola dön",
  "Turn right": "Sağa dön",
  "Pitch forward": "Burnu aşağı eğ",
  "Pitch back": "Burnu yukarı kaldır",
  "Landing gear": "İniş takımı",
  "Aircraft roll left": "Sola yatış",
  "Aircraft roll right": "Sağa yatış",
  "Aircraft fire override": "Uçak ateşi",
  "Interact": "Etkileşim",
  "Phone": "Telefon",
  "Map": "Harita",
  "Pause menu": "Duraklatma menüsü",
  "Quick navigation": "Hızlı gezinme",
  "Mouse as right stick": "Fare sağ çubuk olarak",
  "Right stick up": "Sağ çubuk yukarı",
  "Right stick down": "Sağ çubuk aşağı",
  "Right stick left": "Sağ çubuk sol",
  "Right stick right": "Sağ çubuk sağ",
  "On foot": "Yaya",
  "Combat": "Çatışma",
  "Vehicles": "Araçlar",
  "Aircraft": "Hava araçları",
  "Phone and menus": "Telefon ve menüler",
  "Minigames": "Mini oyunlar",
  "Контроллер": "Oyun kumandası",
  "Клавиши": "Tuş atamaları"
 },
 "zh-CN": {
  "Left stick sensitivity": "左摇杆灵敏度",
  "Left stick response": "左摇杆曲线",
  "Right stick sensitivity": "右摇杆灵敏度",
  "Right stick response": "右摇杆曲线",
  "Controller connection": "手柄连接方式",
  "Vibration strength": "振动强度",
  "Haptics boost": "触觉增强",
  "Trigger strength": "扳机强度",
  "Aim trigger": "瞄准扳机",
  "Shoot trigger": "射击扳机",
  "Brake trigger": "刹车扳机",
  "Gas trigger": "油门扳机",
  "Always on stiffness": "常驻阻力",
  "Light bar effect": "灯条效果",
  "Light bar color": "灯条颜色",
  "Jason's light bar color": "杰森的灯条颜色",
  "Lucia's light bar color": "露西娅的灯条颜色",
  "Wanted stars on player lights": "在玩家指示灯上显示通缉星级",
  "Touchpad": "触摸板",
  "Touchpad sensitivity": "触摸板灵敏度",
  "Invert touchpad map": "反转触摸板地图",
  "Swipe up": "向上滑动",
  "Swipe down": "向下滑动",
  "Swipe left": "向左滑动",
  "Swipe right": "向右滑动",
  "Swipe up and hold": "向上滑动并按住",
  "Swipe down and hold": "向下滑动并按住",
  "Swipe left and hold": "向左滑动并按住",
  "Swipe right and hold": "向右滑动并按住",
  "Controller speaker": "手柄扬声器",
  "Controller speaker volume": "手柄扬声器音量",
  "Mute button": "静音按钮",
  "Controller phone and GPS": "手柄播放电话和 GPS",
  "Controller cop scanner": "手柄警用电台",
  "Left paddle": "左背键",
  "Right paddle": "右背键",
  "Left Fn": "左 Fn",
  "Right Fn": "右 Fn",
  "Cross / A": "叉键 / A",
  "Circle / B": "圆圈键 / B",
  "Square / X": "方块键 / X",
  "Triangle / Y": "三角键 / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "方向键上",
  "D-pad down": "方向键下",
  "D-pad left": "十字键左",
  "D-pad right": "方向键右",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / 按下触摸板 / View",
  "Stick response": "摇杆响应",
  "Connection": "连接",
  "Vibration and haptics": "振动与触觉反馈",
  "Adaptive triggers": "自适应扳机",
  "Light bar": "灯条",
  "Speaker": "扬声器",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "步行按键",
  "Buttons driving": "驾驶按键",
  "Buttons boats": "船只按键",
  "Buttons aircraft": "飞行器按键",
  "Buttons drones": "无人机按键",
  "linear": "线性",
  "quadratic": "二次曲线",
  "auto": "自动",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "关闭",
  "low": "低",
  "medium": "中",
  "high": "高",
  "max": "最大",
  "on": "开启",
  "blue": "蓝色",
  "red": "红色",
  "amber": "琥珀色",
  "magenta": "品红色",
  "green": "绿色",
  "purple": "紫色",
  "white": "白色",
  "map": "地图",
  "swipes": "滑动",
  "map and swipes": "地图和滑动",
  "cross": "叉键",
  "circle": "圆圈键",
  "square": "方块键",
  "triangle": "三角键",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "方向键上",
  "d-pad down": "方向键下",
  "d-pad left": "方向键左",
  "d-pad right": "方向键右",
  "options": "Options",
  "touchpad click": "按下触摸板",
  "both": "两者",
  "controller speaker": "手柄扬声器",
  "cross / A": "叉键 / A",
  "circle / B": "圆圈键 / B",
  "square / X": "方块键 / X",
  "triangle / Y": "三角键 / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "按下触摸板 / View",
  "Клавиатура и мышь": "键盘和鼠标",
  "Прямое прицеливание мышью 1:1": "原生 1:1 鼠标瞄准",
  "Чувствительность колеса оружия": "武器轮盘灵敏度",
  "Инверсия оси Y": "反转 Y 轴",
  "Курсор мыши в меню и на карте": "菜单与地图鼠标光标",
  "Смена оружия колёсиком мыши": "滚轮切换武器",
  "Значки кнопок": "按键图标",
  "Дополнительные клавиши на ПК": "PC 额外按键",
  "Рыскание на бамперах (авиация)": "飞行肩键偏航",
  "Полёт без NumPad": "无小键盘飞行",
  "Совпадение раскладки геймпада": "自动匹配手柄布局",
  "Управление транспортом с клавиатуры": "按座位区分的键盘驾驶与飞行操作",
  "Автоцентрирование камеры транспорта": "载具镜头自动回正",
  "Нарастание газа на клавиатуре": "键盘油门渐进",
  "Режим спринта": "冲刺模式",
  "Нажатие A": "轻按 A",
  "Удержание A": "按住 A",
  "Удержание": "按住",
  "Выкл": "关闭",
  "Вкл": "开启",
  "Авто": "自动",
  "Клавиатура": "键盘",
  "Клик стика": "摇杆按下",
  "300 мс": "300 毫秒",
  "500 мс": "500 毫秒",
  "700 мс": "700 毫秒",
  "1000 мс": "1000 毫秒",
  "1500 мс": "1500 毫秒",
  "Move forward": "向前移动",
  "Move backward": "向后移动",
  "Move left": "向左移动",
  "Move right": "向右移动",
  "Sprint / Confirm": "冲刺 / 确认",
  "Jump / Climb": "跳跃 / 攀爬",
  "Crouch": "蹲下",
  "Look behind": "向后看",
  "Dive underwater": "下潜",
  "Auto-sprint": "自动冲刺",
  "Fire": "开火",
  "Aim": "瞄准",
  "Reload / Cancel": "装弹 / 取消",
  "Weapon wheel": "武器轮盘",
  "Take cover": "掩护",
  "Quick throw / Detonate": "快速投掷 / 引爆",
  "Switch shoulder": "切换肩位",
  "Special ability": "特殊能力",
  "Enter / Exit vehicle": "进入 / 离开载具",
  "Handbrake": "手刹",
  "Horn": "喇叭",
  "Headlights": "车灯",
  "Aim from vehicle": "在载具中瞄准",
  "Turn left": "向左偏航",
  "Turn right": "向右偏航",
  "Pitch forward": "向下俯冲",
  "Pitch back": "向上拉升",
  "Landing gear": "起落架",
  "Aircraft roll left": "向左滚转",
  "Aircraft roll right": "向右滚转",
  "Aircraft fire override": "飞行器开火",
  "Interact": "互动",
  "Phone": "手机",
  "Map": "地图",
  "Pause menu": "暂停菜单",
  "Quick navigation": "快速导航",
  "Mouse as right stick": "鼠标作为右摇杆",
  "Right stick up": "右摇杆向上",
  "Right stick down": "右摇杆向下",
  "Right stick left": "右摇杆向左",
  "Right stick right": "右摇杆向右",
  "On foot": "步行",
  "Combat": "战斗",
  "Vehicles": "载具",
  "Aircraft": "飞行器",
  "Phone and menus": "手机与菜单",
  "Minigames": "小游戏",
  "Контроллер": "手柄",
  "Клавиши": "按键绑定"
 },
 "zh-TW": {
  "Left stick sensitivity": "左搖桿靈敏度",
  "Left stick response": "左搖桿曲線",
  "Right stick sensitivity": "右搖桿靈敏度",
  "Right stick response": "右搖桿曲線",
  "Controller connection": "控制器連線方式",
  "Vibration strength": "震動強度",
  "Haptics boost": "觸覺增強",
  "Trigger strength": "扳機強度",
  "Aim trigger": "瞄準扳機",
  "Shoot trigger": "射擊扳機",
  "Brake trigger": "煞車扳機",
  "Gas trigger": "油門扳機",
  "Always on stiffness": "常駐阻力",
  "Light bar effect": "燈條效果",
  "Light bar color": "燈條顏色",
  "Jason's light bar color": "傑森的燈條顏色",
  "Lucia's light bar color": "露西婭的燈條顏色",
  "Wanted stars on player lights": "在玩家指示燈上顯示通緝星數",
  "Touchpad": "觸控板",
  "Touchpad sensitivity": "觸控板靈敏度",
  "Invert touchpad map": "反轉觸控板地圖",
  "Swipe up": "向上滑動",
  "Swipe down": "向下滑動",
  "Swipe left": "向左滑動",
  "Swipe right": "向右滑動",
  "Swipe up and hold": "向上滑動並按住",
  "Swipe down and hold": "向下滑動並按住",
  "Swipe left and hold": "向左滑動並按住",
  "Swipe right and hold": "向右滑動並按住",
  "Controller speaker": "控制器喇叭",
  "Controller speaker volume": "控制器喇叭音量",
  "Mute button": "靜音按鈕",
  "Controller phone and GPS": "手把播放電話和 GPS",
  "Controller cop scanner": "控制器警用無線電",
  "Left paddle": "左背鍵",
  "Right paddle": "右背鍵",
  "Left Fn": "左 Fn",
  "Right Fn": "右 Fn",
  "Cross / A": "叉鍵 / A",
  "Circle / B": "圓圈鍵 / B",
  "Square / X": "方塊鍵 / X",
  "Triangle / Y": "三角鍵 / Y",
  "L1 / LB": "L1 / LB",
  "R1 / RB": "R1 / RB",
  "L2 / LT": "L2 / LT",
  "R2 / RT": "R2 / RT",
  "L3 / LS": "L3 / LS",
  "R3 / RS": "R3 / RS",
  "D-pad up": "方向鍵上",
  "D-pad down": "方向鍵下",
  "D-pad left": "十字鍵左",
  "D-pad right": "方向鍵右",
  "Options / Menu": "Options / Menu",
  "Create / Touchpad click / View": "Create / 按下觸控板 / View",
  "Stick response": "搖桿回應",
  "Connection": "連線",
  "Vibration and haptics": "振動與觸覺回饋",
  "Adaptive triggers": "自適應扳機",
  "Light bar": "燈條",
  "Speaker": "揚聲器",
  "DualSense Edge": "DualSense Edge",
  "Buttons on foot": "步行按鍵",
  "Buttons driving": "駕駛按鍵",
  "Buttons boats": "船隻按鍵",
  "Buttons aircraft": "飛行器按鍵",
  "Buttons drones": "無人機按鍵",
  "linear": "線性",
  "quadratic": "二次曲線",
  "auto": "自動",
  "bluetooth": "Bluetooth",
  "usb": "USB",
  "off": "關閉",
  "low": "低",
  "medium": "中",
  "high": "高",
  "max": "最大",
  "on": "開啟",
  "blue": "藍色",
  "red": "紅色",
  "amber": "琥珀色",
  "magenta": "品紅色",
  "green": "綠色",
  "purple": "紫色",
  "white": "白色",
  "map": "地圖",
  "swipes": "滑動",
  "map and swipes": "地圖和滑動",
  "cross": "叉鍵",
  "circle": "圓圈鍵",
  "square": "方塊鍵",
  "triangle": "三角鍵",
  "L1": "L1",
  "R1": "R1",
  "L2": "L2",
  "R2": "R2",
  "L3": "L3",
  "R3": "R3",
  "d-pad up": "方向鍵上",
  "d-pad down": "方向鍵下",
  "d-pad left": "方向鍵左",
  "d-pad right": "方向鍵右",
  "options": "Options",
  "touchpad click": "按下觸控板",
  "both": "兩者",
  "controller speaker": "控制器喇叭",
  "cross / A": "叉鍵 / A",
  "circle / B": "圓圈鍵 / B",
  "square / X": "方塊鍵 / X",
  "triangle / Y": "三角鍵 / Y",
  "options / Menu": "Options / Menu",
  "touchpad click / View": "按下觸控板 / View",
  "Клавиатура и мышь": "鍵盤與滑鼠",
  "Прямое прицеливание мышью 1:1": "原生 1:1 滑鼠瞄準",
  "Чувствительность колеса оружия": "武器輪盤靈敏度",
  "Инверсия оси Y": "反轉 Y 軸",
  "Курсор мыши в меню и на карте": "選單與地圖滑鼠游標",
  "Смена оружия колёсиком мыши": "滾輪切換武器",
  "Значки кнопок": "按鍵圖示",
  "Дополнительные клавиши на ПК": "PC 額外按鍵",
  "Рыскание на бамперах (авиация)": "飛行肩鍵偏航",
  "Полёт без NumPad": "無數字鍵飛行",
  "Совпадение раскладки геймпада": "自動套用控制器配置",
  "Управление транспортом с клавиатуры": "按座位區分的鍵盤駕駛與飛行操作",
  "Автоцентрирование камеры транспорта": "載具鏡頭自動回正",
  "Нарастание газа на клавиатуре": "鍵盤油門漸進",
  "Режим спринта": "衝刺模式",
  "Нажатие A": "輕按 A",
  "Удержание A": "按住 A",
  "Удержание": "按住",
  "Выкл": "關閉",
  "Вкл": "開啟",
  "Авто": "自動",
  "Клавиатура": "鍵盤",
  "Клик стика": "搖桿按下",
  "300 мс": "300 毫秒",
  "500 мс": "500 毫秒",
  "700 мс": "700 毫秒",
  "1000 мс": "1000 毫秒",
  "1500 мс": "1500 毫秒",
  "Move forward": "向前移動",
  "Move backward": "向後移動",
  "Move left": "向左移動",
  "Move right": "向右移動",
  "Sprint / Confirm": "衝刺 / 確認",
  "Jump / Climb": "跳躍 / 攀爬",
  "Crouch": "蹲下",
  "Look behind": "向後看",
  "Dive underwater": "下潛",
  "Auto-sprint": "自動衝刺",
  "Fire": "開火",
  "Aim": "瞄準",
  "Reload / Cancel": "裝彈 / 取消",
  "Weapon wheel": "武器輪盤",
  "Take cover": "掩護",
  "Quick throw / Detonate": "快速投擲 / 引爆",
  "Switch shoulder": "切換肩位",
  "Special ability": "特殊能力",
  "Enter / Exit vehicle": "進入 / 離開載具",
  "Handbrake": "手煞車",
  "Horn": "喇叭",
  "Headlights": "車燈",
  "Aim from vehicle": "在載具中瞄準",
  "Turn left": "向左偏航",
  "Turn right": "向右偏航",
  "Pitch forward": "向下俯衝",
  "Pitch back": "向上拉升",
  "Landing gear": "起落架",
  "Aircraft roll left": "向左滾轉",
  "Aircraft roll right": "向右滾轉",
  "Aircraft fire override": "飛行器開火",
  "Interact": "互動",
  "Phone": "手機",
  "Map": "地圖",
  "Pause menu": "暫停選單",
  "Quick navigation": "快速導覽",
  "Mouse as right stick": "滑鼠作為右搖桿",
  "Right stick up": "右搖桿向上",
  "Right stick down": "右搖桿向下",
  "Right stick left": "右搖桿向左",
  "Right stick right": "右搖桿向右",
  "On foot": "步行",
  "Combat": "戰鬥",
  "Vehicles": "載具",
  "Aircraft": "飛行器",
  "Phone and menus": "手機與選單",
  "Minigames": "小遊戲",
  "Контроллер": "手把",
  "Клавиши": "按鍵綁定"
 }
};

const S_TR = txt => {
  const lang = activeLang();
  if (NEW_TR[lang] && NEW_TR[lang][txt]) return NEW_TR[lang][txt];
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
  playtime_seconds: null,
  mods: [],
  runtimes: [],
  shader_files: 0,
  shader_mb: 0,
  rt_busy: null,
  rt_msg: '',
  rt_err: '',
  rt_done: 0,
  rt_total: 0,
  pendingPlay: false,
  updateInfo: null,
  updateChecking: false,
  updateInstalling: false,
  updateManual: false,
  updateFromVersion: false,
  updateError: null,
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
function isDropdownTarget(target) {
  return dd.contains(target) || (ddAnchor && (target === ddAnchor || (ddAnchor.contains && ddAnchor.contains(target))));
}
document.addEventListener('pointerdown', e => {
  if (dd.classList.contains('open') && !isDropdownTarget(e.target)) closeDropdown();
}, true);
document.addEventListener('click', e => {
  if (dd.classList.contains('open') && !isDropdownTarget(e.target)) closeDropdown();
}, true);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && dd.classList.contains('open')) closeDropdown();
});
window.addEventListener('blur', () => {
  if (dd.classList.contains('open')) closeDropdown();
});
document.getElementById('content')?.addEventListener('scroll', () => {
  if (dd.classList.contains('open')) closeDropdown();
}, { passive: true });
window.addEventListener('resize', () => {
  if (dd.classList.contains('open')) closeDropdown();
});

function getOutputRes() {
  const r = S.options.resolution || 'monitor';
  const m = /^(\d+)x(\d+)$/.exec(r);
  if (m) return [Number(m[1]), Number(m[2])];
  const dpr = window.devicePixelRatio || 1;
  return [Math.round(window.screen.width * dpr), Math.round(window.screen.height * dpr)];
}

// Controller button pictures for the remap rows: the same PlayStation / Xbox
// drawings the menu shows instead of spelling the buttons out.
const PAD_DARK = '#1b1b21', PAD_RIM = '#5a5a66', PAD_LIGHT = '#f2f2f5';
const PAD_DIM = '#3e3e48';
const PAD_FACE_COLORS = {
  playstation: ['#7cb2f0', '#f06a78', '#e096d8', '#52d1a8'],
  xbox: ['#6cc24a', '#f0554a', '#4a96f0', '#f2c23a'],
};
const PAD_BUTTONS = [
  ['cross / A', 'Cross / A', 'Крестик / A'],
  ['circle / B', 'Circle / B', 'Круг / B'],
  ['square / X', 'Square / X', 'Квадрат / X'],
  ['triangle / Y', 'Triangle / Y', 'Треугольник / Y'],
  ['L1 / LB', 'L1 / LB', 'L1 / LB'],
  ['R1 / RB', 'R1 / RB', 'R1 / RB'],
  ['L2 / LT', 'L2 / LT', 'L2 / LT'],
  ['R2 / RT', 'R2 / RT', 'R2 / RT'],
  ['L3 / LS', 'L3 / LS', 'L3 / LS'],
  ['R3 / RS', 'R3 / RS', 'R3 / RS'],
  ['d-pad up', 'D-pad up', 'Крестовина вверх'],
  ['d-pad down', 'D-pad down', 'Крестовина вниз'],
  ['d-pad left', 'D-pad left', 'Крестовина влево'],
  ['d-pad right', 'D-pad right', 'Крестовина вправо'],
  ['options / Menu', 'Options / Menu', 'Options / Menu'],
  ['touchpad click / View', 'Touchpad click / View', 'Create / Клик тачпада / View'],
];
const PAD_BUTTON_INFO = new Map(PAD_BUTTONS.map((b, index) => [b[0].toLowerCase(), { index, en: b[1], ru: b[2] }]));

function padButtonInfo(value) {
  return PAD_BUTTON_INFO.get(String(value || '').trim().toLowerCase()) || null;
}

function padButtonName(info) {
  return activeLang() === 'ru' ? info.ru : S_TR(info.en);
}

function isPlayStationPad(pad) {
  return /\b054c\b|dualsense|dualshock|wireless controller|playstation/i.test(pad.id || '');
}

function currentPadLook() {
  let pads = [];
  try {
    pads = Array.from(navigator.getGamepads ? navigator.getGamepads() : []).filter(pad => pad && pad.connected);
  } catch (_) {}
  const playstation = pads.some(isPlayStationPad);
  const other = pads.some(pad => !isPlayStationPad(pad));
  const last = pads.reduce((used, pad) => !used || pad.timestamp > used.timestamp ? pad : used, null);
  if (last && isPlayStationPad(last) && (playstation || !other)) return 'playstation';
  if (last && !isPlayStationPad(last) && other) return 'xbox';
  return playstation || !other ? 'playstation' : 'xbox';
}

function padSvg(width, body) {
  return `<svg viewBox="0 0 ${width} 24" width="${width}" height="24" aria-hidden="true" focusable="false">${body}</svg>`;
}

function padWord(x, text, size, fill = PAD_LIGHT) {
  return `<text x="${x}" y="12" dy="0.36em" text-anchor="middle" font-size="${size}" font-weight="700" font-family="system-ui,sans-serif" fill="${fill}">${text}</text>`;
}

function padArrow(at) {
  const r = 11;
  const dirs = [[[0, -1], [1, 0]], [[0, 1], [-1, 0]], [[-1, 0], [0, -1]], [[1, 0], [0, 1]]];
  const [along, across] = dirs[at - 10];
  const [shaft, head, base, tip, back] = [r * 0.2, r * 0.42, r * 0.3, r * 0.8, -r * 0.14];
  const corners = [[back, -shaft], [base, -shaft], [base, -head], [tip, 0], [base, head], [base, shaft], [back, shaft]];
  const point = ([t, s]) => [12 + along[0] * t + across[0] * s, 12 + along[1] * t + across[1] * s].map(n => +n.toFixed(2)).join(' ');
  return 'M' + corners.map(point).join('L') + 'Z';
}

function padIcon(at, look) {
  const ps = look === 'playstation';
  const disc = `<circle cx="12" cy="12" r="11.2" fill="${PAD_DARK}" stroke="${PAD_RIM}" stroke-width="1.2"/>`;
  const plate = width => `<rect x="0.6" y="0.6" width="${width - 1.2}" height="22.8" rx="7" fill="${PAD_DARK}" stroke="${PAD_RIM}" stroke-width="1.2"/>`;
  const lines = (from, to) => [8, 12, 16].map(y => `<path d="M${from} ${y}H${to}" stroke="${PAD_LIGHT}" stroke-width="1.8" stroke-linecap="round"/>`).join('');
  if (at < 4) {
    const color = PAD_FACE_COLORS[look][at];
    if (!ps) return padSvg(24, disc + padWord(12, 'ABXY'[at], 13, color));
    const stroke = `fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    return padSvg(24, disc + [
      `<path d="M7.6 7.6l8.8 8.8M16.4 7.6l-8.8 8.8" ${stroke}/>`,
      `<circle cx="12" cy="12" r="5" ${stroke}/>`,
      `<rect x="7.6" y="7.6" width="8.8" height="8.8" ${stroke}/>`,
      `<path d="M12 6.6 17.3 15.8H6.7Z" ${stroke}/>`,
    ][at]);
  }
  if (at < 8) return padSvg(34, plate(34) + padWord(17, (ps ? ['L1', 'R1', 'L2', 'R2'] : ['LB', 'RB', 'LT', 'RT'])[at - 4], 11));
  if (at < 10) return padSvg(24, disc + padWord(12, (ps ? ['L3', 'R3'] : ['LS', 'RS'])[at - 8], 10));
  if (at < 14) {
    const arms = ['M10.3 4.8h3.4V12h-3.4z', 'M10.3 12h3.4v7.2h-3.4z', 'M4.8 10.3H12v3.4H4.8z', 'M12 10.3h7.2v3.4H12z'];
    return padSvg(24, disc + arms.map((d, arm) => arm === at - 10 ? '' : `<path d="${d}" fill="${PAD_DIM}"/>`).join('') +
      `<path d="${padArrow(at)}" fill="${PAD_LIGHT}"/>`);
  }
  if (at === 14) return ps ? padSvg(28, plate(28) + lines(9, 19)) : padSvg(24, disc + lines(7.5, 16.5));
  if (ps) return padSvg(40, plate(40) + `<rect x="7" y="5.5" width="26" height="13" rx="3" fill="none" stroke="${PAD_LIGHT}" stroke-width="1.6"/>`);
  return padSvg(24, disc + `<rect x="6.2" y="7.2" width="8" height="6.2" rx="1" fill="none" stroke="${PAD_LIGHT}" stroke-width="1.5"/>` +
    `<rect x="9.8" y="10.6" width="8" height="6.2" rx="1" fill="${PAD_DARK}" stroke="${PAD_LIGHT}" stroke-width="1.5"/>`);
}

function fillSettingLabel(el, item) {
  el.textContent = S_TR(item.label);
}

function fillOptLabel(el, item, val, rawText) {
  if (item.key && item.key.startsWith('controller_remap_') && val !== 'default') {
    const info = padButtonInfo(val);
    if (info) {
      const icon = document.createElement('span');
      icon.className = 'pad-icon';
      icon.innerHTML = padIcon(info.index, currentPadLook());
      const name = document.createElement('span');
      name.className = 'pad-name';
      name.textContent = padButtonName(info);
      el.replaceChildren(icon, name);
      return;
    }
  }
  el.textContent = formatOptLabel(item, val, rawText);
}

function formatOptLabel(item, val, rawText) {
  if (item.key === 'resolution' && val === 'default') {
    const dpr = window.devicePixelRatio || 1;
    const sw = Math.round(window.screen.width * dpr);
    const sh = Math.round(window.screen.height * dpr);
    return `${S_TR(rawText)} (${sw}×${sh})`;
  }
  if (item.key === 'upscaler_mode') {
    const scales = { native: 1.0, 'ultra-quality': 0.77, quality: 2 / 3, balanced: 0.58, performance: 0.5, 'ultra-performance': 1 / 3 };
    const isAuto = val === 'default' || val === 'auto';
    const effective = isAuto ? (getActiveConsoleProfile() === 'series-s' ? 'quality' : 'performance') : val;
    const k = scales[effective];
    if (k) {
      const [ow, oh] = getOutputRes();
      // Native DLAA uses the output rectangle itself; the other modes and
      // backends snap to the runtime's 16-pixel render-size grid.
      const upscaler = (S.options && S.options.upscaler) || 'default';
      const exactNative = effective === 'native' && !['fsr', 'dittosr', 'xess'].includes(upscaler);
      const unit = exactNative ? 1 : 16;
      const snap = side => Math.max(1, Math.min(Math.floor(side / unit), Math.round(side * Math.fround(k) / unit))) * unit;
      const rw = snap(ow);
      const rh = snap(oh);
      const pct = Math.round(k * 100);
      const label = isAuto
        ? `${S_TR(rawText)} (${S_TR((item.opts.find(([v]) => v === effective) || [effective, effective])[1])})`
        : S_TR(rawText);
      return `${label} · ${pct}% (${rw}×${rh})`;
    }
  }
  return S_TR(rawText);
}

function getOpts(item) {
  if (item.key === 'resolution') {
    return { opts: item.opts.filter(([v]) => v !== 'default'), def: item.def };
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
    fillOptLabel(sp, item, val, text);
    b.appendChild(sp);
    if (def && val === def) {
      const badge = document.createElement('span');
      badge.className = 'default-badge';
      badge.textContent = T('defBadge');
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

const PRESET_TRACKED_KEYS = new Set([
  ...SCHEMA.graphics.flatMap(s => s.items.map(i => i.key)),
  ...SCHEMA.advanced.flatMap(s => s.items.map(i => i.key)),
  'resolution', 'display_mode', 'frame_rate', 'frame_pacing',
]);

function setOpt(key, value) {
  S.options[key] = String(value);
  if (PRESET_TRACKED_KEYS.has(key)) {
    S.options.launcher_preset = 'custom';
  }
  sendIpc({ cmd: 'set_option', key, value: String(value) });
  if (key === 'launcher_language') {
    renderTabs();
    renderSysCard();
    renderFooterBar();
  }
  renderContent();
}

// Chromium's View Transitions let the browser snapshot and composite both
// frames, so the old/new content and the active pill move as one smooth motion
// instead of tearing down the DOM mid-animation. Older engines keep the
// directional CSS fallback in ui.html.
function runAnimatedViewUpdate(update) {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && typeof document.startViewTransition === 'function') {
    document.documentElement.dataset.navMotion = S.viewMotion || 'down';
    S.viewTransitionActive = true;
    try {
      const transition = document.startViewTransition(() => {
        try { update(); } finally { S.viewTransitionActive = false; }
      });
      if (transition && transition.finished && transition.finished.catch) transition.finished.catch(() => {});
      return;
    } catch (_) {
      S.viewTransitionActive = false;
    }
  }
  update();
}

function renderTabs() {
  const nav = document.getElementById('tabs');
  nav.innerHTML = '';
  const tabs = getTabs();
  const active = tabs.find(t => t.id === S.tab);
  if (active) document.getElementById('page-title').textContent = active.label;
  const switched = S.tabJustSwitched || '';
  const switchedDir = S.tabJustSwitchedDirection || 'down';
  S.tabJustSwitched = null;
  S.tabJustSwitchedDirection = null;
  tabs.forEach(t => {
    const b = document.createElement('button');
    b.className = 'tab' + (S.tab === t.id ? ' active' : '') + (switched === t.id && !S.viewTransitionActive ? ' tab-just-switched-' + switchedDir : '');
    const main = document.createElement('span');
    main.className = 'tab-main';
    const ic = document.createElement('span');
    ic.className = 'tab-icon';
    ic.innerHTML = tabIconSvg(t.id);
    const lbl = document.createElement('span');
    lbl.textContent = t.label;
    main.append(ic, lbl);
    b.appendChild(main);
    if (t.id === 'system' && S.initialized) {
      const reqMissing = (S.runtimes || []).filter(r => r.status !== 'Verified' && isRuntimeRequired(r.id)).length;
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
      const from = tabs.findIndex(x => x.id === S.tab);
      const to = tabs.findIndex(x => x.id === t.id);
      const dir = to < from ? 'up' : 'down';
      S.tab = t.id;
      S.tabJustSwitched = t.id;
      S.tabJustSwitchedDirection = dir;
      S.viewMotion = dir;
      document.getElementById('page-title').textContent = t.label;
      if (t.id === 'system' && S.sysSubtab === 'logs') sendIpc({ cmd: 'refresh_logs' });
      runAnimatedViewUpdate(() => {
        renderTabs();
        renderContent();
      });
    };
    nav.appendChild(b);
  });
}

function hideVersionToast() {
  const toast = document.getElementById('version-toast');
  if (!toast) return;
  clearTimeout(S._versionToastTimer);
  clearTimeout(S._versionToastHideTimer);
  toast.hidden = true;
  toast.classList.remove('out');
}

function showVersionToast() {
  const toast = document.getElementById('version-toast');
  if (!toast) return;
  hideVersionToast();
  toast.textContent = T('updLatestBadge');
  void toast.offsetWidth;
  toast.hidden = false;
  S._versionToastTimer = setTimeout(() => {
    toast.classList.add('out');
    S._versionToastHideTimer = setTimeout(() => {
      toast.hidden = true;
      toast.classList.remove('out');
    }, 250);
  }, 4800);
}

function renderVersionBadge() {
  const verEl = document.getElementById('app-ver');
  if (!verEl) return;
  const ver = S.version || '26.2.0';
  const upd = S.updateInfo;
  const hasUpdate = upd && upd.status === 'available' && upd.latest;
  const checking = !!S.updateChecking;
  verEl.textContent = checking ? `v${ver} …` : hasUpdate ? `v${ver} ↑` : `v${ver}`;
  verEl.classList.toggle('has-update', !!hasUpdate && !checking);
  verEl.classList.toggle('checking', checking);
  verEl.title = checking
    ? L('Проверка обновлений…', 'Checking for updates…')
    : hasUpdate
      ? `${L('Доступно обновление', 'Update available')} v${upd.latest}`
      : L('Проверить обновления', 'Check for updates');
  verEl.style.cursor = checking ? 'progress' : 'pointer';
  verEl.onclick = () => {
    if (S.updateChecking || S.updateInstalling) return;
    hideVersionToast();
    S.updateError = null;
    S.updateChecking = true;
    S.updateManual = true;
    S.updateFromVersion = true;
    renderVersionBadge();
    sendIpc({ cmd: 'check_updates' });
  };
}

function openUpdateModal() {
  const modal = document.getElementById('update-modal');
  if (!modal) return;
  modal.classList.add('open');
  renderUpdateModal();
}

function renderUpdateModal() {
  const modal = document.getElementById('update-modal');
  if (!modal || !modal.classList.contains('open')) return;
  const titleEl = document.getElementById('upd-modal-title');
  const verBadge = document.getElementById('upd-modal-ver');
  const descEl = document.getElementById('upd-modal-desc');
  const notesEl = document.getElementById('upd-modal-notes');
  const progEl = document.getElementById('upd-modal-prog');
  const progText = document.getElementById('upd-prog-text');
  const progPct = document.getElementById('upd-prog-pct');
  const progFill = document.getElementById('upd-prog-fill');
  const cancelBtn = document.getElementById('upd-btn-cancel');
  const actionBtn = document.getElementById('upd-btn-action');

  const upd = S.updateInfo;
  const verNow = (upd && upd.current) || S.version || '26.2.0';
  titleEl.textContent = T('updTitle');
  verBadge.textContent = (upd && upd.status === 'available' && upd.latest)
    ? `v${verNow} → v${upd.latest}`
    : `v${verNow}`;

  if (S.updateInstalling) {
    const p = S.updateProgress || { stage: 'downloading', pct: 0, received: 0, total: 0 };
    descEl.textContent = '';
    notesEl.style.display = 'none';
    progEl.style.display = 'block';
    let label = T('updDownloading');
    if (p.stage === 'installing') label = T('updInstalling');
    else if (p.stage === 'restarting') label = T('updRestarting');
    if (p.stage === 'downloading' && p.total > 0) {
      const rMb = (p.received / (1024 * 1024)).toFixed(1);
      const tMb = (p.total / (1024 * 1024)).toFixed(1);
      label += ` (${rMb} / ${tMb} MB)`;
    }
    progText.textContent = label;
    progPct.textContent = `${p.pct || 0}%`;
    progFill.style.width = `${p.pct || 0}%`;
    cancelBtn.disabled = true;
    cancelBtn.textContent = T('updCancel');
    actionBtn.style.display = 'none';
    return;
  }

  progEl.style.display = 'none';
  cancelBtn.disabled = false;
  cancelBtn.textContent = T('updCancel');
  cancelBtn.onclick = () => modal.classList.remove('open');
  modal.onclick = e => { if (e.target === modal && !S.updateInstalling) modal.classList.remove('open'); };

  if (S.updateChecking) {
    const keepEl = document.getElementById('upd-keep-note');
    if (keepEl) keepEl.style.display = 'none';
    descEl.innerHTML = '';
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:6px 0;';
    const dot = document.createElement('span');
    dot.style.cssText = 'width:10px;height:10px;border-radius:50%;background:#64d2ff;box-shadow:0 0 10px rgba(100,210,255,.8);display:inline-block;';
    const txt = document.createElement('span');
    txt.textContent = L('Проверка обновлений…', 'Checking for updates…');
    row.append(dot, txt);
    descEl.appendChild(row);
    notesEl.style.display = 'none';
    actionBtn.style.display = 'none';
    return;
  }

  if (S.updateError) {
    descEl.textContent = `${L('Ошибка обновления', 'Update failed')}: ${S.updateError}`;
    notesEl.style.display = 'none';
    actionBtn.style.display = 'inline-flex';
    actionBtn.textContent = T('updRecheck');
    actionBtn.onclick = () => {
      S.updateError = null;
      S.updateChecking = true;
      renderUpdateModal();
      sendIpc({ cmd: 'check_updates' });
    };
    return;
  }

  if (upd && upd.status === 'available' && upd.latest) {
    titleEl.textContent = `${L('Доступна версия', 'Available version')} Tachyon ${upd.latest}`;
    descEl.innerHTML = '';
    const p1 = document.createElement('div');
    p1.textContent = `${L('Установлена версия', 'Installed version')} ${verNow}`;
    const p2 = document.createElement('div');
    p2.style.cssText = 'margin-top:8px;opacity:.85;';
    p2.textContent = L('Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.', 'Tachyon will verify the downloaded file with SHA-256 before installing.');
    descEl.append(p1, p2);

    notesEl.style.display = 'block';
    notesEl.textContent = (upd.notes && upd.notes.trim()) ? upd.notes.trim() : T('updNoNotes');

    let noteKeep = document.getElementById('upd-keep-note');
    if (!noteKeep) {
      noteKeep = document.createElement('div');
      noteKeep.id = 'upd-keep-note';
      noteKeep.style.cssText = 'font-size:12.5px;color:#9eb8ce;margin-top:10px;margin-bottom:4px;';
      notesEl.parentNode.insertBefore(noteKeep, progEl);
    }
    noteKeep.style.display = 'block';
    noteKeep.textContent = L('Настройки, сохранения и кэш шейдеров останутся на месте.', 'Your settings, saves, and shader cache will remain intact.');

    actionBtn.style.display = 'inline-flex';
    actionBtn.textContent = L('Обновить и перезапустить', 'Update and restart');
    actionBtn.onclick = () => {
      if (upd.download_url) {
        S.updateInstalling = true;
        S.updateError = null;
        S.updateProgress = { stage: 'downloading', pct: 0, received: 0, total: 0 };
        renderUpdateModal();
        sendIpc({
          cmd: 'install_update',
          url: upd.download_url,
          fallback_url: upd.fallback_download_url || null,
          asset_name: upd.asset_name || null,
          checksums_url: upd.checksums_url || null,
          fallback_checksums_url: upd.fallback_checksums_url || null,
          sha256: upd.sha256 || null
        });
      } else if (upd.url) {
        sendIpc({ cmd: 'open_release_url', url: upd.url });
      }
    };
  } else if (upd && upd.status === 'up_to_date') {
    const keepEl = document.getElementById('upd-keep-note');
    if (keepEl) keepEl.style.display = 'none';
    titleEl.textContent = `Tachyon ${verNow}`;
    descEl.innerHTML = '';
    const okBox = document.createElement('div');
    okBox.className = 'upd-current-badge';
    const copy = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = T('updLatestBadge');
    const sub = document.createElement('span');
    sub.textContent = `Tachyon ${verNow}`;
    copy.append(title, sub);
    okBox.append(copy);
    descEl.appendChild(okBox);
    notesEl.style.display = (upd.notes && upd.notes.trim()) ? 'block' : 'none';
    if (upd.notes && upd.notes.trim()) notesEl.textContent = upd.notes.trim();
    cancelBtn.textContent = T('supportClose');
    actionBtn.style.display = 'inline-flex';
    actionBtn.textContent = T('updRecheck');
    actionBtn.onclick = () => {
      S.updateError = null;
      S.updateChecking = true;
      renderUpdateModal();
      sendIpc({ cmd: 'check_updates' });
    };
  } else if (upd && upd.status === 'error') {
    const keepEl = document.getElementById('upd-keep-note');
    if (keepEl) keepEl.style.display = 'none';
    descEl.textContent = `${L('Не удалось проверить', 'Check failed')}: ${upd.error || ''}`;
    notesEl.style.display = 'none';
    actionBtn.style.display = 'inline-flex';
    actionBtn.textContent = T('updRecheck');
    actionBtn.onclick = () => {
      S.updateChecking = true;
      renderUpdateModal();
      sendIpc({ cmd: 'check_updates' });
    };
  } else {
    const keepEl = document.getElementById('upd-keep-note');
    if (keepEl) keepEl.style.display = 'none';
    descEl.textContent = L('Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).', 'Update repository is not configured yet (update_repo in launcher.ini).');
    notesEl.style.display = 'none';
    cancelBtn.textContent = T('supportClose');
    actionBtn.style.display = 'none';
  }
}

window.__onUpdateProgress = p => {
  if (p.stage === 'error') {
    S.updateInstalling = false;
    S.updateError = p.error || 'Unknown error';
  } else {
    S.updateInstalling = true;
    S.updateProgress = p;
  }
  renderUpdateModal();
};

function openChangelogModal() {
  const modal = document.getElementById('changelog-modal');
  if (!modal) return;
  modal.classList.add('open');
  S.changelogLoading = true;
  renderChangelogModal();
  sendIpc({ cmd: 'get_changelog' });
}

function renderChangelogModal() {
  const modal = document.getElementById('changelog-modal');
  if (!modal || !modal.classList.contains('open')) return;
  const titleEl = document.getElementById('chg-modal-title');
  const statusEl = document.getElementById('chg-modal-status');
  const listEl = document.getElementById('chg-modal-list');
  const closeBtn = document.getElementById('chg-btn-close');
  titleEl.textContent = T('chgTitle');
  closeBtn.title = T('supportClose');
  closeBtn.onclick = () => modal.classList.remove('open');
  modal.onclick = e => { if (e.target === modal) modal.classList.remove('open'); };
  listEl.innerHTML = '';

  if (S.changelogLoading) {
    statusEl.style.display = 'block';
    statusEl.textContent = T('chgLoading');
    return;
  }
  const res = S.changelogData;
  if (!res || !res.ok) {
    statusEl.style.display = 'block';
    statusEl.textContent = `${L('Не удалось загрузить', 'Failed to load')}: ${(res && res.error) || ''}`;
    return;
  }
  if (!res.items || res.items.length === 0) {
    statusEl.style.display = 'block';
    statusEl.textContent = T('chgEmpty');
    return;
  }
  statusEl.style.display = 'none';
  res.items.forEach(item => {
    const card = document.createElement('div');
    card.className = 'chg-item';
    const head = document.createElement('div');
    head.className = 'chg-head';
    const tag = document.createElement('span');
    tag.className = 'chg-tag';
    tag.textContent = item.tag;
    const date = document.createElement('span');
    date.className = 'chg-date';
    date.textContent = item.date || '';
    head.append(tag, date);
    const body = document.createElement('div');
    body.className = 'chg-body';
    body.textContent = item.notes || T('updNoNotes');
    card.append(head, body);
    listEl.appendChild(card);
  });
}

window.__onChangelog = data => {
  S.changelogLoading = false;
  S.changelogData = data;
  renderChangelogModal();
};

function isRuntimeRequired(id) {
  if (id === 'dlss-nr' || id === 'dlss-nr-compat') return false;
  const g = (S.gpu_name || '').toLowerCase().replace(/\s+/g, '');
  const isNv = g.includes('nvidia') || g.includes('geforce') || g.includes('rtx') || g.includes('gtx') || g.includes('quadro') || g.includes('titan');
  if (['dlss', 'dlss-rr', 'dlss-latewarp', 'streamline'].includes(id)) return isNv;
  const rtx2030 = (g.includes('rtx20') && !g.includes('ada')) || g.includes('rtx30') || g.includes('titanrtx');
  const rtx40 = g.includes('rtx40') || g.includes('ada');
  if (id === 'dlss-int8') return rtx2030;
  if (id === 'mfg') return rtx2030 || rtx40;
  return true;
}

function isSystemReady() {
  const missingRt = S.runtimes.filter(r => r.status !== 'Verified' && isRuntimeRequired(r.id)).length;
  return !!(S.game_exe_ok && S.larp_exe_ok && missingRt === 0);
}

function syncStatusPill() {
  const pill = document.getElementById('status-pill');
  const st = document.getElementById('status-text');
  if (!S.initialized) {
    if (pill) {
      pill.className = 'status-pill';
      pill.style.display = 'none';
    }
    if (st) st.textContent = '';
    return;
  }
  if (pill) pill.style.display = '';
  if (S.launch_state === 'idle') {
    const ok = isSystemReady();
    if (pill) {
      pill.className = 'status-pill' + (ok ? '' : ' warn');
      pill.style.cursor = ok ? '' : 'pointer';
      pill.onclick = ok ? null : () => {
        if (!S.game_exe_ok) {
          S.tab = 'system'; S.sysSubtab = 'status'; renderTabs(); renderContent();
          sendIpc({ cmd: 'pick_game_dir' });
        } else {
          S.tab = 'system'; S.sysSubtab = 'runtimes'; renderTabs(); renderContent();
        }
      };
    }
    if (st) st.textContent = !S.game_exe_ok ? T('pickGame') : (ok ? T('ready') : T('setupNeeded'));
    return;
  }
  if (pill) {
    pill.className = 'status-pill' + (S.launch_state === 'checking' || S.launch_state === 'running' ? ' busy' : S.launch_state === 'error' ? ' warn' : '');
    pill.style.cursor = '';
    pill.onclick = null;
  }
  if (st) st.textContent = formatStatusText();
}

function renderSysCard() {
  renderVersionBadge();
  document.getElementById('lbl-system').textContent = T('sys');
  document.getElementById('lbl-preset').textContent = T('preset');
  document.getElementById('lbl-game').textContent = T('game');
  document.getElementById('lbl-playtime').textContent = L('Время в игре', 'Time played');
  document.getElementById('sys-gpu').textContent = S.gpu_name.replace('NVIDIA GeForce ', '');
  document.getElementById('sys-mem').textContent = `${S.vram_gb.toFixed(0)} / ${S.ram_gb.toFixed(0)} GB`;
  const con = getConsoleDisplayName(getActiveConsoleProfile());
  const presetName = getPresetDisplayName(detectActivePreset());
  document.getElementById('sys-preset').textContent = `${presetName} (${con})`;
  document.getElementById('sys-game').textContent = S.game_exe_ok ? T('gameReady') : T('gameNotSet');
  document.getElementById('sys-playtime').textContent = formatPlaytime(S.playtime_seconds);
  syncStatusPill();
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

function buildSetupGuideCard() {
  if (!S.initialized) return null;
  const reqRt = S.runtimes.filter(r => isRuntimeRequired(r.id));
  const verifiedRt = reqRt.filter(r => r.status === 'Verified').length;
  const totalRt = reqRt.length;
  const missingRt = reqRt.filter(r => r.status !== 'Verified').length;

  const guide = document.createElement('div');
  guide.className = 'setup-guide';
  const gHead = document.createElement('div');
  gHead.className = 'setup-head';
  const gh2 = document.createElement('h2');
  gh2.textContent = T('setupTitle');
  const gp = document.createElement('p');
  gp.textContent = T('setupSub');
  gHead.append(gh2, gp);

  const list = document.createElement('ol');
  list.className = 'setup-list';

  const makeStep = (num, stateCls, title, desc, actions) => {
    const li = document.createElement('li');
    li.className = `setup-step ${stateCls}`;
    const badge = document.createElement('span');
    badge.className = 'step-num';
    badge.textContent = stateCls === 'done' ? '✓' : String(num);
    const copy = document.createElement('div');
    copy.className = 'step-copy';
    const st = document.createElement('strong');
    st.textContent = title;
    const sm = document.createElement('small');
    sm.textContent = desc;
    copy.append(st, sm);
    li.append(badge, copy);
    if (actions.length) {
      const act = document.createElement('div');
      act.className = 'setup-actions';
      actions.forEach(a => act.appendChild(a));
      li.appendChild(act);
    }
    return li;
  };

  if (!S.game_exe_ok) {
    const b1 = document.createElement('button');
    b1.className = 'btn-upd-primary';
    b1.textContent = T('pick');
    b1.onclick = () => sendIpc({ cmd: 'pick_game_dir' });
    list.appendChild(makeStep(
      list.children.length + 1,
      'now',
      T('setupStep1Title'),
      T('setupStep1Desc'),
      [b1]
    ));
  }

  if (!S.larp_exe_ok) {
    const bCore = document.createElement('button');
    bCore.className = S.game_exe_ok ? 'btn-upd-primary' : 'btn-sec';
    bCore.textContent = T('pick');
    bCore.onclick = () => sendIpc({ cmd: 'pick_location', kind: 'larp' });
    list.appendChild(makeStep(
      list.children.length + 1,
      S.game_exe_ok ? 'now' : 'later',
      L('Ядро Tachyon', 'Tachyon Core'),
      T('setupCoreDesc'),
      [bCore]
    ));
  }

  if (missingRt > 0) {
    const prereq = S.game_exe_ok && S.larp_exe_ok;
    const s2Actions = [];
    const b2 = document.createElement('button');
    b2.className = prereq ? 'btn-upd-primary' : 'btn-sec';
    b2.disabled = !!S.rt_busy;
    b2.textContent = S.rt_busy ? T('downloading') : T('installMissing');
    b2.onclick = () => { S.rt_busy = 'all'; S.rt_err = ''; S.rt_msg = T('downloading'); renderContent(); sendIpc({ cmd: 'install_runtime', id: 'all' }); };
    s2Actions.push(b2);

    const b2Dir = document.createElement('button');
    b2Dir.className = 'btn-sec';
    b2Dir.disabled = !!S.rt_busy;
    b2Dir.textContent = T('runtimeDirPickerTitle');
    b2Dir.onclick = () => sendIpc({ cmd: 'pick_runtime_dir', title: T('runtimeDirPickerTitle') });
    s2Actions.push(b2Dir);

    const b2Show = document.createElement('button');
    b2Show.className = 'btn-sec';
    b2Show.textContent = L('Показать', 'Show');
    b2Show.onclick = () => { S.tab = 'system'; S.sysSubtab = 'runtimes'; renderTabs(); renderContent(); };
    s2Actions.push(b2Show);

    const s2Desc = S.rt_busy ? (S.rt_msg || T('downloading')) : `${T('setupStep2Desc')} (${verifiedRt}/${totalRt})`;
    const step2 = makeStep(
      list.children.length + 1,
      prereq ? 'now' : 'later',
      T('setupStep2Title'),
      s2Desc,
      s2Actions
    );
    const help = document.createElement('div');
    help.className = 'setup-help';
    help.textContent = T('setupComponentsFolderHint');
    step2.querySelector('.step-copy')?.appendChild(help);
    list.appendChild(step2);
  }

  const s3Done = S.shader_files > 0 || S.shaders_ready;
  if (!s3Done) {
    const b3 = document.createElement('button');
    b3.className = 'btn-sec';
    const prepBusy = S.launch_state === 'checking' || S.launch_state === 'running';
    b3.disabled = !S.game_exe_ok || !S.larp_exe_ok || prepBusy;
    b3.textContent = prepBusy ? L('Подготовка…', 'Preparing…') : T('prepShaders');
    b3.onclick = () => sendIpc({ cmd: 'prepare_shaders', play_after: false });
    const s3Desc = prepBusy
      ? (S.prep && S.prep.total > 0 ? `${S.launch_msg} (${S.prep.done}/${S.prep.total})` : S.launch_msg)
      : T('setupStep3Desc');
    const li = makeStep(
      list.children.length + 1,
      (S.game_exe_ok && S.larp_exe_ok && missingRt === 0) ? 'now' : 'later',
      T('setupStep3Title'),
      s3Desc,
      [b3]
    );
    if (prepBusy) {
      const sm = li.querySelector('.step-copy small');
      if (sm) sm.id = 'prep-step3-stat';
    }
    list.appendChild(li);
  }

  if (list.children.length === 0) return null;
  guide.append(gHead, list);
  return guide;
}

function renderContent() {
  const root = document.getElementById('content');
  root.innerHTML = '';
  const viewKey = S.tab + ':' + (S.tab === 'settings' ? S.settingsTab : S.tab === 'system' ? S.sysSubtab : '');
  const viewChanged = S.lastViewKey != null && S.lastViewKey !== viewKey;
  S.lastViewKey = viewKey;
  const motion = S.viewMotion || 'down';
  S.viewMotion = null;
  root.classList.remove('view-enter-down', 'view-enter-up', 'view-enter-left', 'view-enter-right');
  if (viewChanged) {
    if (!S.viewTransitionActive) {
      void root.offsetWidth;
      root.classList.add('view-enter-' + motion);
    }
  }
  if (!S.initialized) return;

  if (S.tab === 'settings') {
    const setupCard = buildSetupGuideCard();
    if (setupCard) root.appendChild(setupCard);

    const activePreset = detectActivePreset();
    const userPresets = S.user_presets || [];
    const activeUserId = activePreset.startsWith('user:') ? activePreset.slice(5) : null;
    const activeUserPreset = activeUserId ? userPresets.find(u => u.id === activeUserId) : null;

    const openPresetModal = (title, initialVal, onSubmit) => {
      const bg = document.createElement('div');
      bg.className = 'preset-modal-bg';
      const box = document.createElement('div');
      box.className = 'preset-modal';
      const h = document.createElement('h3');
      h.textContent = title;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.value = initialVal || '';
      inp.placeholder = L('Название пресета...', 'Preset name...');
      const foot = document.createElement('div');
      foot.className = 'preset-modal-foot';
      const cancel = document.createElement('button');
      cancel.className = 't-btn';
      cancel.textContent = L('Отмена', 'Cancel');
      const ok = document.createElement('button');
      ok.className = 't-btn primary';
      ok.textContent = L('Сохранить', 'Save');
      const close = () => bg.remove();
      const submit = () => {
        const val = inp.value.trim();
        if (!val) return;
        close();
        onSubmit(val);
      };
      cancel.onclick = close;
      ok.onclick = submit;
      bg.onclick = e => { if (e.target === bg) close(); };
      inp.onkeydown = e => { if (e.key === 'Enter') submit(); else if (e.key === 'Escape') close(); };
      foot.append(cancel, ok);
      box.append(h, inp, foot);
      bg.appendChild(box);
      document.body.appendChild(bg);
      setTimeout(() => { inp.focus(); inp.select(); }, 0);
    };

    const saveAsModal = (defName) => openPresetModal(
      L('Сохранить пресет', 'Save preset'),
      defName,
      val => {
        const dup = userPresets.find(u => u.name.toLowerCase() === val.toLowerCase());
        sendIpc({ cmd: 'save_user_preset', name: val, overwrite_id: dup ? dup.id : null });
      }
    );

    const pHead = document.createElement('div');
    pHead.className = 'preset-head';

    const allItems = [
      ...PRESETS.filter(p => p.id !== 'custom').map(p => ({ id: p.id, label: L(p.label, p.labelEn), user: false })),
      ...userPresets.map(u => ({ id: 'user:' + u.id, label: u.name, user: true, uid: u.id })),
    ];
    const curIdx = allItems.findIndex(x => x.id === activePreset);

    const pStepper = document.createElement('div');
    pStepper.className = 'stepper';
    const pPrev = document.createElement('button');
    pPrev.textContent = '‹';
    pPrev.onclick = () => {
      if (!allItems.length) return;
      const ni = curIdx >= 0 ? (curIdx - 1 + allItems.length) % allItems.length : 0;
      const item = allItems[ni];
      if (item.user) sendIpc({ cmd: 'apply_user_preset', id: item.uid });
      else sendIpc({ cmd: 'apply_preset', profile: item.id });
    };
    const pVal = document.createElement('button');
    pVal.className = 'val';
    const pValText = document.createElement('span');
    pValText.textContent = activeUserPreset ? activeUserPreset.name : getPresetDisplayName(activePreset);
    const pCaret = document.createElement('span');
    pCaret.style.cssText = 'opacity:.6;font-size:11px;';
    pCaret.textContent = '▾';
    pVal.append(pValText, pCaret);

    const pNext = document.createElement('button');
    pNext.textContent = '›';
    pNext.onclick = () => {
      if (!allItems.length) return;
      const ni = curIdx >= 0 ? (curIdx + 1) % allItems.length : 0;
      const item = allItems[ni];
      if (item.user) sendIpc({ cmd: 'apply_user_preset', id: item.uid });
      else sendIpc({ cmd: 'apply_preset', profile: item.id });
    };
    pStepper.append(pPrev, pVal, pNext);

    pVal.onclick = e => {
      e.stopPropagation();
      if (ddAnchor === pVal && dd.classList.contains('open')) { closeDropdown(); return; }
      ddAnchor = pVal;
      dd.innerHTML = '';

      const h1 = document.createElement('div');
      h1.className = 'dd-head';
      h1.textContent = L('Базовые пресеты', 'Built-in presets');
      dd.appendChild(h1);
      PRESETS.filter(p => p.id !== 'custom').forEach(p => {
        const b = document.createElement('button');
        if (activePreset === p.id) b.className = 'current';
        const sp = document.createElement('span');
        sp.textContent = L(p.label, p.labelEn);
        b.appendChild(sp);
        b.onclick = () => { closeDropdown(); sendIpc({ cmd: 'apply_preset', profile: p.id }); };
        dd.appendChild(b);
      });

      if (userPresets.length > 0) {
        const sep1 = document.createElement('div');
        sep1.className = 'dd-sep';
        dd.appendChild(sep1);

        const h2 = document.createElement('div');
        h2.className = 'dd-head';
        h2.textContent = L('Мои пресеты', 'User presets');
        dd.appendChild(h2);

        userPresets.forEach(up => {
          const row = document.createElement('div');
          row.className = 'dd-user-row';
          const b = document.createElement('button');
          b.className = 'dd-main' + (activeUserId === up.id ? ' current' : '');
          const sp = document.createElement('span');
          sp.textContent = up.name;
          b.appendChild(sp);
          b.onclick = () => { closeDropdown(); sendIpc({ cmd: 'apply_user_preset', id: up.id }); };

          const ren = document.createElement('button');
          ren.className = 'dd-icon';
          ren.textContent = '✎';
          ren.title = L('Переименовать', 'Rename');
          ren.onclick = ev => {
            ev.stopPropagation();
            closeDropdown();
            openPresetModal(L('Переименовать пресет', 'Rename preset'), up.name, val => sendIpc({ cmd: 'rename_user_preset', id: up.id, new_name: val }));
          };

          const del = document.createElement('button');
          del.className = 'dd-icon del';
          del.textContent = '✕';
          del.title = L('Удалить', 'Delete');
          del.onclick = ev => { ev.stopPropagation(); closeDropdown(); sendIpc({ cmd: 'delete_user_preset', id: up.id }); };

          row.append(b, ren, del);
          dd.appendChild(row);
        });
      }

      const rect = pVal.getBoundingClientRect();
      dd.style.minWidth = Math.max(rect.width + 60, 260) + 'px';
      dd.classList.add('open');
      const dw = dd.offsetWidth, dh = dd.offsetHeight;
      let left = rect.left;
      let top = rect.bottom + 6;
      if (top + dh > window.innerHeight - 12) top = rect.top - dh - 6;
      if (left + dw > window.innerWidth - 12) left = window.innerWidth - dw - 12;
      dd.style.left = Math.max(12, left) + 'px';
      dd.style.top = Math.max(12, top) + 'px';
    };

    const actions = document.createElement('div');
    actions.className = 'preset-actions';

    const saveBtn = document.createElement('button');
    saveBtn.id = 'preset-save-btn';
    const isSavedFlash = !!(S._presetSavedUntil && Date.now() < S._presetSavedUntil);
    saveBtn.className = 't-btn icon-btn' + (isSavedFlash ? ' saved' : '');
    saveBtn.title = L('Сохранить пресет', 'Save preset');
    saveBtn.innerHTML = isSavedFlash ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
    saveBtn.onclick = e => {
      e.stopPropagation();
      if (ddAnchor === saveBtn && dd.classList.contains('open')) { closeDropdown(); return; }
      ddAnchor = saveBtn;
      dd.innerHTML = '';

      if (activeUserPreset) {
        const bCur = document.createElement('button');
        bCur.textContent = L('Сохранить', 'Save') + ' «' + activeUserPreset.name + '»';
        bCur.onclick = () => {
          closeDropdown();
          sendIpc({ cmd: 'save_user_preset', name: activeUserPreset.name, overwrite_id: activeUserPreset.id });
        };
        dd.appendChild(bCur);
      }

      const bNew = document.createElement('button');
      bNew.textContent = L('Сохранить как новый…', 'Save as new…');
      bNew.onclick = () => {
        closeDropdown();
        saveAsModal(activeUserPreset ? activeUserPreset.name : '');
      };
      dd.appendChild(bNew);

      if (userPresets.length > 0 && (!activeUserPreset || userPresets.length > 1)) {
        const sep = document.createElement('div');
        sep.className = 'dd-sep';
        dd.appendChild(sep);
        const h = document.createElement('div');
        h.className = 'dd-head';
        h.textContent = L('Перезаписать существующий', 'Overwrite existing');
        dd.appendChild(h);
        userPresets.forEach(up => {
          if (activeUserPreset && up.id === activeUserPreset.id) return;
          const b = document.createElement('button');
          b.textContent = up.name;
          b.onclick = () => {
            closeDropdown();
            sendIpc({ cmd: 'save_user_preset', name: up.name, overwrite_id: up.id });
          };
          dd.appendChild(b);
        });
      }

      const rect = saveBtn.getBoundingClientRect();
      dd.style.minWidth = '220px';
      dd.classList.add('open');
      const dw = dd.offsetWidth, dh = dd.offsetHeight;
      let left = rect.right - dw;
      let top = rect.bottom + 6;
      if (top + dh > window.innerHeight - 12) top = rect.top - dh - 6;
      if (left < 12) left = 12;
      dd.style.left = left + 'px';
      dd.style.top = Math.max(12, top) + 'px';
    };
    actions.appendChild(saveBtn);

    pHead.append(pStepper, actions);
    root.appendChild(pHead);

    const top = document.createElement('div');
    top.className = 'quick-row';
    top.style.justifyContent = 'space-between';
    top.style.alignItems = 'center';
    top.style.marginBottom = '10px';

    const sub = document.createElement('div');
    sub.className = 'subtabs';
    sub.style.margin = '0';
    const subs = getSettingsSubtabs();
    subs.forEach(st => {
      const b = document.createElement('button');
      b.className = 'subtab' + (S.settingsTab === st.id ? ' active' : '') + (S.subtabJustSwitched === st.id && !S.viewTransitionActive ? ' subtab-just-switched-' + (S.subtabSwitchDirection || 'right') : '');
      const ic = document.createElement('span');
      ic.className = 'tab-icon';
      ic.innerHTML = tabIconSvg(st.id);
      const tx = document.createElement('span');
      tx.textContent = st.label;
      b.append(ic, tx);
      b.onclick = () => {
        closeDropdown();
        const from = subs.findIndex(x => x.id === S.settingsTab);
        const to = subs.findIndex(x => x.id === st.id);
        const dir = to < from ? 'left' : 'right';
        S.settingsTab = st.id;
        S.settingsSearch = '';
        S.subtabJustSwitched = st.id;
        S.subtabSwitchDirection = dir;
        S.viewMotion = dir;
        runAnimatedViewUpdate(() => renderContent());
      };
      sub.appendChild(b);
    });
    S.subtabJustSwitched = null;
    S.subtabSwitchDirection = null;

    const search = document.createElement('input');
    search.className = 'search-inp settings-search';
    search.type = 'search';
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
    if (item.key === 'frame_warp_reach' && (S.options.frame_warp || 'off') !== 'on') {
      return true;
    }
    if (item.key === 'rt_ultra' && (S.options.rt_experimental || 'off') !== 'on') {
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
      target.appendChild(pathRow(L('Ядро Tachyon', 'Tachyon Core'), S.larp_exe_path || (S.root_dir + '\\Tachyon.exe'), [
        [L('Изменить', 'Change'), () => sendIpc({ cmd: 'pick_location', kind: 'larp' })],
      ]));
      target.appendChild(pathRow(L('Сохранения и данные', 'Saves & data'), S.data_dir, [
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
        if (item.when && !item.when(S.options)) return;
        const disabled = isItemDisabled(item);
        const row = document.createElement('div');
        row.className = 'row' + (disabled ? ' is-disabled' : '');
        const lbl = document.createElement('div');
        lbl.className = 'label';
        fillSettingLabel(lbl, item);
        if (item.experimental) {
          const eb = document.createElement('span');
          eb.className = 'exp-badge';
          eb.textContent = L('Экспериментально', 'Experimental');
          lbl.appendChild(eb);
        }
        const ctrl = document.createElement('div');
        ctrl.className = 'control';
        if (item.type === 'switch') {
          const cur = (S.options[item.key] || item.def || item.off) === item.on;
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
          const stepText = String(item.step);
          const stepDigits = stepText.includes('.') ? stepText.split('.')[1].length : 0;
          const fmtRange = v => {
            const n = Number(v);
            if (item.offAtZero && n === 0) return L('Выкл', 'Off');
            return (stepDigits > 0 ? n.toFixed(stepDigits) : String(n)) + item.unit;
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
          if ((item.key === 'resolution' || item.key === 'color_temperature') && cur === 'default') cur = def;
          const idx = Math.max(0, opts.findIndex(o => o[0] === cur));
          const st = document.createElement('div');
          st.className = 'stepper';
          const prev = document.createElement('button');
          prev.textContent = '‹';
          prev.onclick = () => setOpt(item.key, opts[(idx - 1 + opts.length) % opts.length][0]);
          const valBtn = document.createElement('button');
          valBtn.className = 'val';
          const valSpan = document.createElement('span');
          valSpan.className = 'val-text';
          fillOptLabel(valSpan, item, opts[idx][0], opts[idx][1]);
          const valCaret = document.createElement('span');
          valCaret.className = 'val-caret';
          valCaret.textContent = '▾';
          valBtn.append(valSpan, valCaret);
          valBtn.onclick = e => { e.stopPropagation(); openDropdown(valBtn, item, cur); };
          const next = document.createElement('button');
          next.textContent = '›';
          next.onclick = () => setOpt(item.key, opts[(idx + 1) % opts.length][0]);
          st.append(prev, valBtn, next);
          ctrl.appendChild(st);
        } else if (item.type === 'text') {
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.value = S.options[item.key] ?? item.def ?? '';
          inp.placeholder = item.def || '';
          inp.style.cssText = 'width:240px;background:#111;color:#eee;border:1px solid #444;border-radius:6px;padding:6px 8px;font:inherit;';
          inp.onchange = () => {
            const v = inp.value.trim();
            setOpt(item.key, v === '' ? 'none' : v);
          };
          ctrl.appendChild(inp);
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
    const playtime = document.createElement('p');
    playtime.textContent = `${L('Общее время в игре:', 'Total playtime:')} ${formatPlaytime(S.playtime_seconds)}`;
    left.append(h1, sub, playtime);

    const headBtns = document.createElement('div');
    headBtns.className = 'quick-row';
    const resetTimeBtn = document.createElement('button');
    resetTimeBtn.className = 'btn-sec';
    resetTimeBtn.textContent = L('Сбросить время', 'Reset time');
    resetTimeBtn.onclick = () => {
      if (confirm(L('Сбросить общее время в игре? Сохранения не изменятся.', 'Reset total playtime? Saves are unaffected.'))) {
        sendIpc({ cmd: 'reset_playtime' });
      }
    };
    const openBtn = document.createElement('button');
    openBtn.className = 'btn-sec';
    openBtn.textContent = T('openFolder');
    openBtn.onclick = () => sendIpc({ cmd: 'open_path', target: 'data' });
    const backupBtn = document.createElement('button');
    backupBtn.className = 'btn-sec';
    backupBtn.textContent = L('Создать копию', 'Create backup');
    backupBtn.onclick = () => sendIpc({ cmd: 'backup_saves' });
    headBtns.append(resetTimeBtn, openBtn, backupBtn);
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
          [T('restore'), () => { if (confirm(`${T('restore')}: ${b.name}?`)) sendIpc({ cmd: 'restore_backup', name: b.name }); }],
          [T('del'), () => { if (confirm(`${T('del')}: ${b.name}?`)) sendIpc({ cmd: 'delete_backup', name: b.name }); }],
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
    const missingRt = S.runtimes.filter(r => r.status !== 'Verified' && isRuntimeRequired(r.id)).length;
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
      const reqRt = S.runtimes.filter(r => isRuntimeRequired(r.id));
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
      const sysBusy = S.launch_state === 'checking' || S.launch_state === 'running';
      if (S.rt_verifying || S.updateChecking) {
        recheckBtn.textContent = L('Проверка…', 'Checking…');
        recheckBtn.disabled = true;
      } else if (S.rt_verify_done && !sysBusy) {
        recheckBtn.textContent = L('Проверено', 'Checked');
        recheckBtn.style.borderColor = 'rgba(61,220,151,.55)';
        recheckBtn.style.color = '#6ef0b4';
      } else {
        recheckBtn.textContent = L('Перепроверить всё', 'Recheck all');
        recheckBtn.disabled = sysBusy;
      }
      recheckBtn.onclick = () => {
        S.rt_verifying = true;
        S.rt_verify_done = false;
        S.updateChecking = true;
        renderContent();
        sendIpc({ cmd: 'refresh_runtimes' });
        sendIpc({ cmd: 'check_updates' });
      };
      head.append(left, recheckBtn);
      root.appendChild(head);

      const setupCard = buildSetupGuideCard();
      if (setupCard) root.appendChild(setupCard);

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

      const shBusy = S.launch_state === 'checking' || S.launch_state === 'running';
      const shOk = S.shader_files > 0 || S.shaders_ready;
      const shPct = S.prep && S.prep.total > 0 ? Math.min(100, Math.round(S.prep.done * 100 / S.prep.total)) : 0;
      const shDesc = shBusy
        ? (S.prep && S.prep.total > 0 ? `${S.launch_msg} · ${S.prep.done} / ${S.prep.total} (${shPct}%)` : S.launch_msg)
        : (S.shader_files > 0 ? `${S.shader_files} ${T('files')} · ${S.shader_mb.toFixed(1)} MB` : (shOk ? L('Готово', 'Ready') : L('Не проверено', 'Not prepared')));
      const shRow = statusRow(
        L('Шейдеры', 'Shaders'),
        shDesc,
        shOk,
        shBusy ? L('Подготовка…', 'Preparing…') : T('prepShaders'),
        () => { if (!shBusy) sendIpc({ cmd: 'prepare_shaders', play_after: false }); }
      );
      if (shBusy) {
        const valEl = shRow.querySelector('.path-val');
        if (valEl) valEl.id = 'prep-inline-stat';
        const metaEl = shRow.querySelector('.path-meta');
        if (metaEl) {
          const bar = document.createElement('div');
          bar.className = 'prep-bar';
          bar.innerHTML = `<div class="prep-fill" id="prep-inline-fill" style="width:${S.prep && S.prep.total > 0 ? shPct : 12}%"></div>`;
          metaEl.appendChild(bar);
        }
      }
      main.appendChild(shRow);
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
      const verNow = (upd && upd.current) || S.version || '26.2.0';
      let updDesc = L('Проверка обновлений…', 'Checking for updates…');
      let updOk = true;
      let updBtn = L('Проверить', 'Check');
      let updAction = () => { S.updateChecking = true; S.updateManual = true; renderContent(); sendIpc({ cmd: 'check_updates' }); };
      if (!S.updateChecking && upd) {
        if (upd.status === 'available' && upd.latest) {
          updDesc = `${L('Доступна версия', 'Update available')} v${upd.latest} (${L('текущая', 'current')} v${verNow})`;
          updOk = false;
          if (upd.download_url) {
            updBtn = T('updBtn');
            updAction = () => {
              S.updateInstalling = true;
              S.updateError = null;
              S.updateProgress = { stage: 'downloading', pct: 0, received: 0, total: 0 };
              openUpdateModal();
              sendIpc({ cmd: 'install_update', url: upd.download_url, asset_name: upd.asset_name || null, checksums_url: upd.checksums_url || null, sha256: upd.sha256 || null });
            };
          } else if (upd.url) {
            updBtn = L('Скачать', 'Download');
            updAction = () => sendIpc({ cmd: 'open_release_url', url: upd.url });
          }
        } else if (upd.status === 'up_to_date') {
          updDesc = `${L('Установлена актуальная версия', 'Up to date')} (v${verNow})`;
        } else if (upd.status === 'unconfigured') {
          updDesc = `${L('Текущая версия', 'Current version')} v${verNow} · ${L('укажите update_repo в launcher.ini для GitHub', 'set update_repo in launcher.ini for GitHub')}`;
        } else if (upd.status === 'error') {
          updDesc = `${L('Не удалось проверить', 'Check failed')}: ${upd.error || ''}`;
          updOk = false;
        }
      }
      const updRow = statusRow(
        L('Обновления Tachyon', 'Tachyon updates'),
        updDesc,
        updOk,
        S.updateChecking ? L('Проверка…', 'Checking…') : updBtn,
        updAction
      );
      const existingCheckBtn = updRow.querySelector('button');
      if (existingCheckBtn) {
        const actionsWrap = document.createElement('div');
        actionsWrap.className = 'upd-row-actions';
        const chgBtn = document.createElement('button');
        chgBtn.className = 'btn-sec';
        chgBtn.textContent = T('chgBtn');
        chgBtn.onclick = openChangelogModal;
        existingCheckBtn.replaceWith(actionsWrap);
        actionsWrap.append(chgBtn, existingCheckBtn);
      }
      main.appendChild(updRow);
      if (!S.updateChecking && upd && upd.status === 'available' && upd.notes && upd.notes.trim()) {
        const notesBox = document.createElement('div');
        notesBox.className = 'update-notes';
        const notesHead = document.createElement('div');
        notesHead.className = 'update-notes-head';
        notesHead.textContent = `${L('Что нового в', "What's new in")} v${upd.latest || ''}`.trim();
        const notesBody = document.createElement('div');
        notesBody.className = 'update-notes-body';
        notesBody.textContent = upd.notes.trim();
        notesBox.append(notesHead, notesBody);
        main.appendChild(notesBox);
      }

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
        [T('refresh'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>', () => { S.log_cleared_at = 0; renderLogPre(); sendIpc({ cmd: 'refresh_logs' }); }],
        [T('copy'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>', b => {
          const rows = Array.from(document.querySelectorAll('#log-console .log-row'));
          const txt = rows.map(r => r.textContent).join('\n');
          navigator.clipboard?.writeText(txt);
          b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>';
          clearTimeout(b._t);
          b._t = setTimeout(() => { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'; }, 1400);
        }],
        [T('clear'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>', () => { S.log_cleared_at = 0; S.log_tail = ''; renderLogPre(); sendIpc({ cmd: 'clear_logs' }); }],
        [T('openLog'), null, () => sendIpc({ cmd: 'open_path', target: 'log' })],
      ].forEach(([label, icon, fn]) => {
        const b = document.createElement('button');
        b.className = icon ? 'btn-sec icon-only' : 'btn-sec';
        if (icon) { b.innerHTML = icon; b.title = label; }
        else { b.textContent = label; }
        b.onclick = () => fn(b);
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
    if (S.rt_verifying) {
      btnVerify.textContent = L('Проверка…', 'Checking…');
      btnVerify.disabled = true;
    } else if (S.rt_verify_done) {
      const reqRt = S.runtimes.filter(r => isRuntimeRequired(r.id));
      const okRt = reqRt.filter(r => r.status === 'Verified').length;
      btnVerify.textContent = `${L('Проверено', 'Checked')} (${okRt}/${reqRt.length})`;
      btnVerify.style.borderColor = 'rgba(61,220,151,.55)';
      btnVerify.style.color = '#6ef0b4';
      btnVerify.disabled = !!S.rt_busy;
    } else {
      btnVerify.textContent = T('verifyAll');
      btnVerify.disabled = !!S.rt_busy;
    }
    btnVerify.onclick = () => {
      S.rt_verifying = true;
      S.rt_verify_done = false;
      S.rt_err = '';
      renderContent();
      sendIpc({ cmd: 'refresh_runtimes' });
    };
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

    const rtDirsBox = document.createElement('div');
    rtDirsBox.className = 'path-row';
    rtDirsBox.style.marginBottom = '10px';
    const rtDirsMeta = document.createElement('div');
    rtDirsMeta.className = 'path-meta';
    const rtDirs = (S.options.runtime_dirs || '').split(';').map(s => s.trim()).filter(Boolean);
    const rtDirsTitle = document.createElement('div');
    rtDirsTitle.className = 'path-name';
    rtDirsTitle.textContent = L('Папки с компонентами', 'Local component folders');
    const rtDirsList = document.createElement('div');
    rtDirsList.className = 'quick-row';
    rtDirsList.style.marginTop = '4px';
    rtDirsList.style.flexWrap = 'wrap';
    if (rtDirs.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'path-val';
      empty.textContent = T('setupComponentsFolderHint');
      empty.style.whiteSpace = 'normal';
      empty.style.lineHeight = '1.45';
      rtDirsList.appendChild(empty);
    } else {
      rtDirs.forEach(dir => {
        const chip = document.createElement('span');
        chip.className = 'def-pill';
        chip.style.display = 'inline-flex';
        chip.style.alignItems = 'center';
        chip.style.gap = '6px';
        chip.style.textTransform = 'none';
        chip.textContent = dir;
        const rm = document.createElement('button');
        rm.textContent = '×';
        rm.style.cssText = 'background:none;border:0;color:inherit;cursor:pointer;font-weight:700;padding:0 2px;font-size:13px;';
        rm.onclick = () => sendIpc({ cmd: 'remove_runtime_dir', path: dir });
        chip.appendChild(rm);
        rtDirsList.appendChild(chip);
      });
    }
    rtDirsMeta.append(rtDirsTitle, rtDirsList);
    const addDirBtn = document.createElement('button');
    addDirBtn.className = 'btn-sec';
    addDirBtn.textContent = '+ ' + T('runtimeDirPickerTitle');
    addDirBtn.onclick = () => sendIpc({ cmd: 'pick_runtime_dir', title: T('runtimeDirPickerTitle') });
    rtDirsBox.append(rtDirsMeta, addDirBtn);
    root.appendChild(rtDirsBox);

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
      meta.innerHTML = `<div class="path-name">${rt.title}</div><div class="path-val">${S_TR(rt.detail)}${extra}</div>`;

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
    if (S.prep && S.prep.total > 0) {
      const pct = Math.min(100, Math.round(S.prep.done * 100 / S.prep.total));
      return `${S.launch_msg} · ${S.prep.done}/${S.prep.total} (${pct}%) · ${tStr}`;
    }
    return `${S.launch_msg} · ${tStr}`;
  }
  if (S.launch_state === 'idle') return !S.game_exe_ok ? T('pickGame') : (isSystemReady() ? T('readyPlay') : T('setupNeeded'));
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
const ICON_STOP = `<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="3" width="10" height="10" rx="2.2"/></svg>`;
const launchMenu = document.getElementById('launch-menu');
function missingRequiredRuntimes() {
  return (S.runtimes || []).filter(r => r.status !== 'Verified' && isRuntimeRequired(r.id));
}

let playSetupModal = null;
function closePlaySetupModal() {
  if (playSetupModal) playSetupModal.remove();
  playSetupModal = null;
}

function openPlaySetupModal() {
  closePlaySetupModal();
  S.pendingPlay = true;
  const missing = missingRequiredRuntimes().length;
  const bg = document.createElement('div');
  bg.className = 'preset-modal-bg play-setup-bg';
  const box = document.createElement('div');
  box.className = 'preset-modal play-setup';
  const title = document.createElement('h3');
  title.textContent = L('Подготовка к игре', 'Ready to play');
  const text = document.createElement('p');
  text.textContent = missing > 0
    ? L('Папка с игрой пока не указана. Выберите её — лаунчер сам скачает недостающие компоненты и сразу запустит игру. Можно сначала скачать компоненты.',
        'The game folder is not set yet. Choose it — the launcher will download the missing components itself and start the game right away. You can download the components first instead.')
    : L('Папка с игрой пока не указана. Выберите её — лаунчер проверит всё и сразу запустит игру.',
        'The game folder is not set yet. Choose it — the launcher will check everything and start the game right away.');
  const foot = document.createElement('div');
  foot.className = 'preset-modal-foot';
  const cancel = document.createElement('button');
  cancel.className = 't-btn';
  cancel.textContent = L('Отмена', 'Cancel');
  cancel.onclick = () => { S.pendingPlay = false; closePlaySetupModal(); };
  foot.appendChild(cancel);
  if (missing > 0) {
    const download = document.createElement('button');
    download.className = 't-btn';
    download.textContent = L('Скачать недостающие', 'Download missing');
    download.onclick = () => { closePlaySetupModal(); startPendingInstall(); };
    foot.appendChild(download);
  }
  const pick = document.createElement('button');
  pick.className = 't-btn primary';
  pick.textContent = L('Указать папку', 'Choose folder');
  pick.onclick = () => { closePlaySetupModal(); sendIpc({ cmd: 'pick_game_dir' }); };
  foot.appendChild(pick);
  box.append(title, text, foot);
  bg.appendChild(box);
  bg.onclick = e => { if (e.target === bg) { S.pendingPlay = false; closePlaySetupModal(); } };
  document.body.appendChild(bg);
  playSetupModal = bg;
}

function startPendingInstall() {
  S.pendingPlay = true;
  S.rt_busy = 'all';
  S.rt_err = '';
  S.rt_done = 0;
  S.rt_total = 0;
  S.rt_msg = T('downloading');
  S.tab = 'system';
  S.sysSubtab = 'runtimes';
  renderTabs();
  renderContent();
  renderFooterBar();
  sendIpc({ cmd: 'install_runtime', id: 'all' });
}

// Readiness problems belong to the setup assistant, not to a modal that hides it.
function revealSetupAssistant() {
  S.tab = 'settings';
  S.pendingPlay = false;
  const settings = getTabs().find(tab => tab.id === 'settings');
  if (settings) document.getElementById('page-title').textContent = settings.label;
  renderTabs();
  renderContent();
  requestAnimationFrame(() => {
    const guide = document.querySelector('.setup-guide');
    if (!guide) return;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const content = document.getElementById('content');
    if (content) content.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    guide.classList.remove('setup-attention');
    void guide.offsetWidth;
    guide.classList.add('setup-attention');
    guide.addEventListener('animationend', () => guide.classList.remove('setup-attention'), { once: true });
    setTimeout(() => guide.classList.remove('setup-attention'), 1800);
  });
}

function beginPlayFlow() {
  if (S.launch_state === 'checking' || S.launch_state === 'running') return;
  if (!isSystemReady()) {
    revealSetupAssistant();
    return;
  }
  S.pendingPlay = false;
  sendIpc({ cmd: 'play', profile: detectActivePreset() });
}

function renderFooterBar() {
  const btn = document.getElementById('foot-play');
  const more = document.getElementById('foot-more');
  const supBtn = document.getElementById('foot-support');
  const supModal = document.getElementById('support-modal');
  const supTitle = document.getElementById('support-title');
  const supBody = document.getElementById('support-body');
  const supClose = document.getElementById('support-close');
  if (supBtn) {
    supBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><span>${T('supportBtn')}</span>`;
    supBtn.onclick = () => {
      if (supTitle) supTitle.textContent = T('supportTitle');
      if (supBody) supBody.textContent = T('supportSoon');
      if (supClose) supClose.title = T('supportClose');
      const supList = document.getElementById('support-list');
      if (supList) {
        const wallets = [
          {
            cls: 'ton',
            name: 'TON',
            net: 'TON / USDT (TON)',
            addr: 'UQAHjdacLns_MZCfCz038NxPrmDQLApS8ujhbSA6mqpIKvHz',
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4.5 6.5h15L12 20 4.5 6.5z"/><path d="M12 6.5V20"/></svg>',
          },
          {
            cls: 'eth',
            name: 'Ethereum',
            net: 'ETH / USDT (ERC20)',
            addr: '0x8e7E9244209e3B78Cfd401A29a0AB7d95adA1b26',
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L5.5 12.2 12 16l6.5-3.8L12 2zm0 15.6l-6.5-3.8L12 22l6.5-8.2L12 17.6z"/></svg>',
          },
          {
            cls: 'trx',
            name: 'TRON',
            net: 'TRX / USDT (TRC20)',
            addr: 'TVLgCdx8WFNntgcHZJvVeF6atj1aocAWTy',
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 4l18 4-9 13L3 4z"/><path d="M3 4l9 7 9-3M12 11v10"/></svg>',
          },
          {
            cls: 'btc',
            name: 'Bitcoin',
            net: 'BTC',
            addr: 'bc1qpclczwtwv7kjjte7h32xjfkn0h32aj9s9vkym3',
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M14.7 11.4c1-.5 1.6-1.4 1.4-2.6-.2-1.6-1.4-2.3-3.2-2.5V4h-1.6v2.2H10V4H8.4v2.3H6v1.6h1.3c.5 0 .7.2.7.6v6.9c0 .4-.2.6-.7.6H6v1.7h2.4V20H10v-2.3h1.3V20h1.6v-2.3c2.4-.2 3.9-1.2 4.1-3.1.1-1.5-.6-2.6-2.3-3.2zm-4.7-3.5h2.1c1 0 1.7.4 1.7 1.3 0 .9-.7 1.3-1.7 1.3H10V7.9zm2.5 8.1H10v-3h2.5c1.2 0 2 .5 2 1.5s-.8 1.5-2 1.5z"/></svg>',
          },
        ];
        supList.innerHTML = '';
        wallets.forEach(w => {
          const card = document.createElement('div');
          card.className = 'sup-card';
          const ico = document.createElement('div');
          ico.className = `sup-icon ${w.cls}`;
          ico.innerHTML = w.icon;
          const info = document.createElement('div');
          info.className = 'sup-info';
          const head = document.createElement('div');
          head.className = 'sup-head';
          const nm = document.createElement('span');
          nm.className = 'sup-name';
          nm.textContent = w.name;
          const nt = document.createElement('span');
          nt.className = 'sup-net';
          nt.textContent = w.net;
          head.append(nm, nt);
          const addrEl = document.createElement('div');
          addrEl.className = 'sup-addr';
          addrEl.textContent = w.addr;
          addrEl.title = w.addr;
          info.append(head, addrEl);
          const copyBtn = document.createElement('button');
          copyBtn.className = 'sup-copy';
          copyBtn.type = 'button';
          copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
          copyBtn.title = T('copy');
          copyBtn.onclick = () => {
            const done = () => {
              copyBtn.classList.add('copied');
              copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>';
              clearTimeout(copyBtn._t);
              copyBtn._t = setTimeout(() => {
                copyBtn.classList.remove('copied');
                copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
              }, 1600);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(w.addr).then(done).catch(() => {});
            } else {
              const ta = document.createElement('textarea');
              ta.value = w.addr;
              document.body.appendChild(ta);
              ta.select();
              try { document.execCommand('copy'); done(); } catch {}
              ta.remove();
            }
          };
          card.append(ico, info, copyBtn);
          supList.appendChild(card);
        });
      }
      if (supModal) supModal.classList.add('open');
    };
  }
  if (supClose && supModal) {
    supClose.onclick = () => supModal.classList.remove('open');
    supModal.onclick = e => { if (e.target === supModal) supModal.classList.remove('open'); };
  }
  const winMin = document.getElementById('win-min');
  const winClose = document.getElementById('win-close');
  if (winMin) winMin.title = L('Свернуть', 'Minimize');
  if (winClose) winClose.title = L('Закрыть', 'Close');
  const running = S.launch_state === 'checking' || S.launch_state === 'running';
  const installing = !!S.pendingPlay && !!S.rt_busy && !running;
  const group = btn ? btn.closest('.launch-group') : null;
  if (group) group.classList.toggle('running', running);
  if (btn) {
    btn.disabled = installing;
    btn.innerHTML = running
      ? `${ICON_STOP}<span>${L('Остановить', 'Stop')}</span>`
      : installing
        ? `<span class="play-spinner" aria-hidden="true"></span><span>${L('Установка компонентов…', 'Installing components…')}</span>`
        : `${ICON_PLAY}<span>${T('playBtn')}</span>`;
    btn.style.background = '';
    btn.style.color = '';
    btn.style.boxShadow = '';
    btn.onclick = () => {
      if (running) {
        sendIpc({ cmd: 'stop' });
      } else if (!installing) {
        beginPlayFlow();
      }
    };
  }
  if (more) {
    more.title = T('subAdvanced');
    more.disabled = running;
    more.style.background = '';
    more.style.color = '';
    more.style.boxShadow = '';
    more.style.opacity = '';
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


window.__onPresetSaved = () => {
  S._presetSavedUntil = Date.now() + 1600;
  const btn = document.getElementById('preset-save-btn');
  if (btn) {
    btn.classList.add('saved');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>';
  }
  clearTimeout(S._presetSavedTimer);
  S._presetSavedTimer = setTimeout(() => {
    S._presetSavedUntil = 0;
    const b = document.getElementById('preset-save-btn');
    if (b) {
      b.classList.remove('saved');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
    }
  }, 1600);
};

window.__onInit = payload => {
  S.initialized = true;
  Object.assign(S, payload);
  renderTabs();
  renderSysCard();
  renderFooterBar();
  renderContent();
  const bs = document.getElementById('boot-screen');
  if (bs) {
    bs.classList.add('done');
    setTimeout(() => bs.remove(), 260);
  }
};
window.__onUpdateInfo = info => {
  const wasManual = !!S.updateManual;
  const fromVersion = !!S.updateFromVersion;
  S.updateChecking = false;
  S.updateManual = false;
  S.updateFromVersion = false;
  S.updateError = null;
  S.updateInfo = info;
  if (fromVersion) {
    if (info && info.status === 'up_to_date') {
      const modal = document.getElementById('update-modal');
      if (modal) modal.classList.remove('open');
      showVersionToast();
    } else if (info) {
      openUpdateModal();
    }
  } else if (!wasManual && info && info.status === 'available' && info.latest) {
    // The startup check (and any other background check) must not leave the
    // user with only a small arrow: offer the update window right away.
    openUpdateModal();
  }
  renderVersionBadge();
  renderUpdateModal();
  if (wasManual && info && info.status === 'unconfigured') {
    const st = document.getElementById('status-text');
    if (st) st.textContent = L('Укажите update_repo = owner/repo в launcher.ini', 'Set update_repo = owner/repo in launcher.ini');
  }
  if (S.tab === 'system' && S.sysSubtab === 'status') renderContent();
};
window.__onSaved = () => {
  renderSysCard();
};
window.__onPlaytime = seconds => {
  S.playtime_seconds = seconds;
  renderSysCard();
  if (S.tab === 'saves') renderContent();
};
window.__onPlaytimeError = msg => {
  alert(msg === 'busy'
    ? L('Нельзя сбросить время, пока игра запущена.', 'Stop the game before resetting playtime.')
    : msg);
};
window.__onGameDir = data => {
  S.game_dir = data.game_dir;
  S.game_exe_ok = data.game_exe_ok;
  renderTabs();
  renderSysCard();
  renderContent();
  if (S.pendingPlay) {
    if (S.game_exe_ok) beginPlayFlow();
    else { S.pendingPlay = false; renderFooterBar(); }
  }
};
window.__onLogs = text => {
  S.log_tail = text;
  if (!text || text.length < S.log_cleared_at) S.log_cleared_at = 0;
  if (S.tab === 'system' && S.sysSubtab === 'logs') renderLogPre();
};
window.__onSaves = saves => {
  S.saves = saves;
  if (S.tab === 'saves' || S.tab === 'play') renderContent();
};
window.__onSavesError = msg => {
  if (msg) alert(msg);
};
window.__onMods = mods => {
  S.mods = mods;
  if (S.tab === 'mods') renderContent();
};
window.__onExtraModsDir = dir => {
  S.options.extra_mods_dir = dir;
  if (S.tab === 'mods') renderContent();
};
window.__onRuntimeDirs = dirs => {
  S.options.runtime_dirs = dirs;
  if (S.tab === 'system' && S.sysSubtab === 'runtimes') renderContent();
};
window.__onRuntimesUpdate = list => {
  S.runtimes = list;
  renderTabs();
  syncStatusPill();
  if (S.tab === 'system' || S.tab === 'settings') renderContent();
};
window.__onRuntimes = list => {
  const wasVerifying = !!S.rt_verifying;
  const wasInstalling = !!S.rt_busy && !!S.pendingPlay;
  S.runtimes = list;
  S.rt_busy = null;
  S.rt_verifying = false;
  S.rt_msg = '';
  S.rt_done = 0;
  S.rt_total = 0;
  if (wasVerifying) {
    S.rt_verify_done = true;
    clearTimeout(S._rtVerifyTimer);
    S._rtVerifyTimer = setTimeout(() => {
      S.rt_verify_done = false;
      if (S.tab === 'system') renderContent();
    }, 2500);
  }
  renderTabs();
  syncStatusPill();
  renderFooterBar();
  if (S.tab === 'system' || S.tab === 'settings') renderContent();
  if (wasInstalling && S.pendingPlay) {
    if (missingRequiredRuntimes().length === 0) {
      if (!S.game_exe_ok) sendIpc({ cmd: 'pick_game_dir' });
      else {
        S.pendingPlay = false;
        sendIpc({ cmd: 'play', profile: detectActivePreset() });
      }
    } else {
      S.pendingPlay = false;
      renderFooterBar();
    }
  }
};
window.__onRuntimeProgress = (id, done, total, msg) => {
  const switched = S.rt_busy !== id;
  S.rt_busy = id;
  S.rt_done = done;
  S.rt_total = total;
  S.rt_msg = msg;
  if (S.pendingPlay && switched) renderFooterBar();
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
  S.pendingPlay = false;
  document.getElementById('status-text').textContent = S.rt_err;
  renderFooterBar();
  if (S.tab === 'system') renderContent();
};
window.__onLaunchState = (state, rawMsg) => {
  const msg = rawMsg === 'Кэш шейдеров очищен' ? L('Кэш шейдеров очищен', 'Shader cache cleared')
    : rawMsg === 'Остановлено' ? L('Остановлено', 'Stopped')
    : rawMsg === 'Шейдеры готовы' ? L('Шейдеры готовы', 'Shaders ready')
    : rawMsg;
  const changed = S.launch_state !== state || S.launch_msg !== msg;
  if ((state === 'checking' || state === 'running') && S.launch_state !== 'checking' && S.launch_state !== 'running') {
    S.launch_started = Date.now();
  }
  if (state === 'idle' || state === 'error') {
    S.prep = null;
  }
  S.launch_state = state;
  S.launch_msg = msg;
  syncStatusPill();
  renderFooterBar();
  if (changed) renderContent();
};
window.__onShadersDone = data => {
  if (data) {
    S.shader_files = data.shader_files || S.shader_files;
    S.shader_mb = data.shader_mb || S.shader_mb;
  }
  S.shaders_ready = true;
  S.prep = null;
  renderContent();
};
window.__onPrepStats = stats => {
  S.prep = stats;
  if (stats && stats.stage === 'translate') S.launch_msg = L('Трансляция шейдеров…', 'Translating shaders…');
  else if (stats && stats.stage === 'shaders') S.launch_msg = L('Компиляция шейдеров…', 'Compiling shaders…');
  const pct = stats && stats.total > 0 ? Math.min(100, Math.round(stats.done * 100 / stats.total)) : 0;
  const text = stats && stats.total > 0 ? `${S.launch_msg} · ${stats.done} / ${stats.total} (${pct}%)` : S.launch_msg;
  const statEl = document.getElementById('prep-inline-stat');
  const step3El = document.getElementById('prep-step3-stat');
  const fillEl = document.getElementById('prep-inline-fill');
  if (statEl) statEl.textContent = text;
  if (step3El) step3El.textContent = stats && stats.total > 0 ? `${S.launch_msg} (${stats.done}/${stats.total})` : S.launch_msg;
  if (fillEl && stats && stats.total > 0) fillEl.style.width = `${pct}%`;
  const st = document.getElementById('status-text');
  if (st) st.textContent = formatStatusText();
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
    !e.target.closest('button, input, select, textarea, a, .brand-ver, .switch, .stepper, .sliderbox, .preset-card, .preset-pill, .seg-btn, .tab, .subtab, .dropdown, .launch-menu, .console-output, .path-val, .mod-path')
  ) {
    e.preventDefault();
    sendIpc({ cmd: 'drag' });
  }
});

function boot() {
  try {
    if (window.__INIT_OPTIONS && typeof window.__INIT_OPTIONS === 'object') {
      S.options = Object.assign({}, window.__INIT_OPTIONS);
    }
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
