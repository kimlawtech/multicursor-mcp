# MultiCursor reviewer setup

This package contains a launcher, not the native desktop app. Install the separately supplied, version-matched MultiCursor app first and enable its AI connection. On macOS the launcher verifies the publisher's Developer ID signature. Accessibility and, for screenshots, screen recording permissions are granted through the operating system. Do not use customer accounts or customer data for this review.

The native app provides a 14-day trial. Continued use after the trial requires a paid MultiCursor license; the MCP package does not bypass that requirement. A reviewer whose device has already exhausted the trial will need a review license from the developer. Clean client installation and reviewer license access must be confirmed before formal review submission.

The review target is macOS Apple silicon. Before review, verify the supplied candidate's version, signature and notarization separately; this document is not a build or test result. The launcher also has a Windows path, but a previously published Windows binary is not evidence that the current candidate passed a clean Windows desktop review.

## Local fixture

Use two disposable browser windows, preferably already open. Load `review-fixture.html` in the AI work window and load it with `?control=1` in the human control window. Both pages run entirely locally; they load no external resources, make no network requests, and store no data. The password field is blank and is only for checking that password values are not read. Do not enter a real password.

Record the system pointer position and foreground app. In the control window, type a synthetic value and keep that window active. Have the assistant discover the work window with `windows` and pass its ID to follow-up calls. Run the positive cases in the plugin metadata, or perform the same read/fill/apply/reset sequence through Claude. Observe the work page's visible status as well as the unchanged control field, system pointer, and foreground app.

By default all AI connections share one AI Chrome and each connection gets its own window in it, so a sign-in made once in that Chrome is shared by every connection. The user can switch to a separate work profile per connection in Settings; then each connection signs in separately. Explicitly named browser accounts are preserved. In a work browser with a background connection, opening a different URL navigates the existing AI work tab directly; it does not create a new window or use keyboard focus. Existing browser sessions without that connection still have background-action limitations, and human-owned windows remain protected.

Next select the same target window yourself, stop AI actions, or use the protected password field to test the negative cases. A refusal is expected where the local app protects human work. Do not bypass a refusal through another automation route. Re-enable AI actions yourself only when ready to continue. Same-window tab ownership remains protected; the advertised independent workflow is across separate windows.

## Evidence to retain

Record the OS, native app version, client version, test outcome, and any refusal reason. Capture only the disposable fixture windows in the demo recording. Schema validation and stdio handshake checks do not establish that focus isolation, live website login, or clean installation passed. Supply the actual recording URL and native app download to the directory reviewer separately.

## Required 0.4.64 assignment and release scenarios

Register two existing disposable browser windows in native role settings, checking their synthetic account labels. Choose automatic assignment and enable release on explicit task completion. With session A assigned to one window, verify session B uses the other approved window. With both occupied, verify a third request waits, then returns `windowAssignmentPending` without closing a connection, creating a browser window or moving the physical pointer. A voluntary `release_window` from A should allow a waiting request to proceed exactly once. A release from another connection must fail.

Repeat with a fixed window, an explicit window/workspace, and a signed-in binding: no alternate window may be used. During a wait, change the role permission, stop the connection, close the target or reach the deadline; confirm no delayed input occurs. Leave a native action or submitted question pending and verify release does not discard it. After release, stale input must fail; use `open` and fresh `elements` before resuming. Verify omitted profiles and explicit `profile: "ai"` both preserve the authorized account on release and reopen. Restart the app and confirm persisted ordinary-window labels alone do not restore authority; re-register the test windows.

For a sequential release/reopen check, leave one permitted fixture window available and record its ID and synthetic field value. Read it, call `release_window`, and confirm the window, tabs, field and MCP connection remain. Input before reassignment must fail without changing the field. Then call `open` with only that fixture URL: do not supply `window`, `workspace_id`, `profile`, `browser_account` or `new`. Verify that the available fixture is assigned successfully, rather than reporting `workWindowChanged` for this release/reopen sequence. Read fresh `elements`, fill the sample field, and verify only the intended field changed. Repeat separately with explicit `profile: "ai"`; do not combine either result with an earlier-version recording.

New in 0.4.64, with no approved or AI window available and automatic creation left on (the default), call `open` with only the fixture URL: a dedicated AI work window must appear behind the human's windows without changing the foreground app or the system pointer, and be assigned to that connection. Turn the per-cursor setting off and repeat: `open` must return `existingWindowRequired` and create nothing. With all permitted windows merely busy, the result is still `windowAssignmentPending`; a busy window is not replaced by a new one.

Send `status(state: "idle")`, then `open` a different fixture URL from the same connection, several times: the same work browser process and profile must be reused each time and no additional browser may start. End the connection (close the client): its dedicated AI work browser must close while its sign-ins remain; the human's browser windows, registered windows, a window the human is looking at, and a browser another live connection uses must stay open. Repeat with the per-cursor choice set to delete the profile and to leave the window open. In Settings, "AI work browser cleanup" must never close or delete anything a live connection is using.

