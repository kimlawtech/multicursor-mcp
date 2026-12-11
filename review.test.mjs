import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { Readable, Writable } from 'node:stream'
import { connectStdio } from './stdio.mjs'
import { atLeastVersion } from './version.mjs'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

test('IPC-backed host streams preserve MCP bytes through the native child boundary', { timeout: 5000 }, async () => {
  const message = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', payload: 'x'.repeat(256 * 1024) }) + '\n'
  const input = Readable.from([message.slice(0, 13), message.slice(13)])
  const output = [], errors = []
  const sink = chunks => new Writable({ write(chunk, _, done) { chunks.push(Buffer.from(chunk)); done() } })
  const child = spawn(process.execPath, ['-e', "process.stdin.pipe(process.stdout); process.stdin.on('end', () => process.stderr.write('EOF\\n'))"], { stdio: 'pipe' })
  connectStdio(child, { stdin: input, stdout: sink(output), stderr: sink(errors) })
  const [code, signal] = await once(child, 'close')
  assert.equal(code, 0)
  assert.equal(signal, null)
  assert.equal(Buffer.concat(output).toString(), message)
  assert.equal(Buffer.concat(errors).toString(), 'EOF\n')
})

test('native version and extension entry point remain supported', async () => {
  const manifest = JSON.parse(await readFile(new URL('manifest.json', import.meta.url)))
  const contract = JSON.parse(await readFile(new URL('native-version.json', import.meta.url)))
  assert.equal(manifest.version, '0.4.64')
  assert.deepEqual(manifest.compatibility.platforms, ['darwin'])
  assert.equal(atLeastVersion('0.4.63', contract.minimumMacOSAppVersion), false)
  assert.equal(atLeastVersion('0.4.64', contract.minimumMacOSAppVersion), true)
  assert.equal(atLeastVersion('invalid', contract.minimumMacOSAppVersion), false)
  for (const file of [manifest.server.entry_point, manifest.icon, 'stdio.mjs', 'version.mjs', 'REVIEW.md', 'review-fixture.html']) {
    assert.ok((await readFile(new URL(file, import.meta.url))).length)
  }
})

test('marketplace resolves the portable plugin and its runnable local MCP entry point', async () => {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const catalog = JSON.parse(await readFile(new URL('.agents/plugins/marketplace.json', import.meta.url)))
  const entry = catalog.plugins.find(plugin => plugin.name === 'multicursor')
  const pluginRoot = resolve(root, entry.source.path)
  const manifest = JSON.parse(await readFile(resolve(pluginRoot, 'plugin.json')))
  const mcp = JSON.parse(await readFile(resolve(pluginRoot, 'mcp.json')))
  const claude = JSON.parse(await readFile(resolve(pluginRoot, 'manifest.json')))
  assert.equal(manifest.name, entry.name)
  assert.equal(manifest.version.split('+')[0], claude.version)
  assert.equal(manifest.extensions['com.openai'].requires_local_executor, true)
  // A global mcp_servers.multicursor entry can shadow a plugin server with the
  // same name, even when the global entry is disabled.
  assert.deepEqual(Object.keys(mcp.mcpServers), ['multicursor_plugin'])
  const server = mcp.mcpServers.multicursor_plugin
  assert.equal(server.type, 'stdio')
  assert.equal(server.command, 'node')
  assert.equal(server.cwd.replaceAll('${PLUGIN_ROOT}', pluginRoot), pluginRoot)
  const launch = server.args[0].replaceAll('${PLUGIN_ROOT}', pluginRoot)
  assert.equal(launch, resolve(root, claude.server.entry_point))
  assert.ok((await readFile(launch)).length)
  for (const asset of ['composerIcon', 'logo']) {
    assert.ok((await readFile(resolve(pluginRoot, manifest.extensions['com.openai'].interface[asset]))).length)
  }
})
