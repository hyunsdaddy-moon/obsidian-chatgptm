import {
  addIcon,
  ItemView,
  MarkdownView,
  Menu,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  type WorkspaceLeaf,
} from 'obsidian';

const VIEW_TYPE_OPENGATEM = 'opengatem-view';
const PLUGIN_NAME = 'ChatGPTM';
const CHATGPT_ICON_ID = 'chatgptm-icon';
const DEFAULT_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const CHATGPT_ICON_SVG = `
<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <path fill="currentColor" fill-rule="evenodd" d="M9.53 1.43 L7.35 2.55 L5.77 4.91 L3.3 6.19 L1.84 8.21 L1.43 10.8 L2.81 13.95 L2.66 16.76 L3.6 18.82 L5.85 20.59 L9.07 20.89 L11.78 22.54 L14.44 22.54 L16.61 21.41 L18.19 19.05 L20.66 17.77 L22.12 15.75 L22.54 13.16 L21.15 10.01 L21.3 7.2 L20.14 4.88 L18.11 3.38 L14.89 3.07 L12.19 1.43 Z M14.25 14.55 L14.17 16.61 L9.9 19.09 L8.59 19.54 L6.86 19.43 L5.59 18.79 L4.65 17.81 L4.01 16.16 L4.09 14.96 L8.32 17.44 L8.92 17.55 Z M15.38 11.29 L17.06 12.3 L17.06 17.7 L16.91 18.45 L16.2 19.76 L15 20.77 L13.54 21.22 L11.89 21.07 L10.61 20.32 L14.92 17.85 L15.26 17.44 Z M11.96 9.34 L14.25 10.65 L14.25 13.28 L12 14.62 L9.71 13.28 L9.71 10.65 Z M14.77 7.72 L19.5 10.46 L20.77 12.07 L21.07 13.05 L21.07 14.25 L20.77 15.22 L20.14 16.24 L18.52 17.32 L18.41 11.96 L13.05 8.78 Z M5.44 6.64 L5.55 12 L10.91 15.19 L9.19 16.24 L4.46 13.5 L3.19 11.89 L2.89 10.88 L2.89 9.75 L3.19 8.74 L4.01 7.5 Z M19.95 7.8 L19.88 9 L15.64 6.52 L15.04 6.41 L9.71 9.41 L9.79 7.35 L14.29 4.76 L15.38 4.42 L17.14 4.54 L18.22 5.06 L19.31 6.15 Z M12.07 2.89 L13.35 3.64 L9.22 6 L8.7 6.52 L8.59 12.67 L6.9 11.66 L6.9 6.26 L7.05 5.47 L7.76 4.2 L8.96 3.19 L10.42 2.74 Z" />
</svg>`;

type InsertTarget = 'cursor' | 'end';

interface OpenGateMSettings {
  homeUrl: string;
  profileKey: string;
  userAgent: string;
  zoomFactor: number;
  insertTarget: InsertTarget;
}

const DEFAULT_SETTINGS: OpenGateMSettings = {
  homeUrl: 'https://chatgpt.com',
  profileKey: 'opengatem',
  userAgent: DEFAULT_USER_AGENT,
  zoomFactor: 1,
  insertTarget: 'cursor',
};

type WebviewElement = HTMLElement & {
  loadURL(url: string): Promise<void>;
  getURL(): string;
  getTitle?(): string;
  canGoBack(): boolean;
  canGoForward(): boolean;
  goBack(): void;
  goForward(): void;
  reload(): void;
  stop(): void;
  isLoading(): boolean;
  setZoomFactor(factor: number): void;
  executeJavaScript<T = unknown>(code: string): Promise<T>;
  openDevTools(): void;
  closeDevTools(): void;
  isDevToolsOpened(): boolean;
};

export default class OpenGateMPlugin extends Plugin {
  declare settings: OpenGateMSettings;
  private lastMarkdownView: MarkdownView | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();
    addIcon(CHATGPT_ICON_ID, CHATGPT_ICON_SVG);

