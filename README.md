# ChatGPTM

ChatGPTM is a desktop-only Obsidian plugin that opens ChatGPT in the right sidebar.

---

## 한국어

ChatGPTM은 Obsidian 오른쪽 사이드바에서 ChatGPT를 열어 쓰기 위한 데스크톱 전용 플러그인입니다.

플러그인 ID와 설치 폴더 이름은 `chatgptm`입니다.

### 주요 기능

- Obsidian 오른쪽 사이드바에서 ChatGPT 열기
- 기본 홈 주소: `https://chatgpt.com`
- Electron `persist:<profileKey>` 파티션을 사용한 로그인 상태 유지
- ChatGPT 화면을 넓게 쓰기 위해 플러그인 자체 상단 브라우저 툴바 제거
- 패널 메뉴에서 뒤로가기, 앞으로가기, 새로고침, 홈, URL 복사, 외부 브라우저 열기 제공
- OpenAI 로그인 화면에서 일회용 코드 로그인 안내 표시
- 웹페이지에서 선택한 텍스트를 마지막 활성 노트에 삽입
- 선택한 텍스트가 없으면 현재 페이지를 Markdown 링크로 삽입

### 설치 방법

1. 이 저장소를 다운로드하거나 클론합니다.
2. 다음 세 파일을 Obsidian vault 안의 플러그인 폴더로 복사합니다.

```text
main.js
manifest.json
styles.css
```

3. 복사 대상 폴더는 아래와 같습니다.

```text
<vault>/.obsidian/plugins/chatgptm/
```

4. Obsidian을 다시 불러오거나 재시작합니다.
5. `설정 > 커뮤니티 플러그인`에서 **ChatGPTM**을 활성화합니다.

### 업데이트 방법

1. 최신 저장소를 받습니다.
2. `main.js`, `manifest.json`, `styles.css`를 기존 폴더에 덮어씁니다.
3. Obsidian에서 플러그인을 껐다 켜거나 Obsidian을 재시작합니다.

### 사용 방법

왼쪽 리본의 ChatGPTM 아이콘을 누르거나 명령어 팔레트에서 `Open ChatGPTM`을 실행합니다.

Google 계정으로 ChatGPT를 쓰는 경우, Obsidian 내부 webview에서는 Google 로그인이 막힐 수 있습니다. 이때 Google 계정 비밀번호를 입력하지 말고 다음 방식으로 로그인하세요.

1. ChatGPT 로그인 계정 이메일을 입력합니다.
2. 비밀번호 화면에서 **일회용 코드로 로그인**을 선택합니다.
3. 이메일로 받은 코드를 입력합니다.

ChatGPTM 탭의 메뉴에서 `Back`, `Forward`, `Reload`, `Home`, `Insert selection or link`, `Copy page URL`, `Open in external browser`, `Toggle DevTools`를 사용할 수 있습니다.

ChatGPTM 안의 페이지에서 텍스트를 선택한 뒤 `Insert selection or link`를 실행하면 마지막으로 활성화했던 Markdown 노트에 선택 텍스트가 삽입됩니다. 선택한 텍스트가 없으면 현재 페이지 제목과 URL이 Markdown 링크로 삽입됩니다.

### 설정

설정 화면에서 다음 값을 조정할 수 있습니다.

- Home URL
- Profile key
- User agent
- Zoom factor
- Default insert target

### 개발

```bash
npm install
npm run build
```

개발 중 감시 빌드:

```bash
npm run dev
```

타입 검사:

```bash
npm run typecheck
```

### 주의

ChatGPTM은 실제 Google Chrome 창, Chrome 프로필, Chrome 확장 프로그램을 가져오는 플러그인이 아닙니다. Obsidian의 Electron webview를 사용하므로 로그인 상태는 ChatGPTM webview 프로필에 별도로 저장됩니다.

Gemini처럼 Google 로그인이 필수인 서비스는 내부 webview에서 정상적으로 로그인되지 않을 수 있습니다.

---

## English

ChatGPTM is a desktop-only Obsidian plugin that opens ChatGPT in the right sidebar.

The plugin ID and installation folder name are `chatgptm`.

### Features

- Open ChatGPT in the Obsidian right sidebar
- Default home URL: `https://chatgpt.com`
- Persistent login profile through an Electron `persist:<profileKey>` partition
- No custom in-pane browser toolbar, so ChatGPT gets the full sidebar width
- Pane menu actions for back, forward, reload, home, copy URL, and external browser
- One-time-code login guidance on OpenAI login pages
- Insert selected webpage text into the last active note
- If no text is selected, insert the current page as a Markdown link

### Installation

1. Download or clone this repository.
2. Copy these three files into your Obsidian vault plugin folder.

```text
main.js
manifest.json
styles.css
```

3. The target folder is:

```text
<vault>/.obsidian/plugins/chatgptm/
```

4. Reload or restart Obsidian.
5. Enable **ChatGPTM** in `Settings > Community plugins`.

### Updating

1. Pull or download the latest repository files.
2. Replace `main.js`, `manifest.json`, and `styles.css` in the existing plugin folder.
3. Disable and re-enable the plugin, or restart Obsidian.

### Usage

Click the ChatGPTM ribbon icon, or run `Open ChatGPTM` from the command palette.

If your ChatGPT account uses Google sign-in, Google login may be blocked inside Obsidian's embedded webview. Do not enter your Google account password in the OpenAI password field.

Use this flow instead:

1. Enter your ChatGPT account email address.
2. On the password screen, choose **Log in with one-time code**.
3. Enter the code sent to your email.

Use the ChatGPTM pane menu for `Back`, `Forward`, `Reload`, `Home`, `Insert selection or link`, `Copy page URL`, `Open in external browser`, and `Toggle DevTools`.

Select text inside the ChatGPTM page and run `Insert selection or link`. The selected text is inserted into the last active Markdown note. If no text is selected, ChatGPTM inserts the current page title and URL as a Markdown link.

### Settings

The settings tab lets you change:

- Home URL
- Profile key
- User agent
- Zoom factor
- Default insert target

### Development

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

### Notes

ChatGPTM does not embed your real Google Chrome window, Chrome profile, or Chrome extensions. It uses Obsidian's Electron webview, so website logins are stored separately under the ChatGPTM webview profile.

Services that require Google sign-in, such as Gemini, may not log in correctly inside the embedded webview.
