# MultiCursor reviewer setup

This package contains a launcher, not the native desktop app. Install the separately supplied, version-matched MultiCursor app first and enable its AI connection. On macOS the launcher verifies the publisher's Developer ID signature. Accessibility and, for screenshots, screen recording permissions are granted through the operating system. Do not use customer accounts or customer data for this review.

The native app provides a 14-day trial. Continued use after the trial requires a paid MultiCursor license; the MCP package does not bypass that requirement. A reviewer whose device has already exhausted the trial will need a review license from the developer. Clean client installation and reviewer license access must be confirmed before formal review submission.

The current review candidate was built and signed for macOS Apple silicon. The launcher also has a Windows path, but the current native changes have not completed a clean Windows desktop review. A previously published Windows binary is not evidence that the current candidate passed those checks.

## Local fixture

Use two disposable browser windows, preferably already open. Load `review-fixture.html` in the AI work window and load it with `?control=1` in the human control window. Both pages run entirely locally; they load no external resources, make no network requests, and store no data. The password field is blank and is only for checking that password values are not read. Do not enter a real password.

Record the system pointer position and foreground app. In the control window, type a synthetic value and keep that window active. Have the assistant discover the work window with `windows` and pass its ID to follow-up calls. Run the positive cases in the plugin metadata, or perform the same read/fill/apply/reset sequence through Claude. Observe the work page's visible status as well as the unchanged control field, system pointer, and foreground app.

New default AI connections use a reusable work profile assigned to their cursor. Its first login is separate from existing shared browser profiles. Explicitly named browser accounts are preserved. In a work browser with a background connection, opening a different URL navigates the existing AI work tab directly; it does not create a new window or use keyboard focus. Existing browser sessions without that connection still have background-action limitations, and human-owned windows remain protected.

Next select the same target window yourself, stop AI actions, or use the protected password field to test the negative cases. A refusal is expected where the local app protects human work. Do not bypass a refusal through another automation route. Re-enable AI actions yourself only when ready to continue. Same-window tab ownership remains protected; the advertised independent workflow is across separate windows.

## Evidence to retain

Record the OS, native app version, client version, test outcome, and any refusal reason. Capture only the disposable fixture windows in the demo recording. Schema validation and stdio handshake checks do not establish that focus isolation, live website login, or clean installation passed. Supply the actual recording URL and native app download to the directory reviewer separately.

## Additional 0.4.55 scenarios

Measure foreground app, window order and system pointer throughout two parallel MCP sessions. Repeat an open with the same URL and with a different URL; verify the original window is reused. Confirm cross-session writes fail. Minimize the work window: read and supported button actions may succeed, while unsupported input waits without creating a window.

Drop a disposable local file onto one session card in Monitor. That connection receives the metadata exactly once through `messages`; another connection using an explicit cursor name must not obtain it. Verify duplicates, disconnected sessions, unreadable files, folders and symlinks to protected files. Test website upload separately, including the already-open file picker. Local file receipt does not prove website upload success.

The package version check, protocol tests and automated queue tests do not replace a real Finder drag gesture or Windows QA. Record each result separately.

## Submitted case scope

The package includes six positive and four negative cases exercised through the native MCP bridge. Additional scenarios above are separate coverage; a real Finder drag gesture and clean client extension installation still need their own validation. The video records actual synthetic fixture windows and tool outcomes. It does not show customer accounts or a human desktop.

## Version 0.4.55 review materials

- [Notarized macOS Apple silicon app](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.55-20261204-r2/MultiCursor-mac-arm64-0.4.55-review.zip)
- [Actual MCP walkthrough recording](https://pub-122fadb426514757a7a0aecba1ee674d.r2.dev/mcp-review/0.4.55-20261204-r2/MultiCursor-0.4.55-review.mp4)

The recording contains window-only captures of synthetic local forms, with measured frame timings and descriptive captions. It does not show a clean installation, live website sign-in, or the human's desktop. The review fixture does not require an account.
