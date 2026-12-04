import { constants } from 'node:fs'
import { access, readFile, realpath } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { atLeastVersion } from './version.mjs'
import { connectStdio } from './stdio.mjs'

const mac = process.platform === 'darwin'
const windows = process.platform === 'win32'

async function executable() {
  if (!mac && !windows) throw new Error('MultiCursor requires macOS or Windows.')
  const name = mac ? 'MultiCursor' : 'MultiCursor.exe'
  const custom = process.env.MULTICURSOR_EXECUTABLE?.trim()
  const matchesName = path => windows ? basename(path).toLowerCase() === name.toLowerCase() : basename(path) === name
  if (custom && (!isAbsolute(custom) || !matchesName(custom))) {
    throw new Error(`Choose the absolute path to the installed ${name} executable.`)
  }
  const defaults = mac
    ? ['/Applications/MultiCursor.app/Contents/MacOS/MultiCursor', join(homedir(), 'Applications/MultiCursor.app/Contents/MacOS/MultiCursor')]
    : [process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Programs', 'MultiCursor', name),
      process.env.ProgramFiles && join(process.env.ProgramFiles, 'MultiCursor', name)]
  for (const path of custom ? [custom] : defaults.filter(Boolean)) {
    try {
      await access(path, windows ? constants.F_OK : constants.X_OK)
      return realpath(path)
    } catch { /* Try the next standard installation location. */ }
  }
  throw new Error('Install MultiCursor from https://multicursor.speciai.kr/ and enable AI connections in the app.')
}

try {
  const app = await executable()
  if (mac) {
    const requirement = '=anchor apple generic and certificate leaf[subject.OU] = "C5PB4G96Z2" and identifier "team.speciai.multicursor"'
    const signature = spawnSync('/usr/bin/codesign', ['--verify', '--strict', '-R', requirement, app], { timeout: 8000 })
    if (signature.status !== 0) throw new Error('The macOS executable failed the MultiCursor Developer ID signature check.')
    const { minimumMacOSAppVersion } = JSON.parse(await readFile(new URL('native-version.json', import.meta.url), 'utf8'))
    const version = spawnSync('/usr/libexec/PlistBuddy', ['-c', 'Print :CFBundleShortVersionString', join(dirname(dirname(app)), 'Info.plist')], { encoding: 'utf8', timeout: 3000 })
    if (version.status !== 0 || !atLeastVersion(version.stdout.trim(), minimumMacOSAppVersion)) {
      throw new Error(`Update the MultiCursor desktop app to ${minimumMacOSAppVersion} or later before connecting this MCP package.`)
    }
  }
  // Desktop hosts can provide JS streams backed by IPC rather than OS fd 0/1.
  // Forward those streams explicitly instead of inheriting unrelated host fds.
  const child = spawn(app, ['--mcp'], { stdio: 'pipe', windowsHide: true })
  connectStdio(child)
  child.once('error', error => {
    console.error(`MultiCursor: ${error.message}`)
    process.exitCode = 1
  })
  child.once('exit', (code, signal) => { process.exitCode = signal ? 1 : code ?? 1 })
  process.once('SIGINT', () => child.kill('SIGINT'))
  process.once('SIGTERM', () => child.kill('SIGTERM'))
} catch (error) {
  console.error(`MultiCursor: ${error.message}`)
  process.exitCode = 1
}
