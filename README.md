# MultiCursor MCP desktop extension

MCP launcher and direct-install marketplace for MultiCursor. The launcher and fixture remain the same as the 0.4.55 revision 2 Claude review package. The native desktop application is installed separately. This repository is a direct distribution source; it does not indicate approval or publication in OpenAI's public directory.

## Direct install in ChatGPT desktop / Codex

Requires macOS on Apple silicon, MultiCursor 0.4.55 or later, Node.js 18 or later, and a Codex CLI with `plugin marketplace` and `plugin add` commands. Install and open [MultiCursor](https://multicursor.speciai.kr/), enable AI connections, and grant the app the permissions needed for your workflow.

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

- [Download the Claude extension](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.55-20261204-r2/MultiCursor-Claude-0.4.55.mcpb)
- [Native app, ChatGPT package, video, and checksums](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.55-20261204-r2/index.html)
- [Reviewer setup](REVIEW.md)

# MultiCursor desktop integration

This package requires MultiCursor macOS 0.4.55 or later. The launcher refuses older macOS builds so updated tool descriptions cannot silently run against an older app. The submitted package targets macOS Apple silicon; Windows feature parity remains a separate QA requirement.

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

For local or Git marketplace installation, use this repository directly; no packaging command is needed. The root `plugin.json` and `mcp.json` declare the portable plugin, and `.agents/plugins/marketplace.json` exposes it in the local catalog. `manifest.json` remains the Claude extension manifest. The existing review downloads above remain immutable. The package version identifies the desktop build used for the original review; the launcher does not bundle or upgrade that app. Check the separately supplied native app version before reviewing. Local validation is not directory acceptance.

Claude desktop extensions use the [desktop extension submission form](https://clau.de/desktop-extention-submission). OpenAI local MCP submissions require an approved submitting organization; see the [desktop-only submission requirements](https://developers.openai.com/plugins/deploy/desktop-only). A reviewer-accessible recording of the tested workflow must be provided for OpenAI MCP review. The sample review cases describe expected results, not a claim that those workflows have passed on every supported platform.

## Work-window and file workflow

Call `work_window` to resume the connection’s existing work. Use `windows` only when no work window has been assigned. Repeated `open` reuses the assigned window; use `new: true` only for a user-requested separate window. Covered windows support element actions, and minimized AI-browser windows support reading and selected AX button actions. Unsupported hidden-window input waits without raising a window. Physical-cursor drag (`real: true`) is disabled.

On macOS, drop local files onto the intended session’s card in Monitor. Its next `messages` call returns file metadata in `files`; other sessions do not receive those attachments. Disconnecting discards pending attachments. Dropping a file does not upload it. Use `upload` for an authorized website attachment and verify the page result. An existing picker uses `upload(dialog: true, window: pickerID, files: [absolutePath])`.

Use `scroll_to` for controls below the fold. Existing AI login sessions are selected by the explicit `browser_account` alias. Passwords entered by the user in app settings can be used with `fill_secret(mode: "login", account: ...)`, subject to origin/profile checks and approval. Never put a password in tool arguments.