Recovery scenarios added after the first 0.4.64 candidate. (1) With a connection assigned to a dedicated AI work browser, quit that browser yourself, then call `elements`: the result must be `noWindow` with `retryable: true` and `recovery: "open"`; a following `open` with the fixture URL must reopen a window in the same workspace and profile. (2) Close the work window with `close_window`, then send `status(state: "idle")`: it must succeed and must not report a storage error. (3) End a connection without closing its browser and choose the default end-of-session action: within the periodic check after 10 idle minutes the unowned work browser must close while its profile remains; a browser a live connection used recently must stay. (4) On a disposable account, reach an identity provider's "this browser or app may not be secure" page (English or Korean) in a dedicated AI work browser: the result must carry `site: "loginRequired"` and `recovery: "reopenForLogin"`; after `close_window` and `open`, the browser must be running without a remote-debugging flag, and after it exits the next run must have the flag again. Do not automate the credential entry. (5) After a sign-in restriction, navigate the same window to the fixture: input must work again.

These are review instructions, not recorded passing results. Keep real browser/physical-pointer evidence separate from synthetic assignment tests.

## Work-tab scenarios (0.4.64)

Open the fixture in an AI work window. (1) Click into another app or into another Chrome window and keep typing there; have the assistant fill the fixture field and press Enter. The value must change only in the work tab, and the foreground app, keyboard focus and system pointer must stay as they were. (2) In the AI work window select a different tab yourself (for example open a new tab). `elements` must report `tab: "background"` and list the fixture, `fill` and `click_element` must change only the fixture tab, and the tab you selected must stay in front and unchanged. An element ID read before you switched tabs must be refused with `noElement`. (3) Ask for `key` `cmd+f`: the result must be `browserShortcut` and nothing opens; `cmd+r` reloads the work tab only. (4) Have the fixture open a link in a new tab: the following `elements` must read the new tab. (5) Start two connections: both must work in their own windows of one AI Chrome, a sign-in made once must be visible to both, and ending one connection must close only its window.

## Android phone scenarios (0.4.64)

Use a disposable Android device or emulator with no personal accounts, connected over adb. From session A call `phone(op: "connect", serial: ...)`, read `elements`, and tap a calculator sequence; verify the result by reading again. From session B, `connect` to the same serial must return `phoneInUse` and no input may reach the device. Disconnect and reconnect the cable, or rotate the device, and replay an earlier element reference: it must be refused until the screen is read again. Open the system Settings app on the device and confirm reading and input are refused. Start `wait_text` and then bring Settings to the front: no content from that screen may be returned.

In Monitor press "I'll control it": assistant reads and input must be refused with `phoneManualControl`, including the rest of a multi-step action already in progress. Press resume and confirm a fresh read is required. Release the device or end the connection and confirm that no `mc.Helper` process remains on the device (`adb shell ps -A | grep mc.Helper`) and that another connection can now connect. The helper file itself remains in `/data/local/tmp`. Record device model and Android version; behaviour on other vendors is not established by one device.

Phone screen window (added after the first 0.4.64 candidate): in the phone panel press "Show screen" for the device. With no assistant holding the device, click, drag, press Back and type in the window and confirm each reaches the device at the pressed position, in portrait and landscape. With session A holding the device, press once in the window: A's next read or input must return `phoneManualControl` and nothing from A may reach the device; a few seconds after the last human input A must be able to continue only after a fresh read. Turn automatic resume off and confirm A stays refused until "Resume AI" is pressed; close the window and confirm the hold ends. Call `window_image` and `elements` on the phone screen window from an assistant and confirm its content is not returned and presses are refused.

## Additional 0.4.55 scenarios

Measure foreground app, window order and system pointer throughout two parallel MCP sessions. Repeat an open with the same URL and with a different URL; verify the original window is reused. Confirm cross-session writes fail. Minimize the work window: read and supported button actions may succeed, while unsupported input waits without creating a window.

Drop a disposable local file onto one session card in Monitor. That connection receives the metadata exactly once through `messages`; another connection using an explicit cursor name must not obtain it. Verify duplicates, disconnected sessions, unreadable files, folders and symlinks to protected files. Test website upload separately, including the already-open file picker. Local file receipt does not prove website upload success.

The package version check, protocol tests and automated queue tests do not replace a real Finder drag gesture or Windows QA. Record each result separately.

## Version 0.4.64 review materials

- [macOS Apple silicon app](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/MultiCursor-mac-arm64-0.4.64-review.zip)
- [MCP walkthrough recording](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/MultiCursor-0.4.64-review.mp4)

These are generated links, not verification results. Before submission, verify the app version, signature and notarization, and confirm the recording demonstrates this candidate on synthetic local forms. Preserve actual frame timings and refusal outcomes. A fixture walkthrough does not establish clean installation, live website sign-in or Windows behavior. Capture only disposable fixture windows. The review fixture does not require an account.

## Version 0.4.64 review materials

- [Notarized macOS Apple silicon app](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/MultiCursor-mac-arm64-0.4.64-review.zip)
- [Actual MCP walkthrough recording](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.64-20261211/MultiCursor-0.4.64-review.mp4)

The recording contains window-only captures of synthetic local forms in two windows of one shared AI Chrome, with measured frame timings and descriptive captions; the browser account picture is masked. It does not show a clean installation, live website sign-in, or the human's desktop. The review fixture does not require an account.