    this.registerView(VIEW_TYPE_OPENGATEM, (leaf) => new OpenGateMView(leaf, this));

    this.addRibbonIcon(CHATGPT_ICON_ID, `Open ${PLUGIN_NAME}`, () => {
      void this.activateView();
    });

    this.addCommand({
      id: 'open-opengatem',
      name: `Open ${PLUGIN_NAME}`,
      callback: () => void this.activateView(),
    });

    this.addCommand({
      id: 'open-chatgpt',
      name: `Open ChatGPT in ${PLUGIN_NAME}`,
      callback: () => void this.activateView('https://chatgpt.com'),
    });

    this.addCommand({
      id: 'open-google',
      name: `Open Google in ${PLUGIN_NAME}`,
      callback: () => void this.activateView('https://www.google.com'),
    });

    this.addCommand({
      id: 'insert-current-page',
      name: `Insert current ${PLUGIN_NAME} page into active note`,
      callback: () => void this.insertCurrentPageFromOpenView(),
    });

    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.rememberMarkdownView()));
    this.registerEvent(this.app.workspace.on('file-open', () => this.rememberMarkdownView()));
    this.rememberMarkdownView();

    this.addSettingTab(new OpenGateMSettingTab(this));
  }

  onunload(): void {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_OPENGATEM);
  }

  async loadSettings(): Promise<void> {
    const data = await this.loadData();
    this.settings = {
      ...DEFAULT_SETTINGS,
      ...data,
      profileKey: sanitizeProfileKey(data?.profileKey || DEFAULT_SETTINGS.profileKey),
      insertTarget: data?.insertTarget === 'end' ? 'end' : 'cursor',
      zoomFactor: Number.isFinite(data?.zoomFactor) ? Number(data.zoomFactor) : DEFAULT_SETTINGS.zoomFactor,
    };
  }

  async saveSettings(): Promise<void> {
    this.settings.profileKey = sanitizeProfileKey(this.settings.profileKey);
    this.settings.zoomFactor = clampZoom(this.settings.zoomFactor);
    await this.saveData(this.settings);
  }

  async activateView(url?: string): Promise<void> {
    const { workspace } = this.app;
    let leaf = workspace.getLeavesOfType(VIEW_TYPE_OPENGATEM)[0];
    if (!leaf) {
      const rightLeaf = workspace.getRightLeaf(false);
      if (!rightLeaf) {
        new Notice('Could not open the right sidebar.');
        return;
      }
      leaf = rightLeaf;
      await leaf.setViewState({ type: VIEW_TYPE_OPENGATEM, active: true });
    }

    workspace.revealLeaf(leaf);
    const view = leaf.view;
    if (view instanceof OpenGateMView && url) {
      await view.navigate(url);
    }
  }

  async insertIntoLastMarkdown(text: string, target = this.settings.insertTarget): Promise<boolean> {
    const view = this.getTargetMarkdownView();
    if (!view?.editor || !view.file) {
      new Notice(`Open a note first, then insert from ${PLUGIN_NAME}.`);
      return false;
    }

    if (target === 'end') {
      const line = view.editor.lineCount() - 1;
      const ch = Math.max(0, view.editor.getLine(line).length);
      const prefix = view.editor.getValue().trim().length > 0 ? '\n\n' : '';
      view.editor.replaceRange(`${prefix}${text}`, { line, ch });
    } else {
      view.editor.replaceSelection(text);
    }

    new Notice(`Inserted into ${view.file.basename}.`);
    return true;
  }

  getTargetMarkdownView(): MarkdownView | null {
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (active?.file) {
      this.lastMarkdownView = active;
      return active;
    }

    if (this.lastMarkdownView?.file) return this.lastMarkdownView;

    for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
      if (leaf.view instanceof MarkdownView && leaf.view.file) {
        this.lastMarkdownView = leaf.view;
        return leaf.view;
      }
    }

    return null;
  }

  private rememberMarkdownView(): void {
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (active?.file) this.lastMarkdownView = active;
  }

  private async insertCurrentPageFromOpenView(): Promise<void> {
    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE_OPENGATEM)[0]?.view;
    if (view instanceof OpenGateMView) {
      await view.insertSelectionOrLink();
      return;
    }
    new Notice(`Open ${PLUGIN_NAME} first.`);
  }
}

