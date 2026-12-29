(function () {
"use strict";

const PLUGIN_ID = "mrjeffagency.phpworkstation";
const APP_ID = "php-workstation";
const LEGACY_PLUGIN_ID = "com.mja.php-workstation";
const ADMINER_VERSION = "6.3.4";
const ADMINER_URL = "https://github.com/vrana/adminer/releases/download/v6.3.4/adminer-6.3.4-en.php";
const ADMINER_SHA256 = "8893dc5c58e0528bf9f580d311f3f1bdc1765b0614b54af77871daff93b7530e";
const DEFAULTS = {
  root: "",
  port: 8080,
  hotReload: false,
  reloadSeconds: 2,
  devTools: false,
  devToolsProvider: "eruda",
  mysqlPort: 3307,
  mysqlPassword: "",
  linterMode: "on-save",
  snippetsEnabled: true,
  snippetsFolder: "",
  prettierConfig: "",
  preferBrowser: false,
  adminerPort: 8081,
};
const BUILTIN_SNIPPETS = [
  { caption: "php", snippet: "<?php\n$0\n", meta: "PHP opening tag" },
  { caption: "echo", snippet: "echo $0;", meta: "Output" },
  { caption: "function", snippet: "function ${1:name}($2): ${3:void} {\n\t$0\n}", meta: "Function" },
  { caption: "foreach", snippet: "foreach ($${1:items} as $${2:item}) {\n\t$0\n}", meta: "Loop" },
  { caption: "class", snippet: "class ${1:Name} {\n\t$0\n}", meta: "Class" },
  { caption: "try", snippet: "try {\n\t$0\n} catch (\\Throwable $e) {\n\terror_log($e->getMessage());\n}", meta: "Try / catch" },
];
const PHP_ICON = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAEZ0lEQVR42u2d32tbZRjHv+dX05npmDMQnGOjFKrimNBtaN1wVgSVCYIMlfl7eCEoykDwH1C8UEEQCzpv7IQJiheuXmkVpihlF/6O3aKsrN1SW6dDtzY9OSfeeJHkRJPYNsk57+dzeWjLk/f5vN/nPUl7KgEAAAAAAAAAgBFYnS7g6f0XyqY34dV30pYxAtDw7hLCovFmi2DReLNFsGi82SLYND8+rMa62jTfbAksGm/2SLBpvtlpYNN8syWwWUKzsdn9ZqeATfPNlsCm+WZLwBmAMwC73+QUIAFIAHa/ySlAApAA7H6TU4AEIAEAAQABmP9mngNIABIAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEACShJv0F/jgEz0avKn6Zb72fFH5XED3SQBAAAQABAAEAO4Cuv7U3jdga88dnrb027okben8H2VNfhfok6O+fvu19b9d2bjZ1vCdrvqvdbT2Ukt//VnWqZOhxsd8Tf0cdrw+bgMruHWvp733erIqno25IWNpaNjVjt2uDo8U9c1E87d2Q8Ou7nmoR07FCqxbb2nbTkdbtzs68uaSJo6VOlYfI6CCwSFHd91XvbiVeJ708JMp9Q0093Ku3+lo36PVza9aFFva91iP1q23OlIfCVDDjbe4mvw+0AeHfc0VQmWytu7e7+nqrU5V0+5/PKUXnl1QuUHa7rrN1S+Tod5/e0mzZ0Jt6Xf0yFM9WnuZVdW0wSFX42N+2+sjAWo4N1fWoZeLKkyHCkpSYTrUW68UdW6+eiUzWUvXbHMa/ryLF8p646WiZqZClXwpnwv00XvRRm/qsztSHwLUMHGsJL+mP74vHf88OqMHrmu8wF9+WtLiQnVzCjPRQ1863Zn6EKCGman6J/Izp6PXM9nGc/vs6WgGFxfrLI5jdaQ+BGiiOZK0uBC91rum8QKf/z0qQBh0T30IUEOqt/713jX1Fr3xCWulD2ErXR8C1HnDph5XbopenyuUqS9pAuzY7crzovfW23dF72JP/BBQX9IE2JCxdOBgStmrbDmulN1o68DBlC6/onqezs+W9ePXAfUl7Y2grz4r6YY9rp570fnPuX7kULEjb7J0e32xT4DjXwQ6+q7/r4tX8qXR14vK50LqS2ICSNLHH/o6lQ908+2eNvfbSv/zadtP3wYaH/M1P1umviQLIEn5XKh8rtjS94yOLGl0ZKnh152dDvXMAxfbXh8jABAAEAAQABAA2k5TH03xtPD40ug/jJMAjABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAADBOgEa/VgTdSTN9IwFIAEAAQADOAebNfxIAWhOAFEjW7icBoHUBSIHk7H4SAP6fAKRAMnb/shIACeLf/GWPACSId/M5A8DyBSAF4rv7VywBkCCezZeafERMK/A4mXg0ftXOAKRBfJq/aodAJIhH81dlBDAS4rWh2rZTEaE7k7TtUY0I3TVCOz6rEYIzEwAAAAAAAAC0h78BLZD55bCNol0AAAAASUVORK5CYII=";

class PHPWorkstation {
  constructor() {
    this.page = null;
    this.baseUrl = "";
    this.container = null;
    this.settingsDraft = null;
    this.settingsApi = null;
    this.state = { ...DEFAULTS };
    this.serverProcess = null;
    this.mysqlProcess = null;
    this.adminerProcess = null;
    this.serverRunning = false;
    this.mysqlRunning = false;
    this.adminerRunning = false;
    this.commands = null;
    this.sidebar = null;
    this.reloadTimer = null;
    this.lintTimer = null;
    this.editorHandler = null;
    this.boundClick = (event) => this.onClick(event);
  }

  async init(baseUrl, page, options = {}) {
    this.page = page;
    this.baseUrl = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
    // Remove any stylesheet left behind by an earlier inline-CSS release.
    document.getElementById("php-workstation-style")?.remove();
    this.settingsApi = acode.require("settings");
    this.commands = acode.require("commands");
    const allSettings = this.settingsApi.value || {};
    const savedSettings = allSettings[PLUGIN_ID] || allSettings[LEGACY_PLUGIN_ID] || {};
    this.state = { ...DEFAULTS, ...savedSettings };
    delete this.state.mysqlLoginRequired;
    delete this.state.mysqlUser;
    this.saveState();
    this.installSidebarIcon();
    this.sidebar = acode.require("sidebarApps");
    this.sidebar.add(
      "php-workstation-mark",
      APP_ID,
      "PHP Workstation",
      (container) => this.render(container),
      false,
      (container) => { this.container = container; this.render(container); },
    );
    this.ensureSidebarIconVisible();
    this.commands.addCommand({
      name: `${PLUGIN_ID}.open`,
      description: "Open PHP Workstation",
      bindKey: { win: "Ctrl-Alt-P", mac: "Command-Alt-P" },
      exec: () => {
        try { document.querySelector(`.app-icons-container [data-id="${APP_ID}"]`)?.click(); } catch (_) {}
        if (!this.container) this.container = this.sidebar.get(APP_ID);
        if (this.container) this.render(this.container);
        else acode.alert("PHP Workstation", "Open the PHP icon in the sidebar.");
        return true;
      },
    });
    this.registerFormatter();
    this.editorHandler = () => {
      clearTimeout(this.lintTimer);
      if (this.state.linterMode === "live") this.lintTimer = setTimeout(() => this.updateLiveLint(), 350);
    };
    try { editorManager.on("file-content-changed", this.editorHandler); } catch (_) {}
    // Settings are registered alongside the lifecycle handler below.
  }

  installSidebarIcon() {
    // Acode's SidebarApp renderer adds the base "icon" class itself. Register
    // only the unique class name; passing "icon ..." here duplicates the class.
    try { acode.addIcon("php-workstation-mark", PHP_ICON, { monochrome: false }); } catch (_) {}
    // Keep a plain CSS fallback for Acode builds where addIcon is unavailable.
    if (document.getElementById("php-workstation-sidebar-icon-style")) return;
    const style = document.createElement("style");
    style.id = "php-workstation-sidebar-icon-style";
    style.textContent = `.icon.php-workstation-mark{background-image:url("${PHP_ICON}");background-position:center;background-repeat:no-repeat;background-size:24px 24px;--sidebar-icon:original}.icon.php-workstation-mark::before{content:"php"!important;display:flex!important;align-items:center;justify-content:center;width:28px;height:20px;border-radius:6px;background:#735df4;color:#fff!important;font:700 9px/1 system-ui,sans-serif!important;letter-spacing:.2px}`;
    document.head.appendChild(style);
  }

  ensureSidebarIconVisible() {
    // SidebarApp creates a span.icon with data-id after add() returns. Apply the
    // raster directly as a final fallback and include a readable PHP badge in CSS.
    const icon = document.querySelector(`.app-icons-container [data-id="${APP_ID}"]`);
    if (!icon) return;
    icon.title = "PHP Workstation";
    icon.setAttribute("aria-label", "PHP Workstation");
    icon.style.setProperty("--sidebar-icon", "original");
    icon.style.setProperty("background-image", `url("${PHP_ICON}")`, "important");
    icon.style.setProperty("background-position", "center", "important");
    icon.style.setProperty("background-repeat", "no-repeat", "important");
    icon.style.setProperty("background-size", "24px 24px", "important");
  }

  settingItems() {
    const list = [
      { key: "root", text: "Server document root", info: "Fixed project folder; blank uses the active PHP file's folder.", folder: true, value: this.state.root, category: "PHP server" },
      { key: "port", text: "Server port", prompt: "Local PHP server port", promptType: "number", value: this.state.port, category: "PHP server" },
      { key: "hotReload", text: "Preview auto-refresh", checkbox: false, value: this.state.hotReload, category: "PHP server" },
      { key: "reloadSeconds", text: "Auto-refresh interval (seconds)", prompt: "1–30 seconds", promptType: "number", value: this.state.reloadSeconds, category: "PHP server" },
      { key: "mysqlPort", text: "MySQL port", prompt: "Database port", promptType: "number", value: this.state.mysqlPort, category: "MySQL / MariaDB" },
      { key: "linterMode", text: "PHP live checks", select: [["off", "Off"], ["live", "While typing (basic)"], ["on-save", "Manual / on save"]], value: this.state.linterMode, category: "Editor tools" },
      { key: "snippetsEnabled", text: "Enable PHP snippets", checkbox: false, value: this.state.snippetsEnabled, category: "Editor tools" },
      { key: "snippetsFolder", text: "Custom snippets folder", folder: true, value: this.state.snippetsFolder, category: "Editor tools" },
      { key: "prettierConfig", text: "Custom Prettier config", file: true, value: this.state.prettierConfig, category: "Editor tools" },
      { key: "preferBrowser", text: "Prefer external browser for Adminer", checkbox: false, value: this.state.preferBrowser, category: "Adminer" },
      { key: "adminerPort", text: "Adminer port", prompt: "Adminer port", promptType: "number", value: this.state.adminerPort, category: "Adminer" },
    ];
    return list;
  }

  onSettingChange(key, value) {
    this.state[key] = value;
    this.saveState();
    if (key === "hotReload" || key === "reloadSeconds") this.configureReload();
    if (key === "snippetsFolder") this.ensureSnippetFile().catch((e) => this.notice("Snippets", e.message, "warning"));
    this.refresh();
  }

  saveState() {
    try {
      if (!this.settingsApi) return;
      const allSettings = this.settingsApi.value || (this.settingsApi.value = {});
      const next = { ...(allSettings[PLUGIN_ID] || {}), ...this.state };
      delete next.mysqlLoginRequired;
      delete next.mysqlUser;
      allSettings[PLUGIN_ID] = next;
      const result = this.settingsApi.update(false);
      if (result && typeof result.catch === "function") result.catch((error) => console.warn("PHP Workstation: settings could not be saved", error));
    } catch (error) { console.warn("PHP Workstation: settings could not be saved", error); }
  }

  render(container) {
    if (!container) return;
    this.container = container;
    container.classList.add("pw-sidebar-container", "scroll");
    container.removeEventListener("click", this.boundClick);
    container.addEventListener("click", this.boundClick);
    container.innerHTML = `
      <div class="pw-root">
        <header class="pw-head"><div><div class="pw-eyebrow">LOCAL DEVELOPMENT</div><h1>PHP Workstation</h1><div class="pw-sub">Your mobile PHP workspace</div></div><button class="pw-icon-btn" data-action="settings" aria-label="Settings" title="Plugin settings">⚙</button></header>
        <section class="pw-settings-overlay" id="pw-settings-overlay" hidden>
          <header class="pw-settings-head"><div><div class="pw-eyebrow">CONFIGURATION</div><h2>PHP Workstation settings</h2></div><button class="pw-icon-btn" data-action="settings-close" aria-label="Close settings">×</button></header>
          <p class="pw-settings-help">The Acode Store page is for plugin details. Configure this plugin here, or under Acode → Settings → Plugins.</p>
          <div class="pw-settings-list">
            <div class="pw-setting-row"><label>Document root<span class="pw-setting-value" data-setting-path="root"></span></label><button class="pw-small" data-action="settings-folder" data-key="root">Choose folder</button></div>
            <label class="pw-setting-field">PHP server port<input data-setting="port" type="number" inputmode="numeric" min="1" max="65535"></label>
            <label class="pw-setting-check"><input data-setting="hotReload" type="checkbox"> Auto-refresh preview</label>
            <label class="pw-setting-field">Refresh interval (seconds)<input data-setting="reloadSeconds" type="number" inputmode="numeric" min="1" max="30"></label>
            <label class="pw-setting-field">MySQL / MariaDB port<input data-setting="mysqlPort" type="number" inputmode="numeric" min="1" max="65535"></label>
            <label class="pw-setting-field">Database root password (required)<input data-setting="mysqlPassword" type="password" autocomplete="new-password" required></label>
            <p class="pw-settings-help">The MariaDB root account is always password-protected. Set this password before starting the database.</p>
            <label class="pw-setting-field">Adminer port<input data-setting="adminerPort" type="number" inputmode="numeric" min="1" max="65535"></label>
            <label class="pw-setting-check"><input data-setting="preferBrowser" type="checkbox"> Open Adminer in external browser</label>
            <label class="pw-setting-field">PHP live checks<select data-setting="linterMode"><option value="off">Off</option><option value="live">While typing (basic)</option><option value="on-save">Manual / on save</option></select></label>
            <label class="pw-setting-check"><input data-setting="snippetsEnabled" type="checkbox"> Enable PHP snippets</label>
            <div class="pw-setting-row"><label>Custom snippets folder<span class="pw-setting-value" data-setting-path="snippetsFolder"></span></label><button class="pw-small" data-action="settings-folder" data-key="snippetsFolder">Choose folder</button></div>
            <div class="pw-setting-row"><label>Prettier config file<span class="pw-setting-value" data-setting-path="prettierConfig"></span></label><button class="pw-small" data-action="settings-file" data-key="prettierConfig">Choose file</button></div>
          </div>
          <div class="pw-settings-actions"><button class="pw-secondary" data-action="settings-close">Cancel</button><button class="pw-primary" data-action="settings-save">Save settings</button></div>
        </section>
        <div class="pw-runtime"><span class="pw-pulse"></span><span id="pw-runtime-label">Checking Acode runtime…</span><button class="pw-link" data-action="runtime">Details</button></div>
        <section class="pw-card"><div class="pw-card-head"><div class="pw-card-icon purple">⌘</div><div class="pw-title-wrap"><h2>PHP local server</h2><span class="pw-status" id="pw-server-status">Stopped</span></div><button class="pw-gear" data-action="server-settings" title="Server settings">⚙</button></div>
          <div class="pw-path-row"><span class="pw-path" id="pw-root-label">Active PHP file folder</span><button class="pw-small" data-action="pick-root">Change</button></div>
          <div class="pw-port">http://127.0.0.1:<b id="pw-port-label">${this.state.port}</b></div>
          <div class="pw-actions"><button class="pw-primary" data-action="server-toggle" id="pw-server-toggle">Start server</button><button class="pw-secondary" data-action="preview">Preview</button><button class="pw-secondary" data-action="external">Browser</button></div>
        </section>
        <section class="pw-card"><div class="pw-card-head"><div class="pw-card-icon green">▤</div><div class="pw-title-wrap"><h2>MySQL / MariaDB</h2><span class="pw-status" id="pw-mysql-status">Not running</span></div><button class="pw-gear" data-action="mysql-settings" title="MySQL settings">⚙</button></div><p class="pw-copy">Start the database engine in Acode’s Alpine terminal environment.</p><div class="pw-actions"><button class="pw-primary green-btn" data-action="mysql-toggle" id="pw-mysql-toggle">Start database</button><button class="pw-secondary" data-action="mysql-test">Test connection</button></div></section>
        <section class="pw-card"><div class="pw-card-head"><div class="pw-card-icon blue">↗</div><div class="pw-title-wrap"><h2>Database tools</h2><span class="pw-status" id="pw-adminer-status">Adminer ready on demand</span></div><button class="pw-gear" data-action="adminer-settings" title="Adminer settings">⚙</button></div><p class="pw-copy">Download and launch Adminer when you first need it. Connect with the database settings above.</p><div class="pw-actions"><button class="pw-primary blue-btn" data-action="adminer-open">Open Adminer</button><button class="pw-secondary" data-action="phpmyadmin-info">phpMyAdmin info</button></div></section>
        <section class="pw-card"><div class="pw-card-head"><div class="pw-card-icon amber">✓</div><div class="pw-title-wrap"><h2>PHP checks</h2><span class="pw-status" id="pw-lint-status">Ready</span></div></div><p class="pw-copy">Fast editor checks while typing, plus PHP’s syntax checker for the saved active file.</p><div class="pw-actions"><button class="pw-primary amber-btn" data-action="lint">Check active file</button><button class="pw-secondary" data-action="run-file">Run in terminal</button></div><div class="pw-lint-result" id="pw-lint-result" hidden></div></section>
        <section class="pw-card"><div class="pw-card-head"><div class="pw-card-icon rose">✎</div><div class="pw-title-wrap"><h2>Formatter & snippets</h2><span class="pw-status">PHP tools</span></div></div><div class="pw-actions"><button class="pw-primary rose-btn" data-action="format">Format PHP</button><button class="pw-secondary" data-action="snippets">Insert snippet</button></div><div class="pw-note">Formatting uses Prettier + <code>prettier-plugin-php</code> when installed in the Alpine environment.</div></section>
        <section class="pw-preview-card"><div class="pw-preview-head"><div><h2>Live preview</h2><span id="pw-preview-url">No preview loaded</span></div><div class="pw-actions-inline"><button class="pw-gear" data-action="back" title="Back">‹</button><button class="pw-gear" data-action="forward" title="Forward">›</button><button class="pw-gear" data-action="preview" title="Refresh">↻</button></div></div><div class="pw-device-row"><button class="pw-device selected" data-action="mobile-width">Mobile</button><button class="pw-device" data-action="desktop-width">Desktop</button><label><input id="pw-hot-reload" type="checkbox" ${this.state.hotReload ? "checked" : ""}> Auto refresh</label></div><div id="pw-frame-wrap" class="pw-frame-wrap"><iframe id="pw-frame" title="PHP local preview" sandbox="allow-scripts allow-forms allow-same-origin" referrerpolicy="no-referrer"></iframe></div></section>
        <div class="pw-foot">PHP Workstation · Local-only development · <button class="pw-link" data-action="help">Help & dependencies</button></div>
      </div>`;
    this.injectStyles();
    const check = container.querySelector("#pw-hot-reload");
    check?.addEventListener("change", () => { this.state.hotReload = check.checked; this.saveState(); this.configureReload(); });
    this.refresh();
    this.configureReload();
    if (this.state.linterMode === "live") this.updateLiveLint();
  }

  injectStyles() {
    const id = "php-workstation-main-css";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `${this.baseUrl}styles/main.css`;
    link.onerror = () => console.error("PHP Workstation: unable to load", link.href);
    document.head.appendChild(link);
  }

  async onClick(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    try {
      if (action === "settings" || action.endsWith("-settings")) return this.openSettings(action);
      if (action === "settings-close") return this.closeSettings();
      if (action === "settings-save") return this.savePanelSettings();
      if (action === "settings-folder" || action === "settings-file") return this.pickSettingsPath(button.dataset.key, action === "settings-file");
      if (action === "pick-root") return this.pickRoot();
      if (action === "server-toggle") return this.serverRunning ? this.stopServer() : this.startServer();
      if (action === "mysql-toggle") return this.mysqlRunning ? this.stopMysql() : this.startMysql();
      if (action === "adminer-open") return this.openAdminer();
      if (action === "mysql-test") return this.testMysql();
      if (action === "preview") return this.loadPreview();
      if (action === "external") return this.openExternal();
      if (action === "run-file") return this.runCurrentFile();
      if (action === "lint") return this.lintActiveFile();
      if (action === "format") return this.formatActiveFile();
      if (action === "snippets") return this.showSnippets();
      if (action === "phpmyadmin-info") return this.phpMyAdminInfo();
      if (action === "back") return this.history(-1);
      if (action === "forward") return this.history(1);
      if (action === "mobile-width") return this.setDeviceWidth(false);
      if (action === "desktop-width") return this.setDeviceWidth(true);
      if (action === "help" || action === "runtime") return this.showHelp();
    } catch (error) { this.notice("PHP Workstation", error?.message || String(error), "error"); }
  }

  refresh() {
    if (!this.container) return;
    const el = (selector) => this.container.querySelector(selector);
    const root = this.state.root || this.activeFolder() || "Active PHP file folder";
    if (el("#pw-root-label")) el("#pw-root-label").textContent = root;
    if (el("#pw-port-label")) el("#pw-port-label").textContent = this.state.port;
    if (el("#pw-server-status")) el("#pw-server-status").textContent = this.serverRunning ? `Running · port ${this.state.port}` : "Stopped";
    if (el("#pw-server-toggle")) el("#pw-server-toggle").textContent = this.serverRunning ? "Stop server" : "Start server";
    if (el("#pw-mysql-status")) el("#pw-mysql-status").textContent = this.mysqlRunning ? `Running · port ${this.state.mysqlPort}` : "Not running";
    if (el("#pw-mysql-toggle")) el("#pw-mysql-toggle").textContent = this.mysqlRunning ? "Stop database" : "Start database";
    if (el("#pw-adminer-status")) el("#pw-adminer-status").textContent = this.adminerRunning ? `Running · port ${this.state.adminerPort}` : "Adminer ready on demand";
    const runtime = globalThis.Executor ? "Acode terminal runtime detected" : "Acode terminal runtime not available";
    if (el("#pw-runtime-label")) el("#pw-runtime-label").textContent = runtime;
  }

  async getExecutor() {
    const ex = globalThis.Executor;
    if (!ex || typeof ex.start !== "function") throw new Error("Acode's Terminal/Executor API is unavailable. Install or enable Acode's terminal runtime, then reopen this panel.");
    return ex;
  }

  quote(value) { return `'${String(value).replace(/'/g, `'\\''`)}'`; }

  alpineShell(command) { return `/bin/sh -c ${this.quote(command)}`; }

  filePath(file) {
    if (!file) return "";
    let uri = file.uri || file.location || "";
    if (!uri && file.filename && file.filename.startsWith("/")) uri = file.filename;
    if (!uri || /^content:/i.test(uri)) return "";
    try {
      if (uri.startsWith("file://")) uri = decodeURIComponent(new URL(uri).pathname);
      else uri = decodeURIComponent(uri);
    } catch (_) {}
    return uri;
  }

  activeFolder() {
    const file = editorManager.activeFile;
    let path = this.filePath(file);
    if (!path && file?.location) path = file.location;
    if (path && !path.endsWith("/")) path = path.slice(0, path.lastIndexOf("/"));
    return path || "";
  }

  serverRoot() { return this.state.root || this.activeFolder(); }

  async pickRoot() {
    const result = await acode.require("fileBrowser")("folder", "Choose the PHP server document root", true);
    this.state.root = this.filePath({ uri: result.url }) || result.url;
    this.saveState(); this.refresh();
  }

  async startServer() {
    const root = this.serverRoot();
    if (!root) throw new Error("Choose a project folder or open a saved PHP file first. Some SAF/content:// locations cannot be mapped to the Alpine terminal.");
    const ex = await this.getExecutor();
    const port = Number(this.state.port) || 8080;
    const command = `cd ${this.quote(root)} || exit 1; command -v php >/dev/null 2>&1 || { echo 'PHP is not installed. Open Help & dependencies for setup.'; exit 127; }; php -S 127.0.0.1:${port} -t ${this.quote(root)}`;
    this.notice("PHP server", `Starting local PHP server on port ${port}…`, "info");
    this.serverProcess = await ex.start(this.alpineShell(command), (type, data) => {
      if (type === "exit") { this.serverRunning = false; this.serverProcess = null; this.refresh(); }
      else if (/Address already in use|Failed to listen|No such file|not found/i.test(String(data))) this.notice("PHP server", String(data), "error");
    }, true);
    this.serverRunning = true; this.refresh();
    setTimeout(() => this.loadPreview(), 700);
  }

  async stopServer() {
    if (this.serverProcess && globalThis.Executor) await Executor.stop(this.serverProcess);
    this.serverProcess = null; this.serverRunning = false; this.refresh();
  }

  async startMysql() {
    const password = String(this.state.mysqlPassword || "");
    if (!password.length) {
      this.openSettings("mysql-settings");
      return this.notice("Database password required", "Set a non-empty root password in PHP Workstation settings before starting MariaDB.", "warning");
    }
    const ex = await this.getExecutor();
    const port = Number(this.state.mysqlPort) || 3307;
    const initPayload = btoa(unescape(encodeURIComponent(this.mysqlInitSql())));
    const passwordPayload = btoa(unescape(encodeURIComponent(password)));
    const command = `set -eu
umask 077
data="$HOME/.php-workstation/mysql"
port=${port}
db_os_user=$(id -un)
mkdir -p "$data"
if [ ! -d "$data/mysql" ]; then
  if command -v mariadb-install-db >/dev/null 2>&1; then
    mariadb-install-db --user="$db_os_user" --datadir="$data" --auth-root-authentication-method=normal --skip-test-db
  elif command -v mysql_install_db >/dev/null 2>&1; then
    mysql_install_db --user="$db_os_user" --datadir="$data" --auth-root-authentication-method=normal --skip-test-db
  else
    echo 'MariaDB initialization utility is not installed.' >&2
    exit 127
  fi
fi
command -v base64 >/dev/null 2>&1 || { echo 'base64 utility is not available.' >&2; exit 127; }
printf '%s' '${initPayload}' | base64 -d > "$data/init.sql"
chmod 600 "$data/init.sql"
db_password=$(printf '%s' '${passwordPayload}' | base64 -d)
if command -v mariadbd >/dev/null 2>&1; then
  db_server=mariadbd
elif command -v mysqld >/dev/null 2>&1; then
  db_server=mysqld
else
  rm -f "$data/init.sql"
  echo 'MariaDB server is not installed.' >&2
  exit 127
fi
if command -v mariadb-admin >/dev/null 2>&1; then db_admin=mariadb-admin; else db_admin=mysqladmin; fi
if command -v mariadb >/dev/null 2>&1; then db_client=mariadb; else db_client=mysql; fi
socket="$data/mysql.sock"
db_log="$data/startup.log"
rm -f "$socket"
# Bootstrap with TCP disabled so no passwordless/default root host is
# reachable while the init file secures localhost and extra root hosts are removed.
"$db_server" --user="$db_os_user" --datadir="$data" --socket="$socket" --skip-networking=1 --skip-log-error --init-file="$data/init.sql" >"$db_log" 2>&1 &
bootstrap_pid=$!
attempt=0
ready=0
while [ "$attempt" -lt 60 ]; do
  if "$db_client" --batch --skip-column-names --socket="$socket" --user=root --password="$(printf '%s' '${passwordPayload}' | base64 -d)" -e 'SELECT 1' >/dev/null 2>&1; then
    ready=1
    break
  fi
  attempt=$((attempt + 1))
  sleep 1
done
if [ "$ready" -ne 1 ]; then
  cat "$db_log" >&2 || true
  kill "$bootstrap_pid" 2>/dev/null || true
  wait "$bootstrap_pid" 2>/dev/null || true
  rm -f "$data/init.sql"
  echo 'MariaDB bootstrap did not accept the configured root password within 60 seconds.' >&2
  exit 1
fi
db_password=$(printf '%s' '${passwordPayload}' | base64 -d)
# Use MariaDB's own QUOTE() to safely make DROP USER statements for every
# root host other than localhost, including unexpected hosts in existing data.
cleanup_sql=$("$db_client" --batch --skip-column-names --socket="$socket" --user=root --password="$db_password" -e "SELECT CONCAT('DROP USER IF EXISTS ''root''@', QUOTE(Host), ';') FROM mysql.user WHERE User='root' AND Host <> 'localhost';")
if [ -n "$cleanup_sql" ]; then
  printf '%s\n' "$cleanup_sql" | "$db_client" --socket="$socket" --user=root --password="$db_password"
fi
extra_roots=$("$db_client" --batch --skip-column-names --socket="$socket" --user=root --password="$db_password" -e "SELECT COUNT(*) FROM mysql.user WHERE User='root' AND Host <> 'localhost';")
if [ "$extra_roots" != "0" ]; then
  echo 'Could not remove every MariaDB root account except root@localhost.' >&2
  exit 1
fi
# Shut down the TCP-disabled bootstrap daemon before opening loopback TCP.
"$db_admin" --socket="$socket" --user=root --password="$db_password" shutdown
wait "$bootstrap_pid" 2>/dev/null || true
rm -f "$data/init.sql" "$socket"
# Explicitly override Alpine's common skip-networking default and run under an
# explicit OS user. MariaDB remains bound only to the loopback interface.
"$db_server" --user="$db_os_user" --datadir="$data" --socket="$socket" --port="$port" --bind-address=127.0.0.1 --skip-networking=0 --skip-log-error >"$db_log" 2>&1 &
db_pid=$!
attempt=0
ready=0
while [ "$attempt" -lt 60 ]; do
  if "$db_client" --protocol=tcp --host=127.0.0.1 --port="$port" --user=root --password="$db_password" --batch --skip-column-names -e 'SELECT 1' >/dev/null 2>&1; then
    ready=1
    break
  fi
  attempt=$((attempt + 1))
  sleep 1
done
if [ "$ready" -ne 1 ]; then
  cat "$db_log" >&2 || true
  kill "$db_pid" 2>/dev/null || true
  wait "$db_pid" 2>/dev/null || true
  echo 'MariaDB did not enable authenticated loopback TCP within 60 seconds.' >&2
  exit 1
fi
rm -f "$data/init.sql"
echo "MariaDB ready on 127.0.0.1:$port; root@localhost password verified and other root accounts removed."
wait "$db_pid"
exit $?`;
    this.mysqlProcess = await ex.start(this.alpineShell(command), (type, output) => {
      if (type === "exit") { this.mysqlRunning = false; this.mysqlProcess = null; this.refresh(); }
      else if (/error|failed|unknown option|command not found/i.test(String(output))) this.notice("MySQL / MariaDB", String(output), "warning");
    }, true);
    this.mysqlRunning = true; this.refresh();
    this.notice("MySQL / MariaDB", `Starting database engine on localhost:${port}. First startup may take a little longer.`, "info");
  }

  mysqlInitSql() {
    const password = String(this.state.mysqlPassword || "");
    const escaped = password.replace(/\\/g, "\\\\").replace(/\0/g, "\\0").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/'/g, "''");
    return `CREATE USER IF NOT EXISTS 'root'@'localhost' IDENTIFIED BY '${escaped}';\nALTER USER 'root'@'localhost' IDENTIFIED BY '${escaped}';\nFLUSH PRIVILEGES;\n`;
  }

  async stopMysql() {
    if (this.mysqlProcess && globalThis.Executor) await Executor.stop(this.mysqlProcess);
    this.mysqlProcess = null; this.mysqlRunning = false; this.refresh();
  }

  async openAdminer() {
    const ex = await this.getExecutor();
    const dir = "$HOME/.php-workstation/adminer";
    const port = Number(this.state.adminerPort) || 8081;
    const downloadCommand = `set -eu
dir="$HOME/.php-workstation/adminer"
expected='${ADMINER_SHA256}'
url='${ADMINER_URL}'
mkdir -p "$dir"
command -v curl >/dev/null 2>&1 || { echo 'Install curl first.' >&2; exit 127; }
command -v sha256sum >/dev/null 2>&1 || { echo 'sha256sum is required to verify Adminer.' >&2; exit 127; }
current=''
if [ -s "$dir/index.php" ]; then current=$(sha256sum "$dir/index.php" | awk '{print $1}'); fi
if [ "$current" != "$expected" ]; then
  tmp="$dir/adminer-${ADMINER_VERSION}-en.php.tmp"
  rm -f "$tmp"
  curl --fail --location --retry 2 --connect-timeout 15 --max-time 180 "$url" -o "$tmp"
  actual=$(sha256sum "$tmp" | awk '{print $1}')
  if [ "$actual" != "$expected" ]; then
    rm -f "$tmp"
    echo 'Adminer SHA-256 verification failed; refusing to install the file.' >&2
    exit 1
  fi
  mv "$tmp" "$dir/index.php"
fi
echo 'Adminer ${ADMINER_VERSION} SHA-256 verified; ready'`;
    const downloaded = await ex.execute(this.alpineShell(downloadCommand), true);
    if (!String(downloaded).includes("ready")) throw new Error("Adminer download could not be verified. Check network access and curl availability in the Alpine terminal.");
    if (!this.adminerRunning) {
      this.adminerProcess = await ex.start(this.alpineShell(`cd ${dir} && php -S 127.0.0.1:${port} -t ${dir}`), (type) => {
        if (type === "exit") { this.adminerRunning = false; this.adminerProcess = null; this.refresh(); }
      }, true);
      this.adminerRunning = true; this.refresh();
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
    const url = `http://127.0.0.1:${port}/`;
    if (this.state.preferBrowser) window.open(url, "_blank");
    else this.loadUrl(url);
  }

  async testMysql() {
    const ex = await this.getExecutor();
    const password = String(this.state.mysqlPassword || "");
    if (!password.length) return this.notice("Database password required", "Set the root password in PHP Workstation settings first.", "warning");
    const passwordPayload = btoa(unescape(encodeURIComponent(password)));
    const command = `db_password=$(printf '%s' '${passwordPayload}' | base64 -d); if command -v mariadb-admin >/dev/null 2>&1; then mariadb-admin ping -h 127.0.0.1 -P ${Number(this.state.mysqlPort) || 3307} -u root --password="$db_password" --silent 2>&1; else mysqladmin ping -h 127.0.0.1 -P ${Number(this.state.mysqlPort) || 3307} -u root --password="$db_password" 2>&1; fi`;
    const result = await ex.execute(this.alpineShell(command), true);
    this.notice("Database connection", result || "Connection test completed.", /alive|mysqld is alive/i.test(result) ? "success" : "warning");
  }

  loadUrl(url) {
    const frame = this.container?.querySelector("#pw-frame");
    const label = this.container?.querySelector("#pw-preview-url");
    if (frame) frame.src = url;
    if (label) label.textContent = url;
  }

  async loadPreview() {
    if (!this.serverRunning) return this.notice("Preview", "Start the PHP server first.", "warning");
    const url = `http://127.0.0.1:${Number(this.state.port) || 8080}/`;
    this.loadUrl(url);
  }

  openExternal() {
    if (!this.serverRunning) return this.notice("Preview", "Start the PHP server first.", "warning");
    window.open(`http://127.0.0.1:${Number(this.state.port) || 8080}/`, "_blank");
  }

  history(direction) {
    const frame = this.container?.querySelector("#pw-frame");
    try { direction < 0 ? frame.contentWindow.history.back() : frame.contentWindow.history.forward(); } catch (_) { this.notice("Preview", "Navigation is available after a page loads.", "info"); }
  }

  setDeviceWidth(desktop) {
    const wrap = this.container?.querySelector("#pw-frame-wrap");
    wrap?.classList.toggle("desktop", desktop);
    this.container?.querySelectorAll(".pw-device").forEach((button) => button.classList.toggle("selected", button.dataset.action === (desktop ? "desktop-width" : "mobile-width")));
  }

  configureReload() {
    clearInterval(this.reloadTimer);
    if (!this.state.hotReload || !this.serverRunning) return;
    const delay = Math.max(1, Math.min(30, Number(this.state.reloadSeconds) || 2)) * 1000;
    this.reloadTimer = setInterval(() => {
      const frame = this.container?.querySelector("#pw-frame");
      if (frame?.src) { try { frame.contentWindow.location.reload(); } catch (_) { frame.src = frame.src; } }
    }, delay);
  }

  async runCurrentFile() {
    const file = editorManager.activeFile;
    const path = this.filePath(file);
    if (!path || !/\.php$/i.test(path)) throw new Error("Open a saved .php file first. Files in unsaved tabs or SAF-only storage cannot be passed to the Alpine runtime.");
    if (file.isUnsaved) throw new Error("Save the active file before running it.");
    const ex = await this.getExecutor();
    const termApi = acode.require("terminal");
    const terminal = await termApi.createServer({ name: `PHP · ${file.filename || "script"}` });
    const folder = path.slice(0, path.lastIndexOf("/")) || ".";
    await termApi.write(terminal.id, `cd ${this.quote(folder)} && php ${this.quote(path)}\r`);
  }

  async lintActiveFile() {
    const file = editorManager.activeFile;
    const path = this.filePath(file);
    if (!path || !/\.php$/i.test(path)) throw new Error("Open a saved .php file first to use PHP's syntax checker.");
    if (file.isUnsaved) throw new Error("Save the active file before running php -l.");
    const ex = await this.getExecutor();
    const output = await ex.execute(this.alpineShell(`php -l ${this.quote(path)} 2>&1`), true);
    this.showLintResult(output || "No output from php -l.", /No syntax errors detected/i.test(output));
  }

  updateLiveLint() {
    if (!this.container || this.state.linterMode !== "live") return;
    const view = editorManager.editor;
    if (!view?.state?.doc) return;
    const text = view.state.doc.toString();
    const diagnostics = this.basicLint(text);
    if (diagnostics.length) this.showLintResult(`Editor checks (not a replacement for php -l):\n${diagnostics.join("\n")}`, false);
    else this.showLintResult("Editor checks: no unmatched brackets or unclosed strings detected.", true);
  }

  basicLint(text) {
    const errors = [];
    if (text.trim() && !text.includes("<?")) errors.push("No PHP opening tag (<?php) found.");
    const stack = [];
    let quote = "", escape = false, line = 1, comment = "";
    const pairs = { "(": ")", "[": "]", "{": "}" };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i], next = text[i + 1];
      if (ch === "\n") line++;
      if (comment === "line") { if (ch === "\n") comment = ""; continue; }
      if (comment === "block") { if (ch === "*" && next === "/") { comment = ""; i++; } continue; }
      if (quote) { if (escape) escape = false; else if (ch === "\\") escape = true; else if (ch === quote) quote = ""; continue; }
      if (ch === "/" && next === "/") { comment = "line"; i++; continue; }
      if (ch === "#") { comment = "line"; continue; }
      if (ch === "/" && next === "*") { comment = "block"; i++; continue; }
      if (ch === "'" || ch === '"' || ch === "`") { quote = ch; continue; }
      if (pairs[ch]) stack.push({ ch, line });
      else if ([")", "]", "}"].includes(ch)) {
        const top = stack.pop();
        if (!top || pairs[top.ch] !== ch) { errors.push(`Unexpected ${ch} near line ${line}.`); break; }
      }
    }
    if (quote) errors.push("Unclosed string literal.");
    if (stack.length && errors.length < 3) errors.push(`Unclosed ${stack[stack.length - 1].ch} opened near line ${stack[stack.length - 1].line}.`);
    return errors.slice(0, 3);
  }

  showLintResult(message, good) {
    const status = this.container?.querySelector("#pw-lint-status");
    const box = this.container?.querySelector("#pw-lint-result");
    if (status) { status.textContent = good ? "No issues found" : "Review needed"; status.style.color = good ? "#62d9ae" : "#ffc66d"; }
    if (box) { box.hidden = false; box.textContent = message; }
  }

  async formatActiveFile() {
    const view = editorManager.editor;
    if (!view) throw new Error("No active editor.");
    const output = await this.formatText(view.state.doc.toString(), editorManager.activeFile?.filename || "file.php");
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: output } });
    this.notice("Formatter", "Formatted with Prettier PHP plugin.", "success");
  }

  async formatText(text, filename) {
    const ex = await this.getExecutor();
    const input = btoa(unescape(encodeURIComponent(text)));
    const config = this.state.prettierConfig ? ` --config ${this.quote(this.filePath({ uri: this.state.prettierConfig }) || this.state.prettierConfig)}` : "";
    const cmd = `command -v prettier >/dev/null 2>&1 || { echo 'Prettier is not installed' >&2; exit 127; }; printf '%s' '${input}' | base64 -d | prettier --plugin=prettier-plugin-php --stdin-filepath ${this.quote(filename)}${config}`;
    try { return await ex.execute(this.alpineShell(cmd), true); }
    catch (error) { throw new Error("Prettier PHP formatter is unavailable. In Acode's Alpine terminal, install Node.js, prettier, and prettier-plugin-php; then try again. Details: " + (error?.message || error)); }
  }

  async showSnippets() {
    if (!this.state.snippetsEnabled) return this.notice("Snippets", "PHP snippets are disabled in plugin settings.", "info");
    const custom = await this.readCustomSnippets();
    const all = [...BUILTIN_SNIPPETS, ...custom];
    const select = acode.require("select");
    const chosen = await select("Insert PHP snippet", all.map((s) => [s.caption, `${s.caption} — ${s.meta || "custom"}`]));
    if (!chosen) return;
    const snippet = all.find((s) => s.caption === chosen);
    if (snippet) this.insertSnippet(snippet.snippet);
  }

  insertSnippet(source) {
    const view = editorManager.editor;
    if (!view) return this.notice("Snippets", "Open an editor tab first.", "warning");
    const marker = source.indexOf("$0");
    const render = (value) => value.replace(/\$\{\d+:([^}]+)\}/g, "$1").replace(/\$\{\d+\}/g, "").replace(/\$\d+/g, "");
    const text = render(source);
    const cursor = marker >= 0 ? render(source.slice(0, marker)).length : text.length;
    const sel = view.state.selection.main;
    view.dispatch({ changes: { from: sel.from, to: sel.to, insert: text }, selection: { anchor: sel.from + cursor } });
    view.focus();
  }

  async ensureSnippetFile() {
    if (!this.state.snippetsFolder) return;
    const fs = acode.require("fs");
    const dir = await fs(this.state.snippetsFolder);
    const entries = await dir.lsDir();
    if (entries.some((item) => item.name === "php_snippets.json")) return;
    const fileUrl = await dir.createFile("php_snippets.json", JSON.stringify({ php: [{ caption: "myfunc", snippet: "function myFunc() {\n\t$0\n}", meta: "snippet" }] }, null, 2));
    this.notice("Custom snippets", `Snippet file ready: ${fileUrl}`, "success");
  }

  async readCustomSnippets() {
    if (!this.state.snippetsFolder) return [];
    try {
      const fs = acode.require("fs");
      const folder = await fs(this.state.snippetsFolder);
      const entries = await folder.lsDir();
      const entry = entries.find((item) => item.name === "php_snippets.json");
      if (!entry) return [];
      const file = await fs(entry.url);
      const raw = await file.readFile("utf8");
      const data = JSON.parse(raw);
      return Array.isArray(data) ? data : (data.php || []);
    } catch (error) { console.warn("Custom snippets could not be read", error); return []; }
  }

  async openSettings(action) {
    const overlay = this.container?.querySelector("#pw-settings-overlay");
    if (!overlay) return;
    this.settingsDraft = { ...this.state };
    overlay.querySelectorAll("[data-setting]").forEach((input) => {
      const key = input.dataset.setting;
      if (input.type === "checkbox") input.checked = Boolean(this.settingsDraft[key]);
      else input.value = this.settingsDraft[key] ?? "";
    });
    overlay.querySelectorAll("[data-setting-path]").forEach((label) => {
      label.textContent = this.settingsDraft[label.dataset.settingPath] || "Not set";
    });
    this.container.scrollTop = 0;
    overlay.style.height = `${this.container.clientHeight}px`;
    overlay.style.maxHeight = `${this.container.clientHeight}px`;
    overlay.hidden = false;
    overlay.scrollTop = 0;
  }

  closeSettings() {
    const overlay = this.container?.querySelector("#pw-settings-overlay");
    if (overlay) overlay.hidden = true;
    this.settingsDraft = null;
  }

  async pickSettingsPath(key, isFile) {
    const title = isFile ? "Choose a Prettier configuration file" : `Choose ${key === "root" ? "the PHP document root" : "the custom snippets folder"}`;
    const result = await acode.require("fileBrowser")(isFile ? "file" : "folder", title, true);
    if (!result?.url) return;
    this.settingsDraft = this.settingsDraft || { ...this.state };
    this.settingsDraft[key] = this.filePath({ uri: result.url }) || result.url;
    const label = this.container?.querySelector(`[data-setting-path="${key}"]`);
    if (label) label.textContent = this.settingsDraft[key];
  }

  savePanelSettings() {
    const overlay = this.container?.querySelector("#pw-settings-overlay");
    if (!overlay || !this.settingsDraft) return;
    const next = { ...this.settingsDraft };
    overlay.querySelectorAll("[data-setting]").forEach((input) => {
      const key = input.dataset.setting;
      next[key] = input.type === "checkbox" ? input.checked : input.value;
    });
    const boundedNumber = (key, min, max) => {
      const value = Number(next[key]);
      if (!Number.isInteger(value) || value < min || value > max) throw new Error(`${key} must be a whole number from ${min} to ${max}.`);
      next[key] = value;
    };
    try {
      boundedNumber("port", 1, 65535);
      boundedNumber("mysqlPort", 1, 65535);
      boundedNumber("adminerPort", 1, 65535);
      boundedNumber("reloadSeconds", 1, 30);
    } catch (error) { return this.notice("Invalid setting", error.message, "warning"); }
    const oldSnippetsFolder = this.state.snippetsFolder;
    this.state = { ...this.state, ...next };
    this.saveState();
    this.configureReload();
    if (this.state.snippetsFolder && this.state.snippetsFolder !== oldSnippetsFolder) {
      this.ensureSnippetFile().catch((error) => this.notice("Custom snippets", error.message, "warning"));
    }
    this.refresh();
    this.closeSettings();
    this.notice("Settings saved", "Your PHP Workstation settings have been saved.", "success");
  }

  phpMyAdminInfo() {
    this.notice("phpMyAdmin", "phpMyAdmin is not bundled in this first release because it is a large dependency with extra PHP extensions. Adminer is the lightweight database GUI included here. You can still run an existing phpMyAdmin install by serving its folder with PHP.", "info");
  }

  showHelp() {
    const message = `This plugin runs commands in Acode's Alpine terminal environment. Install packages there first if missing:\n\napk update\napk add php php-cli php-mysqli mariadb mariadb-client curl nodejs npm\nnpm install -g prettier prettier-plugin-php\n\nPHP server/MySQL require a terminal environment that shares access to your project files. Some Android SAF/content:// providers cannot be mapped into Alpine; copy projects into shared Acode storage if needed. Adminer is downloaded only when you tap Open Adminer. Database services are local to this device; do not expose them to public networks.`;
    this.notice("Runtime & dependencies", message, "info");
  }

  notice(title, message, type = "info") {
    if (typeof acode.pushNotification === "function") acode.pushNotification(title, message, { type, autoClose: type !== "error" });
    else acode.alert(title, message);
  }

  destroy() {
    clearInterval(this.reloadTimer); clearTimeout(this.lintTimer);
    try { editorManager.off("file-content-changed", this.editorHandler); } catch (_) {}
    try { this.sidebar?.remove(APP_ID); } catch (_) {}
    try { document.getElementById("php-workstation-sidebar-icon-style")?.remove(); } catch (_) {}
    try { document.getElementById("php-workstation-main-css")?.remove(); } catch (_) {}
    try { this.commands?.removeCommand(`${PLUGIN_ID}.open`); } catch (_) {}
    try { acode.unregisterFormatter(PLUGIN_ID); } catch (_) {}
    for (const pid of [this.serverProcess, this.mysqlProcess, this.adminerProcess]) {
      try { if (pid && globalThis.Executor) Executor.stop(pid); } catch (_) {}
    }
  }

  registerFormatter() {
    acode.registerFormatter(PLUGIN_ID, ["php"], async () => {
      const view = editorManager.editor;
      if (!view) return;
      const output = await this.formatText(view.state.doc.toString(), editorManager.activeFile?.filename || "file.php");
      view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: output } });
    }, "PHP Workstation (Prettier PHP)");
  }
}

const plugin = new PHPWorkstation();
if (globalThis.acode) {
  const allSettings = acode.require("settings").value || {};
  const savedSettings = allSettings[PLUGIN_ID] || allSettings[LEGACY_PLUGIN_ID] || DEFAULTS;
  plugin.state = { ...DEFAULTS, ...savedSettings };
  delete plugin.state.mysqlLoginRequired;
  delete plugin.state.mysqlUser;
  acode.setPluginInit(PLUGIN_ID, async (baseUrl, page, options) => plugin.init(baseUrl, page, options), {
    list: plugin.settingItems(),
    cb: (key, value) => plugin.onSettingChange(key, value),
  });
  acode.setPluginUnmount(PLUGIN_ID, () => plugin.destroy());
}
})();
