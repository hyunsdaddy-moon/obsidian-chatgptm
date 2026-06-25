# ChatGPTM

ChatGPTM is a desktop-only Obsidian plugin that opens ChatGPT in the right sidebar.

It is based on the original OpenGateM workflow, but adjusted for ChatGPT: name, icon, login guidance, and a cleaner full-width sidebar view. The internal plugin id remains `opengatem` so existing installs and webview login profiles can keep working.

## Features

- Open ChatGPT in the Obsidian right sidebar
- Default home URL: `https://chatgpt.com`
- Persistent login profile through an Electron `persist:<profileKey>` partition
- No custom in-pane browser toolbar, so ChatGPT gets the full sidebar width
- Pane menu actions for back, forward, reload, home, copy URL, and external browser
- One-time-code login guidance on OpenAI login pages
- Insert selected webpage text into the last active note
- If no text is selected, insert the current page as a Markdown link

## Installation

1. Download or clone this repository.
2. Copy these three files into your Obsidian vault plugin folder.

```text
main.js
manifest.json
styles.css
```

3. The target folder is:

```text
<vault>/.obsidian/plugins/opengatem/
```

4. Reload or restart Obsidian.
5. Enable **ChatGPTM** in `Settings > Community plugins`.

## Updating

1. Pull or download the latest repository files.
2. Replace `main.js`, `manifest.json`, and `styles.css` in the existing plugin folder.
3. Disable and re-enable the plugin, or restart Obsidian.

## Usage

### Open ChatGPT

- Click the ChatGPTM ribbon icon.
- Or run `Open ChatGPTM` from the command palette.

### Login

If your ChatGPT account uses Google sign-in, Google login may be blocked inside Obsidian's embedded webview. Do not enter your Google account password in the OpenAI password field.

Use this flow instead:

1. Enter your ChatGPT account email address.
2. On the password screen, choose **Log in with one-time code**.
3. Enter the code sent to your email.

### Pane Menu

Use the ChatGPTM pane menu for:

- Back
- Forward
- Reload
- Home
- Insert selection or link
- Copy page URL
- Open in external browser
- Toggle DevTools

### Insert Into Notes

Select text inside the ChatGPTM page and run `Insert selection or link`. The selected text is inserted into the last active Markdown note.

If no text is selected, ChatGPTM inserts the current page title and URL as a Markdown link.

## Settings

The settings tab lets you change:

- Home URL
- Profile key
- User agent
- Zoom factor
- Default insert target

## Development

```bash
npm install
npm run build
```

Watch mode:

```bash
npm run dev
```

Type check:

```bash
npm run typecheck
```

## Notes

ChatGPTM does not embed your real Google Chrome window, Chrome profile, or Chrome extensions. It uses Obsidian's Electron webview, so website logins are stored separately under the ChatGPTM webview profile.

Services that require Google sign-in, such as Gemini, may not log in correctly inside the embedded webview.