class OpenGateMView extends ItemView {
  private plugin: OpenGateMPlugin;
  private webview: WebviewElement | null = null;
  private loginHintEl: HTMLElement | null = null;
  private statusEl: HTMLElement | null = null;
  private title = PLUGIN_NAME;

  constructor(leaf: WorkspaceLeaf, plugin: OpenGateMPlugin) {
    super(leaf);
    this.plugin = plugin;
  }

  getViewType(): string {
    return VIEW_TYPE_OPENGATEM;
  }

  getDisplayText(): string {
    return this.title || PLUGIN_NAME;
  }

  getIcon(): string {
    return CHATGPT_ICON_ID;
  }

  async onOpen(): Promise<void> {
    const container = this.containerEl.children[1] as HTMLElement;
    container.empty();
    container.addClass('ogm-view');

    this.buildLoginHint(container);
    this.buildWebview(container);
  }

  async onClose(): Promise<void> {
    this.webview?.remove();
    this.webview = null;
  }

  onPaneMenu(menu: Menu, source: string): void {
    super.onPaneMenu(menu, source);
    menu.addItem((item) => item
      .setTitle('Back')
      .setIcon('arrow-left')
      .onClick(() => {
        if (this.webview?.canGoBack()) this.webview.goBack();
      }));
    menu.addItem((item) => item
      .setTitle('Forward')
      .setIcon('arrow-right')
      .onClick(() => {
        if (this.webview?.canGoForward()) this.webview.goForward();
      }));
    menu.addItem((item) => item
      .setTitle('Reload')
      .setIcon('rotate-cw')
      .onClick(() => this.webview?.reload()));
    menu.addItem((item) => item
      .setTitle('Home')
      .setIcon('home')
      .onClick(() => void this.navigate(this.plugin.settings.homeUrl)));
    menu.addItem((item) => item
      .setTitle('Insert selection or link')
      .setIcon('plus-square')
      .onClick(() => void this.insertSelectionOrLink()));
    menu.addItem((item) => item
      .setTitle('Copy page URL')
      .setIcon('copy')
      .onClick(() => void this.copyCurrentUrl()));
    menu.addItem((item) => item
      .setTitle('Toggle DevTools')
      .setIcon('file-cog')
      .onClick(() => this.toggleDevTools()));
    menu.addItem((item) => item
      .setTitle('Open in external browser')
      .setIcon('external-link')
      .onClick(() => this.openExternal()));
  }

  async navigate(input: string): Promise<void> {
    const url = normalizeUrl(input);
    if (!this.webview) {
      return;
    }

    try {
      if (this.webview.isLoading()) this.webview.stop();
      await this.webview.loadURL(url);
      this.setStatus(url);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.setStatus(`Navigation failed: ${message}`);
      new Notice(`${PLUGIN_NAME} navigation failed: ${message}`);
    }
  }

  async insertSelectionOrLink(): Promise<void> {
    const selected = (await this.getSelectedText()).trim();
    if (selected) {
      await this.plugin.insertIntoLastMarkdown(selected, this.plugin.settings.insertTarget);
      return;
    }

    const url = this.getCurrentUrl();
    const pageTitle = (await this.getPageTitle()).trim() || url;
    const markdownLink = `[${escapeMarkdownLinkText(pageTitle)}](${url})`;
    await this.plugin.insertIntoLastMarkdown(markdownLink, this.plugin.settings.insertTarget);
  }

