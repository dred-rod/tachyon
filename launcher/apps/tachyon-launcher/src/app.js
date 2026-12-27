const sendIpc = msg => window.ipc.postMessage(JSON.stringify(msg));
const LANG_MAP = {
  en: ["Settings", "Saves", "Mods", "System", "Console"],
  ru: ["Настройки", "Сохранения", "Моды", "Система", "Консоль"],
  de: ["Einstellungen", "Spielstände", "Mods", "System", "Konsole"],
  es: ["Ajustes", "Partidas", "Mods", "Sistema", "Consola"],
  fr: ["Paramètres", "Sauvegardes", "Mods", "Système", "Console"],
  pl: ["Ustawienia", "Zapisy", "Mody", "System", "Konsola"],
  "pt-BR": ["Configurações", "Saves", "Mods", "Sistema", "Console"],
  tr: ["Ayarlar", "Kayıtlar", "Modlar", "Sistem", "Konsol"],
  "zh-CN": ["设置", "存档", "模组", "系统", "控制台"],
  "zh-TW": ["設定", "存檔", "模組", "系統", "控制台"],
};
const UI_LOC = {
 "en": {
  "sys": "System",
  "preset": "Preset",
  "game": "Game",
  "ready": "Ready to play",
  "readyPlay": "Ready to play",
  "setupNeeded": "Setup needed",
  "pickGame": "Select game folder",
  "savedNote": "Changes are saved automatically",
  "savedKey": "Saved",
  "playBtn": "PLAY",
  "prepShaders": "Prepare shaders",
  "prepPlay": "Prepare & play",
  "clearCache": "Clear cache",
  "qualityPreset": "Quality preset",
  "gameFound": "game_scarlett_master.exe found",
  "gameMissing": "game_scarlett_master.exe missing",
  "savesLabel": "Saves",
  "files": "files",
  "gameReady": "Ready",
  "gameNotSet": "Not set",
  "subGraphics": "Graphics",
  "subDisplay": "Display",
  "subControls": "Controls",
  "subInterface": "Interface",
  "subAdvanced": "Advanced",
  "subFolders": "Folders",
  "searchSettings": "Search settings...",
  "pick": "Browse",
  "open": "Open",
  "openFolder": "Open folder",
  "curSaves": "Current saves",
  "createBackup": "Create backup",
  "importFolder": "Import from folder",
  "backups": "Backups",
  "noBackups": "No backups yet.",
  "restore": "Restore",
  "del": "Delete",
  "modsFolder": "Mods folder",
  "modsCount": "Mods",
  "noMods": "Mods folder is empty.",
  "folder": "folder",
  "sysCheck": "System & environment check",
  "gpu": "GPU",
  "ram": "Memory (RAM)",
  "gameExe": "Game executable",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Found",
  "notFound": "Missing",
  "runtimesTitle": "Runtimes",
  "shortcut": "Desktop shortcut",
  "verifyAll": "Verify all",
  "installMissing": "Download missing components",
  "verified": "Verified",
  "diffVer": "Needs repair",
  "notInstalled": "Not installed",
  "install": "Install",
  "update": "Repair",
  "downloading": "Downloading...",
  "benchTitle": "Performance benchmark",
  "benchBtn": "Run benchmark",
  "benchSub": "Run via launch.ps1 with timing-env.ini",
  "logsAll": "All",
  "logsErr": "Errors",
  "logsWarn": "Warnings",
  "logsFilter": "Filter lines...",
  "logsFolder": "Open Logs Folder",
  "autoscroll": "Auto-scroll",
  "refresh": "Refresh",
  "copy": "Copy",
  "clear": "Clear",
  "openLog": "Open play.log",
  "consoleEmpty": "Console is empty",
  "supportBtn": "Support",
  "supportTitle": "Support development",
  "supportSoon": "If Tachyon helped you, you can support ongoing development and future updates:",
  "supportClose": "Close",
  "supportCopied": "Copied",
  "defBadge": "default",
  "updTitle": "Tachyon Update",
  "updBtn": "Update",
  "updCancel": "Cancel",
  "updRecheck": "Check",
  "updDownloading": "Downloading update…",
  "updInstalling": "Extracting and installing…",
  "updRestarting": "Restarting launcher…",
  "updNoNotes": "No changelog provided.",
  "chgBtn": "Changelog",
  "chgTitle": "Changelog",
  "chgLoading": "Loading changelog…",
  "chgEmpty": "No published releases yet.",
  "setupTitle": "First-run setup",
  "setupSub": "Complete the steps below to get Tachyon ready to play.",
  "setupStep1Title": "Choose your game folder",
  "setupStep1Desc": "Select the folder where the game is installed.",
  "setupStep2Title": "Install required runtimes",
  "setupStep2Desc": "Download and verify required libraries",
  "setupCoreDesc": "Tachyon.exe was not found. Choose it with Browse or extract the archive completely.",
  "setupComponentsFolderHint": "Choose ONE common folder that contains ALL components: dlss, fsr, xess, streamline, D3D12, etc. Do not choose a folder for one component — the launcher finds the required DLLs by SHA-256.",
  "runtimeDirPickerTitle": "Folder with all components",
  "updLatestBadge": "Up to date",
  "setupStep2Done": "All required runtimes are verified.",
  "setupStep3Title": "Prepare shaders (recommended)",
  "setupStep3Desc": "Pre-compiling shaders reduces stutter in new areas."
 },
 "ru": {
  "sys": "Система",
  "preset": "Пресет",
  "game": "Игра",
  "ready": "Готов к запуску",
  "readyPlay": "Готов к запуску",
  "setupNeeded": "Требуется настройка",
  "pickGame": "Укажите папку с игрой",
  "savedNote": "Изменения сохраняются автоматически",
  "savedKey": "Сохранено",
  "playBtn": "ИГРАТЬ",
  "prepShaders": "Подготовить шейдеры",
  "prepPlay": "Подготовить и играть",
  "clearCache": "Очистить кэш",
  "qualityPreset": "Пресет качества",
  "gameFound": "game_scarlett_master.exe найден",
  "gameMissing": "game_scarlett_master.exe не найден",
  "savesLabel": "Сохранения",
  "files": "файлов",
  "gameReady": "Готова",
  "gameNotSet": "Не выбрана",
  "subGraphics": "Графика",
  "subDisplay": "Экран",
  "subControls": "Управление",
  "subInterface": "Интерфейс",
  "subAdvanced": "Дополнительно",
  "subFolders": "Папки",
  "searchSettings": "Поиск настроек...",
  "pick": "Выбрать",
  "open": "Открыть",
  "openFolder": "Открыть папку",
  "curSaves": "Текущие сохранения",
  "createBackup": "Создать бэкап",
  "importFolder": "Импорт из папки",
  "backups": "Резервные копии",
  "noBackups": "Резервных копий пока нет.",
  "restore": "Восстановить",
  "del": "Удалить",
  "modsFolder": "Папка модов",
  "modsCount": "Моды",
  "noMods": "В папке mods пока пусто.",
  "folder": "папка",
  "sysCheck": "Проверка системы и окружения",
  "gpu": "Видеокарта",
  "ram": "Оперативная память",
  "gameExe": "Исполняемый файл игры",
  "runtimeExe": "Рантайм (Tachyon.exe)",
  "foundOk": "Найден",
  "notFound": "Не найден",
  "runtimesTitle": "Компоненты",
  "shortcut": "Ярлык на рабочий стол",
  "verifyAll": "Проверить все",
  "installMissing": "Скачать недостающие компоненты",
  "verified": "Проверен",
  "diffVer": "Другая версия",
  "notInstalled": "Не установлен",
  "install": "Установить",
  "update": "Обновить",
  "downloading": "Скачивание...",
  "benchTitle": "Замер производительности",
  "benchBtn": "Запустить бенчмарк",
  "benchSub": "Запуск через launch.ps1 с timing-env.ini",
  "logsAll": "Все",
  "logsErr": "Ошибки",
  "logsWarn": "Предупреждения",
  "logsFilter": "Фильтр строк...",
  "logsFolder": "Папка логов",
  "autoscroll": "Автопрокрутка",
  "refresh": "Обновить",
  "copy": "Копировать",
  "clear": "Очистить",
  "openLog": "Открыть play.log",
  "consoleEmpty": "Консоль пуста",
  "supportBtn": "Поддержать",
  "supportTitle": "Поддержать разработку",
  "supportSoon": "Если проект оказался полезен, вы можете поддержать развитие и дальнейшие обновления Tachyon:",
  "supportClose": "Закрыть",
  "supportCopied": "Скопировано",
  "defBadge": "по умолч.",
  "updTitle": "Обновление Tachyon",
  "updBtn": "Обновить",
  "updCancel": "Отмена",
  "updRecheck": "Проверить",
  "updDownloading": "Скачивание обновления…",
  "updInstalling": "Распаковка и установка…",
  "updRestarting": "Перезапуск лаунчера…",
  "updNoNotes": "Описание изменений не указано.",
  "chgBtn": "История изменений",
  "chgTitle": "История изменений",
  "chgLoading": "Загрузка истории изменений…",
  "chgEmpty": "Опубликованных релизов пока нет.",
  "setupTitle": "Пошаговая настройка перед запуском",
  "setupSub": "Выполните шаги ниже, чтобы подготовить Tachyon к игре.",
  "setupStep1Title": "Укажите папку с игрой",
  "setupStep1Desc": "Выберите папку, где установлен исполняемый файл игры.",
  "setupStep2Title": "Установите компоненты (Runtimes)",
  "setupStep2Desc": "Скачайте и проверьте необходимые библиотеки",
  "setupCoreDesc": "Tachyon.exe не найден. Выберите его кнопкой «Выбрать» или распакуйте архив полностью.",
  "setupComponentsFolderHint": "Укажите ОДНУ общую папку, где лежат ВСЕ компоненты: dlss, fsr, xess, streamline, D3D12 и др. Не выбирайте папку одного компонента — лаунчер сам найдёт нужные DLL по SHA-256.",
  "runtimeDirPickerTitle": "Папка со всеми компонентами",
  "updLatestBadge": "Актуальная версия",
  "setupStep2Done": "Все необходимые компоненты проверены.",
  "setupStep3Title": "Подготовьте шейдеры (рекомендуется)",
  "setupStep3Desc": "Предварительная компиляция уменьшает рывки в новых местах."
 },
 "de": {
  "sys": "System",
  "preset": "Voreinstellung",
  "game": "Spiel",
  "ready": "Spielbereit",
  "readyPlay": "Spielbereit",
  "setupNeeded": "Einrichtung nötig",
  "pickGame": "Spielordner wählen",
  "savedNote": "Änderungen werden automatisch gespeichert",
  "savedKey": "Gespeichert",
  "setupTitle": "Ersteinrichtung",
  "setupSub": "Führen Sie die folgenden Schritte aus, um Tachyon spielbereit zu machen.",
  "setupStep1Title": "Spielordner wählen",
  "setupStep1Desc": "Wählen Sie den Ordner, in dem das Spiel installiert ist.",
  "setupStep2Title": "Runtimes installieren",
  "setupStep2Desc": "Erforderliche Bibliotheken herunterladen und prüfen",
  "setupCoreDesc": "Tachyon.exe wurde nicht gefunden. Wählen Sie sie mit Durchsuchen oder entpacken Sie das Archiv vollständig.",
  "setupComponentsFolderHint": "Wählen Sie EINEN gemeinsamen Ordner mit ALLEN Komponenten: dlss, fsr, xess, streamline, D3D12 usw. Wählen Sie nicht den Ordner nur einer Komponente — der Launcher findet die benötigten DLLs per SHA-256.",
  "runtimeDirPickerTitle": "Ordner mit allen Komponenten",
  "updLatestBadge": "Aktuell",
  "setupStep2Done": "Alle erforderlichen Runtimes sind geprüft.",
  "setupStep3Title": "Shader vorbereiten (empfohlen)",
  "setupStep3Desc": "Vorab-Kompilierung reduziert Ruckler in neuen Bereichen.",
  "playBtn": "SPIELEN",
  "prepShaders": "Shader vorbereiten",
  "prepPlay": "Vorbereiten & spielen",
  "clearCache": "Cache leeren",
  "qualityPreset": "Qualitätsvoreinstellung",
  "gameFound": "game_scarlett_master.exe gefunden",
  "gameMissing": "game_scarlett_master.exe nicht gefunden",
  "savesLabel": "Spielstände",
  "files": "Dateien",
  "gameReady": "Bereit",
  "gameNotSet": "Nicht gewählt",
  "subGraphics": "Grafik",
  "subDisplay": "Anzeige",
  "subControls": "Steuerung",
  "subInterface": "Oberfläche",
  "subAdvanced": "Erweitert",
  "subFolders": "Ordner",
  "searchSettings": "Einstellungen suchen...",
  "pick": "Durchsuchen",
  "open": "Öffnen",
  "openFolder": "Ordner öffnen",
  "curSaves": "Aktuelle Spielstände",
  "createBackup": "Backup erstellen",
  "importFolder": "Aus Ordner importieren",
  "backups": "Backups",
  "noBackups": "Noch keine Backups.",
  "restore": "Wiederherstellen",
  "del": "Löschen",
  "modsFolder": "Mods-Ordner",
  "modsCount": "Mods",
  "noMods": "Mods-Ordner ist leer.",
  "folder": "Ordner",
  "sysCheck": "System- & Umgebungsprüfung",
  "gpu": "GPU",
  "ram": "Arbeitsspeicher (RAM)",
  "gameExe": "Spiel-Programmdatei",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Gefunden",
  "notFound": "Nicht gefunden",
  "runtimesTitle": "Runtimes",
  "shortcut": "Desktop-Verknüpfung",
  "verifyAll": "Alle prüfen",
  "installMissing": "Fehlende Komponenten herunterladen",
  "verified": "Geprüft",
  "diffVer": "Reparatur nötig",
  "notInstalled": "Nicht installiert",
  "install": "Installieren",
  "update": "Reparieren",
  "downloading": "Wird heruntergeladen...",
  "benchTitle": "Leistungstest",
  "benchBtn": "Benchmark starten",
  "benchSub": "Start über launch.ps1 mit timing-env.ini",
  "logsAll": "Alle",
  "logsErr": "Fehler",
  "logsWarn": "Warnungen",
  "logsFilter": "Zeilen filtern...",
  "logsFolder": "Log-Ordner öffnen",
  "autoscroll": "Auto-Scroll",
  "refresh": "Aktualisieren",
  "copy": "Kopieren",
  "clear": "Leeren",
  "openLog": "play.log öffnen",
  "consoleEmpty": "Konsole ist leer",
  "supportBtn": "Unterstützen",
  "supportTitle": "Entwicklung unterstützen",
  "supportSoon": "Wenn dir Tachyon geholfen hat, kannst du die Weiterentwicklung und künftige Updates unterstützen:",
  "supportClose": "Schließen",
  "supportCopied": "Kopiert",
  "defBadge": "Standard",
  "updTitle": "Tachyon-Update",
  "updBtn": "Aktualisieren",
  "updCancel": "Abbrechen",
  "updRecheck": "Prüfen",
  "updDownloading": "Update wird heruntergeladen…",
  "updInstalling": "Wird entpackt und installiert…",
  "updRestarting": "Launcher wird neu gestartet…",
  "updNoNotes": "Keine Änderungsliste angegeben.",
  "chgBtn": "Verlauf",
  "chgTitle": "Änderungsverlauf",
  "chgLoading": "Verlauf wird geladen…",
  "chgEmpty": "Noch keine Releases veröffentlicht."
 },
 "es": {
  "sys": "Sistema",
  "preset": "Preajuste",
  "game": "Juego",
  "ready": "Listo para jugar",
  "readyPlay": "Listo para jugar",
  "setupNeeded": "Requiere configuración",
  "pickGame": "Elegir carpeta del juego",
  "savedNote": "Los cambios se guardan automáticamente",
  "savedKey": "Guardado",
  "setupTitle": "Configuración inicial",
  "setupSub": "Completa los pasos siguientes para preparar Tachyon.",
  "setupStep1Title": "Elige la carpeta del juego",
  "setupStep1Desc": "Selecciona la carpeta donde está instalado el juego.",
  "setupStep2Title": "Instala los componentes",
  "setupStep2Desc": "Descarga y verifica las bibliotecas necesarias",
  "setupCoreDesc": "No se encontró Tachyon.exe. Selecciónalo con Examinar o extrae el archivo completo.",
  "setupComponentsFolderHint": "Elige UNA carpeta común que contenga TODOS los componentes: dlss, fsr, xess, streamline, D3D12, etc. No elijas la carpeta de un solo componente: el lanzador encuentra las DLL necesarias por SHA-256.",
  "runtimeDirPickerTitle": "Carpeta con todos los componentes",
  "updLatestBadge": "Actualizado",
  "setupStep2Done": "Todos los componentes están verificados.",
  "setupStep3Title": "Prepara los shaders (recomendado)",
  "setupStep3Desc": "Compilar shaders por adelantado reduce tirones.",
  "playBtn": "JUGAR",
  "prepShaders": "Preparar shaders",
  "prepPlay": "Preparar y jugar",
  "clearCache": "Limpiar caché",
  "qualityPreset": "Preajuste de calidad",
  "gameFound": "game_scarlett_master.exe encontrado",
  "gameMissing": "game_scarlett_master.exe no encontrado",
  "savesLabel": "Partidas",
  "files": "archivos",
  "gameReady": "Listo",
  "gameNotSet": "Sin elegir",
  "subGraphics": "Gráficos",
  "subDisplay": "Pantalla",
  "subControls": "Controles",
  "subInterface": "Interfaz",
  "subAdvanced": "Avanzado",
  "subFolders": "Carpetas",
  "searchSettings": "Buscar ajustes...",
  "pick": "Examinar",
  "open": "Abrir",
  "openFolder": "Abrir carpeta",
  "curSaves": "Partidas actuales",
  "createBackup": "Crear copia",
  "importFolder": "Importar carpeta",
  "backups": "Copias de seguridad",
  "noBackups": "Aún no hay copias.",
  "restore": "Restaurar",
  "del": "Eliminar",
  "modsFolder": "Carpeta de mods",
  "modsCount": "Mods",
  "noMods": "La carpeta de mods está vacía.",
  "folder": "carpeta",
  "sysCheck": "Comprobación del sistema y entorno",
  "gpu": "GPU",
  "ram": "Memoria (RAM)",
  "gameExe": "Ejecutable del juego",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Encontrado",
  "notFound": "No encontrado",
  "runtimesTitle": "Componentes",
  "shortcut": "Acceso directo en escritorio",
  "verifyAll": "Verificar todo",
  "installMissing": "Descargar los componentes que faltan",
  "verified": "Verificado",
  "diffVer": "Requiere reparación",
  "notInstalled": "No instalado",
  "install": "Instalar",
  "update": "Reparar",
  "downloading": "Descargando...",
  "benchTitle": "Prueba de rendimiento",
  "benchBtn": "Ejecutar benchmark",
  "benchSub": "Ejecutar con launch.ps1 y timing-env.ini",
  "logsAll": "Todo",
  "logsErr": "Errores",
  "logsWarn": "Avisos",
  "logsFilter": "Filtrar líneas...",
  "logsFolder": "Abrir carpeta de registros",
  "autoscroll": "Desplazamiento auto.",
  "refresh": "Actualizar",
  "copy": "Copiar",
  "clear": "Limpiar",
  "openLog": "Abrir play.log",
  "consoleEmpty": "La consola está vacía",
  "supportBtn": "Apoyar",
  "supportTitle": "Apoyar el desarrollo",
  "supportSoon": "Si Tachyon te ha ayudado, puedes apoyar su desarrollo y futuras actualizaciones:",
  "supportClose": "Cerrar",
  "supportCopied": "Copiado",
  "defBadge": "por defecto",
  "updTitle": "Actualización de Tachyon",
  "updBtn": "Actualizar",
  "updCancel": "Cancelar",
  "updRecheck": "Comprobar",
  "updDownloading": "Descargando actualización…",
  "updInstalling": "Extrayendo e instalando…",
  "updRestarting": "Reiniciando lanzador…",
  "updNoNotes": "Sin lista de cambios.",
  "chgBtn": "Historial",
  "chgTitle": "Historial de cambios",
  "chgLoading": "Cargando historial…",
  "chgEmpty": "Aún no hay versiones publicadas."
 },
 "fr": {
  "sys": "Système",
  "preset": "Préréglage",
  "game": "Jeu",
  "ready": "Prêt à jouer",
  "readyPlay": "Prêt à jouer",
  "setupNeeded": "Configuration requise",
  "pickGame": "Choisir le dossier du jeu",
  "savedNote": "Les modifications sont enregistrées automatiquement",
  "savedKey": "Enregistré",
  "setupTitle": "Configuration initiale",
  "setupSub": "Suivez les étapes ci-dessous pour préparer Tachyon.",
  "setupStep1Title": "Choisissez le dossier du jeu",
  "setupStep1Desc": "Sélectionnez le dossier où le jeu est installé.",
  "setupStep2Title": "Installez les composants",
  "setupStep2Desc": "Téléchargez et vérifiez les bibliothèques requises",
  "setupCoreDesc": "Tachyon.exe est introuvable. Choisissez-le avec Parcourir ou extrayez entièrement l’archive.",
  "setupComponentsFolderHint": "Choisissez UN dossier commun contenant TOUS les composants : dlss, fsr, xess, streamline, D3D12, etc. Ne choisissez pas le dossier d’un seul composant — le lanceur trouve les DLL nécessaires par SHA-256.",
  "runtimeDirPickerTitle": "Dossier avec tous les composants",
  "updLatestBadge": "À jour",
  "setupStep2Done": "Tous les composants requis sont vérifiés.",
  "setupStep3Title": "Préparez les shaders (recommandé)",
  "setupStep3Desc": "La précompilation réduit les saccades.",
  "playBtn": "JOUER",
  "prepShaders": "Préparer les shaders",
  "prepPlay": "Préparer et jouer",
  "clearCache": "Vider le cache",
  "qualityPreset": "Préréglage qualité",
  "gameFound": "game_scarlett_master.exe trouvé",
  "gameMissing": "game_scarlett_master.exe introuvable",
  "savesLabel": "Sauvegardes",
  "files": "fichiers",
  "gameReady": "Prêt",
  "gameNotSet": "Non défini",
  "subGraphics": "Graphismes",
  "subDisplay": "Affichage",
  "subControls": "Contrôles",
  "subInterface": "Interface",
  "subAdvanced": "Avancé",
  "subFolders": "Dossiers",
  "searchSettings": "Rechercher...",
  "pick": "Parcourir",
  "open": "Ouvrir",
  "openFolder": "Ouvrir le dossier",
  "curSaves": "Sauvegardes actuelles",
  "createBackup": "Créer une sauvegarde",
  "importFolder": "Importer un dossier",
  "backups": "Sauvegardes",
  "noBackups": "Aucune sauvegarde.",
  "restore": "Restaurer",
  "del": "Supprimer",
  "modsFolder": "Dossier des mods",
  "modsCount": "Mods",
  "noMods": "Le dossier des mods est vide.",
  "folder": "dossier",
  "sysCheck": "Vérification du système et de l’environnement",
  "gpu": "GPU",
  "ram": "Mémoire (RAM)",
  "gameExe": "Exécutable du jeu",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Trouvé",
  "notFound": "Introuvable",
  "runtimesTitle": "Composants",
  "shortcut": "Raccourci sur le bureau",
  "verifyAll": "Tout vérifier",
  "installMissing": "Télécharger les composants manquants",
  "verified": "Vérifié",
  "diffVer": "Réparation requise",
  "notInstalled": "Non installé",
  "install": "Installer",
  "update": "Réparer",
  "downloading": "Téléchargement...",
  "benchTitle": "Test de performance",
  "benchBtn": "Lancer le benchmark",
  "benchSub": "Lancer via launch.ps1 avec timing-env.ini",
  "logsAll": "Tout",
  "logsErr": "Erreurs",
  "logsWarn": "Avertissements",
  "logsFilter": "Filtrer les lignes...",
  "logsFolder": "Ouvrir le dossier des journaux",
  "autoscroll": "Défilement auto",
  "refresh": "Actualiser",
  "copy": "Copier",
  "clear": "Effacer",
  "openLog": "Ouvrir play.log",
  "consoleEmpty": "La console est vide",
  "supportBtn": "Soutenir",
  "supportTitle": "Soutenir le projet",
  "supportSoon": "Si Tachyon vous a aidé, vous pouvez soutenir son développement et les futures mises à jour :",
  "supportClose": "Fermer",
  "supportCopied": "Copié",
  "defBadge": "défaut",
  "updTitle": "Mise à jour Tachyon",
  "updBtn": "Mettre à jour",
  "updCancel": "Annuler",
  "updRecheck": "Vérifier",
  "updDownloading": "Téléchargement…",
  "updInstalling": "Extraction et installation…",
  "updRestarting": "Redémarrage du lanceur…",
  "updNoNotes": "Aucune note de version.",
  "chgBtn": "Historique",
  "chgTitle": "Historique des versions",
  "chgLoading": "Chargement…",
  "chgEmpty": "Aucune version publiée."
 },
 "pl": {
  "sys": "System",
  "preset": "Profil",
  "game": "Gra",
  "ready": "Gotowe do gry",
  "readyPlay": "Gotowe do gry",
  "setupNeeded": "Wymagana konfiguracja",
  "pickGame": "Wybierz folder gry",
  "savedNote": "Zmiany są zapisywane automatycznie",
  "savedKey": "Zapisano",
  "setupTitle": "Pierwsza konfiguracja",
  "setupSub": "Wykonaj poniższe kroki, aby przygotować Tachyon do gry.",
  "setupStep1Title": "Wybierz folder gry",
  "setupStep1Desc": "Wskaż folder, w którym zainstalowana jest gra.",
  "setupStep2Title": "Zainstaluj komponenty",
  "setupStep2Desc": "Pobierz i zweryfikuj wymagane biblioteki",
  "setupCoreDesc": "Nie znaleziono Tachyon.exe. Wybierz go przez Przeglądaj lub rozpakuj archiwum w całości.",
  "setupComponentsFolderHint": "Wskaż JEDEN wspólny folder zawierający WSZYSTKIE komponenty: dlss, fsr, xess, streamline, D3D12 itd. Nie wybieraj folderu jednego komponentu — launcher znajdzie potrzebne DLL po SHA-256.",
  "runtimeDirPickerTitle": "Folder ze wszystkimi komponentami",
  "updLatestBadge": "Wersja aktualna",
  "setupStep2Done": "Wszystkie wymagane komponenty są zweryfikowane.",
  "setupStep3Title": "Przygotuj shadery (zalecane)",
  "setupStep3Desc": "Wstępna kompilacja zmniejsza zacięcia w nowych miejscach.",
  "playBtn": "GRAJ",
  "prepShaders": "Przygotuj shadery",
  "prepPlay": "Przygotuj i graj",
  "clearCache": "Wyczyść pamięć",
  "qualityPreset": "Profil jakości",
  "gameFound": "Znaleziono game_scarlett_master.exe",
  "gameMissing": "Brak game_scarlett_master.exe",
  "savesLabel": "Zapisy",
  "files": "plików",
  "gameReady": "Gotowa",
  "gameNotSet": "Nie wybrano",
  "subGraphics": "Grafika",
  "subDisplay": "Ekran",
  "subControls": "Sterowanie",
  "subInterface": "Interfejs",
  "subAdvanced": "Zaawansowane",
  "subFolders": "Foldery",
  "searchSettings": "Szukaj ustawień...",
  "pick": "Przeglądaj",
  "open": "Otwórz",
  "openFolder": "Otwórz folder",
  "curSaves": "Bieżące zapisy",
  "createBackup": "Utwórz kopię",
  "importFolder": "Importuj z folderu",
  "backups": "Kopie zapasowe",
  "noBackups": "Brak kopii zapasowych.",
  "restore": "Przywróć",
  "del": "Usuń",
  "modsFolder": "Folder modów",
  "modsCount": "Mody",
  "noMods": "Folder modów jest pusty.",
  "folder": "folder",
  "sysCheck": "Sprawdzenie systemu i środowiska",
  "gpu": "GPU",
  "ram": "Pamięć (RAM)",
  "gameExe": "Plik wykonywalny gry",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Znaleziono",
  "notFound": "Nie znaleziono",
  "runtimesTitle": "Komponenty",
  "shortcut": "Skrót na pulpicie",
  "verifyAll": "Sprawdź wszystko",
  "installMissing": "Pobierz brakujące komponenty",
  "verified": "Zweryfikowano",
  "diffVer": "Wymaga naprawy",
  "notInstalled": "Niezainstalowano",
  "install": "Zainstaluj",
  "update": "Napraw",
  "downloading": "Pobieranie...",
  "benchTitle": "Test wydajności",
  "benchBtn": "Uruchom benchmark",
  "benchSub": "Uruchom przez launch.ps1 z timing-env.ini",
  "logsAll": "Wszystko",
  "logsErr": "Błędy",
  "logsWarn": "Ostrzeżenia",
  "logsFilter": "Filtruj linie...",
  "logsFolder": "Otwórz folder logów",
  "autoscroll": "Autoprzewijanie",
  "refresh": "Odśwież",
  "copy": "Kopiuj",
  "clear": "Wyczyść",
  "openLog": "Otwórz play.log",
  "consoleEmpty": "Konsola jest pusta",
  "supportBtn": "Wesprzyj",
  "supportTitle": "Wesprzyj rozwój",
  "supportSoon": "Jeśli Tachyon Ci pomógł, możesz wesprzeć dalszy rozwój i kolejne aktualizacje:",
  "supportClose": "Zamknij",
  "supportCopied": "Skopiowano",
  "defBadge": "domyślny",
  "updTitle": "Aktualizacja Tachyon",
  "updBtn": "Aktualizuj",
  "updCancel": "Anuluj",
  "updRecheck": "Sprawdź",
  "updDownloading": "Pobieranie aktualizacji…",
  "updInstalling": "Rozpakowywanie i instalacja…",
  "updRestarting": "Ponowne uruchamianie…",
  "updNoNotes": "Brak opisu zmian.",
  "chgBtn": "Historia zmian",
  "chgTitle": "Historia zmian",
  "chgLoading": "Ładowanie historii…",
  "chgEmpty": "Brak opublikowanych wydań."
 },
 "pt-BR": {
  "sys": "Sistema",
  "preset": "Predefinição",
  "game": "Jogo",
  "ready": "Pronto para jogar",
  "readyPlay": "Pronto para jogar",
  "setupNeeded": "Configuração necessária",
  "pickGame": "Selecionar pasta do jogo",
  "savedNote": "As alterações são salvas automaticamente",
  "savedKey": "Salvo",
  "setupTitle": "Configuração inicial",
  "setupSub": "Conclua as etapas abaixo para deixar o Tachyon pronto.",
  "setupStep1Title": "Escolha a pasta do jogo",
  "setupStep1Desc": "Selecione a pasta onde o jogo está instalado.",
  "setupStep2Title": "Instale os componentes",
  "setupStep2Desc": "Baixe e verifique as bibliotecas necessárias",
  "setupCoreDesc": "Tachyon.exe não foi encontrado. Escolha-o em Procurar ou extraia o arquivo completo.",
  "setupComponentsFolderHint": "Escolha UMA pasta comum que contenha TODOS os componentes: dlss, fsr, xess, streamline, D3D12 etc. Não escolha a pasta de apenas um componente — o launcher encontra as DLLs necessárias pelo SHA-256.",
  "runtimeDirPickerTitle": "Pasta com todos os componentes",
  "updLatestBadge": "Atualizado",
  "setupStep2Done": "Todos os componentes necessários foram verificados.",
  "setupStep3Title": "Prepare os shaders (recomendado)",
  "setupStep3Desc": "Pré-compilar shaders reduz travamentos em novas áreas.",
  "playBtn": "JOGAR",
  "prepShaders": "Preparar shaders",
  "prepPlay": "Preparar e jogar",
  "clearCache": "Limpar cache",
  "qualityPreset": "Predefinição de qualidade",
  "gameFound": "game_scarlett_master.exe encontrado",
  "gameMissing": "game_scarlett_master.exe ausente",
  "savesLabel": "Saves",
  "files": "arquivos",
  "gameReady": "Pronto",
  "gameNotSet": "Não definido",
  "subGraphics": "Gráficos",
  "subDisplay": "Tela",
  "subControls": "Controles",
  "subInterface": "Interface",
  "subAdvanced": "Avançado",
  "subFolders": "Pastas",
  "searchSettings": "Buscar ajustes...",
  "pick": "Procurar",
  "open": "Abrir",
  "openFolder": "Abrir pasta",
  "curSaves": "Saves atuais",
  "createBackup": "Criar backup",
  "importFolder": "Importar da pasta",
  "backups": "Backups",
  "noBackups": "Nenhum backup ainda.",
  "restore": "Restaurar",
  "del": "Excluir",
  "modsFolder": "Pasta de mods",
  "modsCount": "Mods",
  "noMods": "A pasta de mods está vazia.",
  "folder": "pasta",
  "sysCheck": "Verificação do sistema e ambiente",
  "gpu": "GPU",
  "ram": "Memória (RAM)",
  "gameExe": "Executável do jogo",
  "runtimeExe": "Runtime (Tachyon.exe)",
  "foundOk": "Encontrado",
  "notFound": "Ausente",
  "runtimesTitle": "Componentes",
  "shortcut": "Atalho na área de trabalho",
  "verifyAll": "Verificar tudo",
  "installMissing": "Baixar os componentes que faltam",
  "verified": "Verificado",
  "diffVer": "Precisa de reparo",
  "notInstalled": "Não instalado",
  "install": "Instalar",
  "update": "Reparar",
  "downloading": "Baixando...",
  "benchTitle": "Teste de desempenho",
  "benchBtn": "Executar benchmark",
  "benchSub": "Executar via launch.ps1 com timing-env.ini",
  "logsAll": "Tudo",
  "logsErr": "Erros",
  "logsWarn": "Avisos",
  "logsFilter": "Filtrar linhas...",
  "logsFolder": "Abrir pasta de logs",
  "autoscroll": "Rolagem auto.",
  "refresh": "Atualizar",
  "copy": "Copiar",
  "clear": "Limpar",
  "openLog": "Abrir play.log",
  "consoleEmpty": "Console vazio",
  "supportBtn": "Apoiar",
  "supportTitle": "Apoiar o projeto",
  "supportSoon": "Se o Tachyon ajudou você, é possível apoiar o desenvolvimento e futuras atualizações:",
  "supportClose": "Fechar",
  "supportCopied": "Copiado",
  "defBadge": "padrão",
  "updTitle": "Atualização do Tachyon",
  "updBtn": "Atualizar",
  "updCancel": "Cancelar",
  "updRecheck": "Verificar",
  "updDownloading": "Baixando atualização…",
  "updInstalling": "Extraindo e instalando…",
  "updRestarting": "Reiniciando lançador…",
  "updNoNotes": "Nenhuma nota de versão.",
  "chgBtn": "Histórico",
  "chgTitle": "Histórico de versões",
  "chgLoading": "Carregando histórico…",
  "chgEmpty": "Nenhum lançamento publicado ainda."
 },
 "tr": {
  "sys": "Sistem",
  "preset": "Ön ayar",
  "game": "Oyun",
  "ready": "Oynamaya hazır",
  "readyPlay": "Oynamaya hazır",
  "setupNeeded": "Kurulum gerekli",
  "pickGame": "Oyun klasörünü seç",
  "savedNote": "Değişiklikler otomatik olarak kaydedilir",
  "savedKey": "Kaydedildi",
  "setupTitle": "İlk kurulum",
  "setupSub": "Tachyon’u oyuna hazırlamak için aşağıdaki adımları tamamlayın.",
  "setupStep1Title": "Oyun klasörünü seçin",
  "setupStep1Desc": "Oyunun yüklü olduğu klasörü seçin.",
  "setupStep2Title": "Bileşenleri yükleyin",
  "setupStep2Desc": "Gerekli kitaplıkları indirin ve doğrulayın",
  "setupCoreDesc": "Tachyon.exe bulunamadı. Gözat ile seçin veya arşivi tamamen çıkarın.",
  "setupComponentsFolderHint": "TÜM bileşenleri içeren TEK bir ortak klasör seçin: dlss, fsr, xess, streamline, D3D12 vb. Yalnızca tek bir bileşenin klasörünü seçmeyin — başlatıcı gerekli DLL’leri SHA-256 ile bulur.",
  "runtimeDirPickerTitle": "Tüm bileşenlerin bulunduğu klasör",
  "updLatestBadge": "Güncel",
  "setupStep2Done": "Tüm gerekli bileşenler doğrulandı.",
  "setupStep3Title": "Gölgelendiricileri hazırlayın (önerilen)",
  "setupStep3Desc": "Önceden derleme yeni bölgelerdeki takılmaları azaltır.",
  "playBtn": "OYNA",
  "prepShaders": "Gölgelendiricileri hazırla",
  "prepPlay": "Hazırla ve oyna",
  "clearCache": "Önbelleği temizle",
  "qualityPreset": "Kalite ön ayarı",
  "gameFound": "game_scarlett_master.exe bulundu",
  "gameMissing": "game_scarlett_master.exe eksik",
  "savesLabel": "Kayıtlar",
  "files": "dosya",
  "gameReady": "Hazır",
  "gameNotSet": "Seçilmedi",
  "subGraphics": "Grafik",
  "subDisplay": "Ekran",
  "subControls": "Kontroller",
  "subInterface": "Arayüz",
  "subAdvanced": "Gelişmiş",
  "subFolders": "Klasörler",
  "searchSettings": "Ayar ara...",
  "pick": "Gözat",
  "open": "Aç",
  "openFolder": "Klasörü aç",
  "curSaves": "Mevcut kayıtlar",
  "createBackup": "Yedek oluştur",
  "importFolder": "Klasörden içe aktar",
  "backups": "Yedekler",
  "noBackups": "Henüz yedek yok.",
  "restore": "Geri yükle",
  "del": "Sil",
  "modsFolder": "Mod klasörü",
  "modsCount": "Modlar",
  "noMods": "Mod klasörü boş.",
  "folder": "klasör",
  "sysCheck": "Sistem ve ortam denetimi",
  "gpu": "GPU",
  "ram": "Bellek (RAM)",
  "gameExe": "Oyun yürütülebilir dosyası",
  "runtimeExe": "Çalışma zamanı (Tachyon.exe)",
  "foundOk": "Bulundu",
  "notFound": "Eksik",
  "runtimesTitle": "Bileşenler",
  "shortcut": "Masaüstü kısayolu",
  "verifyAll": "Tümünü doğrula",
  "installMissing": "Eksik bileşenleri indir",
  "verified": "Doğrulandı",
  "diffVer": "Onarım gerekli",
  "notInstalled": "Kurulu değil",
  "install": "Kur",
  "update": "Onar",
  "downloading": "İndiriliyor...",
  "benchTitle": "Performans testi",
  "benchBtn": "Kıyaslamayı başlat",
  "benchSub": "launch.ps1 ve timing-env.ini ile çalıştır",
  "logsAll": "Tümü",
  "logsErr": "Hatalar",
  "logsWarn": "Uyarılar",
  "logsFilter": "Satırları filtrele...",
  "logsFolder": "Günlük klasörünü aç",
  "autoscroll": "Otomatik kaydır",
  "refresh": "Yenile",
  "copy": "Kopyala",
  "clear": "Temizle",
  "openLog": "play.log aç",
  "consoleEmpty": "Konsol boş",
  "supportBtn": "Destekle",
  "supportTitle": "Geliştirmeyi destekle",
  "supportSoon": "Tachyon işinize yaradıysa geliştirilmesini ve yeni güncellemeleri destekleyebilirsiniz:",
  "supportClose": "Kapat",
  "supportCopied": "Kopyalandı",
  "defBadge": "varsayılan",
  "updTitle": "Tachyon Güncellemesi",
  "updBtn": "Güncelle",
  "updCancel": "İptal",
  "updRecheck": "Kontrol et",
  "updDownloading": "Güncelleme indiriliyor…",
  "updInstalling": "Çıkarılıyor ve kuruluyor…",
  "updRestarting": "Başlatıcı yeniden başlatılıyor…",
  "updNoNotes": "Değişiklik notu yok.",
  "chgBtn": "Değişiklik geçmişi",
  "chgTitle": "Değişiklik geçmişi",
  "chgLoading": "Geçmiş yükleniyor…",
  "chgEmpty": "Henüz yayınlanan sürüm yok."
 },
 "zh-CN": {
  "sys": "系统",
  "preset": "预设",
  "game": "游戏",
  "ready": "准备就绪",
  "readyPlay": "准备就绪",
  "setupNeeded": "需要设置",
  "pickGame": "选择游戏文件夹",
  "savedNote": "更改会自动保存",
  "savedKey": "已保存",
  "setupTitle": "首次设置",
  "setupSub": "完成以下步骤即可开始使用 Tachyon。",
  "setupStep1Title": "选择游戏文件夹",
  "setupStep1Desc": "请选择游戏安装所在的文件夹。",
  "setupStep2Title": "安装运行组件",
  "setupStep2Desc": "下载并校验所需运行库",
  "setupCoreDesc": "未找到 Tachyon.exe。请通过“浏览”选择它，或完整解压压缩包。",
  "setupComponentsFolderHint": "请选择一个包含全部组件的公共文件夹：dlss、fsr、xess、streamline、D3D12 等。不要只选单个组件的文件夹——启动器会按 SHA-256 自动查找所需的 DLL。",
  "runtimeDirPickerTitle": "包含所有组件的文件夹",
  "updLatestBadge": "这是最新版本",
  "setupStep2Done": "所有必需组件均已校验通过。",
  "setupStep3Title": "预编译着色器（推荐）",
  "setupStep3Desc": "提前编译可减少进入新区域时的卡顿。",
  "playBtn": "开始游戏",
  "prepShaders": "预编译着色器",
  "prepPlay": "准备并开始",
  "clearCache": "清除缓存",
  "qualityPreset": "画质预设",
  "gameFound": "已找到 game_scarlett_master.exe",
  "gameMissing": "未找到 game_scarlett_master.exe",
  "savesLabel": "存档",
  "files": "个文件",
  "gameReady": "就绪",
  "gameNotSet": "未选择",
  "subGraphics": "图形",
  "subDisplay": "显示",
  "subControls": "控制",
  "subInterface": "界面",
  "subAdvanced": "高级",
  "subFolders": "文件夹",
  "searchSettings": "搜索设置...",
  "pick": "浏览",
  "open": "打开",
  "openFolder": "打开文件夹",
  "curSaves": "当前存档",
  "createBackup": "创建备份",
  "importFolder": "从文件夹导入",
  "backups": "备份列表",
  "noBackups": "暂无备份。",
  "restore": "恢复",
  "del": "删除",
  "modsFolder": "模组文件夹",
  "modsCount": "模组",
  "noMods": "模组文件夹为空。",
  "folder": "文件夹",
  "sysCheck": "系统与环境检查",
  "gpu": "显卡",
  "ram": "内存 (RAM)",
  "gameExe": "游戏主程序",
  "runtimeExe": "运行库 (Tachyon.exe)",
  "foundOk": "已找到",
  "notFound": "缺失",
  "runtimesTitle": "运行组件",
  "shortcut": "桌面快捷方式",
  "verifyAll": "全部校验",
  "installMissing": "下载缺少的组件",
  "verified": "已校验",
  "diffVer": "需要修复",
  "notInstalled": "未安装",
  "install": "安装",
  "update": "修复",
  "downloading": "正在下载...",
  "benchTitle": "性能基准测试",
  "benchBtn": "运行基准测试",
  "benchSub": "通过 launch.ps1 与 timing-env.ini 运行",
  "logsAll": "全部",
  "logsErr": "错误",
  "logsWarn": "警告",
  "logsFilter": "筛选行...",
  "logsFolder": "打开日志文件夹",
  "autoscroll": "自动滚动",
  "refresh": "刷新",
  "copy": "复制",
  "clear": "清空",
  "openLog": "打开 play.log",
  "consoleEmpty": "控制台为空",
  "supportBtn": "支持作者",
  "supportTitle": "支持开发",
  "supportSoon": "如果 Tachyon 对您有帮助，欢迎支持项目开发与后续更新：",
  "supportClose": "关闭",
  "supportCopied": "已复制",
  "defBadge": "默认",
  "updTitle": "Tachyon 更新",
  "updBtn": "更新",
  "updCancel": "取消",
  "updRecheck": "检查更新",
  "updDownloading": "正在下载更新…",
  "updInstalling": "正在解压并安装…",
  "updRestarting": "正在重启启动器…",
  "updNoNotes": "暂无更新日志。",
  "chgBtn": "更新历史",
  "chgTitle": "更新历史",
  "chgLoading": "正在加载更新历史…",
  "chgEmpty": "暂无已发布版本。"
 },
 "zh-TW": {
  "sys": "系統",
  "preset": "預設",
  "game": "遊戲",
  "ready": "準備就緒",
  "readyPlay": "準備就緒",
  "setupNeeded": "需要設定",
  "pickGame": "選擇遊戲資料夾",
  "savedNote": "變更會自動儲存",
  "savedKey": "已儲存",
  "setupTitle": "首次設定",
  "setupSub": "完成以下步驟即可開始使用 Tachyon。",
  "setupStep1Title": "選擇遊戲資料夾",
  "setupStep1Desc": "請選擇遊戲安裝所在的資料夾。",
  "setupStep2Title": "安裝執行元件",
  "setupStep2Desc": "下載並驗證所需執行庫",
  "setupCoreDesc": "找不到 Tachyon.exe。請透過「瀏覽」選擇它，或完整解壓縮封存檔。",
  "setupComponentsFolderHint": "請選擇一個包含全部元件的公共資料夾：dlss、fsr、xess、streamline、D3D12 等。不要只選單一元件的資料夾——啟動器會依 SHA-256 自動尋找所需的 DLL。",
  "runtimeDirPickerTitle": "包含所有元件的資料夾",
  "updLatestBadge": "這是最新版本",
  "setupStep2Done": "所有必需元件皆已驗證完成。",
  "setupStep3Title": "預編譯著色器（建議）",
  "setupStep3Desc": "提前編譯可減少進入新區域時的卡頓。",
  "playBtn": "開始遊戲",
  "prepShaders": "預編譯著色器",
  "prepPlay": "準備並開始",
  "clearCache": "清除快取",
  "qualityPreset": "畫質預設",
  "gameFound": "已找到 game_scarlett_master.exe",
  "gameMissing": "未找到 game_scarlett_master.exe",
  "savesLabel": "存檔",
  "files": "個檔案",
  "gameReady": "就緒",
  "gameNotSet": "未選擇",
  "subGraphics": "圖形",
  "subDisplay": "顯示",
  "subControls": "控制",
  "subInterface": "介面",
  "subAdvanced": "進階",
  "subFolders": "資料夾",
  "searchSettings": "搜尋設定...",
  "pick": "瀏覽",
  "open": "開啟",
  "openFolder": "開啟資料夾",
  "curSaves": "目前存檔",
  "createBackup": "建立備份",
  "importFolder": "從資料夾匯入",
  "backups": "備份清單",
  "noBackups": "尚無備份。",
  "restore": "還原",
  "del": "刪除",
  "modsFolder": "模組資料夾",
  "modsCount": "模組",
  "noMods": "模組資料夾為空。",
  "folder": "資料夾",
  "sysCheck": "系統與環境檢查",
  "gpu": "顯示卡",
  "ram": "記憶體 (RAM)",
  "gameExe": "遊戲主程式",
  "runtimeExe": "執行庫 (Tachyon.exe)",
  "foundOk": "已找到",
  "notFound": "遺失",
  "runtimesTitle": "執行元件",
  "shortcut": "桌面捷徑",
  "verifyAll": "全部驗證",
  "installMissing": "下載缺少的元件",
  "verified": "已驗證",
  "diffVer": "需要修復",
  "notInstalled": "未安裝",
  "install": "安裝",
  "update": "修復",
  "downloading": "正在下載...",
  "benchTitle": "效能基準測試",
  "benchBtn": "執行基準測試",
  "benchSub": "透過 launch.ps1 與 timing-env.ini 執行",
  "logsAll": "全部",
  "logsErr": "錯誤",
  "logsWarn": "警告",
  "logsFilter": "篩選行...",
  "logsFolder": "開啟日誌資料夾",
  "autoscroll": "自動捲動",
  "refresh": "重新整理",
  "copy": "複製",
  "clear": "清除",
  "openLog": "開啟 play.log",
  "consoleEmpty": "主控台為空",
  "supportBtn": "支持作者",
  "supportTitle": "支持開發",
  "supportSoon": "如果 Tachyon 對您有幫助，歡迎支持專案開發與後續更新：",
  "supportClose": "關閉",
  "supportCopied": "已複製",
  "defBadge": "預設",
  "updTitle": "Tachyon 更新",
  "updBtn": "更新",
  "updCancel": "取消",
  "updRecheck": "檢查更新",
  "updDownloading": "正在下載更新…",
  "updInstalling": "正在解壓並安裝…",
  "updRestarting": "正在重新啟動啟動器…",
  "updNoNotes": "暫無更新日誌。",
  "chgBtn": "更新歷史",
  "chgTitle": "更新歷史",
  "chgLoading": "正在載入更新歷史…",
  "chgEmpty": "尚無已發佈版本。"
 }
};;
const activeLang = () => {
  const l = S.options.launcher_language || 'auto';
  if (l !== 'auto') return LANG_MAP[l] ? l : 'en';
  const nav = (navigator.language || 'en').toLowerCase();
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
const T = k => (UI_LOC[activeLang()] && UI_LOC[activeLang()][k]) || UI_LOC.en[k] || k;
const isEn = () => activeLang() !== 'ru';
const L = (en, ru) => { const l = activeLang(); if (l === 'en') return en; if (NEW_TR[l] && NEW_TR[l][en]) return NEW_TR[l][en]; if (LANG_SCHEMA[l] && LANG_SCHEMA[l][en]) return LANG_SCHEMA[l][en]; if (l === 'ru') return ru || RU_SCHEMA[en] || en; return en; };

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
  { id: 'controller', label: L('Controller', 'Контроллер') },
  { id: 'dualsense', label: 'DualSense' },
  { id: 'keybinds', label: L('Key bindings', 'Клавиши') },
  { id: 'game', label: L('Game', 'Игра') },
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
  { id: 'max-fps', label: 'Max FPS', labelRu: "Max FPS",
    match: { upscaler_mode: 'performance', texture_detail: '1 level down', view_distance: '0.75', crowd_density: '40%', traffic_density: '40%' } },
  { id: 'performance', label: 'Performance', labelRu: "Performance",
    match: { upscaler_mode: 'balanced', texture_detail: 'full', view_distance: '0.85', crowd_density: '50%', traffic_density: '50%' } },
  { id: 'balanced', label: 'Balanced', labelRu: "Balanced",
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '70%', traffic_density: '70%' } },
  { id: 'quality', label: 'Quality', labelRu: "Quality",
    match: { upscaler_mode: 'quality', texture_detail: 'full', view_distance: '1.00', crowd_density: '100%', traffic_density: '100%' } },
  { id: 'custom', label: 'Custom (unsaved)', labelRu: "Custom (unsaved)", match: null },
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
  return p ? L(p.label, p.labelRu) : id;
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
    { section: "Upscaling", items: [
      { key: 'upscaler', label: "Upscaler", type: 'select', def: 'default', opts: [['default',"Auto"],['dlss','DLSS'],['fsr','FSR'],['xess','XeSS'],['dittosr','DittoSR'],['off',"TAAU / Off"]] },
      { key: 'upscaler_mode', label: "Upscaler Mode", type: 'select', def: 'default', when: o => (o.upscaler || 'default') !== 'off', opts: [['default',"Auto"],['native','Native / DLAA'],['ultra-quality','Ultra quality'],['quality',"Quality"],['balanced',"Balanced"],['performance',"Performance"],['ultra-performance','Ultra Perf']] },
      { key: 'dlss_preset', label: "DLSS Preset", type: 'select', def: 'default', when: o => ['default', 'dlss'].includes(o.upscaler || 'default'), opts: [['default',"Auto"],['m','Preset M'],['l','Preset L'],['k','Preset K'],['j','Preset J'],['e','Preset E'],['d','Preset D'],['c','Preset C'],['b','Preset B'],['a','Preset A']] },
      { key: 'ray_reconstruction', label: 'Ray Reconstruction', type: 'switch', on: 'on', off: 'off', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') },
      { key: 'rr_preset', label: "Ray Reconstruction preset", type: 'select', def: 'auto', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') && o.ray_reconstruction === 'on', opts: [['auto',"Auto"],['d','Preset D'],['e','Preset E'],['f','Preset F']] },
      { key: 'rr_mode', label: "Ray Reconstruction mode", type: 'select', def: 'default', when: o => ['default', 'dlss'].includes(o.upscaler || 'default') && o.ray_reconstruction === 'on', opts: [['default',"Auto (same as upscaler)"],['native','Native'],['quality',"Quality"],['balanced',"Balanced"],['performance',"Performance"],['ultra performance','Ultra Perf']] },
      { key: 'upscaler_sharpener', label: "Sharpener", type: 'select', def: 'rcas', when: o => (o.upscaler || 'default') !== 'off', opts: [['rcas','RCAS'],['cas','CAS'],['nis','NIS'],['luma','Luma']] },
      { key: 'upscaler_sharpening', label: "Sharpening", type: 'range', min: 0, max: 1, step: 0.1, def: 0, unit: '', offAtZero: true, when: o => (o.upscaler || 'default') !== 'off' },
    ]},
    { section: "Frame Generation & Latency", items: [
      { key: 'frame_generation', label: "Frame Generation", type: 'select', def: 'off', opts: [['off',"Off"],['2x','2×'],['3x','3×'],['4x','4×']] },
      { key: 'frame_generator', label: "Frame Generator", type: 'select', def: 'default', when: o => (o.frame_generation || 'off') !== 'off', opts: [['default',"Auto"],['dlss','DLSS'],['fsr','FSR'],['mvfg','MVFG'],['ditto','DittoSR'],['skodar','Skodar']] },
      { key: 'mfg_unlocker', label: 'MFG Unlocker (RTX 20/30/40)', type: 'select', def: 'auto', when: o => (o.frame_generation || 'off') !== 'off', opts: [['auto',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'reflex', label: 'NVIDIA Reflex', type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['boost','Boost'],['off',"Off"]] },
      { key: 'frame_pacing', label: "Smooth Frame Pacing", type: 'select', def: 'cap', opts: [['cap',"Cap"],['auto',"Auto"],['off',"Off"]] },
    ]},
    { section: "Detail", items: [
      { key: 'texture_detail', label: "Texture Detail", type: 'select', def: 'full', opts: [['full',"Full"],['1 level down',"1 level down"],['2 levels down',"2 levels down"]] },
      { key: 'texture_bias', label: "Texture crispness", type: 'select', def: 'crisp', opts: [['crisp',"Crisp"],['balanced',"Balanced"],['soft',"Soft"]] },
      { key: 'aniso_16', label: "Anisotropic Filtering 16×", type: 'switch', on: 'on', off: 'off' },
      { key: 'view_distance', label: "View Distance", type: 'select', def: '1.00', opts: [['0.75','0.75×'],['0.85','0.85×'],['1.00','1.00×'],['1.15','1.15×'],['1.25','1.25×']] },
      { key: 'imposter_quality', label: "Imposter quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'reflection_quality', label: "Reflection quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'full_reflections', label: "Full-quality reflections", type: 'switch', on: 'on', off: 'off' },
      { key: 'crowd_density', label: "Crowd Density", type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
      { key: 'traffic_density', label: "Traffic Density", type: 'select', def: '100%', opts: [['0%','0%'],['25%','25%'],['40%','40%'],['50%','50%'],['60%','60%'],['70%','70%'],['80%','80%'],['90%','90%'],['100%','100%'],['125%','125%'],['150%','150%']] },
    ]},
    { section: "Shadows", items: [
      { key: 'tiled_shadows', label: "Tiled Shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['stripped',"Stripped"],['pairs',"Pairs"],['all',"All"]] },
      { key: 'hair_tile_shadows', label: "Hair Tile Shadows", type: 'switch', on: 'on', off: 'off' },
      { key: 'shadow_smoothing', label: "Shadow smoothing", type: 'range', min: 0, max: 10, step: 1, def: 0, unit: '', offAtZero: true },
    ]},
    { section: "Effects", items: [
      { key: 'motion_blur', label: "Motion Blur", type: 'switch', on: 'on', off: 'off' },
      { key: 'depth_of_field', label: "Depth of Field", type: 'select', def: 'on', opts: [['on',"On"],['off',"Off"]] },
      { key: 'vignette', label: "Vignette", type: 'select', def: 'on', opts: [['on',"On"],['off',"Off"]] },
      { key: 'aim_vignette', label: "Aim Vignette", type: 'select', def: 'on', opts: [['on',"On"],['off',"Off"]] },
      { key: 'dark_edges', label: "Dark screen edges", type: 'switch', on: 'on', off: 'off' },
      { key: 'heat_haze', label: "Heat haze", type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: 'Frame Warp (Reflex 2)', experimental: true, items: [
      { key: 'frame_warp', label: 'Reflex 2 Frame Warp', type: 'switch', on: 'on', off: 'off' },
      { key: 'frame_warp_reach', label: "Frame Warp Reach", type: 'select', def: '2.0', when: o => o.frame_warp === 'on', opts: [['0.5','0.5°'],['1.0','1.0°'],['1.5','1.5°'],['2.0','2.0°'],['2.5','2.5°'],['3.0','3.0°'],['3.5','3.5°'],['4.0','4.0°']] },
    ]},
    { section: "Neural Rendering (DLSS 5)", experimental: true, items: [
      { key: 'neural_rendering', label: "Neural Rendering (DLSS 5)", type: 'switch', on: 'on', off: 'off' },
      { key: 'neural_rendering_scale', label: "Neural Rendering Resolution", type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%']] },
      { key: 'neural_rendering_passes', label: "Neural Rendering Passes", type: 'select', def: '1x', when: o => o.neural_rendering === 'on', opts: [['1x','1×'],['2x','2×'],['3x','3×']] },
      { key: 'neural_rendering_style', label: "Neural Rendering Style", type: 'select', def: 'natural', when: o => o.neural_rendering === 'on', opts: [['natural',"Natural"],['standard',"Standard"],['cinematic',"Cinematic"]] },
      { key: 'neural_rendering_strength', label: "Neural Rendering Strength", type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['80%','80%'],['60%','60%'],['40%','40%'],['20%','20%']] },
      { key: 'neural_rendering_detail', label: "Neural Rendering Detail", type: 'select', def: '100%', when: o => o.neural_rendering === 'on', opts: [['100%','100%'],['75%','75%'],['50%','50%'],['25%','25%'],['0%','0%']] },
      { key: 'neural_rendering_local_tone', label: "Local Tone", type: 'select', def: '0%', when: o => o.neural_rendering === 'on', opts: [['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_skin_detail', label: "Skin Detail", type: 'select', def: 'auto', when: o => o.neural_rendering === 'on', opts: [['auto',"Auto"],['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'neural_rendering_auto_mask', label: "Auto Mask", type: 'switch', on: 'on', off: 'off', when: o => o.neural_rendering === 'on' },
      { key: 'neural_rendering_preset', label: "Neural Rendering Preset", type: 'select', def: 'auto', when: o => o.neural_rendering === 'on', opts: [['auto',"Auto"],['A','Preset A'],['B','Preset B']] },
    ]},
    { section: "Ray Tracing", experimental: true, items: [
      { key: 'rt_experimental', label: "Experimental RT", type: 'switch', on: 'on', off: 'off' },
      { key: 'rt_ultra', label: "Ray Tracing (RT Ultra)", type: 'select', def: 'off', when: o => o.rt_experimental === 'on', opts: [['off',"Stock"],['auto',"Auto"],['crisp',"Crisp"],['max',"Max"],['raw',"Raw"]] },
    ]},
  ],
  display: [
    { section: "Display & Frame Rate", items: [
      { key: 'resolution', label: "Resolution", type: 'select', def: 'monitor', opts: [['monitor',"Match monitor"],['default',"Auto"],['5120x2160','5120×2160'],['5120x1440','5120×1440'],['3840x2400','3840×2400'],['3840x2160','3840×2160'],['3840x1600','3840×1600'],['3840x1080','3840×1080'],['3440x1440','3440×1440'],['2880x1920','2880×1920'],['2880x1800','2880×1800'],['2560x1600','2560×1600'],['2560x1440','2560×1440'],['2560x1080','2560×1080'],['2160x1440','2160×1440'],['1920x1200','1920×1200'],['1920x1080','1920×1080'],['1680x1050','1680×1050'],['1664x936','1664×936'],['1600x1200','1600×1200'],['1600x900','1600×900'],['1440x1080','1440×1080'],['1440x900','1440×900'],['1280x960','1280×960'],['1280x800','1280×800'],['1280x720','1280×720']] },
  { key: 'display_mode', label: "Display Mode", type: 'select', def: 'borderless', opts: [['borderless',"Borderless"],['windowed',"Windowed"]] },
      { key: 'monitor', label: "Monitor", type: 'select', def: 'primary', opts: [['primary',"Primary"],['1',"Monitor 1"],['2',"Monitor 2"]] },
      { key: 'frame_rate', label: "FPS Limit", type: 'select', def: 'menu', opts: [['menu',"In-game"],['20','20 FPS'],['30','30 FPS'],['40','40 FPS'],['60','60 FPS'],['120','120 FPS']] },
      { key: 'vsync', label: "VSync", type: 'switch', on: 'on', off: 'off' },
      { key: 'no_tearing', label: "No Tearing", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'hud_placement', label: "HUD placement", type: 'select', def: 'centered', opts: [['centered',"Centered"],['screen edges',"Screen edges"]] },
      { key: 'hud_scale', label: "HUD scale", type: 'select', def: '100%', opts: [['50%','50%'],['75%','75%'],['100%','100%'],['125%','125%'],['150%','150%']] },
    ]},
    { section: 'HDR', items: [
      { key: 'gamma', label: "Gamma", type: 'range', min: 0, max: 30, step: 1, def: 15, unit: '', when: o => o.hdr !== 'on' },
      { key: 'exposure', label: "Exposure (EV)", type: 'range', min: -2, max: 2, step: 0.25, def: 0, unit: ' EV' },
      { key: 'color_filter', label: "Colour filter", type: 'select', def: '0%', opts: [['0%','0%'],['25%','25%'],['50%','50%'],['75%','75%'],['100%','100%']] },
      { key: 'color_temperature', label: "Color temperature", type: 'select', def: '0%', opts: [['-100%','-100%'],['-90%','-90%'],['-80%','-80%'],['-70%','-70%'],['-60%','-60%'],['-50%','-50%'],['-40%','-40%'],['-30%','-30%'],['-20%','-20%'],['-10%','-10%'],['0%','0%'],['+10%','+10%'],['+20%','+20%'],['+30%','+30%'],['+40%','+40%'],['+50%','+50%'],['+60%','+60%'],['+70%','+70%'],['+80%','+80%'],['+90%','+90%'],['+100%','+100%']] },
      { key: 'hdr', label: 'HDR', type: 'switch', on: 'on', off: 'off' },
      { key: 'hdr_peak_nits', label: "Peak Brightness (nit)", type: 'select', def: 'display', when: o => o.hdr === 'on', opts: [['display',"Display Peak"],['400','400 nit'],['600','600 nit'],['800','800 nit'],['1000','1000 nit'],['1200','1200 nit'],['1500','1500 nit'],['2000','2000 nit']] },
      { key: 'hdr_game_nits', label: "Picture Brightness (nit)", type: 'range', min: 80, max: 500, step: 10, def: 200, unit: ' nit', when: o => o.hdr === 'on' },
      { key: 'hdr_paper_white', label: "Interface Brightness (nit)", type: 'range', min: 80, max: 400, step: 10, def: 150, unit: ' nit', when: o => o.hdr === 'on' },
      { key: 'hdr_tonemap', label: "HDR Tonemap", type: 'select', def: 'renodrt', when: o => o.hdr === 'on', opts: [['renodrt','RenoDRT'],['aces','ACES'],['off',"Off"]] },
      { key: 'hdr_vignette', label: "HDR vignette", type: 'range', min: 0, max: 2, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_black_floor', label: "HDR black floor", type: 'range', min: 0, max: 1, step: 0.001, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_exposure', label: "HDR exposure", type: 'range', min: 0.05, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_highlights', label: "HDR highlights", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_shadows', label: "HDR shadows", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_contrast', label: "HDR contrast", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_saturation', label: "HDR saturation", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_highlight_saturation', label: "HDR highlight saturation", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_blowout', label: "HDR blowout", type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_hue_correction', label: "HDR hue correction", type: 'range', min: 0, max: 1, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_grade_strength', label: "HDR colour grade", type: 'range', min: 0, max: 2, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_white_clip', label: "HDR white clip (RenoDX)", type: 'select', def: '100', when: o => o.hdr === 'on', opts: HDR_WHITE_CLIP_OPTS },
      { key: 'hdr_gamma_correction', label: "HDR gamma correction (RenoDX)", type: 'select', def: 'none', when: o => o.hdr === 'on', opts: [['none',"Missing"],['2.2','2.2'],['2.4','2.4']] },
      { key: 'hdr_hue_processor', label: "HDR hue processor (RenoDX)", type: 'select', def: 'oklab', when: o => o.hdr === 'on', opts: [['oklab','OKLab'],['ictcp','ICtCp'],['dtucs','UCS']] },
      { key: 'hdr_per_channel', label: "HDR per-channel tone mapping (RenoDX)", type: 'switch', on: 'on', off: 'off', when: o => o.hdr === 'on' },
      { key: 'hdr_blowout_restoration', label: "HDR blowout restoration (RenoDX)", type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_saturation_correction', label: "HDR saturation correction (RenoDX)", type: 'range', min: 0, max: 1, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_grade_hue_correction', label: "HDR grade hue correction (RenoDX)", type: 'range', min: 0, max: 1, step: 0.01, def: 0, unit: '', when: o => o.hdr === 'on' },
      { key: 'hdr_renodx_upgrade', label: "HDR grade upgrade (RenoDX)", type: 'switch', on: 'on', off: 'off', def: 'on', when: o => o.hdr === 'on' },
      { key: 'hdr_dither', label: "HDR dither", type: 'range', min: 0, max: 4, step: 0.01, def: 1, unit: '', when: o => o.hdr === 'on' },
    ]},
  ],
  controls: [
    { section: "General", items: [
      { key: 'ctrl_Enabled', label: "Keyboard & Mouse", type: 'switch', on: '1', off: '0' },
    ]},
    { section: "Mouse", items: [
      { key: 'ctrl_NativeAim', label: "1:1 Direct Mouse Aim", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AimSensitivity', label: "Aim sensitivity", type: 'select', def: '0.0015', opts: [['0.0004','0.0004'],['0.0006','0.0006'],['0.0008','0.0008'],['0.0010','0.0010'],['0.0012','0.0012'],['0.0015','0.0015'],['0.0018','0.0018'],['0.0022','0.0022'],['0.0026','0.0026'],['0.0030','0.0030'],['0.0040','0.0040'],['0.0050','0.0050'],['0.0060','0.0060']] },
      { key: 'ctrl_Sensitivity', label: "Weapon Wheel Sensitivity", type: 'select', def: '0.135', opts: [['0.045','0.045'],['0.075','0.075'],['0.100','0.100'],['0.135','0.135'],['0.175','0.175'],['0.220','0.220'],['0.280','0.280'],['0.350','0.350']] },
      { key: 'ctrl_InvertY', label: "Invert Y-Axis", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_MenuMouse', label: "Menu & Map Mouse Cursor", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_WheelWeaponSwitch', label: "Mouse Wheel Weapon Switch", type: 'switch', on: '1', off: '0' },
    ]},
    { section: "Keyboard", items: [
      { key: 'ctrl_Prompts', label: "Button Prompts", type: 'select', def: 'auto', opts: [['auto',"Auto"],['keys',"Keyboard"],['xbox','Xbox'],['playstation','PlayStation']] },
      { key: 'ctrl_NativeActions', label: "Extra PC Keys", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AircraftBumperYaw', label: "Bumper Yaw (Aircraft)", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AircraftTenkeyless', label: "Flight without NumPad", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_AutoPadLayout', label: "Match Gamepad Layout", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_KeyboardDriving', label: "Keyboard Vehicle Steering", type: 'switch', on: '1', off: '0' },
      { key: 'ctrl_VehicleAutoCenter', label: "Vehicle Camera Auto-Center", type: 'select', def: 'auto', opts: [['auto',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'ctrl_GasRiseMs', label: "Keyboard Gas Ramp", type: 'select', def: '0', opts: [['0',"Off"],['300',"300 ms"],['500',"500 ms"],['700',"700 ms"],['1000',"1000 ms"],['1500',"1500 ms"]] },
      { key: 'ctrl_SprintMode', label: "Sprint Mode", type: 'select', def: 'tap', opts: [['tap',"Tap A"],['holda',"Hold A"],['click',"Stick Click"],['hold',"Hold"]] },
    ]},
  ],
  game: [
    { section: "General", items: [
      { key: 'language', label: "Game Language", type: 'select', def: 'auto', opts: [['auto',"Same as Windows"],['ru',"Russian"],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'movies', label: "Skip Intro Movies", type: 'switch', on: 'on', off: 'off', def: 'on' },
      { key: 'skip_start', label: "Skip start screen", type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: "Camera", items: [
      { key: 'first_person', label: "First-person view", type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: "Owned Content", items: [
      { key: 'ultimate_edition', label: "Ultimate Edition", type: 'switch', on: 'on', off: 'off' },
      { key: 'vice_city_pack', label: "Vice City Pack", type: 'switch', on: 'on', off: 'off' },
    ]},
  ],
  interface: [
    { section: "Launcher", items: [
      { key: 'launcher_language', label: "Language", type: 'select', def: 'auto', opts: [['auto',"Auto"],['ru',"Russian"],['en','English'],['de','Deutsch'],['es','Español'],['fr','Français'],['pl','Polski'],['pt-BR','Português (BR)'],['tr','Türkçe'],['zh-CN','简体中文'],['zh-TW','繁體中文']] },
      { key: 'auto_minimize', label: "Minimize Launcher on Launch", type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: "Statistics (F9)", items: [
      { key: 'perf_overlay', label: "Stats Overlay on Start (F9)", type: 'select', def: 'small', opts: [['off',"Off"],['small',"Mini"],['medium',"Medium"],['full',"Full"]] },
      { key: 'hide_pipeline_banner', label: "Hide Shader Banner", type: 'switch', on: 'on', off: 'off' },
      { key: 'panel_scale', label: "Stats Scale (F9)", type: 'range', min: 50, max: 120, step: 10, def: 100, unit: '%' },
      { key: 'panel_opacity', label: "Stats Opacity (F9)", type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
      { key: 'panel_offset_x', label: "Stats Horizontal Offset (F9)", type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
      { key: 'panel_offset_y', label: "Stats Vertical Offset (F9)", type: 'range', min: 0, max: 260, step: 20, def: 0, unit: ' px' },
    ]},
    { section: "Menu (F10)", items: [
      { key: 'menu_scale', label: "Menu Scale (F10)", type: 'range', min: 80, max: 100, step: 5, def: 80, unit: '%' },
      { key: 'menu_opacity', label: "Menu Opacity (F10)", type: 'range', min: 10, max: 100, step: 10, def: 100, unit: '%' },
    ]},
  ],
  advanced: [
    { section: "Rendering", items: [
      { key: 'dlss_int8', label: "DLSS INT8 Acceleration (RTX 20/30)", type: 'select', def: 'off', opts: [['off',"Off"],['auto',"Auto · INT8 Precision"],['auto-perf',"Auto · Performance"],['m-int8','Preset M · INT8'],['m-perf','Preset M · Perf'],['l-int8','Preset L · INT8'],['l-perf','Preset L · Perf']] },
      { key: 'scaling_mode', label: "Resolution Scale", type: 'select', def: '1/1', opts: [['1/1',"Auto (1/1)"],['29/30','29/30'],['14/15','14/15'],['11/12','11/12'],['9/10','9/10'],['7/8','7/8'],['5/6','5/6'],['4/5','4/5'],['3/4','3/4'],['2/3','2/3'],['1/2','1/2']] },
      { key: 'taa', label: "Temporal Anti-Aliasing", type: 'select', def: 'default', opts: [['default',"Auto"],['0',"Off"],['1','TAA 1'],['2','TAA 2']] },
      { key: 'motion_blur_scale', label: "Motion Blur Scale", type: 'select', def: 'default', when: o => o.motion_blur === 'on', opts: [['default',"Auto"],['0.25','0.25×'],['0.5','0.5×'],['0.75','0.75×'],['1','1×'],['1.5','1.5×'],['2','2×']] },
      { key: 'motion_blur_limit', label: "Motion Blur Cap", type: 'select', def: 'default', when: o => o.motion_blur === 'on', opts: [['default',"Auto"],['4','4'],['8','8'],['12','12'],['16','16'],['24','24'],['32','32']] },
      { key: 'sync_interval', label: "Sync Interval", type: 'select', def: 'default', opts: [['default',"Auto"],['1','1'],['2','2'],['3','3'],['4','4']] },
    ]},
    { section: "Shadows & Ray Tracing", items: [
      { key: 'directional_shadow_quality', label: "Sun shadow quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'local_shadow_quality', label: "Local shadow quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'rt_directional_shadows', label: "Ray-traced sun shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'rt_local_shadows', label: "Ray-traced local shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'rt_lod_light_shadows', label: "Ray-traced distant lights", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'rt_dynamic_shadows', label: "Ray-traced moving shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'bvh_quality', label: "Ray-tracing structure quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"],['ultra+',"Ultra+"]] },
      { key: 'directional_screen_space_shadow_quality', label: "Sun screen-space shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'world_height_shadow_quality', label: "Height-map shadow quality", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'shadow_alpha_shadow_quality', label: "See-through shadow quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'shadow_alpha_tinted_shadows', label: "Tinted see-through shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'shadow_grass_shadows', label: "Grass shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'shadow_long_shadows', label: "Long shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'shadow_particle_shadows', label: "Particle shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'shadow_soft_shadows', label: "Soft shadows", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
    ]},
    { section: "Lighting & Fog", items: [
      { key: 'global_illumination_quality', label: "Global illumination quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'volumetrics_quality', label: "Volumetrics quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'lighting_quality', label: "Lighting quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'volumetrics_lighting_quality', label: "Volumetric lighting quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'volumetrics_raymarch_resolution_unclamped', label: "Volumetric full resolution", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'alpha_transmission', label: "Light through thin surfaces", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'subsurface_scatter_quality', label: "Subsurface scattering", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'lens_flares_screen_res_div_exponent', label: "Lens flare resolution shift", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3'],['4','4']] },
      { key: 'timecycle_quality', label: "Time-of-day quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
    ]},
    { section: "Water & Reflections", items: [
      { key: 'water_quality', label: "Water quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'mirror_quality', label: "Mirror quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'water_lighting_quality', label: "Water lighting quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'water_reflection_res_x', label: "Water reflection width", type: 'select', def: 'default', opts: [['default',"Auto"],['256','256'],['512','512'],['1024','1024'],['2048','2048']] },
      { key: 'water_reflection_res_y', label: "Water reflection height", type: 'select', def: 'default', opts: [['default',"Auto"],['128','128'],['256','256'],['512','512'],['1024','1024']] },
      { key: 'water_reflection_ssr', label: "Water screen-space reflection", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'water_simulation_quality', label: "Water simulation quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'water_surface_wave_sim_quality', label: "Water wave simulation", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'water_tessellation_quality', label: "Water tessellation", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'ssro_sample_count', label: "Screen-space samples", type: 'select', def: 'default', opts: [['default',"Auto"],['1','1'],['2','2'],['4','4'],['8','8']] },
    ]},
    { section: "Textures & Distance", items: [
      { key: 'grass_lod', label: "Grass detail distance", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'lod_scale', label: "Object detail distance", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_global', label: "Texture distance, all", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_mat_high', label: "Texture distance, high mat.", type: 'select', def: 'default', opts: [['default',"Auto"],['0.0625','0.0625'],['0.125','0.125'],['0.1875','0.1875'],['0.25','0.25'],['0.375','0.375'],['0.5','0.5'],['1','1']] },
      { key: 'tex_lod_scale_mat_med', label: "Texture distance, medium mat.", type: 'select', def: 'default', opts: [['default',"Auto"],['0.125','0.125'],['0.25','0.25'],['0.375','0.375'],['0.5','0.5'],['0.75','0.75'],['1','1'],['2','2']] },
      { key: 'tex_lod_scale_mat_low', label: "Texture distance, low mat.", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_buildings', label: "Texture distance, buildings", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_objects', label: "Texture distance, objects", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_hd', label: "Texture distance, HD models", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_orphan_hd', label: "Texture distance, lone HD", type: 'select', def: 'default', opts: [['default',"Auto"],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.5','1.5'],['2','2'],['4','4']] },
      { key: 'tex_lod_scale_lod', label: "Texture distance, distant", type: 'select', def: 'default', opts: [['default',"Auto"],['0.5','0.5'],['1','1'],['1.5','1.5'],['2','2'],['3','3'],['4','4'],['8','8']] },
      { key: 'tex_lod_scale_slod1', label: "Texture distance, far 1", type: 'select', def: 'default', opts: [['default',"Auto"],['1','1'],['2','2'],['3','3'],['4','4'],['6','6'],['8','8'],['16','16']] },
      { key: 'tex_lod_scale_slod2', label: "Texture distance, far 2", type: 'select', def: 'default', opts: [['default',"Auto"],['2','2'],['4','4'],['6','6'],['8','8'],['12','12'],['16','16'],['32','32']] },
      { key: 'tex_lod_scale_slod3', label: "Texture distance, far 3", type: 'select', def: 'default', opts: [['default',"Auto"],['4','4'],['8','8'],['12','12'],['16','16'],['24','24'],['32','32'],['64','64']] },
      { key: 'tex_lod_scale_slod4', label: "Texture distance, far 4", type: 'select', def: 'default', opts: [['default',"Auto"],['8','8'],['16','16'],['24','24'],['32','32'],['48','48'],['64','64'],['128','128']] },
      { key: 'texture_streaming_quality', label: "Texture streaming quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'max_tex_upgrades_per_frame', label: "Texture upgrades a frame", type: 'select', def: 'default', opts: [['default',"Auto"],['1','1'],['2','2'],['5','5'],['10','10'],['20','20'],['40','40']] },
      { key: 'manual_mip_bias', label: "Texture level bias", type: 'select', def: 'default', opts: [['default',"Auto"],['-2','-2'],['-1','-1'],['-0.5','-0.5'],['0','0'],['0.5','0.5'],['1','1']] },
      { key: 'decoration_resolution_shift', label: "Decoration texture shift", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3']] },
      { key: 'small_cull_threshold', label: "Small object cull size", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['0.5','0.5'],['1','1'],['2','2'],['4','4']] },
      { key: 'sharpen_intensity', label: "Sharpening strength (adv.)", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['0.25','0.25'],['0.5','0.5'],['0.75','0.75'],['1','1'],['1.25','1.25'],['1.5','1.5'],['2','2']] },
    ]},
    { section: "World, Vehicles & People", items: [
      { key: 'particle_quality', label: "Particle quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'tree_quality', label: "Tree quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'vehicle_hd_count', label: "High-detail vehicles", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3'],['4','4'],['6','6'],['8','8']] },
      { key: 'vehicle_lod_bias', label: "Vehicle detail bias", type: 'select', def: 'default', opts: [['default',"Auto"],['-1','-1'],['-0.5','-0.5'],['0','0'],['0.5','0.5'],['1','1']] },
      { key: 'vehicle_max_texture_quality', label: "Vehicle texture limit", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'damage_models_enabled', label: "Damage models", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'ped_max_texture_quality', label: "People texture limit", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'ped_prop_max_texture_quality', label: "People props texture limit", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'weapon_max_texture_quality', label: "Weapon texture limit", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'hair_gpu_memory_budget', label: "Hair memory budget", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'hair_simulation_quality', label: "Hair simulation quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'fur_display_quality', label: "Fur display quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'tree_tessellation_enabled', label: "Tree tessellation", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'tessellation', label: "Tessellation", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'pom_quality', label: "Parallax occlusion quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'decal_quality', label: "Decal quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'deepsurface_quality', label: "Deep surface quality", type: 'select', def: 'default', opts: [['default',"Auto"],['low',"Low"],['medium',"Medium"],['high',"High"],['ultra',"Ultra"]] },
      { key: 'map_msaa', label: "Map multisampling", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'vrs_enabled', label: "Variable-rate shading", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'transfer_queues_enabled', label: "Transfer queues", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'desired_fps', label: "Desired frame rate", type: 'select', def: 'default', opts: [['default',"Auto"],['30','30'],['40','40'],['60','60']] },
      { key: 'graphics_quality_preset', label: "Graphics quality preset", type: 'select', def: 'default', opts: [['default',"Auto"],['0','0'],['1','1'],['2','2'],['3','3']] },
    ]},
    { section: "Performance & Pipeline", items: [
      { key: 'async_compute_enabled', label: "Async Compute Queue", type: 'switch', on: 'on', off: 'off' },
      { key: 'precompile', label: "Auto Precompile Shaders", type: 'switch', on: 'on', off: 'off' },
      { key: 'pipeline_wait', label: "Pipeline Wait", type: 'select', def: 'full', opts: [['full',"Full"],['drawn',"Rendered"],['off',"Off"]] },
      { key: 'cpu_cores', label: "CPU Cores", type: 'select', def: 'fast', opts: [['fast',"Fast"],['free',"Free"],['title',"In-game"]] },
      { key: 'compile_threads', label: "Compiler Threads", type: 'select', def: 'default', opts: [['default',"Auto"],['4','4'],['8','8'],['16','16']] },
      { key: 'cull_first', label: "Cull First", type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_fast_heap_tables', label: "Fast Heap Tables", type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_copy_batch', label: "Copy Batch", type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_view_mirror', label: "View Mirror", type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_list_reuse', label: "List Reuse", type: 'switch', on: 'on', off: 'off' },
      { key: 'opt_release_held', label: "Release Held", type: 'switch', on: 'on', off: 'off' },
      { key: 'gpu_debug', label: "GPU Crash Details", type: 'switch', on: 'on', off: 'off' },
    ]},
    { section: "Overrides", items: [
      { key: 'shader_replace', label: "Shader Replace", type: 'select', def: 'auto', opts: [['auto',"Auto"],['on',"On"],['off',"Off"]] },
    ]},
    { section: "Memory & Cache", items: [
      { key: 'stream_budget', label: "Streaming Budget", type: 'select', def: 'default', opts: [['default',"Auto"],['title',"In-game"],['2048','2048 MB'],['4096','4096 MB'],['6144','6144 MB']] },
      { key: 'card_budget', label: "Card Budget", type: 'select', def: 'default', opts: [['default',"Auto"],['8192','8192 MB'],['12288','12288 MB'],['16384','16384 MB']] },
      { key: 'kept_textures', label: "Texture Cache (kept_textures)", type: 'select', def: 'default', opts: [['default',"Auto"],['512','512 MB'],['1024','1024 MB'],['2048','2048 MB'],['4096','4096 MB']] },
      { key: 'vram_limit', label: "VRAM Limit", type: 'select', def: 'menu', opts: [['menu',"In-game"],['off',"Off"],['90','90%'],['85','85%'],['80','80%'],['75','75%'],['70','70%']] },
      { key: 'vram_priority', label: "VRAM Priority", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'ui_half', label: "Half-res UI (ui_half)", type: 'select', def: 'default', opts: [['default',"Auto"],['on',"On"],['off',"Off"]] },
      { key: 'nvapi_cvv', label: 'Shader heap NVIDIA', type: 'switch', on: 'on', off: 'off' },
      { key: 'ds_cache_limit', label: "DirectStorage Cache Limit", type: 'select', def: 'auto', opts: [['auto',"Auto"],['4','4 GB'],['8','8 GB'],['16','16 GB'],['32','32 GB']] },
    ]},
  ],
};

SCHEMA.controller = [
  { section: "Stick response", items: [
    { key: "left_stick_sensitivity", label: "Left stick sensitivity", type: "select", def: "default", opts: [["default", "Default"], ["25%", "25%"], ["50%", "50%"], ["60%", "60%"], ["70%", "70%"], ["80%", "80%"], ["90%", "90%"], ["100%", "100%"], ["110%", "110%"], ["120%", "120%"], ["130%", "130%"], ["140%", "140%"], ["150%", "150%"]] },
    { key: "left_stick_curve", label: "Left stick response", type: "select", def: "default", opts: [["default", "Default"], ["linear", "linear"], ["quadratic", "quadratic"]] },
    { key: "right_stick_sensitivity", label: "Right stick sensitivity", type: "select", def: "default", opts: [["default", "Default"], ["25%", "25%"], ["50%", "50%"], ["60%", "60%"], ["70%", "70%"], ["80%", "80%"], ["90%", "90%"], ["100%", "100%"], ["110%", "110%"], ["120%", "120%"], ["130%", "130%"], ["140%", "140%"], ["150%", "150%"]] },
    { key: "right_stick_curve", label: "Right stick response", type: "select", def: "default", opts: [["default", "Default"], ["linear", "linear"], ["quadratic", "quadratic"]] },
  ] },
  { section: "Connection", items: [
    { key: "controller_connection", label: "Controller connection", type: "select", def: "default", opts: [["default", "Default"], ["auto", "auto"], ["bluetooth", "bluetooth"], ["usb", "usb"]] },
  ] },
  { section: "Vibration and haptics", items: [
    { key: "controller_vibration_strength", label: "Vibration strength", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_haptics_boost", label: "Haptics boost", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["low", "low"], ["medium", "medium"], ["high", "high"], ["max", "max"]] },
  ] },
  { section: "Adaptive triggers", items: [
    { key: "controller_trigger_strength", label: "Trigger strength", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_aim", label: "Aim trigger", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_shoot", label: "Shoot trigger", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_brake", label: "Brake trigger", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_gas", label: "Gas trigger", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["15", "15"], ["16", "16"], ["17", "17"], ["18", "18"], ["19", "19"], ["20", "20"]] },
    { key: "controller_trigger_stiffness", label: "Always on stiffness", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
  ] },
  { section: "Light bar", items: [
    { key: "controller_light_bar", label: "Light bar effect", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"]] },
    { key: "controller_light_bar_color", label: "Light bar color", type: "select", def: "default", opts: [["default", "Default"], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_light_bar_jason", label: "Jason's light bar color", type: "select", def: "default", opts: [["default", "Default"], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_light_bar_lucia", label: "Lucia's light bar color", type: "select", def: "default", opts: [["default", "Default"], ["blue", "blue"], ["red", "red"], ["amber", "amber"], ["magenta", "magenta"], ["green", "green"], ["purple", "purple"], ["white", "white"]] },
    { key: "controller_wanted_stars", label: "Wanted stars on player lights", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"]] },
  ] },
  { section: "Touchpad", items: [
    { key: "controller_touchpad", label: "Touchpad", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["map", "map"], ["swipes", "swipes"], ["map and swipes", "map and swipes"]] },
    { key: "controller_touchpad_sensitivity", label: "Touchpad sensitivity", type: "select", def: "default", opts: [["default", "Default"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_touchpad_invert", label: "Invert touchpad map", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"]] },
    { key: "controller_swipe_up", label: "Swipe up", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_down", label: "Swipe down", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_left", label: "Swipe left", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_right", label: "Swipe right", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_up_hold", label: "Swipe up and hold", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_down_hold", label: "Swipe down and hold", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_left_hold", label: "Swipe left and hold", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_swipe_right_hold", label: "Swipe right and hold", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
  ] },
  { section: "Speaker", items: [
    { key: "controller_speaker", label: "Controller speaker", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"], ["both", "both"]] },
    { key: "controller_speaker_volume", label: "Controller speaker volume", type: "select", def: "default", opts: [["default", "Default"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"], ["7", "7"], ["8", "8"], ["9", "9"], ["10", "10"]] },
    { key: "controller_mute_button", label: "Mute button", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["controller speaker", "controller speaker"]] },
    { key: "controller_speaker_phone", label: "Controller phone and GPS", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"]] },
    { key: "controller_cop_scanner", label: "Controller cop scanner", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["on", "on"]] },
  ] },
  { section: "DualSense Edge", items: [
    { key: "controller_edge_left_paddle", label: "Left paddle", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_right_paddle", label: "Right paddle", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_left_fn", label: "Left Fn", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
    { key: "controller_edge_right_fn", label: "Right Fn", type: "select", def: "default", opts: [["default", "Default"], ["off", "off"], ["cross", "cross"], ["circle", "circle"], ["square", "square"], ["triangle", "triangle"], ["L1", "L1"], ["R1", "R1"], ["L2", "L2"], ["R2", "R2"], ["L3", "L3"], ["R3", "R3"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options", "options"], ["touchpad click", "touchpad click"]] },
  ] },
  { section: "Buttons on foot", items: [
    { key: "controller_remap_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_square", label: "Square / X", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_up", label: "D-pad up", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_down", label: "D-pad down", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_left", label: "D-pad left", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_right", label: "D-pad right", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons driving", items: [
    { key: "controller_remap_drive_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_square", label: "Square / X", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_up", label: "D-pad up", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_down", label: "D-pad down", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_left", label: "D-pad left", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_right", label: "D-pad right", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drive_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons boats", items: [
    { key: "controller_remap_boat_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_square", label: "Square / X", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_up", label: "D-pad up", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_down", label: "D-pad down", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_left", label: "D-pad left", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_right", label: "D-pad right", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_boat_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons aircraft", items: [
    { key: "controller_remap_fly_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_square", label: "Square / X", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_up", label: "D-pad up", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_down", label: "D-pad down", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_left", label: "D-pad left", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_right", label: "D-pad right", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_fly_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
  ] },
  { section: "Buttons drones", items: [
    { key: "controller_remap_drone_cross", label: "Cross / A", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_circle", label: "Circle / B", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_square", label: "Square / X", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_triangle", label: "Triangle / Y", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l1", label: "L1 / LB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r1", label: "R1 / RB", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l2", label: "L2 / LT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r2", label: "R2 / RT", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_l3", label: "L3 / LS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_r3", label: "R3 / RS", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_up", label: "D-pad up", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_down", label: "D-pad down", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_left", label: "D-pad left", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_right", label: "D-pad right", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_options", label: "Options / Menu", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
    { key: "controller_remap_drone_touchpad_click", label: "Create / Touchpad click / View", type: "select", def: "default", opts: [["default", "Default"], ["cross / A", "cross / A"], ["circle / B", "circle / B"], ["square / X", "square / X"], ["triangle / Y", "triangle / Y"], ["L1 / LB", "L1 / LB"], ["R1 / RB", "R1 / RB"], ["L2 / LT", "L2 / LT"], ["R2 / RT", "R2 / RT"], ["L3 / LS", "L3 / LS"], ["R3 / RS", "R3 / RS"], ["d-pad up", "d-pad up"], ["d-pad down", "d-pad down"], ["d-pad left", "d-pad left"], ["d-pad right", "d-pad right"], ["options / Menu", "options / Menu"], ["touchpad click / View", "touchpad click / View"]] },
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

const RU_SCHEMA = {
 "Default": "По умолчанию",
 "Upscaling & Frame Generation": "Апскейлинг и генерация кадров",
 "Ray Tracing & Quality": "Трассировка лучей и качество",
 "Display & Frame Rate": "Экран и частота кадров",
 "Keyboard & Mouse": "Клавиатура и мышь",
 "Language & Overlays (F9 / F10)": "Язык и оверлеи (F9 / F10)",
 "Memory": "Память",
 "Performance & Pipeline": "Производительность и пайплайн",
 "Shadows & Ray Tracing": "Тени и трассировка лучей",
 "Lighting & Fog": "Освещение и туман",
 "Water & Reflections": "Вода и отражения",
 "Textures & Distance": "Текстуры и дальность",
 "World, Vehicles & People": "Мир, транспорт и люди",
 "Sun shadow quality": "Качество теней солнца",
 "Local shadow quality": "Локальные тени",
 "Ray-traced sun shadows": "RT-тени солнца",
 "Ray-traced local shadows": "RT-тени локальные",
 "Ray-traced distant lights": "RT-тени дальние",
 "Ray-traced moving shadows": "RT-тени динамики",
 "Ray-tracing structure quality": "Качество структур RT (BVH)",
 "Sun screen-space shadows": "Экранные тени солнца",
 "Height-map shadow quality": "Тени карты высот",
 "See-through shadow quality": "Тени полупрозрачных",
 "Tinted see-through shadows": "Цветные тени стекол",
 "Grass shadows": "Тени травы",
 "Long shadows": "Длинные тени",
 "Particle shadows": "Тени частиц",
 "Soft shadows": "Мягкие тени",
 "Global illumination quality": "Глобальное освещение",
 "Volumetrics quality": "Качество объёмных эффектов",
 "Lighting quality": "Качество освещения",
 "Volumetric lighting quality": "Освещение объёма",
 "Volumetric full resolution": "Полн. разр. объёма",
 "Light through thin surfaces": "Свет через листву/ткань",
 "Subsurface scattering": "Рассеивание кожи (SSS)",
 "Lens flare resolution shift": "Разрешение бликов линз",
 "Time-of-day quality": "Качество погоды/суток",
 "Water quality": "Качество воды",
 "Mirror quality": "Качество зеркал",
 "Water lighting quality": "Освещение воды",
 "Water reflection width": "Отраж. воды: ширина",
 "Water reflection height": "Отраж. воды: высота",
 "Water screen-space reflection": "SSR-отражения воды",
 "Water simulation quality": "Симуляция воды",
 "Water wave simulation": "Симуляция волн",
 "Water tessellation": "Тесселяция воды",
 "Screen-space samples": "Сэмплы SSRO",
 "Grass detail distance": "Дальность травы",
 "Object detail distance": "Дальность детализации объектов",
 "Texture distance, all": "Дальн. текстур: общая",
 "Texture distance, high mat.": "Дальн. текст.: выс. мат.",
 "Texture distance, medium mat.": "Дальн. текст.: ср. мат.",
 "Texture distance, low mat.": "Дальн. текст.: низ. мат.",
 "Texture distance, buildings": "Дальн. текстур: здания",
 "Texture distance, objects": "Дальн. текстур: объекты",
 "Texture distance, HD models": "Дальн. текстур: HD",
 "Texture distance, lone HD": "Дальн. текст.: отд. HD",
 "Texture distance, distant": "Дальн. текстур: LOD",
 "Texture distance, far 1": "Дальн. текстур: SLOD 1",
 "Texture distance, far 2": "Дальн. текстур: SLOD 2",
 "Texture distance, far 3": "Дальн. текстур: SLOD 3",
 "Texture distance, far 4": "Дальн. текстур: SLOD 4",
 "Texture Detail": "Качество текстур",
 "Texture streaming quality": "Стриминг текстур",
 "Texture upgrades a frame": "Апгрейдов текстур/кадр",
 "Texture level bias": "Сдвиг MIP текстур",
 "Decoration texture shift": "Сдвиг текстур декора",
 "Small object cull size": "Отсечение мелочей",
 "Sharpening strength (adv.)": "Резкость (доп.)",
 "Particle quality": "Качество частиц",
 "Tree quality": "Качество деревьев",
 "High-detail vehicles": "Кол-во HD-машин",
 "Vehicle detail bias": "Детализация транспорта",
 "Vehicle texture limit": "Текстуры транспорта",
 "Damage models": "Модели повреждений",
 "People texture limit": "Текстуры персонажей",
 "People props texture limit": "Текстуры аксессуаров",
 "Weapon texture limit": "Текстуры оружия",
 "Hair memory budget": "Память под волосы",
 "Hair simulation quality": "Симуляция волос",
 "Fur display quality": "Качество меха",
 "Tree tessellation": "Тесселяция деревьев",
 "Tessellation": "Тесселяция",
 "Parallax occlusion quality": "Качество POM-рельефа",
 "Decal quality": "Качество декалей",
 "Deep surface quality": "Деформация поверхностей",
 "Map multisampling": "Сглаживание карты",
 "Variable-rate shading": "VRS-затенение",
 "Transfer queues": "Очереди передачи",
 "Desired frame rate": "Желаемый FPS",
 "Graphics quality preset": "Пресет графики",
 "Ultra+": "Ультра+",
 "DLSS Preset": "Пресет DLSS",
 "Sharpener": "Метод резкости",
 "Sharpening": "Сила резкости",
 "Texture crispness": "Чёткость текстур",
 "Crisp": "Чёткие",
 "Balanced": "Сбалансированный",
 "Soft": "Мягкие",
 "Texture sharpness": "Резкость текстур",
 "0.0 (Max)": "0.0 (Макс)",
 "Frame Warp Reach": "Угол Frame Warp",
 "Frame Warp with Frame Gen": "Frame Warp с Frame Gen",
 "Neural Rendering Preset": "Пресет Neural Rendering",
 "Neural Rendering Resolution": "Разрешение Neural Rendering",
 "Neural Rendering Passes": "Проходы Neural Rendering",
 "Neural Rendering Style": "Стиль Neural Rendering",
 "Neural Rendering Strength": "Сила Neural Rendering",
 "Neural Rendering Detail": "Детализация Neural Rendering",
 "Neural Rendering Local Tone": "Локальный тон Neural Rendering",
 "Neural Rendering Skin Detail": "Детализация кожи (DLSS 5)",
 "Neural Rendering Auto Mask": "Авто-маска персонажей (DLSS 5)",
 "Ray Tracing (RT Ultra)": "Трассировка лучей (RT Ultra)",
 "Experimental RT": "Экспериментальный RT",
 "RR RT Blend": "Смешивание RR RT",
 "Anisotropic Filtering 16×": "Анизотропная фильтрация 16×",
 "Hair Tile Shadows": "Тени волос",
 "Shadow smoothing": "Сглаживание теней",
 "Empty streets hotkey (F4)": "Без авто и пешеходов (F4)",
 "View Distance": "Дальность прорисовки",
 "Shader Replace": "Замена шейдеров",
 "Resolution": "Разрешение",
 "Display Mode": "Режим отображения",
 "Borderless (legacy)": "Окно без рамок (legacy)",
 "Monitor": "Монитор",
 "FPS Limit": "Лимит FPS",
 "VSync": "Вертикальная синхронизация",
 "No Tearing": "Без разрывов",
 "Background FPS": "FPS в фоне",
 "Auto Precompile Shaders": "Авто-прекомпиляция шейдеров",
 "Skip Intro Movies": "Пропускать вступительные ролики",
 "Skip Startup & Intro": "Пропускать заставку",
 "4K Intro Only": "Только 4K-интро",
 "Skip All": "Пропускать все",
 "Off": "Выкл",
 "Pipeline Wait": "Ожидание пайплайнов",
 "CPU Cores": "Режим ядер CPU",
 "HDR Paper White (nit)": "Яркость меню HDR (nit)",
 "HDR Tonemap": "Тонмаппинг HDR",
 "Ray Reconstruction mode": "Режим Ray Reconstruction",
 "HDR vignette": "Виньетка HDR",
 "HDR black floor": "Чёрный уровень HDR",
 "HDR exposure": "Экспозиция HDR",
 "HDR highlights": "Светлые участки HDR",
 "HDR shadows": "Тёмные участки HDR",
 "HDR contrast": "Контраст HDR",
 "HDR saturation": "Насыщенность HDR",
 "HDR highlight saturation": "Насыщенность светлых участков HDR",
 "HDR blowout": "Пересвет HDR",
 "HDR hue correction": "Коррекция оттенков HDR",
 "HDR colour grade": "Сила цветокоррекции HDR",
 "HDR white clip (RenoDX)": "Белая точка HDR (RenoDX)",
 "HDR gamma correction (RenoDX)": "Гамма-коррекция HDR (RenoDX)",
 "HDR hue processor (RenoDX)": "Цветовая модель HDR (RenoDX)",
 "HDR per-channel tone mapping (RenoDX)": "Поканальный тонмаппинг HDR (RenoDX)",
 "HDR blowout restoration (RenoDX)": "Восстановление пересветов HDR (RenoDX)",
 "HDR saturation correction (RenoDX)": "Коррекция насыщенности HDR (RenoDX)",
 "HDR grade hue correction (RenoDX)": "Коррекция оттенков цветокоррекции HDR (RenoDX)",
 "HDR grade upgrade (RenoDX)": "Улучшение цветокоррекции HDR (RenoDX)",
 "HDR dither": "Дизеринг HDR",
 "Auto HDR": "Авто-настройка HDR",
 "Keyboard & Mouse Controls": "Управление с клавиатуры и мыши",
 "Mixed Input (Mouse + Pad)": "Совмещённый ввод (мышь + геймпад)",
 "Button Prompts": "Иконки кнопок",
 "Adaptive Triggers": "Адаптивные курки",
 "Haptics": "Тактильная отдача",
 "Haptics Gain": "Сила отдачи",
 "Stats Overlay on Start (F9)": "Статистика при старте (F9)",
 "Minimize Launcher on Launch": "Сворачивать лаунчер при запуске",
 "Stats Scale (F9)": "Размер статистики (F9)",
 "Menu Scale (F10)": "Размер меню (F10)",
 "Menu Opacity (F10)": "Прозрачность меню (F10)",
 "Stats Opacity (F9)": "Прозрачность статистики (F9)",
 "Stats Horizontal Offset (F9)": "Отступ статистики по горизонтали (F9)",
 "Stats Vertical Offset (F9)": "Отступ статистики по вертикали (F9)",
 "Streaming Budget": "Бюджет стриминга",
 "VRAM Limit": "Лимит VRAM",
 "Auto": "Авто",
 "On": "Вкл",
 "Stock": "Стандарт",
 "Ultra": "Ультра",
 "In-game": "Из игры",
 "Borderless": "Без рамок",
 "Fullscreen": "Полный экран",
 "Windowed": "Окно",
 "Window / Fullscreen": "Окно / Экран",
 "Uncapped": "Без лимита",
 "Primary": "Основной",
 "Mini": "Малая",
 "Medium": "Средний",
 "Full": "Полная",
 "Low": "Низкий",
 "High": "Высокий",
 "Keyboard": "Клавиатура",
 "Show": "Показывать",
 "Skip": "Пропускать",
 "Upscaler": "Апскейлер",
 "TAAU / Off": "TAAU / Выкл",
 "Lightweight temporal upscaler for low-end and handheld PCs.": "Лёгкий темпоральный апскейлер для слабых и портативных ПК.",
 "Upscaler Mode": "Режим апскейлера",
 "Frame Generation": "Генерация кадров",
 "Frame Generator": "Генератор кадров",
 "Ray Tracing, Detail & Effects": "Трассировка лучей, детализация и эффекты",
 "RT Probes (rt_q3_probes)": "Зонды RT (rt_q3_probes)",
 "Tiled Shadows": "Тайловые тени",
 "All": "Все",
 "Depth of Field": "Глубина резкости",
 "Vignette": "Виньетка",
 "Aim Vignette": "Виньетка при прицеливании",
 "Dark screen edges": "Тёмные края экрана",
 "Heat haze": "Марево",
 "Colour filter": "Цветовой фильтр",
 "Color temperature": "Цветовая температура",
 "Monitor 1": "Монитор 1",
 "Monitor 2": "Монитор 2",
 "Target FPS (pacing_fps)": "Целевой FPS (pacing_fps)",
 "HDR Peak Brightness": "Макс. яркость HDR",
 "Display Peak": "По дисплею",
 "Match monitor": "По монитору",
 "Combined Input": "Совмещённый ввод",
 "Trigger Vibration": "Вибрация курков",
 "Vibration": "Вибрация",
 "Trigger Strength": "Сила курков",
 "Weak": "Слабая",
 "Strong": "Сильная",
 "DualSense Lightbar": "Подсветка DualSense",
 "General & Fixes": "Общее и фиксы",
 "Intro": "Интро",
 "Once": "Один раз",
 "Additional Content (DLC)": "Дополнительный контент (DLC)",
 "Card Budget": "Бюджет видеокарты",
 "Texture Cache (kept_textures)": "Кэш текстур",
 "VRAM Priority": "Приоритет VRAM",
 "Half-res UI (ui_half)": "Половинное разрешение интерфейса",
 "Compiler Threads": "Потоки компиляции",
 "Language": "Язык",
 "Upscaling": "Апскейлинг",
 "Frame Generation & Latency": "Генерация кадров и задержка",
 "Ray Tracing": "Трассировка лучей",
 "Shadows": "Тени",
 "Detail": "Детализация",
 "1 level down": "-1 уровень",
 "2 levels down": "-2 уровня",
 "Crowd Density": "Плотность пешеходов",
 "Traffic Density": "Плотность транспорта",
 "Effects": "Эффекты",
 "Quality": "Качество",
 "Performance": "Производительность",
 "Ultra Perf": "Ультра-произв.",
 "Natural": "Естественный",
 "Standard": "Стандартный",
 "Cinematic": "Кинематографичный",
 "Raw": "Исходный",
 "Stripped": "Упрощённые",
 "Pairs": "Парные",
 "Cap": "Лимит",
 "Shader heap NVIDIA": "Куча шейдеров NVIDIA",
 "Cull First": "Сначала отсечение",
 "Fast Heap Tables": "Быстрые таблицы кучи",
 "Copy Batch": "Пакетное копирование",
 "View Mirror": "Зеркало видов",
 "List Reuse": "Переиспользование списков",
 "Release Held": "Освобождать удержанные",
 "Neural Rendering (DLSS 5)": "Нейронный рендеринг (DLSS 5)",
 "Local Tone": "Локальный тон",
 "Skin Detail": "Детализация кожи",
 "Auto Mask": "Автомаска",
 "Max": "Макс",
 "Smooth Frame Pacing": "Плавный frame pacing",
 "1:1 Direct Mouse Aim": "Прямое прицеливание мышью 1:1",
 "Aim sensitivity": "Чувствительность прицеливания",
 "Invert Y-Axis": "Инверсия оси Y",
 "Menu & Map Mouse Cursor": "Курсор мыши в меню и на карте",
 "Mouse Wheel Weapon Switch": "Смена оружия колёсиком мыши",
 "Extra PC Keys": "Дополнительные клавиши на ПК",
 "Keyboard Vehicle Steering": "Управление транспортом с клавиатуры",
 "Vehicle Camera Auto-Center": "Автоцентрирование камеры транспорта",
 "Sprint Mode": "Режим спринта",
 "Tap A": "Нажатие A",
 "Hold A": "Удержание A",
 "Stick Click": "Клик стика",
 "Hold": "Удержание",
 "DualSense Adaptive Triggers": "Адаптивные курки DualSense",
 "Trigger Resistance": "Сопротивление курков",
 "Strong (PS5)": "Сильное (PS5)",
 "DualSense Haptics (USB)": "Тактильная отдача DualSense (USB)",
 "General": "Общие",
 "Camera": "Камера",
 "Owned Content": "Приобретённый контент",
 "Game Language": "Язык игры",
 "Same as Windows": "Как в Windows",
 "Russian": "Русский",
 "Skip start screen": "Пропускать стартовый экран",
 "First-person view": "Вид от первого лица",
 "Ultimate Edition": "Издание Ultimate",
 "Vice City Pack": "Набор Vice City",
 "Hide Shader Banner": "Скрывать индикатор шейдеров",
 "Rendering": "Рендеринг",
 "DLSS INT8 Acceleration (RTX 20/30)": "Ускорение DLSS INT8 (RTX 20/30)",
 "Auto · INT8 Precision": "Авто · Точность INT8",
 "Auto · Performance": "Авто · Производительность",
 "Resolution Scale": "Масштаб разрешения",
 "Auto (1/1)": "Авто (1/1)",
 "Temporal Anti-Aliasing": "Временное сглаживание",
 "Motion Blur": "Размытие в движении",
 "Imposter quality": "Качество импостеров",
 "Ray Reconstruction preset": "Пресет Ray Reconstruction",
 "Reflection quality": "Качество отражений",
 "HUD placement": "Позиция HUD",
 "Centered": "По центру",
 "Screen edges": "По краям",
 "HUD scale": "Масштаб HUD",
 "Exposure (EV)": "Экспозиция (EV)",
 "HDR scene paper white (nit)": "Яркость сцены HDR (nit)",
 "HDR peak brightness": "Пиковая яркость HDR",
 "Gamma": "Гамма",
 "Motion Blur Scale": "Масштаб размытия в движении",
 "Motion Blur Cap": "Предел размытия в движении",
 "Sync Interval": "Интервал синхронизации",
 "Async Compute Queue": "Асинхронная очередь вычислений",
 "Rendered": "Отрисованные",
 "Fast": "Быстрый",
 "Free": "Свободный",
 "GPU Crash Details": "Подробности сбоев видеокарты",
 "Memory & Cache": "Память и кэш",
 "Texture MIP Bias": "Смещение MIP-уровня текстур",
 "Default (off)": "По умолчанию (выкл.)",
 "DirectStorage Cache Limit": "Лимит кэша DirectStorage",
 "Overrides": "Переопределения",
 "Weapon Wheel Sensitivity": "Чувствительность колеса оружия",
 "Bumper Yaw (Aircraft)": "Рыскание на бамперах (авиация)",
 "Flight without NumPad": "Полёт без NumPad",
 "Match Gamepad Layout": "Совпадение раскладки геймпада",
 "Keyboard Gas Ramp": "Нарастание газа на клавиатуре",
 "Controller": "Геймпад",
 "Key bindings": "Назначение клавиш",
 "Game": "Игра",
 "Checking for updates…": "Проверка обновлений…",
 "Update available": "Доступно обновление",
 "Check for updates": "Проверить обновления",
 "Update failed": "Ошибка обновления",
 "Available version": "Доступна версия",
 "Installed version": "Установлена версия",
 "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.",
 "Your settings, saves, and shader cache will remain intact.": "Настройки, сохранения и кэш шейдеров останутся на месте.",
 "Update and restart": "Обновить и перезапустить",
 "Check failed": "Не удалось проверить",
 "Update repository is not configured yet (update_repo in launcher.ini).": "Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).",
 "Failed to load": "Не удалось загрузить",
 "Time played": "Время в игре",
 "Tachyon Core": "Ядро Tachyon",
 "Preparing…": "Подготовка…",
 "Preset name...": "Название пресета...",
 "Cancel": "Отмена",
 "Save": "Сохранить",
 "Save preset": "Сохранить пресет",
 "Built-in presets": "Базовые пресеты",
 "User presets": "Мои пресеты",
 "Rename": "Переименовать",
 "Rename preset": "Переименовать пресет",
 "Delete": "Удалить",
 "Save as new…": "Сохранить как новый…",
 "Overwrite existing": "Перезаписать существующий",
 "Console profile": "Профиль консоли",
 "Change": "Изменить",
 "Saves & data": "Сохранения и данные",
 "Shader cache folder": "Папка кэша шейдеров",
 "Open shader cache folder": "Открыть папку кэша шейдеров",
 "Key & mouse bindings": "Назначения клавиш и кнопок мыши",
 "Custom bindings.ini (optional)": "Свой файл bindings.ini (необязательно)",
 "Experimental": "Экспериментально",
 "Save slots:": "Слотов сохранения:",
 "Latest save:": "Последнее сохранение:",
 "Total playtime:": "Общее время в игре:",
 "Reset time": "Сбросить время",
 "Reset total playtime? Saves are unaffected.": "Сбросить общее время в игре? Сохранения не изменятся.",
 "Create backup": "Создать копию",
 "Import from another install": "Импорт из другой установки",
 "A backup of your current saves will be created first. Choose another folder to import from.": "Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.",
 "Choose folder": "Выбрать папку",
 "No native mods found.": "Нативные моды не найдены.",
 "Mods are off": "Моды выключены",
 "Changes apply the next time you play.": "Изменения вступят в силу при следующем запуске игры.",
 "Native mods": "Нативные моды",
 "Extra mods folder": "Дополнительная папка модов",
 "Optional. Mods here load first.": "Необязательно. Моды из этой папки загружаются первыми.",
 "Browse": "Обзор",
 "Check Logs for mods that failed to load.": "В разделе «Журналы» проверьте, какие моды не загрузились.",
 "Logs": "Журналы",
 "Add a mod": "Добавить мод",
 "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.",
 "Open mods folder": "Открыть папку модов",
 "Add file...": "Добавить файл...",
 "Status": "Состояние",
 "Runtimes": "Компоненты",
 "Everything is ready": "Всё готово к игре",
 "Setup needed": "Требуется настройка",
 "Preparing shaders in advance reduces stutter in new areas.": "Предварительная подготовка шейдеров уменьшает рывки в новых местах.",
 "Checking…": "Проверка…",
 "Checked": "Проверено",
 "Recheck all": "Перепроверить всё",
 "Graphics": "Графика",
 "GB": "ГБ",
 "RAM": "ОЗУ",
 "CPU": "ЦП",
 "Threads": "Потоков",
 "OS": "ОС",
 "High external VRAM usage": "Высокая нагрузка на видеопамять",
 "Ready": "Готово",
 "Not prepared": "Не проверено",
 "Shaders": "Шейдеры",
 "Game folder": "Папка игры",
 "VRAM preset check": "Профиль под видеокарту",
 "good for": "подходит для",
 "GB VRAM": "ГБ VRAM",
 "For": "Для",
 "GB VRAM we recommend": "ГБ VRAM рекомендуется",
 "Apply": "Применить",
 "Apply recommended": "Применить рекомендуемый",
 "Check": "Проверить",
 "current": "текущая",
 "Download": "Скачать",
 "Up to date": "Актуальная версия",
 "Current version": "Текущая версия",
 "set update_repo in launcher.ini for GitHub": "укажите update_repo в launcher.ini для GitHub",
 "Tachyon updates": "Обновления Tachyon",
 "What's new in": "Что нового в",
 "Jump to latest": "К последним",
 "Local component folders": "Папки с компонентами",
 "Install error": "Ошибка установки",
 "Missing": "Нет",
 "Ready to play": "Готов к запуску",
 "The game folder is not set yet. Choose it — the launcher will download the missing components itself and start the game right away. You can download the components first instead.": "Папка с игрой пока не указана. Выберите её — лаунчер сам скачает недостающие компоненты и сразу запустит игру. Можно сначала скачать компоненты.",
 "The game folder is not set yet. Choose it — the launcher will check everything and start the game right away.": "Папка с игрой пока не указана. Выберите её — лаунчер проверит всё и сразу запустит игру.",
 "Download missing": "Скачать недостающие",
 "Minimize": "Свернуть",
 "Close": "Закрыть",
 "Stop": "Остановить",
 "Installing components…": "Установка компонентов…",
 "Set update_repo = owner/repo in launcher.ini": "Укажите update_repo = owner/repo в launcher.ini",
 "Stop the game before resetting playtime.": "Нельзя сбросить время, пока игра запущена.",
 "Shader cache cleared": "Кэш шейдеров очищен",
 "Stopped": "Остановлено",
 "Shaders ready": "Шейдеры готовы",
 "Translating shaders…": "Трансляция шейдеров…",
 "Compiling shaders…": "Компиляция шейдеров…",
 "System": "Система",
 "Preset": "Пресет",
 "Select game folder": "Укажите папку с игрой",
 "Changes are saved automatically": "Изменения сохраняются автоматически",
 "Saved": "Сохранено",
 "PLAY": "ИГРАТЬ",
 "Prepare shaders": "Подготовить шейдеры",
 "Prepare & play": "Подготовить и играть",
 "Clear cache": "Очистить кэш",
 "Quality preset": "Пресет качества",
 "game_scarlett_master.exe found": "game_scarlett_master.exe найден",
 "game_scarlett_master.exe missing": "game_scarlett_master.exe не найден",
 "Saves": "Сохранения",
 "files": "файлов",
 "Not set": "Не выбрана",
 "Display": "Экран",
 "Controls": "Управление",
 "Interface": "Интерфейс",
 "Advanced": "Дополнительно",
 "Folders": "Папки",
 "Search settings...": "Поиск настроек...",
 "Open": "Открыть",
 "Open folder": "Открыть папку",
 "Current saves": "Текущие сохранения",
 "Import from folder": "Импорт из папки",
 "Backups": "Резервные копии",
 "No backups yet.": "Резервных копий пока нет.",
 "Restore": "Восстановить",
 "Mods folder": "Папка модов",
 "Mods": "Моды",
 "Mods folder is empty.": "В папке mods пока пусто.",
 "folder": "папка",
 "System & environment check": "Проверка системы и окружения",
 "GPU": "Видеокарта",
 "Memory (RAM)": "Оперативная память",
 "Game executable": "Исполняемый файл игры",
 "Runtime (Tachyon.exe)": "Рантайм (Tachyon.exe)",
 "Found": "Найден",
 "Desktop shortcut": "Ярлык на рабочий стол",
 "Verify all": "Проверить все",
 "Download missing components": "Скачать недостающие компоненты",
 "Verified": "Проверен",
 "Needs repair": "Другая версия",
 "Not installed": "Не установлен",
 "Install": "Установить",
 "Repair": "Обновить",
 "Downloading...": "Скачивание...",
 "Performance benchmark": "Замер производительности",
 "Run benchmark": "Запустить бенчмарк",
 "Run via launch.ps1 with timing-env.ini": "Запуск через launch.ps1 с timing-env.ini",
 "Errors": "Ошибки",
 "Warnings": "Предупреждения",
 "Filter lines...": "Фильтр строк...",
 "Open Logs Folder": "Папка логов",
 "Auto-scroll": "Автопрокрутка",
 "Copy": "Копировать",
 "Clear": "Очистить",
 "Open play.log": "Открыть play.log",
 "Console is empty": "Консоль пуста",
 "Support": "Поддержать",
 "Support development": "Поддержать разработку",
 "If Tachyon helped you, you can support ongoing development and future updates:": "Если проект оказался полезен, вы можете поддержать развитие и дальнейшие обновления Tachyon:",
 "Copied": "Скопировано",
 "default": "по умолч.",
 "Tachyon Update": "Обновление Tachyon",
 "Downloading update…": "Скачивание обновления…",
 "Extracting and installing…": "Распаковка и установка…",
 "Restarting launcher…": "Перезапуск лаунчера…",
 "No changelog provided.": "Описание изменений не указано.",
 "Changelog": "История изменений",
 "Loading changelog…": "Загрузка истории изменений…",
 "No published releases yet.": "Опубликованных релизов пока нет.",
 "First-run setup": "Пошаговая настройка перед запуском",
 "Complete the steps below to get Tachyon ready to play.": "Выполните шаги ниже, чтобы подготовить Tachyon к игре.",
 "Select the folder where the game is installed.": "Выберите папку, где установлен исполняемый файл игры.",
 "Install required runtimes": "Установите компоненты (Runtimes)",
 "Download and verify required libraries": "Скачайте и проверьте необходимые библиотеки",
 "Tachyon.exe was not found. Choose it with Browse or extract the archive completely.": "Tachyon.exe не найден. Выберите его кнопкой «Выбрать» или распакуйте архив полностью.",
 "Choose ONE common folder that contains ALL components: dlss, fsr, xess, streamline, D3D12, etc. Do not choose a folder for one component — the launcher finds the required DLLs by SHA-256.": "Укажите ОДНУ общую папку, где лежат ВСЕ компоненты: dlss, fsr, xess, streamline, D3D12 и др. Не выбирайте папку одного компонента — лаунчер сам найдёт нужные DLL по SHA-256.",
 "Folder with all components": "Папка со всеми компонентами",
 "All required runtimes are verified.": "Все необходимые компоненты проверены.",
 "Prepare shaders (recommended)": "Подготовьте шейдеры (рекомендуется)",
 "Pre-compiling shaders reduces stutter in new areas.": "Предварительная компиляция уменьшает рывки в новых местах.",
 "+ Add folder": "+ Добавить папку",
 "1000 ms": "1000 мс",
 "1500 ms": "1500 мс",
 "300 ms": "300 мс",
 "500 ms": "500 мс",
 "700 ms": "700 мс",
 "Gamepad (DualSense)": "Геймпад (DualSense)",
 "New version available": "Доступна новая версия",
 "Launcher": "Лаунчер",
 "Max FPS": "Макс. FPS",
 "Menu (F10)": "Меню (F10)",
 "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Можно указать папки другого лаунчера или общую папку с DLL — совпадения по SHA-256 подключатся автоматически.",
 "Mouse": "Мышь",
 "Stats Offset (X)": "Отступ статистики (X)",
 "Stats Offset (Y)": "Отступ статистики (Y)",
 "Peak Brightness (nit)": "Пиковая яркость (nit)",
 "Custom": "Свой",
 "Custom (unsaved)": "Свой вариант (не сохранён)",
 "Statistics (F9)": "Статистика (F9)",
 "Interface Brightness (nit)": "Яркость интерфейса (nit)",
 "Picture Brightness (nit)": "Яркость картинки (nit)",
 "Auto (same as upscaler)": "Авто (как апскейлер)",
 "Full-quality reflections": "Отражения полного качества",
 "Direct3D 12 runtime environment.": "Среда выполнения Direct3D 12.",
 "Window, input and controller support.": "Окно, ввод и поддержка контроллеров.",
 "DLSS upscaling for GeForce RTX.": "DLSS масштабирование для GeForce RTX.",
 "Reduces reflection and lighting noise on RTX.": "Снижает шум отражений и освещения на RTX.",
 "Reduces camera latency on RTX cards.": "Снижает задержку камеры на картах RTX.",
 "Experimental · RTX 50": "Экспериментально · RTX 50",
 "Experimental · RTX 20/30/40": "Экспериментально · RTX 20/30/40",
 "Speeds up DLSS on RTX 20 and 30 series.": "Ускоряет DLSS на RTX 20 и 30 серии.",
 "FSR upscaling and 2× frame generation.": "FSR масштабирование и 2× генерация кадров.",
 "XeSS upscaling and frame generation.": "XeSS масштабирование и генерация кадров.",
 "DLSS Frame Generation and NVIDIA Reflex.": "DLSS Frame Generation и NVIDIA Reflex.",
 "Enables DLSS frame generation on RTX 20, 30 and 40.": "Включает генерацию кадров DLSS на RTX 20, 30 и 40.",
 "Update": "Обновить",
 "Choose your game folder": "Укажите папку с игрой",
 "Refresh": "Обновить",
 "Frame Warp + FG": "Frame Warp + FG",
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
 "D-pad up": "Крестовина вверх",
 "D-pad down": "Крестовина вниз",
 "D-pad left": "Крестовина влево",
 "D-pad right": "Крестовина вправо",
 "Create / Touchpad click / View": "Create / Клик тачпада / View",
 "Stick response": "Отклик стиков",
 "Connection": "Подключение",
 "Vibration and haptics": "Вибрация и тактильная отдача",
 "Adaptive triggers": "Адаптивные курки",
 "Light bar": "Подсветка",
 "Speaker": "Динамик",
 "Buttons on foot": "Кнопки пешком",
 "Buttons driving": "Кнопки за рулём",
 "Buttons boats": "Кнопки на лодке",
 "Buttons aircraft": "Кнопки в самолёте",
 "Buttons drones": "Кнопки дрона",
 "linear": "Линейная",
 "quadratic": "Квадратичная",
 "auto": "Авто",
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
 "d-pad up": "Крестовина вверх",
 "d-pad down": "Крестовина вниз",
 "d-pad left": "Крестовина влево",
 "d-pad right": "Крестовина вправо",
 "touchpad click": "Нажатие сенсорной панели",
 "both": "Оба",
 "controller speaker": "Динамик контроллера",
 "cross / A": "Крестик / A",
 "circle / B": "Круг / B",
 "square / X": "Квадрат / X",
 "triangle / Y": "Треугольник / Y",
 "touchpad click / View": "Клик тачпада / View",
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
 "Minigames": "Мини-игры"
};;
const LANG_SCHEMA = {
 "fr": {
  "Volumetrics quality": "Qualité des effets volumétriques",
  "Upscaling": "Mise à l’échelle",
  "Frame Generation & Latency": "Génération d’images et latence",
  "Shadows": "Ombres",
  "Detail": "Détails",
  "Effects": "Effets",
  "Ray Tracing": "Ray tracing",
  "Gamepad (DualSense)": "Manette (DualSense)",
  "Shadows & Ray Tracing": "Ombres et ray tracing",
  "Lighting & Fog": "Éclairage et brouillard",
  "Water & Reflections": "Eau et reflets",
  "Textures & Distance": "Textures et distance",
  "World, Vehicles & People": "Monde, véhicules et piétons",
  "Installed version": "Version installée",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon vérifiera le fichier téléchargé par SHA-256 avant l’installation.",
  "Your settings, saves, and shader cache will remain intact.": "Vos paramètres, sauvegardes et cache de shaders seront conservés.",
  "Update and restart": "Mettre à jour et redémarrer",
  "Translating shaders…": "Traduction des shaders…",
  "Compiling shaders…": "Compilation des shaders…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "Tas shaders NVIDIA",
  "Sun shadow quality": "Ombres du soleil",
  "Local shadow quality": "Ombres locales",
  "Ray-traced sun shadows": "Ombres solaires RT",
  "Ray-traced local shadows": "Ombres locales RT",
  "Ray-traced distant lights": "Lumières lointaines RT",
  "Ray-traced moving shadows": "Ombres dynamiques RT",
  "Ray-tracing structure quality": "Structure ray tracing",
  "Sun screen-space shadows": "Ombres solaires écran",
  "Height-map shadow quality": "Ombres relief monde",
  "See-through shadow quality": "Ombres translucides",
  "Tinted see-through shadows": "Ombres teintées alpha",
  "Grass shadows": "Ombres de l'herbe",
  "Long shadows": "Ombres longues",
  "Particle shadows": "Ombres particules",
  "Soft shadows": "Ombres douces",
  "Global illumination quality": "Illumination globale",
  "Lighting quality": "Qualité éclairage",
  "Volumetric lighting quality": "Éclairage volumétrique",
  "Volumetric full resolution": "Volumétrie pleine rés.",
  "Light through thin surfaces": "Lumière surfaces fines",
  "Subsurface scattering": "Diffusion sous-surf.",
  "Lens flare resolution shift": "Résolution lens flare",
  "Time-of-day quality": "Qualité cycle jour/nuit",
  "Water quality": "Qualité de l'eau",
  "Mirror quality": "Qualité miroirs",
  "Water lighting quality": "Éclairage de l'eau",
  "Water reflection width": "Larg. reflets eau",
  "Water reflection height": "Haut. reflets eau",
  "Water screen-space reflection": "SSR sur l'eau",
  "Water simulation quality": "Simulation de l'eau",
  "Water wave simulation": "Simulation des vagues",
  "Water tessellation": "Tessellation de l'eau",
  "Screen-space samples": "Échantillons SSRO",
  "Grass detail distance": "Distance détails herbe",
  "Object detail distance": "Distance d’affichage",
  "Texture distance, all": "Dist. textures, toutes",
  "Texture distance, high mat.": "Dist. tex., mat. haut",
  "Texture distance, medium mat.": "Dist. tex., mat. moy.",
  "Texture distance, low mat.": "Dist. tex., mat. bas",
  "Texture distance, buildings": "Dist. textures, bât.",
  "Texture distance, objects": "Dist. textures, objets",
  "Texture distance, HD models": "Dist. textures, HD",
  "Texture distance, lone HD": "Dist. tex., HD isolés",
  "Texture distance, distant": "Dist. textures, loin",
  "Texture distance, far 1": "Dist. tex., loin 1",
  "Texture distance, far 2": "Dist. tex., loin 2",
  "Texture distance, far 3": "Dist. tex., loin 3",
  "Texture distance, far 4": "Dist. tex., loin 4",
  "Texture streaming quality": "Streaming textures",
  "Texture upgrades a frame": "Hausses texture/image",
  "Texture level bias": "Biais mip textures",
  "Decoration texture shift": "Réduction textures déco",
  "Small object cull size": "Seuil petits objets",
  "Sharpening strength (adv.)": "Netteté (avancé)",
  "Particle quality": "Qualité particules",
  "Tree quality": "Qualité des arbres",
  "High-detail vehicles": "Véhicules HD",
  "Vehicle detail bias": "Biais LOD véhicules",
  "Vehicle texture limit": "Textures véhicules",
  "Damage models": "Modèles de dégâts",
  "People texture limit": "Textures personnages",
  "People props texture limit": "Textures accessoires",
  "Weapon texture limit": "Textures armes",
  "Hair memory budget": "Budget VRAM cheveux",
  "Hair simulation quality": "Simulation cheveux",
  "Fur display quality": "Qualité fourrure",
  "Tree tessellation": "Tessellation arbres",
  "Tessellation": "Tessellation",
  "Parallax occlusion quality": "Qualité POM",
  "Decal quality": "Qualité décalcomanies",
  "Deep surface quality": "Surfaces profondes",
  "Map multisampling": "MSAA carte",
  "Variable-rate shading": "Variable-Rate Shading",
  "Transfer queues": "Files de transfert",
  "Desired frame rate": "IPS souhaités",
  "Graphics quality preset": "Préréglage graphique",
  "Stats Horizontal Offset (F9)": "Décalage horizontal des stats (F9)",
  "Stats Vertical Offset (F9)": "Décalage vertical des stats (F9)",
  "Max FPS": "FPS max",
  "Performance": "Performances",
  "Balanced": "Équilibré",
  "Quality": "Qualité",
  "Launcher": "Lanceur",
  "Statistics (F9)": "Statistiques (F9)",
  "Menu (F10)": "Menu (F10)",
  "Peak Brightness (nit)": "Luminosité de crête (nit)",
  "Picture Brightness (nit)": "Luminosité de l'image (nit)",
  "Interface Brightness (nit)": "Luminosité de l'interface (nit)",
  "Custom": "Personnalisé",
  "Custom (unsaved)": "Personnalisé (non enregistré)",
  "Console profile": "Profil console",
  "Built-in presets": "Préréglages intégrés",
  "User presets": "Mes préréglages",
  "Save": "Enregistrer",
  "Save as new…": "Enregistrer sous…",
  "Save preset": "Enregistrer le préréglage",
  "Overwrite existing": "Écraser l'existant",
  "Rename": "Renommer",
  "Rename preset": "Renommer le préréglage",
  "Delete": "Supprimer",
  "Preset name...": "Nom du préréglage...",
  "Cancel": "Annuler",
  "Language & Overlays (F9 / F10)": "Langue et superpositions (F9 / F10)",
  "Language": "Langue",
  "Stats Overlay on Start (F9)": "Statistiques au démarrage (F9)",
  "Stats Scale (F9)": "Taille des stats (F9)",
  "Menu Scale (F10)": "Taille du menu (F10)",
  "Menu Opacity (F10)": "Opacité du menu (F10)",
  "Stats Opacity (F9)": "Opacité des stats (F9)",
  "Stats Offset (X)": "Décalage stats (X)",
  "Stats Offset (Y)": "Décalage stats (Y)",
  "Memory": "Mémoire",
  "Streaming Budget": "Budget de streaming",
  "VRAM Limit": "Limite VRAM",
  "Mini": "Mini",
  "Medium": "Moyenne",
  "Full": "Complète",
  "Off": "Désactivé",
  "On": "Activé",
  "Auto": "Auto",
  "Default": "Défaut",
  "In-game": "En jeu",
  "Upscaling & Frame Generation": "Mise à l’échelle et génération d’images",
  "Upscaler": "Mise à l’échelle",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Mise à l’échelle temporelle légère pour PC modestes et portables.",
  "Upscaler Mode": "Mode d’upscaling",
  "DLSS Preset": "Préréglage DLSS",
  "Sharpener": "Netteté",
  "Sharpening": "Intensité de netteté",
  "Texture crispness": "Netteté des textures",
  "Crisp": "Nettes",
  "Soft": "Douces",
  "Texture sharpness": "Netteté des textures",
  "0.0 (Max)": "0.0 (Max)",
  "Frame Generation": "Génération d’images",
  "Frame Generator": "Générateur d’images",
  "Frame Warp Reach": "Portée Frame Warp",
  "Neural Rendering (DLSS 5)": "Rendu neuronal (DLSS 5)",
  "Neural Rendering Resolution": "Résolution neuronale",
  "Neural Rendering Passes": "Passes neuronales",
  "Neural Rendering Style": "Style neuronal",
  "Neural Rendering Strength": "Intensité neuronale",
  "Neural Rendering Detail": "Détail neuronal",
  "Local Tone": "Ton local",
  "Skin Detail": "Détail de la peau",
  "Auto Mask": "Masque auto",
  "Neural Rendering Preset": "Préréglage neuronal",
  "Ray Tracing & Quality": "Ray tracing et qualité",
  "Ray Tracing (RT Ultra)": "Ray tracing (RT Ultra)",
  "Experimental RT": "RT expérimental",
  "RR RT Blend": "Mélange RR RT",
  "Texture Detail": "Qualité des textures",
  "View Distance": "Distance d’affichage",
  "Crowd Density": "Densité des piétons",
  "Traffic Density": "Densité du trafic",
  "Anisotropic Filtering 16×": "Filtrage anisotrope 16×",
  "Hair Tile Shadows": "Ombres des cheveux",
  "Shadow smoothing": "Lissage des ombres",
  "Empty streets hotkey (F4)": "Rues vides (F4)",
  "Display & Frame Rate": "Affichage et fréquence d’images",
  "Resolution": "Résolution",
  "Match monitor": "Selon l’écran",
  "Display Mode": "Mode d’affichage",
  "Monitor": "Écran",
  "FPS Limit": "Limite de FPS",
  "VSync": "VSync",
  "No Tearing": "Sans déchirement",
  "Smooth Frame Pacing": "Frame pacing fluide",
  "Background FPS": "FPS en arrière-plan",
  "Mouse": "Souris",
  "1:1 Direct Mouse Aim": "Visée souris directe 1:1",
  "Aim sensitivity": "Sensibilité de visée",
  "Invert Y-Axis": "Inverser l’axe Y",
  "Menu & Map Mouse Cursor": "Curseur dans menus et carte",
  "Mouse Wheel Weapon Switch": "Changement d’arme à la molette",
  "Keyboard & Mouse": "Clavier et souris",
  "Keyboard & Mouse Controls": "Contrôles clavier et souris",
  "Mixed Input (Mouse + Pad)": "Entrée mixte (souris + manette)",
  "Button Prompts": "Icônes des boutons",
  "Extra PC Keys": "Touches PC supplémentaires",
  "Keyboard Vehicle Steering": "Conduite au clavier",
  "Vehicle Camera Auto-Center": "Recentrage caméra véhicule",
  "Sprint Mode": "Mode de sprint",
  "DualSense Adaptive Triggers": "Gâchettes adaptatives DualSense",
  "Trigger Vibration": "Vibration des gâchettes",
  "Trigger Resistance": "Résistance des gâchettes",
  "DualSense Haptics (USB)": "Retour haptique DualSense (USB)",
  "Haptics Gain": "Intensité haptique",
  "DualSense Lightbar": "Barre lumineuse DualSense",
  "General": "Général",
  "Game Language": "Langue du jeu",
  "Skip Intro Movies": "Passer les intros",
  "Skip start screen": "Passer l’écran d’accueil",
  "Camera": "Caméra",
  "First-person view": "Vue à la première personne",
  "Owned Content": "Contenu possédé",
  "Ultimate Edition": "Édition Ultimate",
  "Vice City Pack": "Pack Vice City",
  "Minimize Launcher on Launch": "Réduire au lancement",
  "Hide Shader Banner": "Masquer la bannière shaders",
  "Rendering": "Rendu",
  "DLSS INT8 Acceleration (RTX 20/30)": "Accélération DLSS INT8 (RTX 20/30)",
  "Resolution Scale": "Échelle de résolution",
  "Temporal Anti-Aliasing": "Anticrénelage temporel",
  "Motion Blur": "Flou de mouvement",
  "Imposter quality": "Qualité des imposteurs",
  "Ray Reconstruction mode": "Mode Ray Reconstruction",
  "Ray Reconstruction preset": "Préréglage Ray Reconstruction",
  "Reflection quality": "Qualité des reflets",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "Position du HUD",
  "Centered": "Centré",
  "Screen edges": "Bords de l'écran",
  "HUD scale": "Échelle du HUD",
  "Exposure (EV)": "Exposition (EV)",
  "HDR scene paper white (nit)": "Luminosité scène HDR (nit)",
  "HDR peak brightness": "Luminosité max HDR",
  "Gamma": "Gamma",
  "Low": "Bas",
  "High": "Élevé",
  "Motion Blur Scale": "Échelle du flou",
  "Motion Blur Cap": "Limite du flou",
  "Sync Interval": "Intervalle de synchro",
  "Performance & Pipeline": "Performances et pipeline",
  "Async Compute Queue": "Calcul asynchrone",
  "Auto Precompile Shaders": "Précompilation shaders auto",
  "Pipeline Wait": "Attente des pipelines",
  "CPU Cores": "Cœurs CPU",
  "GPU Crash Details": "Détails crash GPU",
  "Memory & Cache": "Mémoire et cache",
  "Texture MIP Bias": "Décalage MIP textures",
  "DirectStorage Cache Limit": "Limite cache DirectStorage",
  "Overrides": "Remplacements",
  "Shader Replace": "Remplacement de shaders",
  "Default (off)": "Défaut (désactivé)",
  "Ultra Perf": "Ultra perf.",
  "Fullscreen": "Plein écran",
  "Borderless": "Sans bordure",
  "Windowed": "Fenêtré",
  "Primary": "Principal",
  "Uncapped": "Illimité",
  "1 level down": "-1 niveau",
  "2 levels down": "-2 niveaux",
  "Natural": "Naturel",
  "Standard": "Standard",
  "Cinematic": "Cinématique",
  "Raw": "Brut",
  "Stripped": "Simplifiés",
  "Pairs": "Paires",
  "Cap": "Limite",
  "Weak": "Faible",
  "Strong (PS5)": "Fort (PS5)",
  "Vibration": "Vibration",
  "Same as Windows": "Comme Windows",
  "Russian": "Russe",
  "Skip Startup & Intro": "Passer l’intro",
  "4K Intro Only": "Intro 4K seule",
  "Skip All": "Tout passer",
  "Tap A": "Appui A",
  "Hold A": "Maintenir A",
  "Stick Click": "Clic stick",
  "Hold": "Maintenir",
  "Auto · INT8 Precision": "Auto · Précision INT8",
  "Auto · Performance": "Auto · Performances",
  "Auto (1/1)": "Auto (1/1)",
  "Rendered": "Rendus",
  "Fast": "Rapide",
  "Free": "Libre",
  "Cull First": "Cull First",
  "Fast Heap Tables": "Tables heap rapides",
  "Copy Batch": "Copie par lots",
  "View Mirror": "Miroir de vues",
  "List Reuse": "Réutilisation listes",
  "Release Held": "Libérer retenus",
  "Max": "Max",
  "Stop": "Arrêter",
  "Game": "Jeu",
  "Change": "Modifier",
  "Experimental": "Expérimental",
  "TAAU / Off": "TAAU / Désactivé",
  "Stock": "Standard",
  "Tiled Shadows": "Ombres en tuiles",
  "All": "Tout",
  "Depth of Field": "Profundeur de champ",
  "Vignette": "Vignette",
  "Aim Vignette": "Vignette de visée",
  "Dark screen edges": "Bords sombres",
  "Heat haze": "Brume de chaleur",
  "Colour filter": "Filtre de couleur",
  "Color temperature": "Température de couleur",
  "Monitor 1": "Écran 1",
  "Monitor 2": "Écran 2",
  "Auto HDR": "HDR automatique",
  "HDR Paper White (nit)": "Luminosité UI HDR (nit)",
  "HDR Tonemap": "Tonemapping HDR",
  "HDR Peak Brightness": "Luminosité max HDR",
  "Display Peak": "Pic de l’écran",
  "Keyboard": "Clavier",
  "Card Budget": "Budget GPU",
  "Texture Cache (kept_textures)": "Cache textures (kept_textures)",
  "VRAM Priority": "Priorité VRAM",
  "Half-res UI (ui_half)": "UI demi-résolution (ui_half)",
  "Compiler Threads": "Threads de compilation",
  "+ Add folder": "+ Ajouter un dossier",
  "Check Logs for mods that failed to load.": "Vérifiez dans « Journaux » quels mods ne se sont pas chargés.",
  "Everything is ready": "Tout est prêt pour jouer",
  "Choose folder": "Choisir un dossier",
  "High external VRAM usage": "Utilisation élevée de la VRAM",
  "GB": "Go",
  "GB VRAM": "Go VRAM",
  "GB VRAM we recommend": "Go VRAM recommandé :",
  "Ready": "Prêt",
  "Graphics": "Graphismes",
  "For": "Pour",
  "Add a mod": "Ajouter un mod",
  "Add file...": "Ajouter un fichier...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "N’ajoutez que des mods de confiance. Copiez les fichiers .dll ou .asi directement dans le dossier mods.",
  "Extra mods folder": "Dossier de mods supplémentaire",
  "Available version": "Mise à jour disponible :",
  "Update available": "Mise à jour disponible",
  "New version available": "Nouvelle version disponible",
  "Logs": "Journaux",
  "Close": "Fermer",
  "Changes apply the next time you play.": "Les modifications prendront effet au prochain lancement.",
  "Import from another install": "Importer depuis une autre installation",
  "Jump to latest": "Aller à la fin",
  "Runtimes": "Composants",
  "Mods are off": "Mods désactivés",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Ajoutez des dossiers contenant des DLL : les correspondances SHA-256 seront liées automatiquement.",
  "Key & mouse bindings": "Raccourcis clavier et souris",
  "Native mods": "Mods natifs",
  "No native mods found.": "Aucun mod natif trouvé.",
  "Not prepared": "Non préparé",
  "Failed to load": "Échec du chargement",
  "Check failed": "Échec de la vérification",
  "Optional. Mods here load first.": "Optionnel. Les mods de ce dossier sont chargés en premier.",
  "Missing": "Manquant :",
  "RAM": "RAM",
  "OS": "OS",
  "Browse": "Parcourir",
  "Tachyon updates": "Mises à jour Tachyon",
  "Open shader cache folder": "Ouvrir le dossier du cache",
  "Open mods folder": "Ouvrir le dossier mods",
  "Update failed": "Erreur de mise à jour",
  "Install error": "Erreur d’installation",
  "Game folder": "Dossier du jeu",
  "Shader cache folder": "Dossier du cache shaders",
  "Local component folders": "Dossiers locaux des composants",
  "Recheck all": "Tout revérifier",
  "Preparing…": "Préparation…",
  "Show": "Afficher",
  "Latest save:": "Dernière sauvegarde :",
  "Threads": "Threads",
  "Preparing shaders in advance reduces stutter in new areas.": "La précompilation des shaders réduit les saccades dans les nouvelles zones.",
  "Apply": "Appliquer",
  "Apply recommended": "Appliquer recommandé",
  "Checked": "Vérifié",
  "Verified": "Vérifié",
  "Check": "Vérifier",
  "Check for updates": "Vérifier les mises à jour",
  "Checking for updates…": "Recherche de mises à jour…",
  "Checking…": "Vérification…",
  "VRAM preset check": "Vérification du préréglage VRAM",
  "Update repository is not configured yet (update_repo in launcher.ini).": "Le dépôt de mise à jour n’est pas encore configuré.",
  "Minimize": "Réduire",
  "Custom bindings.ini (optional)": "bindings.ini personnalisé (optionnel)",
  "Download": "Télécharger",
  "Save slots:": "Emplacements :",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Une sauvegarde sera d’abord créée. Choisissez un autre dossier.",
  "Create backup": "Créer une sauvegarde",
  "Status": "État",
  "Saves & data": "Sauvegardes et données",
  "Current version": "Version actuelle",
  "Setup needed": "Configuration requise",
  "Set update_repo = owner/repo in launcher.ini": "Définissez update_repo = owner/repo dans launcher.ini",
  "Up to date": "À jour",
  "CPU": "CPU",
  "What's new in": "Nouveautés dans",
  "Shaders": "Shaders",
  "Tachyon Core": "Noyau Tachyon",
  "good for": "adapté pour",
  "current": "actuelle",
  "set update_repo in launcher.ini for GitHub": "définir update_repo dans launcher.ini"
 },
 "de": {
  "Volumetrics quality": "Qualität der Volumeneffekte",
  "Upscaling": "Upscaling",
  "Frame Generation & Latency": "Frame-Generierung & Latenz",
  "Shadows": "Schatten",
  "Detail": "Details",
  "Effects": "Effekte",
  "Ray Tracing": "Raytracing",
  "Gamepad (DualSense)": "Controller (DualSense)",
  "Shadows & Ray Tracing": "Schatten & Raytracing",
  "Lighting & Fog": "Beleuchtung & Nebel",
  "Water & Reflections": "Wasser & Reflexionen",
  "Textures & Distance": "Texturen & Sichtweite",
  "World, Vehicles & People": "Welt, Fahrzeuge & Passanten",
  "Installed version": "Installierte Version",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon prüft die heruntergeladene Datei vor der Installation per SHA-256.",
  "Your settings, saves, and shader cache will remain intact.": "Einstellungen, Spielstände und Shader-Cache bleiben erhalten.",
  "Update and restart": "Aktualisieren & neu starten",
  "Translating shaders…": "Shader werden übersetzt…",
  "Compiling shaders…": "Shader werden kompiliert…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "NVIDIA-Shader-Heap",
  "Sun shadow quality": "Sonnenschatten",
  "Local shadow quality": "Lokale Schatten",
  "Ray-traced sun shadows": "RT-Sonnenschatten",
  "Ray-traced local shadows": "RT-Lokalschatten",
  "Ray-traced distant lights": "RT-Fernlichter",
  "Ray-traced moving shadows": "RT-Dynamikschatten",
  "Ray-tracing structure quality": "Raytracing-Struktur",
  "Sun screen-space shadows": "Sonnen-SS-Schatten",
  "Height-map shadow quality": "Höhenkarten-Schatten",
  "See-through shadow quality": "Alpha-Schattenqualität",
  "Tinted see-through shadows": "Gefärbte Alpha-Schatten",
  "Grass shadows": "Grasschatten",
  "Long shadows": "Lange Schatten",
  "Particle shadows": "Partikelschatten",
  "Soft shadows": "Weiche Schatten",
  "Global illumination quality": "Globale Beleuchtung",
  "Lighting quality": "Beleuchtungsqualität",
  "Volumetric lighting quality": "Volumen-Beleuchtung",
  "Volumetric full resolution": "Volumen volle Auflös.",
  "Light through thin surfaces": "Lichtdurchlässigkeit",
  "Subsurface scattering": "Subsurface Scattering",
  "Lens flare resolution shift": "Lens-Flare-Auflösung",
  "Time-of-day quality": "Tageszeit-Qualität",
  "Water quality": "Wasserqualität",
  "Mirror quality": "Spiegelqualität",
  "Water lighting quality": "Wasser-Beleuchtung",
  "Water reflection width": "Wasserreflexion Breite",
  "Water reflection height": "Wasserreflexion Höhe",
  "Water screen-space reflection": "Wasser-SSR",
  "Water simulation quality": "Wassersimulation",
  "Water wave simulation": "Wasserwellen-Sim.",
  "Water tessellation": "Wasser-Tessellation",
  "Screen-space samples": "SSRO-Samples",
  "Grass detail distance": "Gras-Detaildistanz",
  "Object detail distance": "Sichtweite",
  "Texture distance, all": "Texturdistanz, alle",
  "Texture distance, high mat.": "Texturdistanz, hoch Mat.",
  "Texture distance, medium mat.": "Texturdistanz, mittl. Mat.",
  "Texture distance, low mat.": "Texturdistanz, niedr. Mat.",
  "Texture distance, buildings": "Texturdistanz, Gebäude",
  "Texture distance, objects": "Texturdistanz, Objekte",
  "Texture distance, HD models": "Texturdistanz, HD",
  "Texture distance, lone HD": "Texturdistanz, Solo-HD",
  "Texture distance, distant": "Texturdistanz, fern",
  "Texture distance, far 1": "Texturdistanz, fern 1",
  "Texture distance, far 2": "Texturdistanz, fern 2",
  "Texture distance, far 3": "Texturdistanz, fern 3",
  "Texture distance, far 4": "Texturdistanz, fern 4",
  "Texture streaming quality": "Textur-Streaming",
  "Texture upgrades a frame": "Textur-Upgrades/Frame",
  "Texture level bias": "Textur-Mip-Bias",
  "Decoration texture shift": "Dekor-Textur-Stufe",
  "Small object cull size": "Kleinteil-Culling",
  "Sharpening strength (adv.)": "Schärfe (Erweitert)",
  "Particle quality": "Partikelqualität",
  "Tree quality": "Baumqualität",
  "High-detail vehicles": "HD-Fahrzeuge",
  "Vehicle detail bias": "Fahrzeug-LOD-Bias",
  "Vehicle texture limit": "Fahrzeug-Texturen",
  "Damage models": "Schadensmodelle",
  "People texture limit": "Personen-Texturen",
  "People props texture limit": "Accessoire-Texturen",
  "Weapon texture limit": "Waffen-Texturen",
  "Hair memory budget": "Haar-Speicherbudget",
  "Hair simulation quality": "Haarsimulation",
  "Fur display quality": "Fellqualität",
  "Tree tessellation": "Baum-Tessellation",
  "Tessellation": "Tessellation",
  "Parallax occlusion quality": "POM-Qualität",
  "Decal quality": "Decal-Qualität",
  "Deep surface quality": "Tiefe Oberflächen",
  "Map multisampling": "Karten-MSAA",
  "Variable-rate shading": "Variable-Rate Shading",
  "Transfer queues": "Transfer-Queues",
  "Desired frame rate": "Ziel-Bildrate",
  "Graphics quality preset": "Grafik-Preset",
  "Stats Horizontal Offset (F9)": "Statistik-Versatz horizontal (F9)",
  "Stats Vertical Offset (F9)": "Statistik-Versatz vertikal (F9)",
  "Max FPS": "Max. FPS",
  "Performance": "Leistung",
  "Balanced": "Ausgewogen",
  "Quality": "Qualität",
  "Launcher": "Launcher",
  "Statistics (F9)": "Statistik (F9)",
  "Menu (F10)": "Menü (F10)",
  "Peak Brightness (nit)": "Spitzenhelligkeit (nit)",
  "Picture Brightness (nit)": "Bildhelligkeit (nit)",
  "Interface Brightness (nit)": "UI-Helligkeit (nit)",
  "Custom": "Benutzerdefiniert",
  "Custom (unsaved)": "Benutzerdefiniert (ungespeichert)",
  "Console profile": "Konsolenprofil",
  "Built-in presets": "Integrierte Voreinstellungen",
  "User presets": "Eigene Voreinstellungen",
  "Save": "Speichern",
  "Save as new…": "Als neu speichern…",
  "Save preset": "Voreinstellung speichern",
  "Overwrite existing": "Vorhandene überschreiben",
  "Rename": "Umbenennen",
  "Rename preset": "Voreinstellung umbenennen",
  "Delete": "Löschen",
  "Preset name...": "Name der Voreinstellung...",
  "Cancel": "Abbrechen",
  "Language & Overlays (F9 / F10)": "Sprache & Overlays (F9 / F10)",
  "Language": "Sprache",
  "Stats Overlay on Start (F9)": "Statistik beim Start (F9)",
  "Stats Scale (F9)": "Statistik-Größe (F9)",
  "Menu Scale (F10)": "Menü-Größe (F10)",
  "Menu Opacity (F10)": "Menü-Deckkraft (F10)",
  "Stats Opacity (F9)": "Statistik-Deckkraft (F9)",
  "Stats Offset (X)": "Statistik-Versatz (X)",
  "Stats Offset (Y)": "Statistik-Versatz (Y)",
  "Memory": "Speicher",
  "Streaming Budget": "Streaming-Budget",
  "VRAM Limit": "VRAM-Limit",
  "Mini": "Mini",
  "Medium": "Mittel",
  "Full": "Voll",
  "Off": "Aus",
  "On": "Ein",
  "Auto": "Auto",
  "Default": "Standard",
  "In-game": "Im Spiel",
  "Upscaling & Frame Generation": "Upscaling & Frame Generation",
  "Upscaler": "Upscaler",
  "Upscaler Mode": "Upscaler-Modus",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Leichter temporaler Upscaler für schwächere PCs und Handhelds.",
  "DLSS Preset": "DLSS-Voreinstellung",
  "Sharpener": "Schärfemethode",
  "Sharpening": "Schärfe",
  "Texture crispness": "Texturschärfe",
  "Crisp": "Scharf",
  "Soft": "Weich",
  "Texture sharpness": "Texturschärfe",
  "0.0 (Max)": "0.0 (Max)",
  "Frame Generation": "Frame Generation",
  "Frame Generator": "Frame-Generator",
  "Frame Warp Reach": "Frame-Warp-Reichweite",
  "Neural Rendering (DLSS 5)": "Neural Rendering (DLSS 5)",
  "Neural Rendering Resolution": "Neural-Rendering-Auflösung",
  "Neural Rendering Passes": "Neural-Rendering-Durchgänge",
  "Neural Rendering Style": "Neural-Rendering-Stil",
  "Neural Rendering Strength": "Neural-Rendering-Stärke",
  "Neural Rendering Detail": "Neural-Rendering-Details",
  "Local Tone": "Lokaler Ton",
  "Skin Detail": "Hautdetails",
  "Auto Mask": "Auto-Maske",
  "Neural Rendering Preset": "Neural-Rendering-Profil",
  "Ray Tracing & Quality": "Raytracing & Qualität",
  "Ray Tracing (RT Ultra)": "Raytracing (RT Ultra)",
  "Experimental RT": "Experimentelles RT",
  "RR RT Blend": "RR-RT-Mischung",
  "Texture Detail": "Texturqualität",
  "View Distance": "Sichtweite",
  "Crowd Density": "Fußgängerdichte",
  "Traffic Density": "Verkehrsdichte",
  "Anisotropic Filtering 16×": "Anisotrope Filterung 16×",
  "Hair Tile Shadows": "Haarschatten",
  "Shadow smoothing": "Schattenglättung",
  "Empty streets hotkey (F4)": "Leere Straßen (F4)",
  "Display & Frame Rate": "Anzeige & Bildrate",
  "Resolution": "Auflösung",
  "Match monitor": "Wie Monitor",
  "Display Mode": "Anzeigemodus",
  "Monitor": "Monitor",
  "FPS Limit": "FPS-Limit",
  "VSync": "VSync",
  "No Tearing": "Kein Tearing",
  "Smooth Frame Pacing": "Gleichmäßiges Frame-Pacing",
  "Background FPS": "Hintergrund-FPS",
  "Mouse": "Maus",
  "1:1 Direct Mouse Aim": "Direktes 1:1-Mauszielen",
  "Aim sensitivity": "Zielempfindlichkeit",
  "Invert Y-Axis": "Y-Achse invertieren",
  "Menu & Map Mouse Cursor": "Mauszeiger in Menüs & Karte",
  "Mouse Wheel Weapon Switch": "Waffenwechsel per Mausrad",
  "Keyboard & Mouse": "Tastatur & Maus",
  "Keyboard & Mouse Controls": "Tastatur- & Maussteuerung",
  "Mixed Input (Mouse + Pad)": "Kombinierte Eingabe (Maus + Pad)",
  "Button Prompts": "Tastensymbole",
  "Extra PC Keys": "Zusätzliche PC-Tasten",
  "Keyboard Vehicle Steering": "Fahrzeugsteuerung per Tastatur",
  "Vehicle Camera Auto-Center": "Fahrzeugkamera zentrieren",
  "Sprint Mode": "Sprint-Modus",
  "DualSense Adaptive Triggers": "DualSense Adaptive Trigger",
  "Trigger Vibration": "Trigger-Vibration",
  "Trigger Resistance": "Trigger-Widerstand",
  "DualSense Haptics (USB)": "DualSense-Haptik (USB)",
  "Haptics Gain": "Haptik-Stärke",
  "DualSense Lightbar": "DualSense-Leuchtstreifen",
  "General": "Allgemein",
  "Game Language": "Spielsprache",
  "Skip Intro Movies": "Intro-Videos überspringen",
  "Skip start screen": "Startbildschirm überspringen",
  "Camera": "Kamera",
  "First-person view": "Ego-Perspektive",
  "Owned Content": "Besessene Inhalte",
  "Ultimate Edition": "Ultimate Edition",
  "Vice City Pack": "Vice City Paket",
  "Minimize Launcher on Launch": "Launcher beim Start minimieren",
  "Hide Shader Banner": "Shader-Anzeige ausblenden",
  "Rendering": "Rendering",
  "DLSS INT8 Acceleration (RTX 20/30)": "DLSS INT8-Beschleunigung (RTX 20/30)",
  "Resolution Scale": "Auflösungsskalierung",
  "Temporal Anti-Aliasing": "Temporales Anti-Aliasing",
  "Motion Blur": "Bewegungsunschärfe",
  "Imposter quality": "Impostor-Qualität",
  "Ray Reconstruction mode": "Ray-Reconstruction-Modus",
  "Ray Reconstruction preset": "Ray-Reconstruction-Preset",
  "Reflection quality": "Reflexionsqualität",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "HUD-Position",
  "Centered": "Zentriert",
  "Screen edges": "Bildschirmränder",
  "HUD scale": "HUD-Skalierung",
  "Exposure (EV)": "Belichtung (EV)",
  "HDR scene paper white (nit)": "HDR-Szenenhelligkeit (nit)",
  "HDR peak brightness": "HDR-Spitzenhelligkeit",
  "Gamma": "Gamma",
  "Low": "Niedrig",
  "High": "Hoch",
  "Motion Blur Scale": "Bewegungsunschärfe-Skala",
  "Motion Blur Cap": "Bewegungsunschärfe-Limit",
  "Sync Interval": "Sync-Intervall",
  "Performance & Pipeline": "Leistung & Pipeline",
  "Async Compute Queue": "Asynchrone Compute-Queue",
  "Auto Precompile Shaders": "Shader automatisch vorkompilieren",
  "Pipeline Wait": "Pipeline-Wartezeit",
  "CPU Cores": "CPU-Kernmodus",
  "GPU Crash Details": "GPU-Absturzdetails",
  "Memory & Cache": "Speicher & Cache",
  "Texture MIP Bias": "Textur-MIP-Bias",
  "DirectStorage Cache Limit": "DirectStorage-Cache-Limit",
  "Overrides": "Überschreibungen",
  "Shader Replace": "Shader-Ersetzung",
  "Default (off)": "Standard (Aus)",
  "Ultra Perf": "Ultra-Leistung",
  "Fullscreen": "Vollbild",
  "Borderless": "Rahmenlos",
  "Windowed": "Fenster",
  "Primary": "Primär",
  "Uncapped": "Unbegrenzt",
  "1 level down": "-1 Stufe",
  "2 levels down": "-2 Stufen",
  "Natural": "Natürlich",
  "Standard": "Standard",
  "Cinematic": "Kino",
  "Raw": "Roh",
  "Stripped": "Reduziert",
  "Pairs": "Paare",
  "Cap": "Limit",
  "Weak": "Schwach",
  "Strong (PS5)": "Stark (PS5)",
  "Vibration": "Vibration",
  "Same as Windows": "Wie Windows",
  "Russian": "Russisch",
  "Skip Startup & Intro": "Intro überspringen",
  "4K Intro Only": "Nur 4K-Intro",
  "Skip All": "Alle überspringen",
  "Tap A": "A tippen",
  "Hold A": "A halten",
  "Stick Click": "Stick-Klick",
  "Hold": "Halten",
  "Auto · INT8 Precision": "Auto · INT8-Präzision",
  "Auto · Performance": "Auto · Leistung",
  "Auto (1/1)": "Auto (1/1)",
  "Rendered": "Gerendert",
  "Fast": "Schnell",
  "Free": "Frei",
  "Cull First": "Zuerst verwerfen (Cull First)",
  "Fast Heap Tables": "Schnelle Heap-Tabellen",
  "Copy Batch": "Stapelkopie",
  "View Mirror": "Ansichtsspiegel",
  "List Reuse": "Listen-Wiederverwendung",
  "Release Held": "Gehaltene freigeben",
  "Max": "Max",
  "Stop": "Stoppen",
  "Game": "Spiel",
  "Change": "Ändern",
  "Experimental": "Experimentell",
  "TAAU / Off": "TAAU / Aus",
  "Stock": "Standard",
  "Tiled Shadows": "Gekachelte Schatten",
  "All": "Alle",
  "Depth of Field": "Tiefenschärfe",
  "Vignette": "Vignette",
  "Aim Vignette": "Ziel-Vignette",
  "Dark screen edges": "Dunkle Bildschirmränder",
  "Heat haze": "Hitzeflimmern",
  "Colour filter": "Farbfilter",
  "Color temperature": "Farbtemperatur",
  "Monitor 1": "Monitor 1",
  "Monitor 2": "Monitor 2",
  "Auto HDR": "Auto-HDR",
  "HDR Paper White (nit)": "HDR-UI-Helligkeit (nit)",
  "HDR Tonemap": "HDR-Tonemapping",
  "HDR Peak Brightness": "HDR-Spitzenhelligkeit",
  "Display Peak": "Display-Maximum",
  "Keyboard": "Tastatur",
  "Card Budget": "GPU-Speicherbudget",
  "Texture Cache (kept_textures)": "Textur-Cache (kept_textures)",
  "VRAM Priority": "VRAM-Priorität",
  "Half-res UI (ui_half)": "Halbe UI-Auflösung (ui_half)",
  "Compiler Threads": "Compiler-Threads",
  "+ Add folder": "+ Ordner hinzufügen",
  "Check Logs for mods that failed to load.": "Prüfen Sie unter „Protokolle“, welche Mods nicht geladen wurden.",
  "Everything is ready": "Alles spielbereit",
  "Choose folder": "Ordner wählen",
  "High external VRAM usage": "Hohe VRAM-Auslastung",
  "GB": "GB",
  "GB VRAM": "GB VRAM",
  "GB VRAM we recommend": "GB VRAM empfohlen:",
  "Ready": "Bereit",
  "Graphics": "Grafik",
  "For": "Für",
  "Add a mod": "Mod hinzufügen",
  "Add file...": "Datei hinzufügen...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Fügen Sie nur vertrauenswürdige Mods hinzu. Kopieren Sie .dll- oder .asi-Dateien direkt in den Mods-Ordner.",
  "Extra mods folder": "Zusätzlicher Mods-Ordner",
  "Available version": "Update verfügbar:",
  "Update available": "Update verfügbar",
  "New version available": "Neue Version verfügbar",
  "Logs": "Protokolle",
  "Close": "Schließen",
  "Changes apply the next time you play.": "Änderungen werden beim nächsten Spielstart wirksam.",
  "Import from another install": "Aus anderer Installation importieren",
  "Jump to latest": "Zum Ende",
  "Runtimes": "Komponenten",
  "Mods are off": "Mods deaktiviert",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Ordner mit vorhandenen DLLs hinzufügen — SHA-256-Treffer werden automatisch per Hardlink verknüpft.",
  "Key & mouse bindings": "Tastatur- & Mausbelegung",
  "Native mods": "Native Mods",
  "No native mods found.": "Keine nativen Mods gefunden.",
  "Not prepared": "Nicht vorbereitet",
  "Failed to load": "Laden fehlgeschlagen",
  "Check failed": "Prüfung fehlgeschlagen",
  "Optional. Mods here load first.": "Optional. Mods aus diesem Ordner werden zuerst geladen.",
  "Missing": "Fehlt:",
  "RAM": "RAM",
  "OS": "OS",
  "Browse": "Durchsuchen",
  "Tachyon updates": "Tachyon-Updates",
  "Open shader cache folder": "Shader-Cache-Ordner öffnen",
  "Open mods folder": "Mods-Ordner öffnen",
  "Update failed": "Update-Fehler",
  "Install error": "Installationsfehler",
  "Game folder": "Spielordner",
  "Shader cache folder": "Shader-Cache-Ordner",
  "Local component folders": "Lokale Komponenten-Ordner",
  "Recheck all": "Alles neu prüfen",
  "Preparing…": "Vorbereitung…",
  "Show": "Anzeigen",
  "Latest save:": "Letzter Spielstand:",
  "Threads": "Threads",
  "Preparing shaders in advance reduces stutter in new areas.": "Vorab-Kompilierung der Shader reduziert Ruckler in neuen Bereichen.",
  "Apply": "Anwenden",
  "Apply recommended": "Empfehlung anwenden",
  "Checked": "Geprüft",
  "Verified": "Geprüft",
  "Check": "Prüfen",
  "Check for updates": "Auf Updates prüfen",
  "Checking for updates…": "Suche nach Updates…",
  "Checking…": "Prüfung…",
  "VRAM preset check": "VRAM-Preset-Prüfung",
  "Update repository is not configured yet (update_repo in launcher.ini).": "Update-Repository ist noch nicht konfiguriert (update_repo in launcher.ini).",
  "Minimize": "Minimieren",
  "Custom bindings.ini (optional)": "Eigene bindings.ini (optional)",
  "Download": "Herunterladen",
  "Save slots:": "Speicherplätze:",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Zuerst wird ein Backup der aktuellen Spielstände erstellt. Wählen Sie einen anderen Ordner.",
  "Create backup": "Backup erstellen",
  "Status": "Status",
  "Saves & data": "Spielstände & Daten",
  "Current version": "Aktuelle Version",
  "Setup needed": "Einrichtung nötig",
  "Set update_repo = owner/repo in launcher.ini": "Setzen Sie update_repo = owner/repo in launcher.ini",
  "Up to date": "Aktuell",
  "CPU": "CPU",
  "What's new in": "Neu in",
  "Shaders": "Shader",
  "Tachyon Core": "Tachyon-Kern",
  "good for": "passend für",
  "current": "aktuell",
  "set update_repo in launcher.ini for GitHub": "update_repo in launcher.ini für GitHub setzen"
 },
 "es": {
  "Volumetrics quality": "Calidad de efectos volumétricos",
  "Upscaling": "Reescalado",
  "Frame Generation & Latency": "Generación de fotogramas y latencia",
  "Shadows": "Sombras",
  "Detail": "Detalle",
  "Effects": "Efectos",
  "Ray Tracing": "Trazado de rayos",
  "Gamepad (DualSense)": "Mando (DualSense)",
  "Shadows & Ray Tracing": "Sombras y trazado de rayos",
  "Lighting & Fog": "Iluminación y niebla",
  "Water & Reflections": "Agua y reflejos",
  "Textures & Distance": "Texturas y distancia",
  "World, Vehicles & People": "Mundo, vehículos y peatones",
  "Installed version": "Versión instalada",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon verificará el archivo descargado con SHA-256 antes de instalar.",
  "Your settings, saves, and shader cache will remain intact.": "Tus ajustes, partidas y caché de shaders se conservarán.",
  "Update and restart": "Actualizar y reiniciar",
  "Translating shaders…": "Traduciendo shaders…",
  "Compiling shaders…": "Compilando shaders…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "Heap shaders NVIDIA",
  "Sun shadow quality": "Calidad de sombras del sol",
  "Local shadow quality": "Calidad de sombras locales",
  "Ray-traced sun shadows": "Sombras del sol con trazado",
  "Ray-traced local shadows": "Sombras locales con trazado",
  "Ray-traced distant lights": "Luces lejanas con trazado",
  "Ray-traced moving shadows": "Sombras móviles con trazado",
  "Ray-tracing structure quality": "Calidad de estructuras de trazado",
  "Sun screen-space shadows": "Sombras del sol en pantalla",
  "Height-map shadow quality": "Sombras del mapa de alturas",
  "See-through shadow quality": "Sombras de transparencias",
  "Tinted see-through shadows": "Sombras teñidas de transparencias",
  "Grass shadows": "Sombras de hierba",
  "Long shadows": "Sombras largas",
  "Particle shadows": "Sombras de partículas",
  "Soft shadows": "Sombras suaves",
  "Global illumination quality": "Calidad de iluminación global",
  "Lighting quality": "Calidad de iluminación",
  "Volumetric lighting quality": "Calidad de luz volumétrica",
  "Volumetric full resolution": "Volumétricos a resolución completa",
  "Light through thin surfaces": "Luz a través de superficies finas",
  "Subsurface scattering": "Dispersión subsuperficial",
  "Lens flare resolution shift": "Reducción de destellos de lente",
  "Time-of-day quality": "Calidad de la hora del día",
  "Water quality": "Calidad del agua",
  "Mirror quality": "Calidad de espejos",
  "Water lighting quality": "Calidad de luz del agua",
  "Water reflection width": "Ancho del reflejo del agua",
  "Water reflection height": "Alto del reflejo del agua",
  "Water screen-space reflection": "Reflejos de pantalla en el agua",
  "Water simulation quality": "Calidad de simulación del agua",
  "Water wave simulation": "Simulación de olas",
  "Water tessellation": "Teselado del agua",
  "Screen-space samples": "Muestras en pantalla",
  "Grass detail distance": "Distancia de detalle de hierba",
  "Object detail distance": "Distancia de visión",
  "Texture distance, all": "Distancia de texturas, todas",
  "Texture distance, high mat.": "Distancia de texturas, mat. alto",
  "Texture distance, medium mat.": "Distancia de texturas, mat. medio",
  "Texture distance, low mat.": "Distancia de texturas, mat. bajo",
  "Texture distance, buildings": "Distancia de texturas, edificios",
  "Texture distance, objects": "Distancia de texturas, objetos",
  "Texture distance, HD models": "Distancia de texturas, modelos HD",
  "Texture distance, lone HD": "Distancia de texturas, HD sueltos",
  "Texture distance, distant": "Distancia de texturas, lejanos",
  "Texture distance, far 1": "Distancia de texturas, lejos 1",
  "Texture distance, far 2": "Distancia de texturas, lejos 2",
  "Texture distance, far 3": "Distancia de texturas, lejos 3",
  "Texture distance, far 4": "Distancia de texturas, lejos 4",
  "Texture streaming quality": "Calidad del streaming de texturas",
  "Texture upgrades a frame": "Mejoras de textura por fotograma",
  "Texture level bias": "Sesgo de nivel de textura",
  "Decoration texture shift": "Reducción de texturas de decoración",
  "Small object cull size": "Descarte de objetos pequeños",
  "Sharpening strength (adv.)": "Fuerza de nitidez (avanz.)",
  "Particle quality": "Calidad de partículas",
  "Tree quality": "Calidad de árboles",
  "High-detail vehicles": "Vehículos en alto detalle",
  "Vehicle detail bias": "Sesgo de detalle de vehículos",
  "Vehicle texture limit": "Límite de textura de vehículos",
  "Damage models": "Modelos de daños",
  "People texture limit": "Límite de textura de personas",
  "People props texture limit": "Límite de textura de accesorios",
  "Weapon texture limit": "Límite de textura de armas",
  "Hair memory budget": "Memoria para el pelo",
  "Hair simulation quality": "Calidad de simulación del pelo",
  "Fur display quality": "Calidad del pelaje",
  "Tree tessellation": "Teselado de árboles",
  "Tessellation": "Teselado",
  "Parallax occlusion quality": "Calidad de oclusión por paralaje",
  "Decal quality": "Calidad de calcomanías",
  "Deep surface quality": "Calidad de superficies profundas",
  "Map multisampling": "Multimuestreo del mapa",
  "Variable-rate shading": "Sombreado de tasa variable",
  "Transfer queues": "Colas de transferencia",
  "Desired frame rate": "Tasa de fotogramas deseada",
  "Graphics quality preset": "Preajuste de calidad gráfica",
  "Stats Horizontal Offset (F9)": "Desplazamiento horizontal de estadísticas (F9)",
  "Stats Vertical Offset (F9)": "Desplazamiento vertical de estadísticas (F9)",
  "Max FPS": "FPS máx.",
  "Performance": "Rendimiento",
  "Balanced": "Equilibrado",
  "Launcher": "Lanzador",
  "Statistics (F9)": "Estadísticas (F9)",
  "Menu (F10)": "Menú (F10)",
  "Peak Brightness (nit)": "Brillo máximo (nit)",
  "Picture Brightness (nit)": "Brillo de imagen (nit)",
  "Interface Brightness (nit)": "Brillo de interfaz (nit)",
  "Quality": "Calidad",
  "Custom": "Personalizado",
  "Custom (unsaved)": "Personalizado (sin guardar)",
  "Console profile": "Perfil de consola",
  "Built-in presets": "Preajustes integrados",
  "User presets": "Mis preajustes",
  "Save": "Guardar",
  "Save as new…": "Guardar como nuevo…",
  "Save preset": "Guardar preajuste",
  "Overwrite existing": "Sobrescribir existente",
  "Rename": "Renombrar",
  "Rename preset": "Renombrar preajuste",
  "Delete": "Eliminar",
  "Preset name...": "Nombre del preajuste...",
  "Cancel": "Cancelar",
  "Language & Overlays (F9 / F10)": "Idioma y superposiciones (F9 / F10)",
  "Language": "Idioma",
  "Stats Overlay on Start (F9)": "Estadísticas al inicio (F9)",
  "Stats Scale (F9)": "Tamaño de estadísticas (F9)",
  "Menu Scale (F10)": "Tamaño del menú (F10)",
  "Menu Opacity (F10)": "Opacidad del menú (F10)",
  "Stats Opacity (F9)": "Opacidad de estadísticas (F9)",
  "Stats Offset (X)": "Desplazamiento (X)",
  "Stats Offset (Y)": "Desplazamiento (Y)",
  "Memory": "Memoria",
  "Streaming Budget": "Presupuesto de streaming",
  "VRAM Limit": "Límite de VRAM",
  "Mini": "Mini",
  "Medium": "Media",
  "Full": "Completa",
  "Off": "Desactivado",
  "On": "Activado",
  "Auto": "Auto",
  "Default": "Predet.",
  "In-game": "Del juego",
  "Upscaling & Frame Generation": "Escalado y generación de fotogramas",
  "Upscaler": "Escalador",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Escalador temporal ligero para PC de gama baja y portátiles.",
  "Upscaler Mode": "Modo de escalado",
  "DLSS Preset": "Preajuste DLSS",
  "Sharpener": "Método de nitidez",
  "Sharpening": "Nitidez",
  "Texture crispness": "Nitidez de texturas",
  "Crisp": "Nítidas",
  "Soft": "Suaves",
  "Texture sharpness": "Nitidez de texturas",
  "0.0 (Max)": "0.0 (Máx)",
  "Frame Generation": "Generación de fotogramas",
  "Frame Generator": "Generador de fotogramas",
  "Frame Warp Reach": "Alcance Frame Warp",
  "Neural Rendering (DLSS 5)": "Renderizado neuronal (DLSS 5)",
  "Neural Rendering Resolution": "Resolución neuronal",
  "Neural Rendering Passes": "Pasadas neuronales",
  "Neural Rendering Style": "Estilo neuronal",
  "Neural Rendering Strength": "Intensidad neuronal",
  "Neural Rendering Detail": "Detalle neuronal",
  "Local Tone": "Tono local",
  "Skin Detail": "Detalle de piel",
  "Auto Mask": "Máscara automática",
  "Neural Rendering Preset": "Preajuste neuronal",
  "Ray Tracing & Quality": "Trazado de rayos y calidad",
  "Ray Tracing (RT Ultra)": "Trazado de rayos (RT Ultra)",
  "Experimental RT": "RT experimental",
  "RR RT Blend": "Mezcla RR RT",
  "Texture Detail": "Calidad de texturas",
  "View Distance": "Distancia de visión",
  "Crowd Density": "Densidad de peatones",
  "Traffic Density": "Densidad de tráfico",
  "Anisotropic Filtering 16×": "Filtrado anisotrópico 16×",
  "Hair Tile Shadows": "Sombras del cabello",
  "Shadow smoothing": "Suavizado de sombras",
  "Empty streets hotkey (F4)": "Calles vacías (F4)",
  "Display & Frame Rate": "Pantalla y fotogramas",
  "Resolution": "Resolución",
  "Match monitor": "Según monitor",
  "Display Mode": "Modo de pantalla",
  "Monitor": "Monitor",
  "FPS Limit": "Límite de FPS",
  "VSync": "VSync",
  "No Tearing": "Sin tearing",
  "Smooth Frame Pacing": "Frame pacing suave",
  "Background FPS": "FPS en segundo plano",
  "Mouse": "Ratón",
  "1:1 Direct Mouse Aim": "Apuntado directo 1:1",
  "Aim sensitivity": "Sensibilidad al apuntar",
  "Invert Y-Axis": "Invertir eje Y",
  "Menu & Map Mouse Cursor": "Cursor en menús y mapa",
  "Mouse Wheel Weapon Switch": "Cambio de arma con rueda",
  "Keyboard & Mouse": "Teclado y ratón",
  "Keyboard & Mouse Controls": "Controles teclado y ratón",
  "Mixed Input (Mouse + Pad)": "Entrada mixta (ratón + mando)",
  "Button Prompts": "Iconos de botones",
  "Extra PC Keys": "Teclas extra de PC",
  "Keyboard Vehicle Steering": "Conducción con teclado",
  "Vehicle Camera Auto-Center": "Autocentrado de cámara",
  "Sprint Mode": "Modo de esprint",
  "DualSense Adaptive Triggers": "Gatillos adaptativos DualSense",
  "Trigger Vibration": "Vibración de gatillos",
  "Trigger Resistance": "Resistencia de gatillos",
  "DualSense Haptics (USB)": "Háptica DualSense (USB)",
  "Haptics Gain": "Intensidad háptica",
  "DualSense Lightbar": "Barra de luz DualSense",
  "General": "General",
  "Game Language": "Idioma del juego",
  "Skip Intro Movies": "Saltar intros",
  "Skip start screen": "Saltar pantalla de inicio",
  "Camera": "Cámara",
  "First-person view": "Vista en primera persona",
  "Owned Content": "Contenido adquirido",
  "Ultimate Edition": "Edición Ultimate",
  "Vice City Pack": "Pack Vice City",
  "Minimize Launcher on Launch": "Minimizar al iniciar",
  "Hide Shader Banner": "Ocultar banner de shaders",
  "Rendering": "Renderizado",
  "DLSS INT8 Acceleration (RTX 20/30)": "Aceleración DLSS INT8 (RTX 20/30)",
  "Resolution Scale": "Escala de resolución",
  "Temporal Anti-Aliasing": "Antialiasing temporal",
  "Motion Blur": "Desenfoque de movimiento",
  "Imposter quality": "Calidad de impostores",
  "Ray Reconstruction mode": "Modo de Ray Reconstruction",
  "Ray Reconstruction preset": "Preajuste de Ray Reconstruction",
  "Reflection quality": "Calidad de reflejos",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "Posición del HUD",
  "Centered": "Centrado",
  "Screen edges": "Bordes de pantalla",
  "HUD scale": "Escala del HUD",
  "Exposure (EV)": "Exposición (EV)",
  "HDR scene paper white (nit)": "Brillo escena HDR (nit)",
  "HDR peak brightness": "Brillo máximo HDR",
  "Gamma": "Gamma",
  "Low": "Bajo",
  "High": "Alto",
  "Motion Blur Scale": "Escala de desenfoque",
  "Motion Blur Cap": "Límite de desenfoque",
  "Sync Interval": "Intervalo de sincronización",
  "Performance & Pipeline": "Rendimiento y pipeline",
  "Async Compute Queue": "Cola de cómputo asíncrona",
  "Auto Precompile Shaders": "Precompilar shaders auto",
  "Pipeline Wait": "Espera de pipelines",
  "CPU Cores": "Núcleos de CPU",
  "GPU Crash Details": "Detalles de fallos GPU",
  "Memory & Cache": "Memoria y caché",
  "Texture MIP Bias": "Sesgo MIP de texturas",
  "DirectStorage Cache Limit": "Límite caché DirectStorage",
  "Overrides": "Anulaciones",
  "Shader Replace": "Reemplazo de shaders",
  "Default (off)": "Predet. (desactivado)",
  "Ultra Perf": "Ultra rend.",
  "Fullscreen": "Pantalla completa",
  "Borderless": "Sin bordes",
  "Windowed": "Ventana",
  "Primary": "Principal",
  "Uncapped": "Sin límite",
  "1 level down": "-1 nivel",
  "2 levels down": "-2 niveles",
  "Natural": "Natural",
  "Standard": "Estándar",
  "Cinematic": "Cinematográfico",
  "Raw": "Original",
  "Stripped": "Simplificados",
  "Pairs": "Pares",
  "Cap": "Límite",
  "Weak": "Débil",
  "Strong (PS5)": "Fuerte (PS5)",
  "Vibration": "Vibración",
  "Same as Windows": "Como Windows",
  "Russian": "Ruso",
  "Skip Startup & Intro": "Saltar intro",
  "4K Intro Only": "Solo intro 4K",
  "Skip All": "Saltar todo",
  "Tap A": "Pulsar A",
  "Hold A": "Mantener A",
  "Stick Click": "Clic stick",
  "Hold": "Mantener",
  "Auto · INT8 Precision": "Auto · Precisión INT8",
  "Auto · Performance": "Auto · Rendimiento",
  "Auto (1/1)": "Auto (1/1)",
  "Rendered": "Renderizados",
  "Fast": "Rápido",
  "Free": "Libre",
  "Cull First": "Cull First",
  "Fast Heap Tables": "Tablas heap rápidas",
  "Copy Batch": "Copia por lotes",
  "View Mirror": "Espejo de vistas",
  "List Reuse": "Reutilizar listas",
  "Release Held": "Liberar retenidos",
  "Max": "Máx",
  "Stop": "Detener",
  "Game": "Juego",
  "Change": "Cambiar",
  "Experimental": "Experimental",
  "TAAU / Off": "TAAU / Desactivado",
  "Stock": "Estándar",
  "Tiled Shadows": "Sombras en mosaico",
  "All": "Todo",
  "Depth of Field": "Profundidad de campo",
  "Vignette": "Viñeta",
  "Dark screen edges": "Bordes oscuros",
  "Heat haze": "Calima",
  "Colour filter": "Filtro de color",
  "Color temperature": "Temperatura de color",
  "Aim Vignette": "Viñeta al apuntar",
  "Monitor 1": "Monitor 1",
  "Monitor 2": "Monitor 2",
  "Auto HDR": "HDR automático",
  "HDR Paper White (nit)": "Brillo UI HDR (nit)",
  "HDR Tonemap": "Mapeo de tonos HDR",
  "HDR Peak Brightness": "Brillo máximo HDR",
  "Display Peak": "Pico del monitor",
  "Keyboard": "Teclado",
  "Card Budget": "Presupuesto de GPU",
  "Texture Cache (kept_textures)": "Caché de texturas (kept_textures)",
  "VRAM Priority": "Prioridad de VRAM",
  "Half-res UI (ui_half)": "UI a mitad de resolución (ui_half)",
  "Compiler Threads": "Hilos de compilación",
  "+ Add folder": "+ Añadir carpeta",
  "Check Logs for mods that failed to load.": "Revisa en «Registros» qué mods no se cargaron.",
  "Everything is ready": "Todo listo para jugar",
  "Choose folder": "Elegir carpeta",
  "High external VRAM usage": "Alto uso de VRAM",
  "GB": "GB",
  "GB VRAM": "GB VRAM",
  "GB VRAM we recommend": "GB VRAM recomendado:",
  "Ready": "Listo",
  "Graphics": "Gráficos",
  "For": "Para",
  "Add a mod": "Añadir mod",
  "Add file...": "Añadir archivo...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Añade solo mods de confianza. Copia los archivos .dll o .asi directamente a la carpeta de mods.",
  "Extra mods folder": "Carpeta extra de mods",
  "Available version": "Actualización disponible:",
  "Update available": "Actualización disponible",
  "New version available": "Nueva versión disponible",
  "Logs": "Registros",
  "Close": "Cerrar",
  "Changes apply the next time you play.": "Los cambios surtirán efecto la próxima vez que inicies el juego.",
  "Import from another install": "Importar de otra instalación",
  "Jump to latest": "Ir al final",
  "Runtimes": "Componentes",
  "Mods are off": "Mods desactivados",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Añade carpetas con DLLs existentes: las coincidencias SHA-256 se enlazarán automáticamente.",
  "Key & mouse bindings": "Teclas y ratón",
  "Native mods": "Mods nativos",
  "No native mods found.": "No se encontraron mods nativos.",
  "Not prepared": "Sin preparar",
  "Failed to load": "Error al cargar",
  "Check failed": "Error al comprobar",
  "Optional. Mods here load first.": "Opcional. Los mods de esta carpeta se cargan primero.",
  "Missing": "Falta:",
  "RAM": "RAM",
  "OS": "SO",
  "Browse": "Examinar",
  "Tachyon updates": "Actualizaciones de Tachyon",
  "Open shader cache folder": "Abrir carpeta de caché de shaders",
  "Open mods folder": "Abrir carpeta de mods",
  "Update failed": "Error de actualización",
  "Install error": "Error de instalación",
  "Game folder": "Carpeta del juego",
  "Shader cache folder": "Carpeta de caché de shaders",
  "Local component folders": "Carpetas locales de componentes",
  "Recheck all": "Volver a comprobar todo",
  "Preparing…": "Preparando…",
  "Show": "Mostrar",
  "Latest save:": "Última partida:",
  "Threads": "Hilos",
  "Preparing shaders in advance reduces stutter in new areas.": "Preparar los shaders con antelación reduce tirones en zonas nuevas.",
  "Apply": "Aplicar",
  "Apply recommended": "Aplicar recomendado",
  "Checked": "Comprobado",
  "Verified": "Comprobado",
  "Check": "Comprobar",
  "Check for updates": "Buscar actualizaciones",
  "Checking for updates…": "Buscando actualizaciones…",
  "Checking…": "Comprobando…",
  "VRAM preset check": "Comprobación de VRAM",
  "Update repository is not configured yet (update_repo in launcher.ini).": "El repositorio de actualizaciones aún no está configurado.",
  "Minimize": "Minimizar",
  "Custom bindings.ini (optional)": "bindings.ini personalizado (opcional)",
  "Download": "Descargar",
  "Save slots:": "Ranuras de guardado:",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Primero se creará una copia de seguridad. Elige otra carpeta para buscar.",
  "Create backup": "Crear copia",
  "Status": "Estado",
  "Saves & data": "Partidas y datos",
  "Current version": "Versión actual",
  "Setup needed": "Requiere configuración",
  "Set update_repo = owner/repo in launcher.ini": "Define update_repo = owner/repo en launcher.ini",
  "Up to date": "Actualizado",
  "CPU": "CPU",
  "What's new in": "Novedades en",
  "Shaders": "Shaders",
  "Tachyon Core": "Núcleo Tachyon",
  "good for": "adecuado para",
  "current": "actual",
  "set update_repo in launcher.ini for GitHub": "define update_repo en launcher.ini para GitHub"
 },
 "pl": {
  "Volumetrics quality": "Jakość efektów wolumetrycznych",
  "Upscaling": "Skalowanie",
  "Frame Generation & Latency": "Generowanie klatek i opóźnienie",
  "Shadows": "Cienie",
  "Detail": "Szczegóły",
  "Effects": "Efekty",
  "Ray Tracing": "Śledzenie promieni",
  "Gamepad (DualSense)": "Kontroler (DualSense)",
  "Shadows & Ray Tracing": "Cienie i śledzenie promieni",
  "Lighting & Fog": "Oświetlenie i mgła",
  "Water & Reflections": "Woda i odbicia",
  "Textures & Distance": "Tekstury i zasięg",
  "World, Vehicles & People": "Świat, pojazdy i przechodnie",
  "Installed version": "Zainstalowana wersja",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon zweryfikuje pobrany plik sumą SHA-256 przed instalacją.",
  "Your settings, saves, and shader cache will remain intact.": "Ustawienia, zapisy i pamięć podręczna shaderów pozostaną na miejscu.",
  "Update and restart": "Zaktualizuj i uruchom ponownie",
  "Translating shaders…": "Tłumaczenie shaderów…",
  "Compiling shaders…": "Kompilacja shaderów…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "Sterta shaderów NVIDIA",
  "Sun shadow quality": "Cienie słońca",
  "Local shadow quality": "Cienie lokalne",
  "Ray-traced sun shadows": "Cienie słońca RT",
  "Ray-traced local shadows": "Cienie lokalne RT",
  "Ray-traced distant lights": "Dalekie światła RT",
  "Ray-traced moving shadows": "Cienie ruchomych obiektów RT",
  "Ray-tracing structure quality": "Struktury ray tracingu",
  "Sun screen-space shadows": "Cienie słońca (ekranowe)",
  "Height-map shadow quality": "Cienie mapy wysokości",
  "See-through shadow quality": "Cienie półprzezroczyste",
  "Tinted see-through shadows": "Cienie barwne półprzezroczyste",
  "Grass shadows": "Cienie trawy",
  "Long shadows": "Długie cienie",
  "Particle shadows": "Cienie cząsteczek",
  "Soft shadows": "Miękkie cienie",
  "Global illumination quality": "Oświetlenie globalne",
  "Lighting quality": "Jakość oświetlenia",
  "Volumetric lighting quality": "Oświetlenie wolumetryczne",
  "Volumetric full resolution": "Wolumetria, pełna rozdzielczość",
  "Light through thin surfaces": "Przenikanie światła",
  "Subsurface scattering": "Rozpraszanie podpowierzchniowe",
  "Lens flare resolution shift": "Rozdzielczość flar",
  "Time-of-day quality": "Jakość pory dnia",
  "Water quality": "Jakość wody",
  "Mirror quality": "Jakość luster",
  "Water lighting quality": "Oświetlenie wody",
  "Water reflection width": "Szerokość odbić wody",
  "Water reflection height": "Wysokość odbić wody",
  "Water screen-space reflection": "SSR na wodzie",
  "Water simulation quality": "Symulacja wody",
  "Water wave simulation": "Symulacja fal",
  "Water tessellation": "Teselacja wody",
  "Screen-space samples": "Próbki odbić i okluzji",
  "Grass detail distance": "Zasięg szczegółów trawy",
  "Object detail distance": "Zasięg rysowania",
  "Texture distance, all": "Zasięg tekstur, wszystkie",
  "Texture distance, high mat.": "Zasięg tekstur, mat. wysokie",
  "Texture distance, medium mat.": "Zasięg tekstur, mat. średnie",
  "Texture distance, low mat.": "Zasięg tekstur, mat. niskie",
  "Texture distance, buildings": "Zasięg tekstur, budynki",
  "Texture distance, objects": "Zasięg tekstur, obiekty",
  "Texture distance, HD models": "Zasięg tekstur, modele HD",
  "Texture distance, lone HD": "Zasięg tekstur, osobne HD",
  "Texture distance, distant": "Zasięg tekstur, dalekie",
  "Texture distance, far 1": "Zasięg tekstur, dalekie 1",
  "Texture distance, far 2": "Zasięg tekstur, dalekie 2",
  "Texture distance, far 3": "Zasięg tekstur, dalekie 3",
  "Texture distance, far 4": "Zasięg tekstur, dalekie 4",
  "Texture streaming quality": "Strumieniowanie tekstur",
  "Texture upgrades a frame": "Ulepszenia tekstur na klatkę",
  "Texture level bias": "Przesunięcie mipmap",
  "Decoration texture shift": "Przesunięcie tekstur dekoracji",
  "Small object cull size": "Próg pomijania małych obiektów",
  "Sharpening strength (adv.)": "Siła wyostrzania (zaaw.)",
  "Particle quality": "Jakość cząsteczek",
  "Tree quality": "Jakość drzew",
  "High-detail vehicles": "Pojazdy HD",
  "Vehicle detail bias": "Przesunięcie LOD pojazdów",
  "Vehicle texture limit": "Limit tekstur pojazdów",
  "Damage models": "Modele zniszczeń",
  "People texture limit": "Limit tekstur postaci",
  "People props texture limit": "Limit tekstur akcesoriów",
  "Weapon texture limit": "Limit tekstur broni",
  "Hair memory budget": "Budżet pamięci włosów",
  "Hair simulation quality": "Symulacja włosów",
  "Fur display quality": "Jakość futra",
  "Tree tessellation": "Teselacja drzew",
  "Tessellation": "Teselacja",
  "Parallax occlusion quality": "Jakość POM",
  "Decal quality": "Jakość decali",
  "Deep surface quality": "Głębokie powierzchnie",
  "Map multisampling": "MSAA mapy",
  "Variable-rate shading": "Variable-Rate Shading",
  "Transfer queues": "Kolejki transferu",
  "Desired frame rate": "Docelowe FPS",
  "Graphics quality preset": "Preset graficzny",
  "Stats Horizontal Offset (F9)": "Poziome przesunięcie statystyk (F9)",
  "Stats Vertical Offset (F9)": "Pionowe przesunięcie statystyk (F9)",
  "Max FPS": "Maks. FPS",
  "Performance": "Wydajność",
  "Balanced": "Zrównoważony",
  "Quality": "Jakość",
  "Launcher": "Launcher",
  "Statistics (F9)": "Statystyki (F9)",
  "Menu (F10)": "Menu (F10)",
  "Peak Brightness (nit)": "Szczytowa jasność (nit)",
  "Picture Brightness (nit)": "Jasność obrazu (nit)",
  "Interface Brightness (nit)": "Jasność interfejsu (nit)",
  "Custom": "Własny",
  "Custom (unsaved)": "Własny (niezapisany)",
  "Console profile": "Profil konsoli",
  "Built-in presets": "Wbudowane ustawienia",
  "User presets": "Moje ustawienia",
  "Save": "Zapisz",
  "Save as new…": "Zapisz jako nowy…",
  "Save preset": "Zapisz ustawienie",
  "Overwrite existing": "Nadpisz istniejące",
  "Rename": "Zmień nazwę",
  "Rename preset": "Zmień nazwę ustawienia",
  "Delete": "Usuń",
  "Preset name...": "Nazwa ustawienia...",
  "Cancel": "Anuluj",
  "Language & Overlays (F9 / F10)": "Język i nakładki (F9 / F10)",
  "Language": "Język",
  "Stats Overlay on Start (F9)": "Statystyki na starcie (F9)",
  "Stats Scale (F9)": "Rozmiar statystyk (F9)",
  "Menu Scale (F10)": "Rozmiar menu (F10)",
  "Menu Opacity (F10)": "Nieprzezroczystość menu (F10)",
  "Stats Opacity (F9)": "Nieprzezroczystość statystyk (F9)",
  "Stats Offset (X)": "Przesunięcie (X)",
  "Stats Offset (Y)": "Przesunięcie (Y)",
  "Memory": "Pamięć",
  "Streaming Budget": "Budżet strumieniowania",
  "VRAM Limit": "Limit VRAM",
  "Mini": "Mini",
  "Medium": "Średnia",
  "Full": "Pełna",
  "Off": "Wył.",
  "On": "Wł.",
  "Auto": "Auto",
  "Default": "Domyślne",
  "In-game": "Z gry",
  "Upscaling & Frame Generation": "Skalowanie i generowanie klatek",
  "Upscaler": "Skaler",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Lekki skaler czasowy dla słabszych PC i konsol przenośnych.",
  "Upscaler Mode": "Tryb skalowania",
  "DLSS Preset": "Profil DLSS",
  "Sharpener": "Wyostrzanie",
  "Sharpening": "Siła wyostrzania",
  "Texture crispness": "Ostrość tekstur",
  "Crisp": "Wyraźne",
  "Soft": "Miękkie",
  "Texture sharpness": "Ostrość tekstur",
  "0.0 (Max)": "0.0 (Maks.)",
  "Frame Generation": "Generowanie klatek",
  "Frame Generator": "Generator klatek",
  "Frame Warp Reach": "Zasięg Frame Warp",
  "Neural Rendering (DLSS 5)": "Renderowanie neuronowe (DLSS 5)",
  "Neural Rendering Resolution": "Rozdzielczość neuronowa",
  "Neural Rendering Passes": "Przebiegi neuronowe",
  "Neural Rendering Style": "Styl neuronowy",
  "Neural Rendering Strength": "Siła neuronowa",
  "Neural Rendering Detail": "Szczegóły neuronowe",
  "Local Tone": "Ton lokalny",
  "Skin Detail": "Detale skóry",
  "Auto Mask": "Automaska",
  "Neural Rendering Preset": "Profil neuronowy",
  "Ray Tracing & Quality": "Ray tracing i jakość",
  "Ray Tracing (RT Ultra)": "Ray tracing (RT Ultra)",
  "Experimental RT": "Eksperymentalny RT",
  "RR RT Blend": "Mieszanie RR RT",
  "Texture Detail": "Jakość tekstur",
  "View Distance": "Zasięg rysowania",
  "Crowd Density": "Gęstość pieszych",
  "Traffic Density": "Gęstość ruchu",
  "Anisotropic Filtering 16×": "Filtrowanie anizotropowe 16×",
  "Hair Tile Shadows": "Cienie włosów",
  "Shadow smoothing": "Wygładzanie cieni",
  "Empty streets hotkey (F4)": "Puste ulice (F4)",
  "Display & Frame Rate": "Ekran i klatkaż",
  "Resolution": "Rozdzielczość",
  "Match monitor": "Jak monitor",
  "Display Mode": "Tryb wyświetlania",
  "Monitor": "Monitor",
  "FPS Limit": "Limit FPS",
  "VSync": "VSync",
  "No Tearing": "Bez tearingu",
  "Smooth Frame Pacing": "Płynny frame pacing",
  "Background FPS": "FPS w tle",
  "Mouse": "Mysz",
  "1:1 Direct Mouse Aim": "Celowanie myszą 1:1",
  "Aim sensitivity": "Czułość celowania",
  "Invert Y-Axis": "Odwróć oś Y",
  "Menu & Map Mouse Cursor": "Kursor w menu i na mapie",
  "Mouse Wheel Weapon Switch": "Zmiana broni kółkiem",
  "Keyboard & Mouse": "Klawiatura i mysz",
  "Keyboard & Mouse Controls": "Sterowanie klawiaturą i myszą",
  "Mixed Input (Mouse + Pad)": "Tryb mieszany (mysz + pad)",
  "Button Prompts": "Ikony przycisków",
  "Extra PC Keys": "Dodatkowe klawisze PC",
  "Keyboard Vehicle Steering": "Sterowanie pojazdem klawiaturą",
  "Vehicle Camera Auto-Center": "Centrowanie kamery pojazdu",
  "Sprint Mode": "Tryb sprintu",
  "DualSense Adaptive Triggers": "Adaptacyjne spusty DualSense",
  "Trigger Vibration": "Wibracje spustów",
  "Trigger Resistance": "Opór spustów",
  "DualSense Haptics (USB)": "Haptyka DualSense (USB)",
  "Haptics Gain": "Siła haptyki",
  "DualSense Lightbar": "Pasek świetlny DualSense",
  "General": "Ogólne",
  "Game Language": "Język gry",
  "Skip Intro Movies": "Pomiń intra",
  "Skip start screen": "Pomiń ekran startowy",
  "Camera": "Kamera",
  "First-person view": "Widok z pierwszej osoby",
  "Owned Content": "Posiadana zawartość",
  "Ultimate Edition": "Edycja Ultimate",
  "Vice City Pack": "Pakiet Vice City",
  "Minimize Launcher on Launch": "Minimalizuj przy starcie",
  "Hide Shader Banner": "Ukryj baner shaderów",
  "Rendering": "Renderowanie",
  "DLSS INT8 Acceleration (RTX 20/30)": "Akceleracja DLSS INT8 (RTX 20/30)",
  "Resolution Scale": "Skala rozdzielczości",
  "Temporal Anti-Aliasing": "Antyaliasing czasowy",
  "Motion Blur": "Rozmycie ruchu",
  "Imposter quality": "Jakość imposterów",
  "Ray Reconstruction mode": "Tryb Ray Reconstruction",
  "Ray Reconstruction preset": "Preset Ray Reconstruction",
  "Reflection quality": "Jakość odbić",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "Pozycja HUD",
  "Centered": "Wyśrodkowany",
  "Screen edges": "Krawędzie ekranu",
  "HUD scale": "Skala HUD",
  "Exposure (EV)": "Ekspozycja (EV)",
  "HDR scene paper white (nit)": "Jasność sceny HDR (nit)",
  "HDR peak brightness": "Szczytowa jasność HDR",
  "Gamma": "Gamma",
  "Low": "Niska",
  "High": "Wysoka",
  "Motion Blur Scale": "Skala rozmycia ruchu",
  "Motion Blur Cap": "Limit rozmycia ruchu",
  "Sync Interval": "Interwał synchronizacji",
  "Performance & Pipeline": "Wydajność i pipeline",
  "Async Compute Queue": "Asynchroniczne obliczenia",
  "Auto Precompile Shaders": "Auto prekompilacja shaderów",
  "Pipeline Wait": "Oczekiwanie na pipeline",
  "CPU Cores": "Rdzenie CPU",
  "GPU Crash Details": "Szczegóły awarii GPU",
  "Memory & Cache": "Pamięć i pamięć podręczna",
  "Texture MIP Bias": "Przesunięcie MIP tekstur",
  "DirectStorage Cache Limit": "Limit cache DirectStorage",
  "Overrides": "Nadpisania",
  "Shader Replace": "Podmiana shaderów",
  "Default (off)": "Domyślne (wył.)",
  "Ultra Perf": "Ultra wyd.",
  "Fullscreen": "Pełny ekran",
  "Borderless": "Bez ramek",
  "Windowed": "Okno",
  "Primary": "Główny",
  "Uncapped": "Bez limitu",
  "1 level down": "-1 poziom",
  "2 levels down": "-2 poziomy",
  "Natural": "Naturalny",
  "Standard": "Standardowy",
  "Cinematic": "Kinowy",
  "Raw": "Surowy",
  "Stripped": "Uproszczone",
  "Pairs": "Pary",
  "Cap": "Limit",
  "Weak": "Słabe",
  "Strong (PS5)": "Mocne (PS5)",
  "Vibration": "Wibracje",
  "Same as Windows": "Jak w Windows",
  "Russian": "Rosyjski",
  "Skip Startup & Intro": "Pomiń intro",
  "4K Intro Only": "Tylko intro 4K",
  "Skip All": "Pomiń wszystko",
  "Tap A": "Naciśnij A",
  "Hold A": "Przytrzymaj A",
  "Stick Click": "Klik drążka",
  "Hold": "Przytrzymaj",
  "Auto · INT8 Precision": "Auto · Precyzja INT8",
  "Auto · Performance": "Auto · Wydajność",
  "Auto (1/1)": "Auto (1/1)",
  "Rendered": "Wyrenderowane",
  "Fast": "Szybki",
  "Free": "Swobodny",
  "Cull First": "Cull First",
  "Fast Heap Tables": "Szybkie tabele sterty",
  "Copy Batch": "Kopiowanie wsadowe",
  "View Mirror": "Lustro widoków",
  "List Reuse": "Ponowne użycie list",
  "Release Held": "Zwalniaj wstrzymane",
  "Max": "Maks",
  "Stop": "Zatrzymaj",
  "Game": "Gra",
  "Change": "Zmień",
  "Experimental": "Eksperymentalne",
  "TAAU / Off": "TAAU / Wył.",
  "Stock": "Standard",
  "Tiled Shadows": "Cienie kafelkowe",
  "All": "Wszystko",
  "Depth of Field": "Głębia ostrości",
  "Vignette": "Winieta",
  "Dark screen edges": "Ciemne krawędzie ekranu",
  "Heat haze": "Drganie powietrza",
  "Colour filter": "Filtr kolorów",
  "Color temperature": "Temperatura barwowa",
  "Aim Vignette": "Winieta celowania",
  "Monitor 1": "Monitor 1",
  "Monitor 2": "Monitor 2",
  "Auto HDR": "Auto HDR",
  "HDR Paper White (nit)": "Jasność UI HDR (nit)",
  "HDR Tonemap": "Mapowanie tonów HDR",
  "HDR Peak Brightness": "Szczytowa jasność HDR",
  "Display Peak": "Szczyt ekranu",
  "Keyboard": "Klawiatura",
  "Card Budget": "Budżet GPU",
  "Texture Cache (kept_textures)": "Pamięć tekstur (kept_textures)",
  "VRAM Priority": "Priorytet VRAM",
  "Half-res UI (ui_half)": "UI w połowie rozdz. (ui_half)",
  "Compiler Threads": "Wątki kompilatora",
  "+ Add folder": "+ Dodaj folder",
  "Check Logs for mods that failed to load.": "Sprawdź w sekcji „Dzienniki”, które mody nie zostały załadowane.",
  "Everything is ready": "Wszystko gotowe do gry",
  "Choose folder": "Wybierz folder",
  "High external VRAM usage": "Wysokie zużycie pamięci VRAM",
  "GB": "GB",
  "GB VRAM": "GB VRAM",
  "GB VRAM we recommend": "GB VRAM zalecane:",
  "Ready": "Gotowe",
  "Graphics": "Grafika",
  "For": "Dla",
  "Add a mod": "Dodaj mod",
  "Add file...": "Dodaj plik...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Dodawaj tylko zaufane mody. Skopiuj pliki .dll lub .asi bezpośrednio do folderu modów.",
  "Extra mods folder": "Dodatkowy folder modów",
  "Available version": "Dostępna aktualizacja:",
  "Update available": "Dostępna aktualizacja",
  "New version available": "Dostępna nowa wersja",
  "Logs": "Dzienniki",
  "Close": "Zamknij",
  "Changes apply the next time you play.": "Zmiany zaczną obowiązywać przy następnym uruchomieniu gry.",
  "Import from another install": "Importuj z innej instalacji",
  "Jump to latest": "Do najnowszych",
  "Runtimes": "Komponenty",
  "Mods are off": "Mody wyłączone",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Dodaj foldery z istniejącymi plikami DLL — zgodne pliki (SHA-256) zostaną podpięte automatycznie.",
  "Key & mouse bindings": "Przypisania klawiszy i myszy",
  "Native mods": "Mody natywne",
  "No native mods found.": "Nie znaleziono natywnych modów.",
  "Not prepared": "Nieprzygotowane",
  "Failed to load": "Nie udało się załadować",
  "Check failed": "Błąd sprawdzania",
  "Optional. Mods here load first.": "Opcjonalne. Mody z tego folderu są ładowane jako pierwsze.",
  "Missing": "Brak:",
  "RAM": "RAM",
  "OS": "System",
  "Browse": "Przeglądaj",
  "Tachyon updates": "Aktualizacje Tachyon",
  "Open shader cache folder": "Otwórz folder pamięci shaderów",
  "Open mods folder": "Otwórz folder modów",
  "Update failed": "Błąd aktualizacji",
  "Install error": "Błąd instalacji",
  "Game folder": "Folder gry",
  "Shader cache folder": "Folder pamięci shaderów",
  "Local component folders": "Lokalne foldery komponentów",
  "Recheck all": "Sprawdź wszystko ponownie",
  "Preparing…": "Przygotowywanie…",
  "Show": "Pokaż",
  "Latest save:": "Ostatni zapis:",
  "Threads": "Wątki",
  "Preparing shaders in advance reduces stutter in new areas.": "Wstępne przygotowanie shaderów zmniejsza zacięcia w nowych miejscach.",
  "Apply": "Zastosuj",
  "Apply recommended": "Zastosuj zalecany",
  "Checked": "Sprawdzono",
  "Verified": "Sprawdzono",
  "Check": "Sprawdź",
  "Check for updates": "Sprawdź aktualizacje",
  "Checking for updates…": "Sprawdzanie aktualizacji…",
  "Checking…": "Sprawdzanie…",
  "VRAM preset check": "Dopasowanie do VRAM",
  "Update repository is not configured yet (update_repo in launcher.ini).": "Repozytorium aktualizacji nie jest jeszcze skonfigurowane.",
  "Minimize": "Minimalizuj",
  "Custom bindings.ini (optional)": "Własny plik bindings.ini (opcjonalnie)",
  "Download": "Pobierz",
  "Save slots:": "Miejsca zapisu:",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Najpierw zostanie utworzona kopia zapasowa. Wybierz inny folder.",
  "Create backup": "Utwórz kopię",
  "Status": "Stan",
  "Saves & data": "Zapisy i dane",
  "Current version": "Bieżąca wersja",
  "Setup needed": "Wymagana konfiguracja",
  "Set update_repo = owner/repo in launcher.ini": "Ustaw update_repo = owner/repo w launcher.ini",
  "Up to date": "Wersja aktualna",
  "CPU": "CPU",
  "What's new in": "Nowości w",
  "Shaders": "Shadery",
  "Tachyon Core": "Rdzeń Tachyon",
  "good for": "odpowiedni dla",
  "current": "obecna",
  "set update_repo in launcher.ini for GitHub": "ustaw update_repo w launcher.ini"
 },
 "pt-BR": {
  "Volumetrics quality": "Qualidade dos efeitos volumétricos",
  "Upscaling": "Upscaling",
  "Frame Generation & Latency": "Geração de quadros e latência",
  "Shadows": "Sombras",
  "Detail": "Detalhes",
  "Effects": "Efeitos",
  "Ray Tracing": "Ray Tracing",
  "Gamepad (DualSense)": "Controle (DualSense)",
  "Shadows & Ray Tracing": "Sombras e Ray Tracing",
  "Lighting & Fog": "Iluminação e neblina",
  "Water & Reflections": "Água e reflexos",
  "Textures & Distance": "Texturas e distância",
  "World, Vehicles & People": "Mundo, veículos e pedestres",
  "Installed version": "Versão instalada",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "O Tachyon verificará o arquivo baixado com SHA-256 antes de instalar.",
  "Your settings, saves, and shader cache will remain intact.": "Suas configurações, saves e cache de shaders serão mantidos.",
  "Update and restart": "Atualizar e reiniciar",
  "Translating shaders…": "Traduzindo shaders…",
  "Compiling shaders…": "Compilando shaders…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "Heap shaders NVIDIA",
  "Sun shadow quality": "Qualidade de sombra do sol",
  "Local shadow quality": "Qualidade de sombra local",
  "Ray-traced sun shadows": "Sombras do sol por ray tracing",
  "Ray-traced local shadows": "Sombras locais por ray tracing",
  "Ray-traced distant lights": "Sombras de luzes distantes RT",
  "Ray-traced moving shadows": "Sombras móveis por RT",
  "Ray-tracing structure quality": "Qualidade de estruturas RT",
  "Sun screen-space shadows": "Sombras do sol em tela",
  "Height-map shadow quality": "Qualidade sombra do relevo",
  "See-through shadow quality": "Qualidade sombras translúcidas",
  "Tinted see-through shadows": "Sombras translúcidas coloridas",
  "Grass shadows": "Sombras da grama",
  "Long shadows": "Sombras longas",
  "Particle shadows": "Sombras de partículas",
  "Soft shadows": "Sombras suaves",
  "Global illumination quality": "Qualidade da iluminação global",
  "Lighting quality": "Qualidade da iluminação",
  "Volumetric lighting quality": "Qualidade de luz volumétrica",
  "Volumetric full resolution": "Volumetria em resolução total",
  "Light through thin surfaces": "Luz em superfícies finas",
  "Subsurface scattering": "Espalhamento subsuperficial",
  "Lens flare resolution shift": "Resol. de reflexos de lente",
  "Time-of-day quality": "Qualidade do ciclo de horário",
  "Water quality": "Qualidade da água",
  "Mirror quality": "Qualidade de espelhos",
  "Water lighting quality": "Qualidade de iluminação da água",
  "Water reflection width": "Largura do reflexo da água",
  "Water reflection height": "Altura do reflexo da água",
  "Water screen-space reflection": "Reflexo da água em tela",
  "Water simulation quality": "Qualidade da simulação da água",
  "Water wave simulation": "Simulação de ondas da água",
  "Water tessellation": "Tesselação da água",
  "Screen-space samples": "Amostras em espaço de tela",
  "Grass detail distance": "Distância de detalhe da grama",
  "Object detail distance": "Distância de visão",
  "Texture distance, all": "Distância de textura, todas",
  "Texture distance, high mat.": "Distância de textura, mat. alta",
  "Texture distance, medium mat.": "Dist. de textura, mat. média",
  "Texture distance, low mat.": "Dist. de textura, mat. baixa",
  "Texture distance, buildings": "Distância de textura, edifícios",
  "Texture distance, objects": "Distância de textura, objetos",
  "Texture distance, HD models": "Dist. de textura, modelos HD",
  "Texture distance, lone HD": "Dist. de textura, HD sem pai",
  "Texture distance, distant": "Distância de textura, distantes",
  "Texture distance, far 1": "Dist. de textura, distante 1",
  "Texture distance, far 2": "Dist. de textura, distante 2",
  "Texture distance, far 3": "Dist. de textura, distante 3",
  "Texture distance, far 4": "Dist. de textura, distante 4",
  "Texture streaming quality": "Streaming de texturas",
  "Texture upgrades a frame": "Atualiz. de textura/quadro",
  "Texture level bias": "Viés de nível de textura",
  "Decoration texture shift": "Redução textura decorativa",
  "Small object cull size": "Descarte de objetos pequenos",
  "Sharpening strength (adv.)": "Intensidade de nitidez (av.)",
  "Particle quality": "Qualidade de partículas",
  "Tree quality": "Qualidade de árvores",
  "High-detail vehicles": "Veículos em alta definição",
  "Vehicle detail bias": "Viés de detalhe de veículos",
  "Vehicle texture limit": "Limite de textura de veículos",
  "Damage models": "Modelos de dano",
  "People texture limit": "Limite de textura de pedestres",
  "People props texture limit": "Limite textura props pedestres",
  "Weapon texture limit": "Limite de textura de armas",
  "Hair memory budget": "Orçamento de memória de cabelo",
  "Hair simulation quality": "Qualidade de cabelo simulado",
  "Fur display quality": "Qualidade de pelagem",
  "Tree tessellation": "Tesselação de árvores",
  "Tessellation": "Tesselação",
  "Parallax occlusion quality": "Qualidade oclusão paralaxe",
  "Decal quality": "Qualidade de decalques",
  "Deep surface quality": "Qualidade superfície profunda",
  "Map multisampling": "Multiamostragem do mapa",
  "Variable-rate shading": "Sombreamento de taxa variável",
  "Transfer queues": "Filas de transferência",
  "Desired frame rate": "Taxa de quadros desejada",
  "Graphics quality preset": "Predefinição gráfica",
  "Stats Horizontal Offset (F9)": "Deslocamento horizontal das estatísticas (F9)",
  "Stats Vertical Offset (F9)": "Deslocamento vertical das estatísticas (F9)",
  "Max FPS": "FPS máx.",
  "Performance": "Desempenho",
  "Balanced": "Equilibrado",
  "Launcher": "Inicializador",
  "Statistics (F9)": "Estatísticas (F9)",
  "Menu (F10)": "Menu (F10)",
  "Peak Brightness (nit)": "Brilho de pico (nit)",
  "Picture Brightness (nit)": "Brilho da imagem (nit)",
  "Interface Brightness (nit)": "Brilho da interface (nit)",
  "Quality": "Qualidade",
  "Custom": "Personalizado",
  "Custom (unsaved)": "Personalizado (não salvo)",
  "Console profile": "Perfil do console",
  "Built-in presets": "Predefinições integradas",
  "User presets": "Minhas predefinições",
  "Save": "Salvar",
  "Save as new…": "Salvar como novo…",
  "Save preset": "Salvar predefinição",
  "Overwrite existing": "Substituir existente",
  "Rename": "Renomear",
  "Rename preset": "Renomear predefinição",
  "Delete": "Excluir",
  "Preset name...": "Nome da predefinição...",
  "Cancel": "Cancelar",
  "Language & Overlays (F9 / F10)": "Idioma e sobreposições (F9 / F10)",
  "Language": "Idioma",
  "Stats Overlay on Start (F9)": "Estatísticas ao iniciar (F9)",
  "Stats Scale (F9)": "Tamanho das estatísticas (F9)",
  "Menu Scale (F10)": "Tamanho do menu (F10)",
  "Menu Opacity (F10)": "Opacidade do menu (F10)",
  "Stats Opacity (F9)": "Opacidade das estatísticas (F9)",
  "Stats Offset (X)": "Deslocamento (X)",
  "Stats Offset (Y)": "Deslocamento (Y)",
  "Memory": "Memória",
  "Streaming Budget": "Orçamento de streaming",
  "VRAM Limit": "Limite de VRAM",
  "Mini": "Mini",
  "Medium": "Média",
  "Full": "Completa",
  "Off": "Desligado",
  "On": "Ligado",
  "Auto": "Auto",
  "Default": "Padrão",
  "In-game": "Do jogo",
  "Upscaling & Frame Generation": "Upscaling e geração de quadros",
  "Upscaler": "Upscaler",
  "Upscaler Mode": "Modo de upscaling",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Upscaler temporal leve para PCs básicos e portáteis.",
  "DLSS Preset": "Predefinição DLSS",
  "Sharpener": "Nitidez",
  "Sharpening": "Força da nitidez",
  "Texture crispness": "Nitidez das texturas",
  "Crisp": "Nítidas",
  "Soft": "Suaves",
  "Texture sharpness": "Nitidez das texturas",
  "0.0 (Max)": "0.0 (Máx)",
  "Frame Generation": "Geração de quadros",
  "Frame Generator": "Gerador de quadros",
  "Frame Warp Reach": "Alcance Frame Warp",
  "Neural Rendering (DLSS 5)": "Renderização neural (DLSS 5)",
  "Neural Rendering Resolution": "Resolução neural",
  "Neural Rendering Passes": "Passagens neurais",
  "Neural Rendering Style": "Estilo neural",
  "Neural Rendering Strength": "Força neural",
  "Neural Rendering Detail": "Detalhe neural",
  "Local Tone": "Tom local",
  "Skin Detail": "Detalhe da pele",
  "Auto Mask": "Máscara automática",
  "Neural Rendering Preset": "Predefinição neural",
  "Ray Tracing & Quality": "Ray tracing e qualidade",
  "Ray Tracing (RT Ultra)": "Ray tracing (RT Ultra)",
  "Experimental RT": "RT experimental",
  "RR RT Blend": "Mistura RR RT",
  "Texture Detail": "Qualidade das texturas",
  "View Distance": "Distância de visão",
  "Crowd Density": "Densidade de pedestres",
  "Traffic Density": "Densidade de tráfego",
  "Anisotropic Filtering 16×": "Filtragem anisotrópica 16×",
  "Hair Tile Shadows": "Sombras do cabelo",
  "Shadow smoothing": "Suavização de sombras",
  "Empty streets hotkey (F4)": "Ruas vazias (F4)",
  "Display & Frame Rate": "Tela e taxa de quadros",
  "Resolution": "Resolução",
  "Match monitor": "Igual ao monitor",
  "Display Mode": "Modo de exibição",
  "Monitor": "Monitor",
  "FPS Limit": "Limite de FPS",
  "VSync": "VSync",
  "No Tearing": "Sem tearing",
  "Smooth Frame Pacing": "Frame pacing suave",
  "Background FPS": "FPS em segundo plano",
  "Mouse": "Mouse",
  "1:1 Direct Mouse Aim": "Mira direta 1:1",
  "Aim sensitivity": "Sensibilidade de mira",
  "Invert Y-Axis": "Inverter eixo Y",
  "Menu & Map Mouse Cursor": "Cursor em menus e mapa",
  "Mouse Wheel Weapon Switch": "Trocar arma na roda",
  "Keyboard & Mouse": "Teclado e mouse",
  "Keyboard & Mouse Controls": "Controles teclado e mouse",
  "Mixed Input (Mouse + Pad)": "Entrada mista (mouse + controle)",
  "Button Prompts": "Ícones dos botões",
  "Extra PC Keys": "Teclas extras de PC",
  "Keyboard Vehicle Steering": "Dirigir pelo teclado",
  "Vehicle Camera Auto-Center": "Centralizar câmera do veículo",
  "Sprint Mode": "Modo de corrida",
  "DualSense Adaptive Triggers": "Gatilhos adaptáveis DualSense",
  "Trigger Vibration": "Vibração dos gatilhos",
  "Trigger Resistance": "Resistência dos gatilhos",
  "DualSense Haptics (USB)": "Resposta tátil DualSense (USB)",
  "Haptics Gain": "Intensidade tátil",
  "DualSense Lightbar": "Barra de luz DualSense",
  "General": "Geral",
  "Game Language": "Idioma do jogo",
  "Skip Intro Movies": "Pular intros",
  "Skip start screen": "Pular tela inicial",
  "Camera": "Câmera",
  "First-person view": "Visão em primeira pessoa",
  "Owned Content": "Conteúdo adquirido",
  "Ultimate Edition": "Edição Ultimate",
  "Vice City Pack": "Pacote Vice City",
  "Minimize Launcher on Launch": "Minimizar ao iniciar",
  "Hide Shader Banner": "Ocultar aviso de shaders",
  "Rendering": "Renderização",
  "DLSS INT8 Acceleration (RTX 20/30)": "Aceleração DLSS INT8 (RTX 20/30)",
  "Resolution Scale": "Escala de resolução",
  "Temporal Anti-Aliasing": "Antialiasing temporal",
  "Motion Blur": "Desfoque de movimento",
  "Imposter quality": "Qualidade de impostores",
  "Ray Reconstruction mode": "Modo Ray Reconstruction",
  "Ray Reconstruction preset": "Predefinição Ray Reconstruction",
  "Reflection quality": "Qualidade dos reflexos",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "Posição do HUD",
  "Centered": "Centralizado",
  "Screen edges": "Bordas da tela",
  "HUD scale": "Escala do HUD",
  "Exposure (EV)": "Exposição (EV)",
  "HDR scene paper white (nit)": "Brilho da cena HDR (nit)",
  "HDR peak brightness": "Brilho máximo HDR",
  "Gamma": "Gama",
  "Low": "Baixo",
  "High": "Alto",
  "Motion Blur Scale": "Escala do desfoque",
  "Motion Blur Cap": "Limite do desfoque",
  "Sync Interval": "Intervalo de sincronização",
  "Performance & Pipeline": "Desempenho e pipeline",
  "Async Compute Queue": "Fila de computação assíncrona",
  "Auto Precompile Shaders": "Pré-compilar shaders auto",
  "Pipeline Wait": "Espera de pipelines",
  "CPU Cores": "Núcleos da CPU",
  "GPU Crash Details": "Detalhes de falhas da GPU",
  "Memory & Cache": "Memória e cache",
  "Texture MIP Bias": "Viés MIP das texturas",
  "DirectStorage Cache Limit": "Limite cache DirectStorage",
  "Overrides": "Substituições",
  "Shader Replace": "Substituição de shaders",
  "Default (off)": "Padrão (desligado)",
  "Ultra Perf": "Ultra desemp.",
  "Fullscreen": "Tela cheia",
  "Borderless": "Sem bordas",
  "Windowed": "Janela",
  "Primary": "Principal",
  "Uncapped": "Sem limite",
  "1 level down": "-1 nível",
  "2 levels down": "-2 níveis",
  "Natural": "Natural",
  "Standard": "Padrão",
  "Cinematic": "Cinematográfico",
  "Raw": "Original",
  "Stripped": "Simplificados",
  "Pairs": "Pares",
  "Cap": "Limite",
  "Weak": "Fraco",
  "Strong (PS5)": "Forte (PS5)",
  "Vibration": "Vibração",
  "Same as Windows": "Como no Windows",
  "Russian": "Russo",
  "Skip Startup & Intro": "Pular intro",
  "4K Intro Only": "Só intro 4K",
  "Skip All": "Pular tudo",
  "Tap A": "Tocar A",
  "Hold A": "Segurar A",
  "Stick Click": "Clique analógico",
  "Hold": "Segurar",
  "Auto · INT8 Precision": "Auto · Precisão INT8",
  "Auto · Performance": "Auto · Desempenho",
  "Auto (1/1)": "Auto (1/1)",
  "Rendered": "Renderizados",
  "Fast": "Rápido",
  "Free": "Livre",
  "Cull First": "Cull First",
  "Fast Heap Tables": "Tabelas heap rápidas",
  "Copy Batch": "Cópia em lote",
  "View Mirror": "Espelho de vistas",
  "List Reuse": "Reutilizar listas",
  "Release Held": "Liberar retidos",
  "Max": "Máx",
  "Stop": "Parar",
  "Game": "Jogo",
  "Change": "Alterar",
  "Experimental": "Experimental",
  "TAAU / Off": "TAAU / Desligado",
  "Stock": "Padrão",
  "Tiled Shadows": "Sombras em blocos",
  "All": "Tudo",
  "Depth of Field": "Profundidade de campo",
  "Vignette": "Vinheta",
  "Dark screen edges": "Bordas escuras",
  "Heat haze": "Ondulação de calor",
  "Colour filter": "Filtro de cor",
  "Color temperature": "Temperatura de cor",
  "Aim Vignette": "Vinheta ao mirar",
  "Monitor 1": "Monitor 1",
  "Monitor 2": "Monitor 2",
  "Auto HDR": "HDR automático",
  "HDR Paper White (nit)": "Brilho UI HDR (nit)",
  "HDR Tonemap": "Mapeamento de tons HDR",
  "HDR Peak Brightness": "Brilho máximo HDR",
  "Display Peak": "Pico da tela",
  "Keyboard": "Teclado",
  "Card Budget": "Orçamento da GPU",
  "Texture Cache (kept_textures)": "Cache de texturas (kept_textures)",
  "VRAM Priority": "Prioridade de VRAM",
  "Half-res UI (ui_half)": "UI meia resolução (ui_half)",
  "Compiler Threads": "Threads do compilador",
  "+ Add folder": "+ Adicionar pasta",
  "Check Logs for mods that failed to load.": "Verifique em «Registros» quais mods não foram carregados.",
  "Everything is ready": "Tudo pronto para jogar",
  "Choose folder": "Escolher pasta",
  "High external VRAM usage": "Alto uso de VRAM",
  "GB": "GB",
  "GB VRAM": "GB VRAM",
  "GB VRAM we recommend": "GB VRAM recomendado:",
  "Ready": "Pronto",
  "Graphics": "Gráficos",
  "For": "Para",
  "Add a mod": "Adicionar mod",
  "Add file...": "Adicionar arquivo...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Adicione apenas mods confiáveis. Copie arquivos .dll ou .asi diretamente para a pasta de mods.",
  "Extra mods folder": "Pasta extra de mods",
  "Available version": "Atualização disponível:",
  "Update available": "Atualização disponível",
  "New version available": "Nova versão disponível",
  "Logs": "Registros",
  "Close": "Fechar",
  "Changes apply the next time you play.": "As alterações terão efeito na próxima vez que o jogo iniciar.",
  "Import from another install": "Importar de outra instalação",
  "Jump to latest": "Ir para o final",
  "Runtimes": "Componentes",
  "Mods are off": "Mods desativados",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Adicione pastas com DLLs existentes — correspondências SHA-256 serão vinculadas automaticamente.",
  "Key & mouse bindings": "Teclas e mouse",
  "Native mods": "Mods nativos",
  "No native mods found.": "Nenhum mod nativo encontrado.",
  "Not prepared": "Não preparado",
  "Failed to load": "Falha ao carregar",
  "Check failed": "Falha ao verificar",
  "Optional. Mods here load first.": "Opcional. Mods desta pasta são carregados primeiro.",
  "Missing": "Faltando:",
  "RAM": "RAM",
  "OS": "SO",
  "Browse": "Procurar",
  "Tachyon updates": "Atualizações do Tachyon",
  "Open shader cache folder": "Abrir pasta do cache",
  "Open mods folder": "Abrir pasta de mods",
  "Update failed": "Erro de atualização",
  "Install error": "Erro de instalação",
  "Game folder": "Pasta do jogo",
  "Shader cache folder": "Pasta do cache de shaders",
  "Local component folders": "Pastas locais de componentes",
  "Recheck all": "Verificar tudo novamente",
  "Preparing…": "Preparando…",
  "Show": "Mostrar",
  "Latest save:": "Último save:",
  "Threads": "Threads",
  "Preparing shaders in advance reduces stutter in new areas.": "Preparar shaders com antecedência reduz travamentos em novas áreas.",
  "Apply": "Aplicar",
  "Apply recommended": "Aplicar recomendado",
  "Checked": "Verificado",
  "Verified": "Verificado",
  "Check": "Verificar",
  "Check for updates": "Verificar atualizações",
  "Checking for updates…": "Verificando atualizações…",
  "Checking…": "Verificando…",
  "VRAM preset check": "Verificação de VRAM",
  "Update repository is not configured yet (update_repo in launcher.ini).": "Repositório de atualizações ainda não configurado.",
  "Minimize": "Minimizar",
  "Custom bindings.ini (optional)": "bindings.ini personalizado (opcional)",
  "Download": "Baixar",
  "Save slots:": "Slots de save:",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Um backup será criado primeiro. Escolha outra pasta para buscar.",
  "Create backup": "Criar backup",
  "Status": "Status",
  "Saves & data": "Saves e dados",
  "Current version": "Versão atual",
  "Setup needed": "Configuração necessária",
  "Set update_repo = owner/repo in launcher.ini": "Defina update_repo = owner/repo em launcher.ini",
  "Up to date": "Atualizado",
  "CPU": "CPU",
  "What's new in": "Novidades em",
  "Shaders": "Shaders",
  "Tachyon Core": "Núcleo Tachyon",
  "good for": "ideal para",
  "current": "atual",
  "set update_repo in launcher.ini for GitHub": "defina update_repo em launcher.ini"
 },
 "tr": {
  "Volumetrics quality": "Hacimsel efekt kalitesi",
  "Upscaling": "Ölçekleme",
  "Frame Generation & Latency": "Kare oluşturma ve gecikme",
  "Shadows": "Gölgeler",
  "Detail": "Ayrıntı",
  "Effects": "Efektler",
  "Ray Tracing": "Işın izleme",
  "Gamepad (DualSense)": "Oyun kumandası (DualSense)",
  "Shadows & Ray Tracing": "Gölgeler ve ışın izleme",
  "Lighting & Fog": "Aydınlatma ve sis",
  "Water & Reflections": "Su ve yansımalar",
  "Textures & Distance": "Dokular ve mesafe",
  "World, Vehicles & People": "Dünya, araçlar ve yayalar",
  "Installed version": "Yüklü sürüm",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon kurulumdan önce indirilen dosyayı SHA-256 ile doğrulayacaktır.",
  "Your settings, saves, and shader cache will remain intact.": "Ayarlarınız, kayıtlarınız ve gölgelendirici önbelleğiniz korunacaktır.",
  "Update and restart": "Güncelle ve yeniden başlat",
  "Translating shaders…": "Gölgelendiriciler çevriliyor…",
  "Compiling shaders…": "Gölgelendiriciler derleniyor…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "NVIDIA Gölgelendirici Yığını",
  "Sun shadow quality": "Güneş gölge kalitesi",
  "Local shadow quality": "Yerel gölge kalitesi",
  "Ray-traced sun shadows": "RT güneş gölgeleri",
  "Ray-traced local shadows": "RT yerel gölgeler",
  "Ray-traced distant lights": "RT uzak ışıklar",
  "Ray-traced moving shadows": "RT dinamik gölgeler",
  "Ray-tracing structure quality": "Işın izleme yapısı",
  "Sun screen-space shadows": "Güneş ekran gölgeleri",
  "Height-map shadow quality": "Yükseklik gölgeleri",
  "See-through shadow quality": "Saydam gölge kalitesi",
  "Tinted see-through shadows": "Renkli alfa gölgeler",
  "Grass shadows": "Çimen gölgeleri",
  "Long shadows": "Uzun gölgeler",
  "Particle shadows": "Parçacık gölgeleri",
  "Soft shadows": "Yumuşak gölgeler",
  "Global illumination quality": "Küresel aydınlatma",
  "Lighting quality": "Aydınlatma kalitesi",
  "Volumetric lighting quality": "Hacimsel aydınlatma",
  "Volumetric full resolution": "Hacimsel tam çöz.",
  "Light through thin surfaces": "İnce yüzey ışığı",
  "Subsurface scattering": "Yüzey altı saçılım",
  "Lens flare resolution shift": "Mercek parlaması çöz.",
  "Time-of-day quality": "Günün saati kalitesi",
  "Water quality": "Su kalitesi",
  "Mirror quality": "Ayna kalitesi",
  "Water lighting quality": "Su aydınlatması",
  "Water reflection width": "Su yansıma genişliği",
  "Water reflection height": "Su yansıma yüksekliği",
  "Water screen-space reflection": "Su SSR",
  "Water simulation quality": "Su simülasyonu",
  "Water wave simulation": "Dalga simülasyonu",
  "Water tessellation": "Su mozaiklemesi",
  "Screen-space samples": "SSRO örnekleri",
  "Grass detail distance": "Çimen ayrıntı mesafesi",
  "Object detail distance": "Çizim Mesafesi",
  "Texture distance, all": "Doku mesafesi, tümü",
  "Texture distance, high mat.": "Doku mes., yük. malz.",
  "Texture distance, medium mat.": "Doku mes., ort. malz.",
  "Texture distance, low mat.": "Doku mes., düş. malz.",
  "Texture distance, buildings": "Doku mesafesi, bina",
  "Texture distance, objects": "Doku mesafesi, nesne",
  "Texture distance, HD models": "Doku mesafesi, HD",
  "Texture distance, lone HD": "Doku mes., tekil HD",
  "Texture distance, distant": "Doku mesafesi, uzak",
  "Texture distance, far 1": "Doku mes., uzak 1",
  "Texture distance, far 2": "Doku mes., uzak 2",
  "Texture distance, far 3": "Doku mes., uzak 3",
  "Texture distance, far 4": "Doku mes., uzak 4",
  "Texture streaming quality": "Doku akış kalitesi",
  "Texture upgrades a frame": "Kare başı doku yüks.",
  "Texture level bias": "Doku mip sapması",
  "Decoration texture shift": "Dekor doku ölçeği",
  "Small object cull size": "Küçük nesne eleme",
  "Sharpening strength (adv.)": "Keskinleştirme (gel.)",
  "Particle quality": "Parçacık kalitesi",
  "Tree quality": "Ağaç kalitesi",
  "High-detail vehicles": "HD araç sayısı",
  "Vehicle detail bias": "Araç LOD sapması",
  "Vehicle texture limit": "Araç doku sınırı",
  "Damage models": "Hasar modelleri",
  "People texture limit": "Karakter doku sınırı",
  "People props texture limit": "Aksesuar doku sınırı",
  "Weapon texture limit": "Silah doku sınırı",
  "Hair memory budget": "Saç bellek bütçesi",
  "Hair simulation quality": "Saç simülasyonu",
  "Fur display quality": "Kürk kalitesi",
  "Tree tessellation": "Ağaç mozaiklemesi",
  "Tessellation": "Mozaikleme",
  "Parallax occlusion quality": "POM kalitesi",
  "Decal quality": "Çıkartma kalitesi",
  "Deep surface quality": "Derin yüzey kalitesi",
  "Map multisampling": "Harita MSAA",
  "Variable-rate shading": "Variable-Rate Shading",
  "Transfer queues": "Aktarım kuyrukları",
  "Desired frame rate": "Hedef kare hızı",
  "Graphics quality preset": "Grafik ön ayarı",
  "Stats Horizontal Offset (F9)": "İstatistik yatay kaydırma (F9)",
  "Stats Vertical Offset (F9)": "İstatistik dikey kaydırma (F9)",
  "Max FPS": "Maks. FPS",
  "Performance": "Performans",
  "Balanced": "Dengeli",
  "Quality": "Kalite",
  "Launcher": "Başlatıcı",
  "Statistics (F9)": "İstatistikler (F9)",
  "Menu (F10)": "Menü (F10)",
  "Peak Brightness (nit)": "Tepe parlaklığı (nit)",
  "Picture Brightness (nit)": "Görüntü parlaklığı (nit)",
  "Interface Brightness (nit)": "Arayüz parlaklığı (nit)",
  "Custom": "Özel",
  "Custom (unsaved)": "Özel (kaydedilmedi)",
  "Console profile": "Konsol Profili",
  "Built-in presets": "Yerleşik ön ayarlar",
  "User presets": "Ön ayarlarım",
  "Save": "Kaydet",
  "Save as new…": "Yeni olarak kaydet…",
  "Save preset": "Ön ayarı kaydet",
  "Overwrite existing": "Mevcut olanın üzerine yaz",
  "Rename": "Yeniden adlandır",
  "Rename preset": "Ön ayarı yeniden adlandır",
  "Delete": "Sil",
  "Preset name...": "Ön ayar adı...",
  "Cancel": "İptal",
  "Language & Overlays (F9 / F10)": "Dil ve Katmanlar (F9 / F10)",
  "Language": "Dil",
  "Stats Overlay on Start (F9)": "Başlangıçta İstatistikler (F9)",
  "Stats Scale (F9)": "İstatistik Boyutu (F9)",
  "Menu Scale (F10)": "Menü Boyutu (F10)",
  "Menu Opacity (F10)": "Menü Opaklığı (F10)",
  "Stats Opacity (F9)": "İstatistik Opaklığı (F9)",
  "Stats Offset (X)": "İstatistik Konumu (X)",
  "Stats Offset (Y)": "İstatistik Konumu (Y)",
  "Memory": "Bellek",
  "Streaming Budget": "Akış Bütçesi",
  "VRAM Limit": "VRAM Limiti",
  "Mini": "Mini",
  "Medium": "Orta",
  "Full": "Tam",
  "Off": "Kapalı",
  "On": "Açık",
  "Auto": "Oto",
  "Default": "Varsayılan",
  "In-game": "Oyundan",
  "Upscaling & Frame Generation": "Ölçekleme ve Kare Oluşturma",
  "Upscaler": "Ölçekleyici",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "Düşük sistemli ve el tipi PC'ler için hafif zamansal ölçekleyici.",
  "Upscaler Mode": "Ölçekleme Modu",
  "DLSS Preset": "DLSS Ön Ayarı",
  "Sharpener": "Keskinleştirme",
  "Sharpening": "Keskinlik Gücü",
  "Texture crispness": "Doku netliği",
  "Crisp": "Net",
  "Soft": "Yumuşak",
  "Texture sharpness": "Doku Keskinliği",
  "0.0 (Max)": "0.0 (Maks)",
  "Frame Generation": "Kare Oluşturma",
  "Frame Generator": "Kare Üretici",
  "Frame Warp Reach": "Frame Warp Açısı",
  "Neural Rendering (DLSS 5)": "Nöral İşleme (DLSS 5)",
  "Neural Rendering Resolution": "Nöral Çözünürlük",
  "Neural Rendering Passes": "Nöral Geçişler",
  "Neural Rendering Style": "Nöral Stil",
  "Neural Rendering Strength": "Nöral Güç",
  "Neural Rendering Detail": "Nöral Detay",
  "Local Tone": "Yerel Ton",
  "Skin Detail": "Cilt Detayı",
  "Auto Mask": "Otomatik Maske",
  "Neural Rendering Preset": "Nöral Ön Ayar",
  "Ray Tracing & Quality": "Işın İzleme ve Kalite",
  "Ray Tracing (RT Ultra)": "Işın İzleme (RT Ultra)",
  "Experimental RT": "Deneysel RT",
  "RR RT Blend": "RR RT Karışımı",
  "Texture Detail": "Doku Kalitesi",
  "View Distance": "Çizim Mesafesi",
  "Crowd Density": "Yaya Yoğunluğu",
  "Traffic Density": "Trafik Yoğunluğu",
  "Anisotropic Filtering 16×": "Anizotropik Filtreleme 16×",
  "Hair Tile Shadows": "Saç Gölgeleri",
  "Shadow smoothing": "Gölge yumuşatma",
  "Empty streets hotkey (F4)": "Boş Sokaklar (F4)",
  "Display & Frame Rate": "Ekran ve Kare Hızı",
  "Resolution": "Çözünürlük",
  "Match monitor": "Monitörle aynı",
  "Display Mode": "Görüntü Modu",
  "Monitor": "Monitör",
  "FPS Limit": "FPS Limiti",
  "VSync": "VSync",
  "No Tearing": "Yırtılmasız",
  "Smooth Frame Pacing": "Akıcı Frame Pacing",
  "Background FPS": "Arka Plan FPS",
  "Mouse": "Fare",
  "1:1 Direct Mouse Aim": "1:1 Doğrudan Fare Nişanı",
  "Aim sensitivity": "Nişan hassasiyeti",
  "Invert Y-Axis": "Y Eksenini Ters Çevir",
  "Menu & Map Mouse Cursor": "Menü ve Harita İmleci",
  "Mouse Wheel Weapon Switch": "Fare Tekerleği ile Silah",
  "Keyboard & Mouse": "Klavye ve Fare",
  "Keyboard & Mouse Controls": "Klavye ve Fare Kontrolleri",
  "Mixed Input (Mouse + Pad)": "Karma Giriş (Fare + Kol)",
  "Button Prompts": "Tuş Simgeleri",
  "Extra PC Keys": "Ek PC Tuşları",
  "Keyboard Vehicle Steering": "Klavye ile Araç Sürme",
  "Vehicle Camera Auto-Center": "Araç Kamerası Ortalama",
  "Sprint Mode": "Depar Modu",
  "DualSense Adaptive Triggers": "DualSense Uyarlanabilir Tetikler",
  "Trigger Vibration": "Tetik Titreşimi",
  "Trigger Resistance": "Tetik Direnci",
  "DualSense Haptics (USB)": "DualSense Dokunsal (USB)",
  "Haptics Gain": "Dokunsal Güç",
  "DualSense Lightbar": "DualSense Işık Çubuğu",
  "General": "Genel",
  "Game Language": "Oyun Dili",
  "Skip Intro Movies": "Giriş Videolarını Atla",
  "Skip start screen": "Başlangıç ekranını atla",
  "Camera": "Kamera",
  "First-person view": "Birinci Şahıs Görünümü",
  "Owned Content": "Sahip Olunan İçerik",
  "Ultimate Edition": "Ultimate Sürüm",
  "Vice City Pack": "Vice City Paketi",
  "Minimize Launcher on Launch": "Başlatınca Küçült",
  "Hide Shader Banner": "Gölgelendirici Uyarısını Gizle",
  "Rendering": "İşleme",
  "DLSS INT8 Acceleration (RTX 20/30)": "DLSS INT8 Hızlandırma (RTX 20/30)",
  "Resolution Scale": "Çözünürlük Ölçeği",
  "Temporal Anti-Aliasing": "Zamansal Kenar Yumuşatma",
  "Motion Blur": "Hareket Bulanıklığı",
  "Imposter quality": "İmpostor Kalitesi",
  "Ray Reconstruction mode": "Ray Reconstruction Modu",
  "Ray Reconstruction preset": "Ray Reconstruction Ön Ayarı",
  "Reflection quality": "Yansıma Kalitesi",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "HUD Konumu",
  "Centered": "Ortalanmış",
  "Screen edges": "Ekran Kenarları",
  "HUD scale": "HUD Ölçeği",
  "Exposure (EV)": "Pozlama (EV)",
  "HDR scene paper white (nit)": "HDR Sahne Parlaklığı (nit)",
  "HDR peak brightness": "HDR Tepe Parlaklığı",
  "Gamma": "Gama",
  "Low": "Düşük",
  "High": "Yüksek",
  "Motion Blur Scale": "Bulanıklık Ölçeği",
  "Motion Blur Cap": "Bulanıklık Limiti",
  "Sync Interval": "Eşitleme Aralığı",
  "Performance & Pipeline": "Performans ve Pipeline",
  "Async Compute Queue": "Eşzamansız Hesaplama",
  "Auto Precompile Shaders": "Oto Gölgelendirici Derleme",
  "Pipeline Wait": "Pipeline Bekleme",
  "CPU Cores": "CPU Çekirdekleri",
  "GPU Crash Details": "GPU Çökme Detayları",
  "Memory & Cache": "Bellek ve Önbellek",
  "Texture MIP Bias": "Doku MIP Sapması",
  "DirectStorage Cache Limit": "DirectStorage Önbellek Limiti",
  "Overrides": "Geçersiz Kılmalar",
  "Shader Replace": "Gölgelendirici Değiştirme",
  "Default (off)": "Varsayılan (kapalı)",
  "Ultra Perf": "Ultra Perf.",
  "Fullscreen": "Tam Ekran",
  "Borderless": "Çerçevesiz",
  "Windowed": "Pencere",
  "Primary": "Birincil",
  "Uncapped": "Limitsiz",
  "1 level down": "-1 Seviye",
  "2 levels down": "-2 Seviye",
  "Natural": "Doğal",
  "Standard": "Standart",
  "Cinematic": "Sinematik",
  "Raw": "Ham",
  "Stripped": "Basitleştirilmiş",
  "Pairs": "Çiftler",
  "Cap": "Limit",
  "Weak": "Zayıf",
  "Strong (PS5)": "Güçlü (PS5)",
  "Vibration": "Titreşim",
  "Same as Windows": "Windows ile Aynı",
  "Russian": "Rusça",
  "Skip Startup & Intro": "Girişi Atla",
  "4K Intro Only": "Sadece 4K Giriş",
  "Skip All": "Tümünü Atla",
  "Tap A": "A Bas",
  "Hold A": "A Basılı Tut",
  "Stick Click": "Çubuk Tıkı",
  "Hold": "Basılı Tut",
  "Auto · INT8 Precision": "Oto · INT8 Hassasiyet",
  "Auto · Performance": "Oto · Performans",
  "Auto (1/1)": "Oto (1/1)",
  "Rendered": "İşlenen",
  "Fast": "Hızlı",
  "Free": "Serbest",
  "Cull First": "Önce Ayıkla (Cull First)",
  "Fast Heap Tables": "Hızlı Yığın Tabloları",
  "Copy Batch": "Toplu Kopyalama",
  "View Mirror": "Görünüm Aynası",
  "List Reuse": "Liste Yeniden Kullanımı",
  "Release Held": "Tutulanları Bırak",
  "Max": "Maks",
  "Stop": "Durdur",
  "Game": "Oyun",
  "Change": "Değiştir",
  "Experimental": "Deneysel",
  "TAAU / Off": "TAAU / Kapalı",
  "Stock": "Standart",
  "Tiled Shadows": "Karo Gölgeler",
  "All": "Tümü",
  "Depth of Field": "Alan Derinliği",
  "Vignette": "Vinyet",
  "Dark screen edges": "Koyu ekran kenarları",
  "Heat haze": "Isı puslanması",
  "Colour filter": "Renk filtresi",
  "Color temperature": "Renk sıcaklığı",
  "Aim Vignette": "Nişan Vinyeti",
  "Monitor 1": "Monitör 1",
  "Monitor 2": "Monitör 2",
  "Auto HDR": "Otomatik HDR",
  "HDR Paper White (nit)": "HDR Arayüz Parlaklığı (nit)",
  "HDR Tonemap": "HDR Ton Eşleme",
  "HDR Peak Brightness": "HDR Tepe Parlaklığı",
  "Display Peak": "Ekran Zirvesi",
  "Keyboard": "Klavye",
  "Card Budget": "GPU Bellek Bütçesi",
  "Texture Cache (kept_textures)": "Doku Önbelleği (kept_textures)",
  "VRAM Priority": "VRAM Önceliği",
  "Half-res UI (ui_half)": "Yarı Çözünürlük UI (ui_half)",
  "Compiler Threads": "Derleyici İş Parçacıkları",
  "+ Add folder": "+ Klasör ekle",
  "Check Logs for mods that failed to load.": "Hangi modların yüklenmediğini «Günlükler» bölümünden kontrol edin.",
  "Everything is ready": "Her şey oynamaya hazır",
  "Choose folder": "Klasör seç",
  "High external VRAM usage": "Yüksek VRAM kullanımı",
  "GB": "GB",
  "GB VRAM": "GB VRAM",
  "GB VRAM we recommend": "GB VRAM için önerilen:",
  "Ready": "Hazır",
  "Graphics": "Grafik",
  "For": "İçin:",
  "Add a mod": "Mod ekle",
  "Add file...": "Dosya ekle...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "Yalnızca güvendiğiniz modları ekleyin. .dll veya .asi dosyalarını doğrudan mod klasörüne kopyalayın.",
  "Extra mods folder": "Ek mod klasörü",
  "Available version": "Güncelleme mevcut:",
  "Update available": "Güncelleme var",
  "New version available": "Yeni sürüm mevcut",
  "Logs": "Günlükler",
  "Close": "Kapat",
  "Changes apply the next time you play.": "Değişiklikler oyunu bir sonraki başlatışınızda geçerli olur.",
  "Import from another install": "Başka kurulumdan içe aktar",
  "Jump to latest": "En sona git",
  "Runtimes": "Bileşenler",
  "Mods are off": "Modlar kapalı",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "Mevcut DLL klasörlerini ekleyin — SHA-256 eşleşmeleri otomatik olarak bağlanır.",
  "Key & mouse bindings": "Tuş ve fare atamaları",
  "Native mods": "Yerel modlar",
  "No native mods found.": "Yerel mod bulunamadı.",
  "Not prepared": "Hazırlanmadı",
  "Failed to load": "Yüklenemedi",
  "Check failed": "Denetlenemedi",
  "Optional. Mods here load first.": "İsteğe bağlı. Bu klasördeki modlar önce yüklenir.",
  "Missing": "Eksik:",
  "RAM": "RAM",
  "OS": "İS",
  "Browse": "Gözat",
  "Tachyon updates": "Tachyon güncellemeleri",
  "Open shader cache folder": "Gölgelendirici önbellek klasörünü aç",
  "Open mods folder": "Mod klasörünü aç",
  "Update failed": "Güncelleme hatası",
  "Install error": "Kurulum hatası",
  "Game folder": "Oyun klasörü",
  "Shader cache folder": "Gölgelendirici önbellek klasörü",
  "Local component folders": "Yerel bileşen klasörleri",
  "Recheck all": "Tümünü yeniden denetle",
  "Preparing…": "Hazırlanıyor…",
  "Show": "Göster",
  "Latest save:": "Son kayıt:",
  "Threads": "İş parçacığı",
  "Preparing shaders in advance reduces stutter in new areas.": "Gölgelendiricileri önceden hazırlamak yeni bölgelerde takılmaları azaltır.",
  "Apply": "Uygula",
  "Apply recommended": "Önerileni uygula",
  "Checked": "Denetlendi",
  "Verified": "Denetlendi",
  "Check": "Kontrol et",
  "Check for updates": "Güncellemeleri denetle",
  "Checking for updates…": "Güncellemeler denetleniyor…",
  "Checking…": "Denetleniyor…",
  "VRAM preset check": "VRAM ön ayar kontrolü",
  "Update repository is not configured yet (update_repo in launcher.ini).": "Güncelleme deposu henüz yapılandırılmadı.",
  "Minimize": "Küçült",
  "Custom bindings.ini (optional)": "Özel bindings.ini (isteğe bağlı)",
  "Download": "İndir",
  "Save slots:": "Kayıt yuvası:",
  "A backup of your current saves will be created first. Choose another folder to import from.": "Önce mevcut kayıtların yedeği oluşturulur. Başka bir klasör seçin.",
  "Create backup": "Yedek oluştur",
  "Status": "Durum",
  "Saves & data": "Kayıtlar ve veriler",
  "Current version": "Geçerli sürüm",
  "Setup needed": "Kurulum gerekli",
  "Set update_repo = owner/repo in launcher.ini": "launcher.ini içinde update_repo = owner/repo ayarlayın",
  "Up to date": "Güncel",
  "CPU": "CPU",
  "What's new in": "Yenilikler:",
  "Shaders": "Gölgelendiriciler",
  "Tachyon Core": "Tachyon çekirdeği",
  "good for": "uygun:",
  "current": "mevcut",
  "set update_repo in launcher.ini for GitHub": "GitHub için launcher.ini içinde update_repo ayarlayın"
 },
 "zh-CN": {
  "Volumetrics quality": "体积效果质量",
  "Upscaling": "超分辨率",
  "Frame Generation & Latency": "帧生成与延迟",
  "Shadows": "阴影",
  "Detail": "细节",
  "Effects": "特效",
  "Ray Tracing": "光线追踪",
  "Gamepad (DualSense)": "手柄 (DualSense)",
  "Shadows & Ray Tracing": "阴影与光线追踪",
  "Lighting & Fog": "光照与雾效",
  "Water & Reflections": "水面与反射",
  "Textures & Distance": "纹理与距离",
  "World, Vehicles & People": "世界、载具与行人",
  "Installed version": "当前安装版本",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon 将在安装前使用 SHA-256 校验下载的文件。",
  "Your settings, saves, and shader cache will remain intact.": "您的设置、存档和着色器缓存将保持不变。",
  "Update and restart": "更新并重启",
  "Translating shaders…": "正在转换着色器…",
  "Compiling shaders…": "正在编译着色器…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "NVIDIA 着色器堆",
  "Sun shadow quality": "太阳阴影品质",
  "Local shadow quality": "局部阴影品质",
  "Ray-traced sun shadows": "光追太阳阴影",
  "Ray-traced local shadows": "光追局部阴影",
  "Ray-traced distant lights": "光追远景灯光",
  "Ray-traced moving shadows": "光追动态阴影",
  "Ray-tracing structure quality": "光追结构品质",
  "Sun screen-space shadows": "太阳屏幕阴影",
  "Height-map shadow quality": "高度图阴影品质",
  "See-through shadow quality": "半透明阴影品质",
  "Tinted see-through shadows": "半透明染色阴影",
  "Grass shadows": "草地阴影",
  "Long shadows": "长阴影",
  "Particle shadows": "粒子阴影",
  "Soft shadows": "软阴影",
  "Global illumination quality": "全局光照品质",
  "Lighting quality": "光照品质",
  "Volumetric lighting quality": "体积光照品质",
  "Volumetric full resolution": "体积全分辨率",
  "Light through thin surfaces": "薄表面透光",
  "Subsurface scattering": "次表面散射",
  "Lens flare resolution shift": "镜头光晕分辨率",
  "Time-of-day quality": "昼夜效果品质",
  "Water quality": "水面品质",
  "Mirror quality": "镜面反射品质",
  "Water lighting quality": "水面光照品质",
  "Water reflection width": "水面反射宽度",
  "Water reflection height": "水面反射高度",
  "Water screen-space reflection": "水面屏幕反射",
  "Water simulation quality": "水体模拟品质",
  "Water wave simulation": "水面波浪模拟",
  "Water tessellation": "水面曲面细分",
  "Screen-space samples": "屏幕空间采样",
  "Grass detail distance": "草地细节距离",
  "Object detail distance": "视距",
  "Texture distance, all": "纹理距离 (全部)",
  "Texture distance, high mat.": "纹理距离 (高材质)",
  "Texture distance, medium mat.": "纹理距离 (中材质)",
  "Texture distance, low mat.": "纹理距离 (低材质)",
  "Texture distance, buildings": "纹理距离 (建筑)",
  "Texture distance, objects": "纹理距离 (物体)",
  "Texture distance, HD models": "纹理距离 (高清)",
  "Texture distance, lone HD": "纹理距离 (独立高清)",
  "Texture distance, distant": "纹理距离 (远景)",
  "Texture distance, far 1": "纹理距离 (超远 1)",
  "Texture distance, far 2": "纹理距离 (超远 2)",
  "Texture distance, far 3": "纹理距离 (超远 3)",
  "Texture distance, far 4": "纹理距离 (超远 4)",
  "Texture streaming quality": "纹理流式加载",
  "Texture upgrades a frame": "每帧纹理升级数",
  "Texture level bias": "纹理层级偏移",
  "Decoration texture shift": "装饰纹理降级",
  "Small object cull size": "小物体剔除阈值",
  "Sharpening strength (adv.)": "锐化强度 (高级)",
  "Particle quality": "粒子品质",
  "Tree quality": "树木品质",
  "High-detail vehicles": "高精度载具数",
  "Vehicle detail bias": "载具细节偏移",
  "Vehicle texture limit": "载具纹理上限",
  "Damage models": "损毁模型",
  "People texture limit": "行人纹理上限",
  "People props texture limit": "行人配饰纹理",
  "Weapon texture limit": "武器纹理上限",
  "Hair memory budget": "毛发显存预算",
  "Hair simulation quality": "毛发模拟品质",
  "Fur display quality": "毛发显示品质",
  "Tree tessellation": "树木曲面细分",
  "Tessellation": "曲面细分",
  "Parallax occlusion quality": "视差遮蔽品质",
  "Decal quality": "贴花品质",
  "Deep surface quality": "深层地表品质",
  "Map multisampling": "地图抗锯齿",
  "Variable-rate shading": "可变速率着色",
  "Transfer queues": "传输队列",
  "Desired frame rate": "期望帧率",
  "Graphics quality preset": "画质预设",
  "Stats Horizontal Offset (F9)": "统计信息水平偏移 (F9)",
  "Stats Vertical Offset (F9)": "统计信息垂直偏移 (F9)",
  "Max FPS": "最高帧率",
  "Performance": "性能",
  "Balanced": "平衡",
  "Quality": "画质",
  "Launcher": "启动器",
  "Statistics (F9)": "性能统计 (F9)",
  "Menu (F10)": "菜单 (F10)",
  "Peak Brightness (nit)": "峰值亮度 (nit)",
  "Picture Brightness (nit)": "画面亮度 (nit)",
  "Interface Brightness (nit)": "界面亮度 (nit)",
  "Custom": "自定义",
  "Custom (unsaved)": "自定义（未保存）",
  "Console profile": "主机配置",
  "Built-in presets": "内置预设",
  "User presets": "我的预设",
  "Save": "保存",
  "Save as new…": "另存为新预设…",
  "Save preset": "保存预设",
  "Overwrite existing": "覆盖现有预设",
  "Rename": "重命名",
  "Rename preset": "重命名预设",
  "Delete": "删除",
  "Preset name...": "预设名称...",
  "Cancel": "取消",
  "Language & Overlays (F9 / F10)": "语言与叠加层 (F9 / F10)",
  "Language": "语言",
  "Stats Overlay on Start (F9)": "启动时显示统计 (F9)",
  "Stats Scale (F9)": "统计面板大小 (F9)",
  "Menu Scale (F10)": "菜单大小 (F10)",
  "Menu Opacity (F10)": "菜单不透明度 (F10)",
  "Stats Opacity (F9)": "统计不透明度 (F9)",
  "Stats Offset (X)": "统计偏移 (X)",
  "Stats Offset (Y)": "统计偏移 (Y)",
  "Memory": "内存",
  "Streaming Budget": "流式传输预算",
  "VRAM Limit": "显存上限",
  "Mini": "迷你",
  "Medium": "中等",
  "Full": "完整",
  "Off": "关",
  "On": "开",
  "Auto": "自动",
  "Default": "默认",
  "In-game": "游戏内",
  "Upscaling & Frame Generation": "超分辨率与帧生成",
  "Upscaler": "超分技术",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "适用于低配 PC 与掌机的轻量时间超分技术。",
  "Upscaler Mode": "超分模式",
  "DLSS Preset": "DLSS 预设",
  "Sharpener": "锐化方式",
  "Sharpening": "锐化强度",
  "Texture crispness": "纹理清晰度",
  "Crisp": "清晰",
  "Soft": "柔和",
  "Texture sharpness": "纹理锐度",
  "0.0 (Max)": "0.0 (最高)",
  "Frame Generation": "帧生成",
  "Frame Generator": "帧生成器",
  "Frame Warp Reach": "Frame Warp 范围",
  "Neural Rendering (DLSS 5)": "神经渲染 (DLSS 5)",
  "Neural Rendering Resolution": "神经渲染分辨率",
  "Neural Rendering Passes": "神经渲染遍数",
  "Neural Rendering Style": "神经渲染风格",
  "Neural Rendering Strength": "神经渲染强度",
  "Neural Rendering Detail": "神经渲染细节",
  "Local Tone": "局部色调",
  "Skin Detail": "皮肤细节",
  "Auto Mask": "自动遮罩",
  "Neural Rendering Preset": "神经渲染预设",
  "Ray Tracing & Quality": "光线追踪与画质",
  "Ray Tracing (RT Ultra)": "光线追踪 (RT Ultra)",
  "Experimental RT": "实验性光追",
  "RR RT Blend": "RR 光追混合",
  "Texture Detail": "纹理质量",
  "View Distance": "视距",
  "Crowd Density": "行人密度",
  "Traffic Density": "交通密度",
  "Anisotropic Filtering 16×": "各向异性过滤 16×",
  "Hair Tile Shadows": "毛发阴影",
  "Shadow smoothing": "阴影平滑",
  "Empty streets hotkey (F4)": "清空街道快捷键 (F4)",
  "Display & Frame Rate": "显示与帧率",
  "Resolution": "分辨率",
  "Match monitor": "匹配显示器",
  "Display Mode": "显示模式",
  "Monitor": "显示器",
  "FPS Limit": "帧率上限",
  "VSync": "垂直同步",
  "No Tearing": "无撕裂",
  "Smooth Frame Pacing": "平滑帧节奏",
  "Background FPS": "后台帧率",
  "Mouse": "鼠标",
  "1:1 Direct Mouse Aim": "1:1 鼠标直接瞄准",
  "Aim sensitivity": "瞄准灵敏度",
  "Invert Y-Axis": "反转 Y 轴",
  "Menu & Map Mouse Cursor": "菜单与地图鼠标指针",
  "Mouse Wheel Weapon Switch": "滚轮切换武器",
  "Keyboard & Mouse": "键盘与鼠标",
  "Keyboard & Mouse Controls": "键鼠控制",
  "Mixed Input (Mouse + Pad)": "混合输入 (键鼠 + 手柄)",
  "Button Prompts": "按键提示",
  "Extra PC Keys": "额外 PC 按键",
  "Keyboard Vehicle Steering": "键盘驾驶载具",
  "Vehicle Camera Auto-Center": "载具视角自动回正",
  "Sprint Mode": "冲刺模式",
  "DualSense Adaptive Triggers": "DualSense 自适应扳机",
  "Trigger Vibration": "扳机震动",
  "Trigger Resistance": "扳机阻力",
  "DualSense Haptics (USB)": "DualSense 触觉反馈 (USB)",
  "Haptics Gain": "触觉强度",
  "DualSense Lightbar": "DualSense 灯条",
  "General": "常规",
  "Game Language": "游戏语言",
  "Skip Intro Movies": "跳过开场动画",
  "Skip start screen": "跳过开始画面",
  "Camera": "视角",
  "First-person view": "第一人称视角",
  "Owned Content": "已拥有内容",
  "Ultimate Edition": "终极版",
  "Vice City Pack": "罪恶都市组合包",
  "Minimize Launcher on Launch": "启动时最小化",
  "Hide Shader Banner": "隐藏着色器横幅",
  "Rendering": "渲染",
  "DLSS INT8 Acceleration (RTX 20/30)": "DLSS INT8 加速 (RTX 20/30)",
  "Resolution Scale": "分辨率缩放",
  "Temporal Anti-Aliasing": "时间抗锯齿",
  "Motion Blur": "动态模糊",
  "Imposter quality": "远景替身质量",
  "Ray Reconstruction mode": "光线重建模式",
  "Ray Reconstruction preset": "光线重建预设",
  "Reflection quality": "反射质量",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "HUD 位置",
  "Centered": "居中",
  "Screen edges": "屏幕边缘",
  "HUD scale": "HUD 缩放",
  "Exposure (EV)": "曝光 (EV)",
  "HDR scene paper white (nit)": "HDR 场景亮度 (nit)",
  "HDR peak brightness": "HDR 峰值亮度",
  "Gamma": "伽马",
  "Low": "低",
  "High": "高",
  "Motion Blur Scale": "动态模糊比例",
  "Motion Blur Cap": "动态模糊上限",
  "Sync Interval": "同步间隔",
  "Performance & Pipeline": "性能与管线",
  "Async Compute Queue": "异步计算队列",
  "Auto Precompile Shaders": "自动预编译着色器",
  "Pipeline Wait": "管线等待",
  "CPU Cores": "CPU 核心模式",
  "GPU Crash Details": "GPU 崩溃详情",
  "Memory & Cache": "内存与缓存",
  "Texture MIP Bias": "纹理 MIP 偏移",
  "DirectStorage Cache Limit": "DirectStorage 缓存上限",
  "Overrides": "覆盖设置",
  "Shader Replace": "着色器替换",
  "Default (off)": "默认 (关)",
  "Ultra Perf": "超高性能",
  "Fullscreen": "全屏",
  "Borderless": "无边框",
  "Windowed": "窗口",
  "Primary": "主显示器",
  "Uncapped": "无限制",
  "1 level down": "降 1 级",
  "2 levels down": "降 2 级",
  "Natural": "自然",
  "Standard": "标准",
  "Cinematic": "电影",
  "Raw": "原始",
  "Stripped": "简化",
  "Pairs": "成对",
  "Cap": "限制",
  "Weak": "弱",
  "Strong (PS5)": "强 (PS5)",
  "Vibration": "震动",
  "Same as Windows": "跟随系统",
  "Russian": "俄语",
  "Skip Startup & Intro": "跳过开场",
  "4K Intro Only": "仅 4K 片头",
  "Skip All": "全部跳过",
  "Tap A": "点按 A",
  "Hold A": "长按 A",
  "Stick Click": "按下摇杆",
  "Hold": "长按",
  "Auto · INT8 Precision": "自动 · INT8 精度",
  "Auto · Performance": "自动 · 性能",
  "Auto (1/1)": "自动 (1/1)",
  "Rendered": "已渲染",
  "Fast": "快速",
  "Free": "自由",
  "Cull First": "优先剔除 (Cull First)",
  "Fast Heap Tables": "快速堆表",
  "Copy Batch": "批量复制",
  "View Mirror": "视图镜像",
  "List Reuse": "列表复用",
  "Release Held": "释放保留",
  "Max": "最大",
  "Stop": "停止",
  "Game": "游戏",
  "Change": "更改",
  "Experimental": "实验性",
  "TAAU / Off": "TAAU / 关",
  "Stock": "标准",
  "Tiled Shadows": "分块阴影",
  "All": "全部",
  "Depth of Field": "景深",
  "Vignette": "暗角",
  "Aim Vignette": "瞄准暗角",
  "Dark screen edges": "屏幕暗边",
  "Heat haze": "热浪",
  "Colour filter": "色彩滤镜",
  "Color temperature": "色温",
  "Monitor 1": "显示器 1",
  "Monitor 2": "显示器 2",
  "Auto HDR": "自动 HDR",
  "HDR Paper White (nit)": "HDR 界面亮度 (nit)",
  "HDR Tonemap": "HDR 色调映射",
  "HDR Peak Brightness": "HDR 峰值亮度",
  "Display Peak": "显示器峰值",
  "Keyboard": "键盘",
  "Card Budget": "显卡显存预算",
  "Texture Cache (kept_textures)": "纹理缓存 (kept_textures)",
  "VRAM Priority": "显存优先级",
  "Half-res UI (ui_half)": "半分辨率 UI (ui_half)",
  "Compiler Threads": "编译线程数",
  "+ Add folder": "+ 添加文件夹",
  "Check Logs for mods that failed to load.": "请在“日志”中查看哪些模组未能加载。",
  "Everything is ready": "一切准备就绪",
  "Choose folder": "选择文件夹",
  "High external VRAM usage": "显存占用过高",
  "GB": "GB",
  "GB VRAM": "GB 显存",
  "GB VRAM we recommend": "GB 显存推荐：",
  "Ready": "就绪",
  "Graphics": "显卡",
  "For": "对于",
  "Add a mod": "添加模组",
  "Add file...": "添加文件...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "仅添加受信任的模组。请将 .dll 或 .asi 文件直接复制到模组文件夹。",
  "Extra mods folder": "额外模组文件夹",
  "Available version": "发现新版本",
  "Update available": "有可用更新",
  "New version available": "有新版本可用",
  "Logs": "日志",
  "Close": "关闭",
  "Changes apply the next time you play.": "更改将在下次启动游戏时生效。",
  "Import from another install": "从其他安装导入",
  "Jump to latest": "跳至最新",
  "Runtimes": "运行组件",
  "Mods are off": "模组已关闭",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "可添加包含现有 DLL 的文件夹 — SHA-256 匹配的文件将自动硬链接。",
  "Key & mouse bindings": "键位与鼠标绑定",
  "Native mods": "原生模组",
  "No native mods found.": "未找到原生模组。",
  "Not prepared": "未准备",
  "Failed to load": "加载失败",
  "Check failed": "检查失败",
  "Optional. Mods here load first.": "可选。此文件夹中的模组会优先加载。",
  "Missing": "缺少：",
  "RAM": "内存",
  "OS": "系统",
  "Browse": "浏览",
  "Tachyon updates": "Tachyon 更新",
  "Open shader cache folder": "打开着色器缓存文件夹",
  "Open mods folder": "打开模组文件夹",
  "Update failed": "更新出错",
  "Install error": "安装出错",
  "Game folder": "游戏文件夹",
  "Shader cache folder": "着色器缓存文件夹",
  "Local component folders": "本地组件文件夹",
  "Recheck all": "全部重新检查",
  "Preparing…": "准备中…",
  "Show": "查看",
  "Latest save:": "最近存档：",
  "Threads": "线程",
  "Preparing shaders in advance reduces stutter in new areas.": "提前编译着色器可减少进入新区域时的卡顿。",
  "Apply": "应用",
  "Apply recommended": "应用推荐预设",
  "Checked": "已检查",
  "Verified": "已检查",
  "Check": "检查",
  "Check for updates": "检查更新",
  "Checking for updates…": "正在检查更新…",
  "Checking…": "检查中…",
  "VRAM preset check": "显存预设检查",
  "Update repository is not configured yet (update_repo in launcher.ini).": "尚未配置更新仓库（launcher.ini 中的 update_repo）。",
  "Minimize": "最小化",
  "Custom bindings.ini (optional)": "自定义 bindings.ini（可选）",
  "Download": "下载",
  "Save slots:": "存档槽位：",
  "A backup of your current saves will be created first. Choose another folder to import from.": "将先备份当前存档，然后选择要搜索的其他文件夹。",
  "Create backup": "创建备份",
  "Status": "状态",
  "Saves & data": "存档与数据",
  "Current version": "当前版本",
  "Setup needed": "需要设置",
  "Set update_repo = owner/repo in launcher.ini": "请在 launcher.ini 中设置 update_repo = owner/repo",
  "Up to date": "已是最新版本",
  "CPU": "处理器",
  "What's new in": "更新内容",
  "Shaders": "着色器",
  "Tachyon Core": "Tachyon 核心",
  "good for": "适用于",
  "current": "当前",
  "set update_repo in launcher.ini for GitHub": "请在 launcher.ini 中设置 update_repo"
 },
 "zh-TW": {
  "Volumetrics quality": "體積效果畫質",
  "Upscaling": "超解析度",
  "Frame Generation & Latency": "影格生成與延遲",
  "Shadows": "陰影",
  "Detail": "細節",
  "Effects": "特效",
  "Ray Tracing": "光線追蹤",
  "Gamepad (DualSense)": "控制器 (DualSense)",
  "Shadows & Ray Tracing": "陰影與光線追蹤",
  "Lighting & Fog": "光照與霧效",
  "Water & Reflections": "水面與反射",
  "Textures & Distance": "紋理與距離",
  "World, Vehicles & People": "世界、載具與行人",
  "Installed version": "目前安裝版本",
  "Tachyon will verify the downloaded file with SHA-256 before installing.": "Tachyon 將在安裝前使用 SHA-256 驗證下載的檔案。",
  "Your settings, saves, and shader cache will remain intact.": "您的設定、存檔與著色器快取將保持不變。",
  "Update and restart": "更新並重新啟動",
  "Translating shaders…": "正在轉換著色器…",
  "Compiling shaders…": "正在編譯著色器…",
  "Frame Warp (Reflex 2)": "Frame Warp (Reflex 2)",
  "HDR": "HDR",
  "Ray Reconstruction": "Ray Reconstruction",
  "MFG Unlocker (RTX 20/30/40)": "MFG Unlocker (RTX 20/30/40)",
  "XeSS Frame Generation": "XeSS Frame Generation",
  "NVIDIA Reflex": "NVIDIA Reflex",
  "Reflex 2 Frame Warp": "Reflex 2 Frame Warp",
  "Native HDR": "Native HDR",
  "Shader heap NVIDIA": "NVIDIA 著色器堆積",
  "Sun shadow quality": "太陽陰影品質",
  "Local shadow quality": "局部陰影品質",
  "Ray-traced sun shadows": "光追太陽陰影",
  "Ray-traced local shadows": "光追局部陰影",
  "Ray-traced distant lights": "光追遠景燈光",
  "Ray-traced moving shadows": "光追動態陰影",
  "Ray-tracing structure quality": "光追結構品質",
  "Sun screen-space shadows": "太陽螢幕陰影",
  "Height-map shadow quality": "高度圖陰影品質",
  "See-through shadow quality": "半透明陰影品質",
  "Tinted see-through shadows": "半透明染色陰影",
  "Grass shadows": "草地陰影",
  "Long shadows": "長陰影",
  "Particle shadows": "粒子陰影",
  "Soft shadows": "柔陰影",
  "Global illumination quality": "全域光照品質",
  "Lighting quality": "光照品質",
  "Volumetric lighting quality": "體積光照品質",
  "Volumetric full resolution": "體積全解析度",
  "Light through thin surfaces": "薄表面透光",
  "Subsurface scattering": "次表面散射",
  "Lens flare resolution shift": "鏡頭光暈解析度",
  "Time-of-day quality": "晝夜效果品質",
  "Water quality": "水面品質",
  "Mirror quality": "鏡面反射品質",
  "Water lighting quality": "水面光照品質",
  "Water reflection width": "水面反射寬度",
  "Water reflection height": "水面反射高度",
  "Water screen-space reflection": "水面螢幕反射",
  "Water simulation quality": "水體模擬品質",
  "Water wave simulation": "水面波浪模擬",
  "Water tessellation": "水面曲面細分",
  "Screen-space samples": "螢幕空間取樣",
  "Grass detail distance": "草地細節距離",
  "Object detail distance": "可視距離",
  "Texture distance, all": "紋理距離 (全部)",
  "Texture distance, high mat.": "紋理距離 (高材質)",
  "Texture distance, medium mat.": "紋理距離 (中材質)",
  "Texture distance, low mat.": "紋理距離 (低材質)",
  "Texture distance, buildings": "紋理距離 (建築)",
  "Texture distance, objects": "紋理距離 (物件)",
  "Texture distance, HD models": "紋理距離 (高畫質)",
  "Texture distance, lone HD": "紋理距離 (獨立高清)",
  "Texture distance, distant": "紋理距離 (遠景)",
  "Texture distance, far 1": "紋理距離 (超遠 1)",
  "Texture distance, far 2": "紋理距離 (超遠 2)",
  "Texture distance, far 3": "紋理距離 (超遠 3)",
  "Texture distance, far 4": "紋理距離 (超遠 4)",
  "Texture streaming quality": "紋理串流載入",
  "Texture upgrades a frame": "每幀紋理升級數",
  "Texture level bias": "紋理層級偏移",
  "Decoration texture shift": "裝飾紋理降級",
  "Small object cull size": "小物件剔除閾值",
  "Sharpening strength (adv.)": "銳化強度 (進階)",
  "Particle quality": "粒子品質",
  "Tree quality": "樹木品質",
  "High-detail vehicles": "高精度載具數",
  "Vehicle detail bias": "載具細節偏移",
  "Vehicle texture limit": "載具紋理上限",
  "Damage models": "損毀模型",
  "People texture limit": "行人紋理上限",
  "People props texture limit": "行人配件紋理",
  "Weapon texture limit": "武器紋理上限",
  "Hair memory budget": "毛髮記憶體預算",
  "Hair simulation quality": "毛髮模擬品質",
  "Fur display quality": "毛髮顯示品質",
  "Tree tessellation": "樹木曲面細分",
  "Tessellation": "曲面細分",
  "Parallax occlusion quality": "視差遮蔽品質",
  "Decal quality": "貼花品質",
  "Deep surface quality": "深層地表品質",
  "Map multisampling": "地圖反鋸齒",
  "Variable-rate shading": "可變速率著色",
  "Transfer queues": "傳輸佇列",
  "Desired frame rate": "期望幀率",
  "Graphics quality preset": "畫質預設",
  "Stats Horizontal Offset (F9)": "統計資訊水平偏移 (F9)",
  "Stats Vertical Offset (F9)": "統計資訊垂直偏移 (F9)",
  "Max FPS": "最高幀率",
  "Performance": "效能",
  "Balanced": "平衡",
  "Quality": "畫質",
  "Launcher": "啟動器",
  "Statistics (F9)": "效能統計 (F9)",
  "Menu (F10)": "選單 (F10)",
  "Peak Brightness (nit)": "峰值亮度 (nit)",
  "Picture Brightness (nit)": "畫面亮度 (nit)",
  "Interface Brightness (nit)": "介面亮度 (nit)",
  "Custom": "自訂",
  "Custom (unsaved)": "自訂（未儲存）",
  "Console profile": "主機設定檔",
  "Built-in presets": "內建預設",
  "User presets": "我的預設",
  "Save": "儲存",
  "Save as new…": "另存為新預設…",
  "Save preset": "儲存預設",
  "Overwrite existing": "覆蓋現有預設",
  "Rename": "重新命名",
  "Rename preset": "重新命名預設",
  "Delete": "刪除",
  "Preset name...": "預設名稱...",
  "Cancel": "取消",
  "Language & Overlays (F9 / F10)": "語言與疊加層 (F9 / F10)",
  "Language": "語言",
  "Stats Overlay on Start (F9)": "啟動時顯示統計 (F9)",
  "Stats Scale (F9)": "統計面板大小 (F9)",
  "Menu Scale (F10)": "選單大小 (F10)",
  "Menu Opacity (F10)": "選單不透明度 (F10)",
  "Stats Opacity (F9)": "統計不透明度 (F9)",
  "Stats Offset (X)": "統計偏移 (X)",
  "Stats Offset (Y)": "統計偏移 (Y)",
  "Memory": "記憶體",
  "Streaming Budget": "串流預算",
  "VRAM Limit": "顯存上限",
  "Mini": "迷你",
  "Medium": "中等",
  "Full": "完整",
  "Off": "關",
  "On": "開",
  "Auto": "自動",
  "Default": "預設",
  "In-game": "遊戲內",
  "Upscaling & Frame Generation": "超解析度與畫格生成",
  "Upscaler": "超分技術",
  "Lightweight temporal upscaler for low-end and handheld PCs.": "適用於低階 PC 與掌機的輕量時間超解析度技術。",
  "Upscaler Mode": "超分模式",
  "DLSS Preset": "DLSS 預設",
  "Sharpener": "銳化方式",
  "Sharpening": "銳化強度",
  "Texture crispness": "紋理清晰度",
  "Crisp": "清晰",
  "Soft": "柔和",
  "Texture sharpness": "紋理銳度",
  "0.0 (Max)": "0.0 (最高)",
  "Frame Generation": "畫格生成",
  "Frame Generator": "畫格產生器",
  "Frame Warp Reach": "Frame Warp 範圍",
  "Neural Rendering (DLSS 5)": "神經渲染 (DLSS 5)",
  "Neural Rendering Resolution": "神經渲染解析度",
  "Neural Rendering Passes": "神經渲染遍數",
  "Neural Rendering Style": "神經渲染風格",
  "Neural Rendering Strength": "神經渲染強度",
  "Neural Rendering Detail": "神經渲染細節",
  "Local Tone": "局部色調",
  "Skin Detail": "皮膚細節",
  "Auto Mask": "自動遮罩",
  "Neural Rendering Preset": "神經渲染預設",
  "Ray Tracing & Quality": "光線追蹤與畫質",
  "Ray Tracing (RT Ultra)": "光線追蹤 (RT Ultra)",
  "Experimental RT": "實驗性光追",
  "RR RT Blend": "RR 光追混合",
  "Texture Detail": "材質品質",
  "View Distance": "可視距離",
  "Crowd Density": "行人密度",
  "Traffic Density": "車流密度",
  "Anisotropic Filtering 16×": "非等向過濾 16×",
  "Hair Tile Shadows": "毛髮陰影",
  "Shadow smoothing": "陰影平滑",
  "Empty streets hotkey (F4)": "清空街道快捷鍵 (F4)",
  "Display & Frame Rate": "顯示與幀率",
  "Resolution": "解析度",
  "Match monitor": "符合顯示器",
  "Display Mode": "顯示模式",
  "Monitor": "顯示器",
  "FPS Limit": "幀率上限",
  "VSync": "垂直同步",
  "No Tearing": "無撕裂",
  "Smooth Frame Pacing": "平滑幀節奏",
  "Background FPS": "背景幀率",
  "Mouse": "滑鼠",
  "1:1 Direct Mouse Aim": "1:1 滑鼠直接瞄準",
  "Aim sensitivity": "瞄準靈敏度",
  "Invert Y-Axis": "反轉 Y 軸",
  "Menu & Map Mouse Cursor": "選單與地圖滑鼠游標",
  "Mouse Wheel Weapon Switch": "滾輪切換武器",
  "Keyboard & Mouse": "鍵盤與滑鼠",
  "Keyboard & Mouse Controls": "鍵鼠控制",
  "Mixed Input (Mouse + Pad)": "混合輸入 (鍵鼠 + 手把)",
  "Button Prompts": "按鍵圖示",
  "Extra PC Keys": "額外 PC 按鍵",
  "Keyboard Vehicle Steering": "鍵盤駕駛載具",
  "Vehicle Camera Auto-Center": "載具視角自動回正",
  "Sprint Mode": "衝刺模式",
  "DualSense Adaptive Triggers": "DualSense 自適應扳機",
  "Trigger Vibration": "扳機震動",
  "Trigger Resistance": "扳機阻力",
  "DualSense Haptics (USB)": "DualSense 觸覺回饋 (USB)",
  "Haptics Gain": "觸覺強度",
  "DualSense Lightbar": "DualSense 燈條",
  "General": "一般",
  "Game Language": "遊戲語言",
  "Skip Intro Movies": "跳過開場動畫",
  "Skip start screen": "跳過開始畫面",
  "Camera": "視角",
  "First-person view": "第一人稱視角",
  "Owned Content": "已擁有內容",
  "Ultimate Edition": "終極版",
  "Vice City Pack": "罪惡都市組合包",
  "Minimize Launcher on Launch": "啟動時最小化",
  "Hide Shader Banner": "隱藏著色器橫幅",
  "Rendering": "渲染",
  "DLSS INT8 Acceleration (RTX 20/30)": "DLSS INT8 加速 (RTX 20/30)",
  "Resolution Scale": "解析度縮放",
  "Temporal Anti-Aliasing": "時間抗鋸齒",
  "Motion Blur": "動態模糊",
  "Imposter quality": "遠景替身品質",
  "Ray Reconstruction mode": "光線重建模式",
  "Ray Reconstruction preset": "光線重建預設",
  "Reflection quality": "反射品質",
  "Frame Warp + FG": "Frame Warp + FG",
  "HUD placement": "HUD 位置",
  "Centered": "置中",
  "Screen edges": "螢幕邊緣",
  "HUD scale": "HUD 縮放",
  "Exposure (EV)": "曝光 (EV)",
  "HDR scene paper white (nit)": "HDR 場景亮度 (nit)",
  "HDR peak brightness": "HDR 峰值亮度",
  "Gamma": "伽馬",
  "Low": "低",
  "High": "高",
  "Motion Blur Scale": "動態模糊比例",
  "Motion Blur Cap": "動態模糊上限",
  "Sync Interval": "同步間隔",
  "Performance & Pipeline": "效能與管線",
  "Async Compute Queue": "非同步計算佇列",
  "Auto Precompile Shaders": "自動預編譯著色器",
  "Pipeline Wait": "管線等待",
  "CPU Cores": "CPU 核心模式",
  "GPU Crash Details": "GPU 崩潰詳情",
  "Memory & Cache": "記憶體與快取",
  "Texture MIP Bias": "材質 MIP 偏移",
  "DirectStorage Cache Limit": "DirectStorage 快取上限",
  "Overrides": "覆寫設定",
  "Shader Replace": "著色器替換",
  "Default (off)": "預設 (關)",
  "Ultra Perf": "極致效能",
  "Fullscreen": "全螢幕",
  "Borderless": "無邊框",
  "Windowed": "視窗",
  "Primary": "主顯示器",
  "Uncapped": "無限制",
  "1 level down": "降 1 級",
  "2 levels down": "降 2 級",
  "Natural": "自然",
  "Standard": "標準",
  "Cinematic": "電影",
  "Raw": "原始",
  "Stripped": "簡化",
  "Pairs": "成對",
  "Cap": "限制",
  "Weak": "弱",
  "Strong (PS5)": "強 (PS5)",
  "Vibration": "震動",
  "Same as Windows": "跟隨系統",
  "Russian": "俄語",
  "Skip Startup & Intro": "跳過開場",
  "4K Intro Only": "僅 4K 片頭",
  "Skip All": "全部跳過",
  "Tap A": "點按 A",
  "Hold A": "長按 A",
  "Stick Click": "按下搖桿",
  "Hold": "長按",
  "Auto · INT8 Precision": "自動 · INT8 精度",
  "Auto · Performance": "自動 · 效能",
  "Auto (1/1)": "自動 (1/1)",
  "Rendered": "已渲染",
  "Fast": "快速",
  "Free": "自由",
  "Cull First": "優先剔除 (Cull First)",
  "Fast Heap Tables": "快速堆積表",
  "Copy Batch": "批次複製",
  "View Mirror": "視圖鏡像",
  "List Reuse": "列表複用",
  "Release Held": "釋放保留",
  "Max": "最大",
  "Stop": "停止",
  "Game": "遊戲",
  "Change": "變更",
  "Experimental": "實驗性",
  "TAAU / Off": "TAAU / 關",
  "Stock": "標準",
  "Tiled Shadows": "分塊陰影",
  "All": "全部",
  "Depth of Field": "景深",
  "Vignette": "暗角",
  "Aim Vignette": "瞄準暗角",
  "Dark screen edges": "螢幕暗邊",
  "Heat haze": "熱浪",
  "Colour filter": "色彩濾鏡",
  "Color temperature": "色溫",
  "Monitor 1": "顯示器 1",
  "Monitor 2": "顯示器 2",
  "Auto HDR": "自動 HDR",
  "HDR Paper White (nit)": "HDR 介面亮度 (nit)",
  "HDR Tonemap": "HDR 色調映射",
  "HDR Peak Brightness": "HDR 峰值亮度",
  "Display Peak": "顯示器峰值",
  "Keyboard": "鍵盤",
  "Card Budget": "顯示卡顯存預算",
  "Texture Cache (kept_textures)": "材質快取 (kept_textures)",
  "VRAM Priority": "顯存優先級",
  "Half-res UI (ui_half)": "半解析度 UI (ui_half)",
  "Compiler Threads": "編譯執行緒數",
  "+ Add folder": "+ 新增資料夾",
  "Check Logs for mods that failed to load.": "請在「日誌」中查看哪些模組未能載入。",
  "Everything is ready": "一切準備就緒",
  "Choose folder": "選擇資料夾",
  "High external VRAM usage": "顯示記憶體佔用過高",
  "GB": "GB",
  "GB VRAM": "GB 顯示記憶體",
  "GB VRAM we recommend": "GB 顯示記憶體建議：",
  "Ready": "就緒",
  "Graphics": "顯示卡",
  "For": "對於",
  "Add a mod": "新增模組",
  "Add file...": "新增檔案...",
  "Only add mods you trust. Copy .dll or .asi files directly into the mods folder.": "僅新增受信任的模組。請將 .dll 或 .asi 檔案直接複製到模組資料夾。",
  "Extra mods folder": "額外模組資料夾",
  "Available version": "有可用更新",
  "Update available": "有可用更新",
  "New version available": "有新版本可用",
  "Logs": "日誌",
  "Close": "關閉",
  "Changes apply the next time you play.": "變更將在下次啟動遊戲時生效。",
  "Import from another install": "從其他安裝匯入",
  "Jump to latest": "跳至最新",
  "Runtimes": "執行元件",
  "Mods are off": "模組已關閉",
  "Add folders with existing DLLs — SHA-256 matches will be hard-linked automatically.": "可新增包含現有 DLL 的資料夾 — SHA-256 相符的檔案將自動硬連結。",
  "Key & mouse bindings": "按鍵與滑鼠綁定",
  "Native mods": "原生模組",
  "No native mods found.": "找不到原生模組。",
  "Not prepared": "未準備",
  "Failed to load": "載入失敗",
  "Check failed": "檢查失敗",
  "Optional. Mods here load first.": "選用。此資料夾中的模組會優先載入。",
  "Missing": "缺少：",
  "RAM": "記憶體",
  "OS": "系統",
  "Browse": "瀏覽",
  "Tachyon updates": "Tachyon 更新",
  "Open shader cache folder": "開啟著色器快取資料夾",
  "Open mods folder": "開啟模組資料夾",
  "Update failed": "更新錯誤",
  "Install error": "安裝錯誤",
  "Game folder": "遊戲資料夾",
  "Shader cache folder": "著色器快取資料夾",
  "Local component folders": "本機元件資料夾",
  "Recheck all": "全部重新檢查",
  "Preparing…": "準備中…",
  "Show": "顯示",
  "Latest save:": "最近存檔：",
  "Threads": "執行緒",
  "Preparing shaders in advance reduces stutter in new areas.": "提前編譯著色器可減少進入新區域時的卡頓。",
  "Apply": "套用",
  "Apply recommended": "套用建議預設",
  "Checked": "已檢查",
  "Verified": "已檢查",
  "Check": "檢查",
  "Check for updates": "檢查更新",
  "Checking for updates…": "正在檢查更新…",
  "Checking…": "檢查中…",
  "VRAM preset check": "顯示記憶體預設檢查",
  "Update repository is not configured yet (update_repo in launcher.ini).": "尚未設定更新儲存庫（launcher.ini 中的 update_repo）。",
  "Minimize": "最小化",
  "Custom bindings.ini (optional)": "自訂 bindings.ini（選用）",
  "Download": "下載",
  "Save slots:": "存檔欄位：",
  "A backup of your current saves will be created first. Choose another folder to import from.": "將先備份目前存檔，然後選擇要搜尋的其他資料夾。",
  "Create backup": "建立備份",
  "Status": "狀態",
  "Saves & data": "存檔與資料",
  "Current version": "目前版本",
  "Setup needed": "需要設定",
  "Set update_repo = owner/repo in launcher.ini": "請在 launcher.ini 中設定 update_repo = owner/repo",
  "Up to date": "已是最新版本",
  "CPU": "處理器",
  "What's new in": "更新內容",
  "Shaders": "著色器",
  "Tachyon Core": "Tachyon 核心",
  "good for": "適用於",
  "current": "目前",
  "set update_repo in launcher.ini for GitHub": "請在 launcher.ini 中設定 update_repo"
 }
};;
const NEW_TR = {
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
  "Keyboard & Mouse": "Tastatur und Maus",
  "1:1 Direct Mouse Aim": "Natives 1:1-Zielen mit der Maus",
  "Weapon Wheel Sensitivity": "Empfindlichkeit des Waffenrads",
  "Invert Y-Axis": "Y-Achse umkehren",
  "Menu & Map Mouse Cursor": "Mauszeiger in Menüs und auf der Karte",
  "Mouse Wheel Weapon Switch": "Waffenwechsel per Mausrad",
  "Button Prompts": "Tastensymbole",
  "Extra PC Keys": "Zusätzliche PC-Tasten",
  "Bumper Yaw (Aircraft)": "Flugzeug-Bumper-Gieren",
  "Flight without NumPad": "Flugzeug ohne NumPad",
  "Match Gamepad Layout": "Automatische Controller-Belegung",
  "Keyboard Vehicle Steering": "Tastatursteuerung pro Sitz (Fahren & Fliegen)",
  "Vehicle Camera Auto-Center": "Fahrzeugkamera automatisch zentrieren",
  "Keyboard Gas Ramp": "Gas-Anstieg per Tastatur",
  "Sprint Mode": "Sprintmodus",
  "Tap A": "Tippen A",
  "Hold A": "A halten",
  "Hold": "Halten",
  "Off": "Aus",
  "On": "Ein",
  "Auto": "Auto",
  "Keyboard": "Tastatur",
  "Stick Click": "Stick-Klick",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Controller",
  "Key bindings": "Tastenbelegung"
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
  "Keyboard & Mouse": "Teclado y ratón",
  "1:1 Direct Mouse Aim": "Apuntado nativo 1:1 con ratón",
  "Weapon Wheel Sensitivity": "Sensibilidad de la rueda de armas",
  "Invert Y-Axis": "Invertir eje Y",
  "Menu & Map Mouse Cursor": "Cursor del ratón en menús y mapa",
  "Mouse Wheel Weapon Switch": "Cambiar de arma con la rueda",
  "Button Prompts": "Iconos de botones",
  "Extra PC Keys": "Teclas adicionales de PC",
  "Bumper Yaw (Aircraft)": "Guiñada con botones L/R",
  "Flight without NumPad": "Vuelo sin teclado numérico",
  "Match Gamepad Layout": "Distribución automática del mando",
  "Keyboard Vehicle Steering": "Conducción y vuelo con teclado según el asiento",
  "Vehicle Camera Auto-Center": "Centrado automático de cámara en vehículos",
  "Keyboard Gas Ramp": "Rampa de acelerador del teclado",
  "Sprint Mode": "Modo de carrera",
  "Tap A": "Tocar A",
  "Hold A": "Mantener A",
  "Hold": "Mantener",
  "Off": "Desactivado",
  "On": "Activado",
  "Auto": "Auto",
  "Keyboard": "Teclado",
  "Stick Click": "Clic del stick",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Mando",
  "Key bindings": "Teclas"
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
  "Keyboard & Mouse": "Clavier et souris",
  "1:1 Direct Mouse Aim": "Visée souris native 1:1",
  "Weapon Wheel Sensitivity": "Sensibilité de la roue des armes",
  "Invert Y-Axis": "Inverser l’axe Y",
  "Menu & Map Mouse Cursor": "Curseur de souris des menus et de la carte",
  "Mouse Wheel Weapon Switch": "Changer d’arme à la molette",
  "Button Prompts": "Icônes des boutons",
  "Extra PC Keys": "Touches PC supplémentaires",
  "Bumper Yaw (Aircraft)": "Lacet sur gâchettes LB/RB",
  "Flight without NumPad": "Vol sans pavé numérique",
  "Match Gamepad Layout": "Configuration automatique de la manette",
  "Keyboard Vehicle Steering": "Conduite et pilotage au clavier par siège",
  "Vehicle Camera Auto-Center": "Recentrage auto de la caméra en véhicule",
  "Keyboard Gas Ramp": "Montée de l’accélérateur au clavier",
  "Sprint Mode": "Mode sprint",
  "Tap A": "Appui A",
  "Hold A": "Maintenir A",
  "Hold": "Maintenir",
  "Off": "Désactivé",
  "On": "Activé",
  "Auto": "Automatique",
  "Keyboard": "Clavier",
  "Stick Click": "Clic du stick",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Manette",
  "Key bindings": "Raccourcis"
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
  "Keyboard & Mouse": "Klawiatura i mysz",
  "1:1 Direct Mouse Aim": "Natywne celowanie myszą 1:1",
  "Weapon Wheel Sensitivity": "Czułość koła broni",
  "Invert Y-Axis": "Odwróć oś Y",
  "Menu & Map Mouse Cursor": "Kursor myszy w menu i na mapie",
  "Mouse Wheel Weapon Switch": "Zmiana broni kółkiem myszy",
  "Button Prompts": "Ikony przycisków",
  "Extra PC Keys": "Dodatkowe klawisze na PC",
  "Bumper Yaw (Aircraft)": "Odchylanie na bumperach",
  "Flight without NumPad": "Lot bez NumPada",
  "Match Gamepad Layout": "Automatyczny układ kontrolera",
  "Keyboard Vehicle Steering": "Jazda i lot z klawiatury zależnie od miejsca w pojeździe",
  "Vehicle Camera Auto-Center": "Automatyczne centrowanie kamery w pojeździe",
  "Keyboard Gas Ramp": "Narastanie gazu z klawiatury",
  "Sprint Mode": "Tryb sprintu",
  "Tap A": "Stuknięcie A",
  "Hold A": "Przytrzymaj A",
  "Hold": "Przytrzymaj",
  "Off": "Wył.",
  "On": "Wł.",
  "Auto": "Auto",
  "Keyboard": "Klawiatura",
  "Stick Click": "Kliknięcie drążka",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Kontroler",
  "Key bindings": "Przypisanie klawiszy"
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
  "Keyboard & Mouse": "Teclado e mouse",
  "1:1 Direct Mouse Aim": "Mira nativa 1:1 com o mouse",
  "Weapon Wheel Sensitivity": "Sensibilidade da roda de armas",
  "Invert Y-Axis": "Inverter eixo Y",
  "Menu & Map Mouse Cursor": "Cursor do mouse nos menus e no mapa",
  "Mouse Wheel Weapon Switch": "Trocar de arma com a roda do mouse",
  "Button Prompts": "Ícones dos botões",
  "Extra PC Keys": "Teclas extras no PC",
  "Bumper Yaw (Aircraft)": "Guinada nos botões L/R",
  "Flight without NumPad": "Voo sem teclado numérico",
  "Match Gamepad Layout": "Layout automático do controle",
  "Keyboard Vehicle Steering": "Controles de veículos no teclado",
  "Vehicle Camera Auto-Center": "Centralização automática da câmera em veículos",
  "Keyboard Gas Ramp": "Rampa do acelerador no teclado",
  "Sprint Mode": "Modo de corrida",
  "Tap A": "Toque A",
  "Hold A": "Segurar A",
  "Hold": "Segurar",
  "Off": "Desativado",
  "On": "Ativado",
  "Auto": "Auto",
  "Keyboard": "Teclado",
  "Stick Click": "Clique do analógico",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Controle",
  "Key bindings": "Atalhos"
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
  "Keyboard & Mouse": "Клавиатура и мышь",
  "1:1 Direct Mouse Aim": "Прямое прицеливание мышью 1:1",
  "Weapon Wheel Sensitivity": "Чувствительность колеса оружия",
  "Invert Y-Axis": "Инверсия оси Y",
  "Menu & Map Mouse Cursor": "Курсор мыши в меню и на карте",
  "Mouse Wheel Weapon Switch": "Смена оружия колёсиком мыши",
  "Button Prompts": "Значки кнопок",
  "Extra PC Keys": "Дополнительные клавиши на ПК",
  "Bumper Yaw (Aircraft)": "Рыскание на бамперах (авиация)",
  "Flight without NumPad": "Полёт без NumPad",
  "Match Gamepad Layout": "Совпадение раскладки геймпада",
  "Keyboard Vehicle Steering": "Управление транспортом с клавиатуры",
  "Vehicle Camera Auto-Center": "Автоцентрирование камеры транспорта",
  "Keyboard Gas Ramp": "Нарастание газа на клавиатуре",
  "Sprint Mode": "Режим спринта",
  "Tap A": "Нажатие A",
  "Hold A": "Удержание A",
  "Stick Click": "Клик стика",
  "Hold": "Удержание",
  "Off": "Выкл",
  "On": "Вкл",
  "Auto": "Авто",
  "Keyboard": "Клавиатура",
  "300 ms": "300 мс",
  "500 ms": "500 мс",
  "700 ms": "700 мс",
  "1000 ms": "1000 мс",
  "1500 ms": "1500 мс",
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
  "Controller": "Геймпад",
  "Key bindings": "Назначение клавиш"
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
  "Keyboard & Mouse": "Klavye ve fare",
  "1:1 Direct Mouse Aim": "Fareyle doğrudan 1:1 nişan",
  "Weapon Wheel Sensitivity": "Silah çarkı hassasiyeti",
  "Invert Y-Axis": "Y eksenini ters çevir",
  "Menu & Map Mouse Cursor": "Menü ve haritada fare imleci",
  "Mouse Wheel Weapon Switch": "Fare tekerleğiyle silah değiştir",
  "Button Prompts": "Tuş simgeleri",
  "Extra PC Keys": "Ek PC tuşları",
  "Bumper Yaw (Aircraft)": "Uçak bumper sapma",
  "Flight without NumPad": "NumPad olmadan uçuş",
  "Match Gamepad Layout": "Otomatik kontrolcü düzeni",
  "Keyboard Vehicle Steering": "Koltuk konumuna göre klavyeyle sürüş ve uçuş",
  "Vehicle Camera Auto-Center": "Araç kamerasını otomatik ortala",
  "Keyboard Gas Ramp": "Klavye Gaz Rampası",
  "Sprint Mode": "Depar modu",
  "Tap A": "Dokun A",
  "Hold A": "A Basılı",
  "Hold": "Basılı tut",
  "Off": "Kapalı",
  "On": "Açık",
  "Auto": "Otomatik",
  "Keyboard": "Klavye",
  "Stick Click": "Çubuk tıklaması",
  "300 ms": "300 ms",
  "500 ms": "500 ms",
  "700 ms": "700 ms",
  "1000 ms": "1000 ms",
  "1500 ms": "1500 ms",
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
  "Controller": "Oyun kumandası",
  "Key bindings": "Tuş atamaları"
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
  "Keyboard & Mouse": "键盘和鼠标",
  "1:1 Direct Mouse Aim": "原生 1:1 鼠标瞄准",
  "Weapon Wheel Sensitivity": "武器轮盘灵敏度",
  "Invert Y-Axis": "反转 Y 轴",
  "Menu & Map Mouse Cursor": "菜单与地图鼠标光标",
  "Mouse Wheel Weapon Switch": "滚轮切换武器",
  "Button Prompts": "按键图标",
  "Extra PC Keys": "PC 额外按键",
  "Bumper Yaw (Aircraft)": "飞行肩键偏航",
  "Flight without NumPad": "无小键盘飞行",
  "Match Gamepad Layout": "自动匹配手柄布局",
  "Keyboard Vehicle Steering": "按座位区分的键盘驾驶与飞行操作",
  "Vehicle Camera Auto-Center": "载具镜头自动回正",
  "Keyboard Gas Ramp": "键盘油门渐进",
  "Sprint Mode": "冲刺模式",
  "Tap A": "轻按 A",
  "Hold A": "按住 A",
  "Hold": "按住",
  "Off": "关闭",
  "On": "开启",
  "Auto": "自动",
  "Keyboard": "键盘",
  "Stick Click": "摇杆按下",
  "300 ms": "300 毫秒",
  "500 ms": "500 毫秒",
  "700 ms": "700 毫秒",
  "1000 ms": "1000 毫秒",
  "1500 ms": "1500 毫秒",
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
  "Controller": "手柄",
  "Key bindings": "按键绑定"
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
  "Keyboard & Mouse": "鍵盤與滑鼠",
  "1:1 Direct Mouse Aim": "原生 1:1 滑鼠瞄準",
  "Weapon Wheel Sensitivity": "武器輪盤靈敏度",
  "Invert Y-Axis": "反轉 Y 軸",
  "Menu & Map Mouse Cursor": "選單與地圖滑鼠游標",
  "Mouse Wheel Weapon Switch": "滾輪切換武器",
  "Button Prompts": "按鍵圖示",
  "Extra PC Keys": "PC 額外按鍵",
  "Bumper Yaw (Aircraft)": "飛行肩鍵偏航",
  "Flight without NumPad": "無數字鍵飛行",
  "Match Gamepad Layout": "自動套用控制器配置",
  "Keyboard Vehicle Steering": "按座位區分的鍵盤駕駛與飛行操作",
  "Vehicle Camera Auto-Center": "載具鏡頭自動回正",
  "Keyboard Gas Ramp": "鍵盤油門漸進",
  "Sprint Mode": "衝刺模式",
  "Tap A": "輕按 A",
  "Hold A": "按住 A",
  "Hold": "按住",
  "Off": "關閉",
  "On": "開啟",
  "Auto": "自動",
  "Keyboard": "鍵盤",
  "Stick Click": "搖桿按下",
  "300 ms": "300 毫秒",
  "500 ms": "500 毫秒",
  "700 ms": "700 毫秒",
  "1000 ms": "1000 毫秒",
  "1500 ms": "1500 毫秒",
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
  "Controller": "手把",
  "Key bindings": "按鍵綁定"
 }
};;

const S_TR = txt => {
  const lang = activeLang();
  if (lang === 'en') return txt;
  if (NEW_TR[lang] && NEW_TR[lang][txt]) return NEW_TR[lang][txt];
  if (LANG_SCHEMA[lang] && LANG_SCHEMA[lang][txt]) return LANG_SCHEMA[lang][txt];
  if (lang === 'ru') return RU_SCHEMA[txt] || txt;
  return txt;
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
  launch_msg: "Ready to play",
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
    ? L('Checking for updates…', 'Проверка обновлений…')
    : hasUpdate
      ? `${L('Update available', 'Доступно обновление')} v${upd.latest}`
      : L('Check for updates', 'Проверить обновления');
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
    txt.textContent = L('Checking for updates…', 'Проверка обновлений…');
    row.append(dot, txt);
    descEl.appendChild(row);
    notesEl.style.display = 'none';
    actionBtn.style.display = 'none';
    return;
  }

  if (S.updateError) {
    descEl.textContent = `${L('Update failed', 'Ошибка обновления')}: ${S.updateError}`;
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
    titleEl.textContent = `${L('Available version', 'Доступна версия')} Tachyon ${upd.latest}`;
    descEl.innerHTML = '';
    const p1 = document.createElement('div');
    p1.textContent = `${L('Installed version', 'Установлена версия')} ${verNow}`;
    const p2 = document.createElement('div');
    p2.style.cssText = 'margin-top:8px;opacity:.85;';
    p2.textContent = L('Tachyon will verify the downloaded file with SHA-256 before installing.', 'Tachyon проверит загруженный файл по контрольной сумме SHA-256 перед установкой.');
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
    noteKeep.textContent = L('Your settings, saves, and shader cache will remain intact.', 'Настройки, сохранения и кэш шейдеров останутся на месте.');

    actionBtn.style.display = 'inline-flex';
    actionBtn.textContent = L('Update and restart', 'Обновить и перезапустить');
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
    descEl.textContent = `${L('Check failed', 'Не удалось проверить')}: ${upd.error || ''}`;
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
    descEl.textContent = L('Update repository is not configured yet (update_repo in launcher.ini).', 'Репозиторий обновлений ещё не настроен (update_repo в launcher.ini).');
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
    statusEl.textContent = `${L('Failed to load', 'Не удалось загрузить')}: ${(res && res.error) || ''}`;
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
  document.getElementById('lbl-playtime').textContent = L('Time played', 'Время в игре');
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
      L('Tachyon Core', 'Ядро Tachyon'),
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
    b2Show.textContent = L('Show', 'Показать');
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
    b3.textContent = prepBusy ? L('Preparing…', 'Подготовка…') : T('prepShaders');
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
      inp.placeholder = L('Preset name...', 'Название пресета...');
      const foot = document.createElement('div');
      foot.className = 'preset-modal-foot';
      const cancel = document.createElement('button');
      cancel.className = 't-btn';
      cancel.textContent = L('Cancel', 'Отмена');
      const ok = document.createElement('button');
      ok.className = 't-btn primary';
      ok.textContent = L('Save', 'Сохранить');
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
      L('Save preset', 'Сохранить пресет'),
      defName,
      val => {
        const dup = userPresets.find(u => u.name.toLowerCase() === val.toLowerCase());
        sendIpc({ cmd: 'save_user_preset', name: val, overwrite_id: dup ? dup.id : null });
      }
    );

    const pHead = document.createElement('div');
    pHead.className = 'preset-head';

    const allItems = [
      ...PRESETS.filter(p => p.id !== 'custom').map(p => ({ id: p.id, label: L(p.label, p.labelRu), user: false })),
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
      h1.textContent = L('Built-in presets', 'Базовые пресеты');
      dd.appendChild(h1);
      PRESETS.filter(p => p.id !== 'custom').forEach(p => {
        const b = document.createElement('button');
        if (activePreset === p.id) b.className = 'current';
        const sp = document.createElement('span');
        sp.textContent = L(p.label, p.labelRu);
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
        h2.textContent = L('User presets', 'Мои пресеты');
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
          ren.title = L('Rename', 'Переименовать');
          ren.onclick = ev => {
            ev.stopPropagation();
            closeDropdown();
            openPresetModal(L('Rename preset', 'Переименовать пресет'), up.name, val => sendIpc({ cmd: 'rename_user_preset', id: up.id, new_name: val }));
          };

          const del = document.createElement('button');
          del.className = 'dd-icon del';
          del.textContent = '✕';
          del.title = L('Delete', 'Удалить');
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
    saveBtn.title = L('Save preset', 'Сохранить пресет');
    saveBtn.innerHTML = isSavedFlash ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 12 9 17 20 6"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>';
    saveBtn.onclick = e => {
      e.stopPropagation();
      if (ddAnchor === saveBtn && dd.classList.contains('open')) { closeDropdown(); return; }
      ddAnchor = saveBtn;
      dd.innerHTML = '';

      if (activeUserPreset) {
        const bCur = document.createElement('button');
        bCur.textContent = L('Save', 'Сохранить') + ' «' + activeUserPreset.name + '»';
        bCur.onclick = () => {
          closeDropdown();
          sendIpc({ cmd: 'save_user_preset', name: activeUserPreset.name, overwrite_id: activeUserPreset.id });
        };
        dd.appendChild(bCur);
      }

      const bNew = document.createElement('button');
      bNew.textContent = L('Save as new…', 'Сохранить как новый…');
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
        h.textContent = L('Overwrite existing', 'Перезаписать существующий');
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
      conLbl.textContent = L('Console profile', 'Профиль консоли');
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
      target.appendChild(pathRow(L('Game', 'Игра'), S.game_dir, [
        [L('Change', 'Изменить'), () => sendIpc({ cmd: 'pick_game_dir' })],
      ]));
      target.appendChild(pathRow(L('Tachyon Core', 'Ядро Tachyon'), S.larp_exe_path || (S.root_dir + '\\Tachyon.exe'), [
        [L('Change', 'Изменить'), () => sendIpc({ cmd: 'pick_location', kind: 'larp' })],
      ]));
      target.appendChild(pathRow(L('Saves & data', 'Сохранения и данные'), S.data_dir, [
        [L('Change', 'Изменить'), () => sendIpc({ cmd: 'pick_location', kind: 'data' })],
      ]));
      target.appendChild(pathRow(L('Shader cache folder', 'Папка кэша шейдеров'), S.cache_dir, [
        [L('Open shader cache folder', 'Открыть папку кэша шейдеров'), () => sendIpc({ cmd: 'open_path', target: 'cache' })],
        [L('Change', 'Изменить'), () => sendIpc({ cmd: 'pick_location', kind: 'cache' })],
      ]));
      const bindBtns = [];
      if (S.options.bindings_path) bindBtns.push([T('clear'), () => setOpt('bindings_path', '')]);
      bindBtns.push([L('Change', 'Изменить'), () => sendIpc({ cmd: 'pick_location', kind: 'bindings' })]);
      target.appendChild(pathRow(
        L('Key & mouse bindings', 'Назначения клавиш и кнопок мыши'),
        S.options.bindings_path || L('Custom bindings.ini (optional)', 'Свой файл bindings.ini (необязательно)'),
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
        eb.textContent = L('Experimental', 'Экспериментально');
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
          eb.textContent = L('Experimental', 'Экспериментально');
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
            if (item.offAtZero && n === 0) return L('Off', 'Выкл');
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
    h1.textContent = `${L('Save slots:', 'Слотов сохранения:')} ${slots}`;
    const sub = document.createElement('p');
    if (S.saves.latest_secs) {
      const dt = new Date(S.saves.latest_secs * 1000).toLocaleString(activeLang() === 'ru' ? 'ru-RU' : 'en-US', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
      sub.textContent = `${L('Latest save:', 'Последнее сохранение:')} ${dt}${S.saves.latest_slot ? ' · ' + S.saves.latest_slot : ''}`;
    } else {
      sub.textContent = `${S.saves.current_files} ${T('files')} · ${S.saves.current_mb.toFixed(1)} MB`;
    }
    const playtime = document.createElement('p');
    playtime.textContent = `${L('Total playtime:', 'Общее время в игре:')} ${formatPlaytime(S.playtime_seconds)}`;
    left.append(h1, sub, playtime);

    const headBtns = document.createElement('div');
    headBtns.className = 'quick-row';
    const resetTimeBtn = document.createElement('button');
    resetTimeBtn.className = 'btn-sec';
    resetTimeBtn.textContent = L('Reset time', 'Сбросить время');
    resetTimeBtn.onclick = () => {
      if (confirm(L('Reset total playtime? Saves are unaffected.', 'Сбросить общее время в игре? Сохранения не изменятся.'))) {
        sendIpc({ cmd: 'reset_playtime' });
      }
    };
    const openBtn = document.createElement('button');
    openBtn.className = 'btn-sec';
    openBtn.textContent = T('openFolder');
    openBtn.onclick = () => sendIpc({ cmd: 'open_path', target: 'data' });
    const backupBtn = document.createElement('button');
    backupBtn.className = 'btn-sec';
    backupBtn.textContent = L('Create backup', 'Создать копию');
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
      <h2>${L('Import from another install', 'Импорт из другой установки')}</h2>
      <p>${L('A backup of your current saves will be created first. Choose another folder to import from.', 'Сначала будет создана копия текущих сохранений. Выберите другую папку для поиска.')}</p>
    `;
    const impBtn = document.createElement('button');
    impBtn.className = 'btn-sec';
    impBtn.textContent = L('Choose folder', 'Выберите папку');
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
      ? L('No native mods found.', 'Нативные моды не найдены.')
      : nativeOff
        ? L('Mods are off', 'Моды выключены')
        : L(`${onCount} of ${S.mods.length} mods are on`, `${onCount} из ${S.mods.length} модов включено`);
    const sub = document.createElement('p');
    sub.textContent = L('Changes apply the next time you play.', 'Изменения вступят в силу при следующем запуске игры.');
    left.append(h1, sub);

    const natWrap = document.createElement('div');
    natWrap.className = 'quick-row';
    natWrap.style.alignItems = 'center';
    const natLbl = document.createElement('span');
    natLbl.style.fontSize = '13.5px';
    natLbl.style.fontWeight = '600';
    natLbl.style.color = '#e8edf3';
    natLbl.textContent = L('Native mods', 'Нативные моды');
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
    extraMeta.innerHTML = `<strong>${L('Extra mods folder', 'Дополнительная папка модов')}</strong>
      <p>${L('Optional. Mods here load first.', 'Необязательно. Моды из этой папки загружаются первыми.')}</p>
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
    brw.textContent = L('Browse', 'Обзор');
    brw.onclick = () => sendIpc({ cmd: 'pick_extra_mods_dir', clear: false });
    extraBtns.appendChild(brw);
    extraBox.append(extraMeta, extraBtns);
    main.appendChild(extraBox);

    const logsBox = document.createElement('div');
    logsBox.className = 'mod-folder';
    logsBox.innerHTML = `<p>${L('Check Logs for mods that failed to load.', 'В разделе «Журналы» проверьте, какие моды не загрузились.')}</p>`;
    const logsBtn = document.createElement('button');
    logsBtn.className = 'btn-sec';
    logsBtn.textContent = L('Logs', 'Журналы');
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
      <h2>${L('Add a mod', 'Добавить мод')}</h2>
      <p>${L('Only add mods you trust. Copy .dll or .asi files directly into the mods folder.', 'Добавляйте только те моды, которым доверяете. Скопируйте файлы .dll или .asi прямо в папку модов.')}</p>
    `;
    const openMods = document.createElement('button');
    openMods.className = 'btn-sec';
    openMods.textContent = L('Open mods folder', 'Открыть папку модов');
    openMods.onclick = () => sendIpc({ cmd: 'open_path', target: 'mods' });
    const addMod = document.createElement('button');
    addMod.className = 'btn-sec';
    addMod.textContent = L('Add file...', 'Добавить файл...');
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
      { id: 'status', label: L('Status', 'Состояние') },
      { id: 'runtimes', label: missingRt > 0 ? `${L('Runtimes', 'Компоненты')} (${missingRt})` : L('Runtimes', 'Компоненты') },
      { id: 'logs', label: L('Logs', 'Журналы') },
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
      h1.textContent = allReady ? L('Everything is ready', 'Всё готово к игре') : L('Setup needed', 'Требуется настройка');
      const sub = document.createElement('p');
      sub.textContent = L('Preparing shaders in advance reduces stutter in new areas.', 'Предварительная подготовка шейдеров уменьшает рывки в новых местах.');
      left.append(h1, sub);
      const recheckBtn = document.createElement('button');
      recheckBtn.className = 'btn-sec';
      const sysBusy = S.launch_state === 'checking' || S.launch_state === 'running';
      if (S.rt_verifying || S.updateChecking) {
        recheckBtn.textContent = L('Checking…', 'Проверка…');
        recheckBtn.disabled = true;
      } else if (S.rt_verify_done && !sysBusy) {
        recheckBtn.textContent = L('Checked', 'Проверено');
        recheckBtn.style.borderColor = 'rgba(61,220,151,.55)';
        recheckBtn.style.color = '#6ef0b4';
      } else {
        recheckBtn.textContent = L('Recheck all', 'Перепроверить всё');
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
        [L('Graphics', 'Графика'), S.gpu_name.replace('NVIDIA GeForce ', '')],
        ['VRAM', `${S.vram_gb.toFixed(0)} ${L('GB', 'ГБ')}`],
        [L('RAM', 'ОЗУ'), `${S.ram_gb.toFixed(0)} ${L('GB', 'ГБ')}`],
        [L('CPU', 'ЦП'), `${L('Threads', 'Потоков')}: ${S.cpu_threads || '—'}`],
        [L('OS', 'ОС'), S.os_name || 'Windows'],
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
            <div class="path-name" style="color:#ffd275">${L('High external VRAM usage', 'Высокая нагрузка на видеопамять')}</div>
            <div class="path-val" style="white-space:normal">${L(`Other apps already hold ${S.vram_held_mb} MB of ${S.vram_gb.toFixed(0)} GB VRAM. Close background apps to avoid stutters and texture thinning.`, `Другие программы уже занимают ${S.vram_held_mb} МБ из ${S.vram_gb.toFixed(0)} ГБ VRAM. Закройте браузер или запись экрана, чтобы избежать фризов и снижения чёткости текстур.`)}</div>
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
        : (S.shader_files > 0 ? `${S.shader_files} ${T('files')} · ${S.shader_mb.toFixed(1)} MB` : (shOk ? L('Ready', 'Готово') : L('Not prepared', 'Не проверено')));
      const shRow = statusRow(
        L('Shaders', 'Шейдеры'),
        shDesc,
        shOk,
        shBusy ? L('Preparing…', 'Подготовка…') : T('prepShaders'),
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
        L('Game folder', 'Папка игры'),
        S.game_dir || T('gameNotSet'),
        S.game_exe_ok,
        L('Change', 'Изменить'),
        () => sendIpc({ cmd: 'pick_game_dir' })
      ));
      main.appendChild(statusRow(
        L('Runtimes', 'Компоненты'),
        `${L('Verified', 'Проверено')} ${verifiedRt}/${totalRt}`,
        missingRt === 0,
        L('Show', 'Показать'),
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
        L('VRAM preset check', 'Профиль под видеокарту'),
        presetOk
          ? `${curPresetName} (${getConsoleDisplayName(curCon)}) · ${L('good for', 'подходит для')} ${S.vram_gb.toFixed(0)} ${L('GB VRAM', 'ГБ VRAM')}`
          : `${L('For', 'Для')} ${S.vram_gb.toFixed(0)} ${L('GB VRAM we recommend', 'ГБ VRAM рекомендуется')} ${getPresetDisplayName(recPreset)}`,
        presetOk,
        presetOk ? L('Apply', 'Применить') : L('Apply recommended', 'Применить рекомендуемый'),
        () => sendIpc({ cmd: 'apply_preset', profile: recPreset })
      ));

      const upd = S.updateInfo;
      const verNow = (upd && upd.current) || S.version || '26.2.0';
      let updDesc = L('Checking for updates…', 'Проверка обновлений…');
      let updOk = true;
      let updBtn = L('Check', 'Проверить');
      let updAction = () => { S.updateChecking = true; S.updateManual = true; renderContent(); sendIpc({ cmd: 'check_updates' }); };
      if (!S.updateChecking && upd) {
        if (upd.status === 'available' && upd.latest) {
          updDesc = `${L('Update available', 'Доступна версия')} v${upd.latest} (${L('current', 'текущая')} v${verNow})`;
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
            updBtn = L('Download', 'Скачать');
            updAction = () => sendIpc({ cmd: 'open_release_url', url: upd.url });
          }
        } else if (upd.status === 'up_to_date') {
          updDesc = `${L('Up to date', 'Установлена актуальная версия')} (v${verNow})`;
        } else if (upd.status === 'unconfigured') {
          updDesc = `${L('Current version', 'Текущая версия')} v${verNow} · ${L('set update_repo in launcher.ini for GitHub', 'укажите update_repo в launcher.ini для GitHub')}`;
        } else if (upd.status === 'error') {
          updDesc = `${L('Check failed', 'Не удалось проверить')}: ${upd.error || ''}`;
          updOk = false;
        }
      }
      const updRow = statusRow(
        L('Tachyon updates', 'Обновления Tachyon'),
        updDesc,
        updOk,
        S.updateChecking ? L('Checking…', 'Проверка…') : updBtn,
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
        notesHead.textContent = `${L("What's new in", 'Что нового в')} v${upd.latest || ''}`.trim();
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
      jumpBtn.textContent = L('Jump to latest', 'К последним');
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
      btnVerify.textContent = L('Checking…', 'Проверка…');
      btnVerify.disabled = true;
    } else if (S.rt_verify_done) {
      const reqRt = S.runtimes.filter(r => isRuntimeRequired(r.id));
      const okRt = reqRt.filter(r => r.status === 'Verified').length;
      btnVerify.textContent = `${L('Checked', 'Проверено')} (${okRt}/${reqRt.length})`;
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
    rtDirsTitle.textContent = L('Local component folders', 'Папки с компонентами');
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
      errBox.innerHTML = `<div class="path-meta"><div class="path-name" style="color:#ff8a82">${L('Install error', 'Ошибка установки')}</div><div class="path-val" style="white-space:normal">${S.rt_err}</div></div>`;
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
      const extra = rt.missing.length ? ` · ${L('Missing', 'Нет')}: ${rt.missing.join(', ')}` : rt.mismatched.length ? ` · SHA-256: ${rt.mismatched.join(', ')}` : '';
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
  title.textContent = L('Ready to play', 'Подготовка к игре');
  const text = document.createElement('p');
  text.textContent = missing > 0
    ? L('The game folder is not set yet. Choose it — the launcher will download the missing components itself and start the game right away. You can download the components first instead.', 'Папка с игрой пока не указана. Выберите её — лаунчер сам скачает недостающие компоненты и сразу запустит игру. Можно сначала скачать компоненты.')
    : L('The game folder is not set yet. Choose it — the launcher will check everything and start the game right away.', 'Папка с игрой пока не указана. Выберите её — лаунчер проверит всё и сразу запустит игру.');
  const foot = document.createElement('div');
  foot.className = 'preset-modal-foot';
  const cancel = document.createElement('button');
  cancel.className = 't-btn';
  cancel.textContent = L('Cancel', 'Отмена');
  cancel.onclick = () => { S.pendingPlay = false; closePlaySetupModal(); };
  foot.appendChild(cancel);
  if (missing > 0) {
    const download = document.createElement('button');
    download.className = 't-btn';
    download.textContent = L('Download missing', 'Скачать недостающие');
    download.onclick = () => { closePlaySetupModal(); startPendingInstall(); };
    foot.appendChild(download);
  }
  const pick = document.createElement('button');
  pick.className = 't-btn primary';
  pick.textContent = L('Choose folder', 'Указать папку');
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
  if (winMin) winMin.title = L('Minimize', 'Свернуть');
  if (winClose) winClose.title = L('Close', 'Закрыть');
  const running = S.launch_state === 'checking' || S.launch_state === 'running';
  const installing = !!S.pendingPlay && !!S.rt_busy && !running;
  const group = btn ? btn.closest('.launch-group') : null;
  if (group) group.classList.toggle('running', running);
  if (btn) {
    btn.disabled = installing;
    btn.innerHTML = running
      ? `${ICON_STOP}<span>${L('Stop', 'Остановить')}</span>`
      : installing
        ? `<span class="play-spinner" aria-hidden="true"></span><span>${L('Installing components…', 'Установка компонентов…')}</span>`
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
    if (st) st.textContent = L('Set update_repo = owner/repo in launcher.ini', 'Укажите update_repo = owner/repo в launcher.ini');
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
    ? L('Stop the game before resetting playtime.', 'Нельзя сбросить время, пока игра запущена.')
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
  const msg = rawMsg === "Shader cache cleared" ? L('Shader cache cleared', 'Кэш шейдеров очищен')
    : rawMsg === "Stopped" ? L('Stopped', 'Остановлено')
    : rawMsg === "Shaders ready" ? L('Shaders ready', 'Шейдеры готовы')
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
  if (stats && stats.stage === 'translate') S.launch_msg = L('Translating shaders…', 'Трансляция шейдеров…');
  else if (stats && stats.stage === 'shaders') S.launch_msg = L('Compiling shaders…', 'Компиляция шейдеров…');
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
