# MultiCursor MCP desktop extension

MCP launcher and direct-install marketplace for MultiCursor. The launcher and fixture are the same as the 0.4.64 Claude review package. The native desktop application is installed separately. This repository is a direct distribution source; it does not indicate approval or publication in OpenAI's public directory.

## Direct install in ChatGPT desktop / Codex

Requires macOS on Apple silicon, MultiCursor 0.4.64 or later, Node.js 18 or later, and a Codex CLI with `plugin marketplace` and `plugin add` commands. Install and open [MultiCursor](https://multicursor.speciai.kr/), enable AI connections, and grant the app the permissions needed for your workflow.

For a new installation:

```sh
codex plugin marketplace add kimlawtech/multicursor-mcp
codex plugin add multicursor@multicursor-direct
```

Start a new Codex conversation. In supported ChatGPT desktop Work/Codex surfaces, choose **MultiCursor · Direct install** in the Plugins Directory and select MultiCursor. If the source is not visible, finish your current work and restart the desktop app. Client and workspace policy can restrict installation. This is a local desktop integration; it does not add desktop control to a cloud-only ChatGPT web conversation.

**Already connected directly?** If your configuration already has an enabled `mcp_servers.multicursor`, add only the marketplace first. Keep the existing connection, or disable it when switching to the plugin. Enabling both creates duplicate MCP connections. The plugin uses the distinct server name `multicursor_plugin` so a disabled direct entry cannot shadow it. Adding the marketplace alone makes the plugin available without installing it or replacing any other marketplace.

Check discovery and installation:

```sh
codex plugin list --marketplace multicursor-direct --available --json
```

For a checkout or a downloaded source ZIP, extract it and run these commands from the extracted folder instead:

```sh
codex plugin marketplace add .
codex plugin add multicursor@multicursor-direct
```

The source folder must remain in place for a local-path marketplace. The Git source is preferable for updates. To update, run `codex plugin marketplace upgrade multicursor-direct`, then inspect the plugin and its enabled state before starting a new conversation. To remove this plugin, use `codex plugin remove multicursor@multicursor-direct`; `codex plugin marketplace remove multicursor-direct` removes this catalog only.

From a checkout, `npm test` checks package wiring and stream forwarding. `npm run check` verifies the installed native app's signature/version, MCP initialization, tool discovery, and clean EOF shutdown through the actual launcher. It makes no model call and does not read or change app windows. A successful check is not a browser-workflow test or public directory approval.

Official references: [local marketplace installation](https://developers.openai.com/plugins/build/plugins#install-a-local-plugin-manually), [desktop-only public submission](https://developers.openai.com/plugins/deploy/desktop-only).

- [Download the Claude extension](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/MultiCursor-Claude-0.4.64.mcpb)
- [Native app, ChatGPT package, video, and checksums](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/index.html)
- [Reviewer setup](REVIEW.md)

# MultiCursor desktop integration

This package requires MultiCursor macOS 0.4.64 or later. The launcher refuses older macOS builds so updated tool descriptions cannot silently run against an older app. The submission candidate targets macOS Apple silicon; Windows feature parity remains a separate QA requirement.

The launcher forwards the host's JavaScript input/output streams to the native bridge. This supports both ordinary Node.js and Claude Desktop's IPC-backed built-in runtime; inheriting OS file descriptors does not work in the latter.

MultiCursor lets an assistant use a separate virtual pointer in a local app or browser while the user works in another window. This package connects to the separately installed [MultiCursor desktop app](https://multicursor.speciai.kr/) through stdio. The desktop app must be open with AI program connections enabled. The launcher uses the app's existing local bridge.

## Install for testing

This submission candidate is for macOS on Apple silicon. The launcher contains a Windows path for development, but Windows is not included in this reviewed release.

- On macOS, install `MultiCursor.app` in `/Applications` or `~/Applications`. The launcher checks the app's Developer ID before starting it. Grant accessibility permissions for pointer and keyboard features. Screen capture has its own permission.
- On Windows, download the app from the official site and extract the complete app to `%LOCALAPPDATA%\Programs\MultiCursor`. Keep the executable, assets and dependencies together. Claude Desktop also accepts an explicit executable path in the extension settings. The Windows launcher checks the executable path. Verify the published download checksum before installing.
- Install the `.mcpb` in Claude Desktop's extension settings to test the Claude package. For ChatGPT or Codex, use the local-only plugin ZIP with an organization or local development environment that supports stdio plugins. The launcher requires Node.js 18 or later. Claude Desktop provides a Node.js runtime for desktop extensions.

## Review workflow

1. Connect and list tools. Use the included `review-fixture.html` and follow `REVIEW.md`. Reuse existing review windows where possible and select the target window. On Windows, pass the target window ID to follow-up actions.
2. With a different foreground window, read a test form, fill a field, and click a benign test button. Observe both windows and verify the change only in the chosen window.
3. Try a high-impact test button with fabricated data. Verify denial, approval for one attempt, and approval persistence only where the installed app exposes it. Use a local test page and check what was actually submitted.
4. Close the work window, stop AI actions, or turn off the connection, then verify that the requested action is refused. Review the installed app's supported browser and approval behavior before testing on live services.

Tool output can contain local window text, images, or allowed file data. The client may process those results using its own service. Test with synthetic data and review local app permissions before use. The launcher starts the existing stdio bridge and the app authenticates its loopback requests using a locally stored token. [MultiCursor privacy policy](https://multicursor.speciai.kr/privacy.html)

## Build packages

From the repository root, run `node integrations/mcp/package.mjs <version> <output-directory> [review-base-https-url]`. The optional review directory links to the version-matched native app and actual recording. Verify those downloads before using the links in a submission. Package the `claude` directory with the official MCPB CLI. Zip the contents of `openai` with `plugin.json` and `mcp.json` at the archive root. The package version identifies the desktop build used for review; the launcher does not bundle or upgrade that app. Check the separately supplied native app version before reviewing. Local schema validation is not directory acceptance.

For 0.4.64, retain separate actual results for (1) release followed by URL-only reopen in the same work browser and fresh inspection before input, (2) automatic creation of a dedicated AI work window when no usable window exists, (3) the dedicated work browser closing when its connection ends, and (4) the Android phone scenarios in `REVIEW.md`. Earlier-version recordings and generated review URLs do not establish that this candidate passed. Package generation does not check whether the linked app or recording exists.

Claude desktop extensions use the [desktop extension submission form](https://clau.de/desktop-extention-submission). OpenAI local MCP submissions require an approved submitting organization; see the [desktop-only submission requirements](https://developers.openai.com/plugins/deploy/desktop-only). A reviewer-accessible recording of the tested workflow must be provided for OpenAI MCP review. The sample review cases describe expected results, not a claim that those workflows have passed on every supported platform.

## Work-window and file workflow

Continue in the connection’s existing work window; call `work_window` only when its state is needed. In automatic assignment mode, `open(url)` prefers the current window and selects another permitted existing window only when a new assignment is needed. When no usable window exists, the app creates a dedicated AI work window in the background by default and assigns it to the connection; the user can turn this off per cursor ("Create a work window automatically when none exists"), in which case `open` returns `existingWindowRequired`. The user's ordinary browser windows are never used unless the user registered them in the role settings after checking their accounts. Explicit window/workspace targets, fixed windows and signed-in bindings remain exact. Use `new: true` only for a user-requested separate window. Covered windows support element actions, and minimized AI-browser windows support reading and selected AX button actions. Unsupported hidden-window input waits without raising a window. Physical-cursor drag (`real: true`) is disabled.

If permitted windows are busy, `open` waits for a bounded interval and may return `windowAssignmentPending` with `retryAfterMs`. Retry the same request after that interval or work on something else; do not ask the user to disconnect another assistant. Once the task is complete, send explicit `status(state: "idle")` for configured automatic release, or call `release_window`. Release preserves the connection, browser, tabs and history, and the next `open` from the same connection continues in the same work browser rather than starting another one. Before further input, call `open` and read the newly assigned window. When the connection itself ends, the app closes that connection's windows in the shared AI Chrome by default (and the Chrome itself once no window is left), keeping sign-ins for the next connection; the user can instead choose to delete the work profile or leave the window open. The user's own browser windows and registered windows are never closed. Waiting for an answer is not task completion: keep `thinking` or `working` while waiting.

A work browser can disappear while a task is running (the user quit it, it crashed, or the app closed an unowned one). Actions then return `noWindow` with `retryable: true` and `recovery: "open"`. This is not a task failure: call `open` again with the intended URL, which reopens a window in the same workspace and profile with its sign-ins, then read the page again. Report to the user only if the same `open` is refused twice. A dedicated AI work browser whose connection is gone and which no connection has used for 10 minutes is closed by a periodic check unless the user chose to leave windows open; its profile and sign-ins remain.

Input to a window of the AI Chrome goes straight to the connection's work tab over that browser's local debugging connection. It works while the work tab is behind another tab, the window is covered, or the user is typing in Chrome in front, and it does not change the user's selected tab, keyboard focus or foreground app. If the user selects another tab in that window, `elements`, `page_text`, `click_element`, `fill`, `type`, `key` and `window_image` keep acting on the work tab and report `tab: "background"`; element IDs read from the earlier front tab are refused with `noElement` and must be read again. Chrome's own shortcuts do not reach the browser this way: `key` returns `browserShortcut` for the find bar, address bar, new or closed tabs and tab switching (use `page_text`, `elements(query)`, `open` or `close_window`), and performs reload and history back/forward in the work tab. A link that opens a new tab from the work tab becomes the work tab. The user's own browser windows registered in role settings still receive ordinary input, which needs the work tab in front. The user can turn this off in Settings ("Send input straight to the AI Chrome work tab").

Some identity providers refuse sign-in in a browser that has a remote-debugging connection. When such a refusal page is detected (English and Korean wording), the result carries `site: "loginRequired"`. For a dedicated AI work browser it also carries `recovery: "reopenForLogin"`: close that window with `close_window`, call `open` with the same URL, and tell the user with `say` to sign in there themselves. That one browser run starts without the debugging connection, so this window may come to the front and quiet navigation and `upload` are unavailable in it; after that browser exits, later runs return to background operation with the sign-in kept in the profile. The app does not disguise the browser, copy cookies or enter credentials. A window the user connected with "Connect signed-in window" stays connected to that same assistant connection when only the app restarts, as long as that connection's bridge process and that exact browser window are still running; any other connection, a new bridge process or a different window must be connected by the user again. A sign-in restriction on a window is lifted once that window leaves the identity provider's pages.

Open the intended session’s question panel in Monitor, add local text, images or files, then explicitly submit the question. Its next `messages` call receives the submitted material; other sessions must not receive it. Attaching material to a draft alone does not send it, wake the assistant or upload it to a website. Use `upload` for an authorized website attachment and verify the page result. An existing picker uses `upload(dialog: true, window: pickerID, files: [absolutePath])`. Actual native drag gestures and host attachment rendering require separate platform QA.

## Android phone workflow

`phone` works with an Android device the user connected over USB or wireless debugging (adb must be installed and the user must accept the debugging prompt on the device). Call `phone(op: "connect", serial: ...)` first; `devices` lists serials. One connection holds one device exclusively: another connection gets `phoneInUse`, and a lost device is never replaced by a different one. `session` reports the binding and `release` returns the device; ending the connection also returns it.

Read the screen with `elements` or `screenshot` before tapping or typing. Each read returns a `phoneGeneration`; element references are valid only for that generation. After a reconnect, an adb server restart, a screen rotation, a human takeover or a command whose outcome is unknown, earlier references are refused (`phoneConnectionChanged`, `phoneFreshReadRequired`) and the screen must be read again. Banking, payment, password-manager, settings, permission and installer screens are refused for reading and input. Send, pay and delete controls ask the user on the computer first.

In the app's Monitor the user sees a view-only preview of the device and can press "I'll control it", which stops assistant reading and input at once (`phoneManualControl`) until they press resume, or disconnect the device. The user can also open a phone screen window ("Show screen") for any connected Android device and operate it with the mouse and keyboard; on a device an assistant holds, the first human press takes over in the same way and assistant access resumes a few seconds after the last human input unless automatic resume is turned off. `phoneManualControl` is not a failure: wait about five seconds, read the screen again and continue, and use `say` only if it lasts longer than 30 seconds. The phone screen window is excluded from screen capture and belongs to the app itself, so an assistant cannot read or press it through window tools. To read the screen quickly the app copies a small read-only helper to `/data/local/tmp/mc-phone-helper.jar` on the device and runs it with shell permission while the device is held; it is not an installed app, performs no input, stops when the device is released, taken over or idle for 60 seconds, and other UI-automation tools cannot read that device while it runs. iPhone support is limited to the macOS iPhone Mirroring window (`serial: "iphone"`).

Use `scroll_to` for controls below the fold. Existing AI login sessions are selected by the explicit `browser_account` alias. Passwords entered by the user in app settings can be used with `fill_secret(mode: "login", account: ...)`, subject to origin/profile checks and approval. Never put a password in tool arguments.