  private buildWebview(container: HTMLElement): void {
    const frameWrap = container.createDiv({ cls: 'ogm-frame-wrap' });
    this.statusEl = container.createDiv({ cls: 'ogm-status' });

    const webview = document.createElement('webview') as WebviewElement;
    webview.addClass('ogm-webview');
    webview.setAttribute('partition', `persist:${sanitizeProfileKey(this.plugin.settings.profileKey)}`);
    webview.setAttribute('src', normalizeUrl(this.plugin.settings.homeUrl));
    webview.setAttribute('httpreferrer', this.plugin.settings.homeUrl);
    webview.setAttribute('allowpopups', 'true');
    webview.setAttribute('useragent', this.plugin.settings.userAgent || DEFAULT_USER_AGENT);

    webview.addEventListener('dom-ready', () => {
      webview.setZoomFactor(clampZoom(this.plugin.settings.zoomFactor));
      this.syncFromWebview();
    });
    webview.addEventListener('did-start-loading', () => this.setLoading(true));
    webview.addEventListener('did-stop-loading', () => {
      this.setLoading(false);
      this.syncFromWebview();
    });
    webview.addEventListener('did-navigate', () => this.syncFromWebview());
    webview.addEventListener('did-navigate-in-page', () => this.syncFromWebview());
    webview.addEventListener('page-title-updated', () => this.syncFromWebview());
    webview.addEventListener('did-fail-load', (event: Event) => {
      const detail = event as Event & { errorDescription?: string };
      if (detail.errorDescription) this.setStatus(detail.errorDescription);
    });

    frameWrap.appendChild(webview);
    this.webview = webview;
    this.syncFromWebview();
  }

  private buildLoginHint(container: HTMLElement): void {
    const hint = container.createDiv({ cls: 'ogm-login-hint' });
    hint.createEl('strong', { text: 'ChatGPT 로그인 안내' });
    hint.createEl('span', {
      text: ' Google 계정 비밀번호를 입력하지 말고, ChatGPT 로그인 계정 이름(이메일)을 입력한 뒤 "일회용 코드로 로그인"을 사용하세요.',
    });
    this.loginHintEl = hint;
  }

  private syncFromWebview(): void {
    const url = this.getCurrentUrl();
    this.title = this.webview?.getTitle?.() || PLUGIN_NAME;
    this.setStatus(url);
    this.updateLoginHint(url);
  }

  private setLoading(isLoading: boolean): void {
    this.containerEl.toggleClass('is-loading', isLoading);
  }

  private setStatus(text: string): void {
    this.statusEl?.setText(text);
  }

  private getCurrentUrl(): string {
    try {
      return this.webview?.getURL() || this.plugin.settings.homeUrl;
    } catch {
      return this.plugin.settings.homeUrl;
    }
  }

  private updateLoginHint(url: string): void {
    this.loginHintEl?.toggleClass('is-visible', isChatGPTLoginUrl(url));
  }

  private async getSelectedText(): Promise<string> {
    return this.executeInWebview<string>(`
      (() => {
        const selection = window.getSelection ? window.getSelection() : null;
        return selection ? selection.toString() : '';
      })()
    `, '');
  }

  private async getPageTitle(): Promise<string> {
    const fallback = this.webview?.getTitle?.() || '';
    return this.executeInWebview<string>('document.title || location.href', fallback);
  }

  private async executeInWebview<T>(code: string, fallback: T): Promise<T> {
    try {
      if (!this.webview) return fallback;
      return await this.webview.executeJavaScript<T>(code);
    } catch {
      return fallback;
    }
  }

  private async copyCurrentUrl(): Promise<void> {
    const url = this.getCurrentUrl();
    try {
      await navigator.clipboard.writeText(url);
      new Notice(`${PLUGIN_NAME} URL copied.`);
    } catch {
      new Notice(url);
    }
  }

  private openExternal(): void {
    window.open(this.getCurrentUrl());
  }

  private toggleDevTools(): void {
    if (!this.webview) return;
    if (this.webview.isDevToolsOpened()) {
      this.webview.closeDevTools();
    } else {
      this.webview.openDevTools();
    }
  }
}

class OpenGateMSettingTab extends PluginSettingTab {
  plugin: OpenGateMPlugin;

  constructor(plugin: OpenGateMPlugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl('h2', { text: PLUGIN_NAME });

    containerEl.createEl('p', {
      text: `${PLUGIN_NAME} keeps a persistent right-side webview for ChatGPT. If Google login is blocked, use the ChatGPT email address and one-time code login.`,
    });

    new Setting(containerEl)
      .setName('Home URL')
      .setDesc(`The page opened by the ribbon icon and Open ${PLUGIN_NAME} command.`)
      .addText((text) => text
        .setPlaceholder('https://chatgpt.com')
        .setValue(this.plugin.settings.homeUrl)
        .onChange(async (value) => {
          this.plugin.settings.homeUrl = normalizeUrl(value || DEFAULT_SETTINGS.homeUrl);
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Profile key')
      .setDesc('Used as the persistent Electron webview partition. Change this only if you want a separate login profile.')
      .addText((text) => text
        .setPlaceholder('opengatem')
        .setValue(this.plugin.settings.profileKey)
        .onChange(async (value) => {
          this.plugin.settings.profileKey = sanitizeProfileKey(value || DEFAULT_SETTINGS.profileKey);
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('User agent')
      .setDesc('A Chrome-like user agent helps sites avoid rejecting Obsidian/Electron.')
      .addTextArea((text) => {
        text
          .setValue(this.plugin.settings.userAgent)
          .onChange(async (value) => {
            this.plugin.settings.userAgent = value.trim() || DEFAULT_USER_AGENT;
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 3;
        text.inputEl.style.width = '100%';
      });

    new Setting(containerEl)
      .setName('Zoom factor')
      .setDesc('Use 1 for 100%, 0.9 for 90%, 1.1 for 110%.')
      .addText((text) => text
        .setPlaceholder('1')
        .setValue(String(this.plugin.settings.zoomFactor))
        .onChange(async (value) => {
          this.plugin.settings.zoomFactor = clampZoom(Number(value));
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Default insert target')
      .setDesc('Cursor inserts into the last active note cursor. End appends to the end of that note.')
      .addDropdown((dropdown) => dropdown
        .addOption('cursor', 'Cursor')
        .addOption('end', 'End of note')
        .setValue(this.plugin.settings.insertTarget)
        .onChange(async (value) => {
          this.plugin.settings.insertTarget = value === 'end' ? 'end' : 'cursor';
          await this.plugin.saveSettings();
        }));

    new Setting(containerEl)
      .setName('Reset browser settings')
      .setDesc('Restore URL, profile key, user agent, zoom, and insert target defaults.')
      .addButton((button) => button
        .setButtonText('Reset')
        .onClick(async () => {
          this.plugin.settings = { ...DEFAULT_SETTINGS };
          await this.plugin.saveSettings();
          this.display();
          new Notice(`${PLUGIN_NAME} settings reset.`);
        }));
  }
}

function normalizeUrl(input: string): string {
  const value = input.trim();
  if (!value) return DEFAULT_SETTINGS.homeUrl;
  if (value === 'about:blank') return value;
  if (/^[a-z][a-z\d+\-.]*:/i.test(value)) return value;
  if (/\s/.test(value) || !value.includes('.')) {
    return `https://www.google.com/search?q=${encodeURIComponent(value)}`;
  }
  return `https://${value}`;
}

function sanitizeProfileKey(value: string): string {
  return (value || DEFAULT_SETTINGS.profileKey)
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    || DEFAULT_SETTINGS.profileKey;
}

function clampZoom(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(2, Math.max(0.5, value));
}

function escapeMarkdownLinkText(text: string): string {
  return text.replace(/[[\]\\]/g, '\\$&').replace(/\s+/g, ' ').trim();
}

function isChatGPTLoginUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    return host === 'auth.openai.com'
      || (host.endsWith('chatgpt.com') && /login|log-in|signin|sign-in|auth/.test(path));
  } catch {
    return false;
  }
}
