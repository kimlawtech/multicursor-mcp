import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

// Read-only MCP protocol smoke check. No tools/call, window reads, or model calls.
const child = spawn(process.execPath, [fileURLToPath(new URL('launch.mjs', import.meta.url))], { stdio: ['pipe', 'pipe', 'inherit'] })
const pending = new Map()
let nextId = 0
let finished = false
let timeout
const rejectAll = error => { for (const request of pending.values()) request.reject(error); pending.clear() }
const closed = new Promise((resolve, reject) => {
  child.once('error', error => { rejectAll(error); reject(error) })
  child.once('close', (code, signal) => {
    clearTimeout(timeout)
    rejectAll(new Error(`MCP launcher closed before a response (${code ?? signal})`))
    if (code === 0 && finished) resolve()
    else reject(new Error(`MCP launcher did not complete cleanly (${code ?? signal})`))
  })
})
// Attach a handler immediately: a failed launch may exit before the first await.
closed.catch(() => {})
const lines = createInterface({ input: child.stdout })
lines.on('line', line => {
  try {
    const message = JSON.parse(line)
    const request = pending.get(message.id)
    if (!request) return
    pending.delete(message.id)
    if (message.error) request.reject(new Error(`MCP error ${message.error.code}: ${message.error.message}`))
    else request.resolve(message.result)
  } catch { rejectAll(new Error('MCP stdout contained a non-JSON line')) }
})
child.stdin.on('error', error => rejectAll(error))
const send = message => child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n')
const request = (method, params) => new Promise((resolve, reject) => {
  const id = ++nextId
  pending.set(id, { resolve, reject })
  send({ id, method, ...(params ? { params } : {}) })
})
timeout = setTimeout(() => {
  rejectAll(new Error('MCP check timed out after 15 seconds'))
  child.kill('SIGTERM')
}, 15000)
try {
  const initialized = await request('initialize', {
    protocolVersion: '2024-11-05', capabilities: {},
    clientInfo: { name: 'multicursor-package-check', version: '1.0.0' },
  })
  if (!initialized?.serverInfo?.name) throw new Error('Missing MCP server identity')
  send({ method: 'notifications/initialized' })
  const listed = await request('tools/list')
  const names = new Set(listed?.tools?.map(tool => tool.name))
  for (const name of ['windows', 'elements', 'page_text', 'fill', 'click_element']) {
    if (!names.has(name)) throw new Error(`Required tool missing: ${name}`)
  }
  finished = true
  child.stdin.end()
  await closed
  console.log(JSON.stringify({ ok: true, server: initialized.serverInfo, tools: names.size, checks: ['initialize', 'tools/list', 'EOF'], toolsCalled: 0 }))
} catch (error) {
  child.kill('SIGTERM')
  await closed.catch(() => {})
  console.error(error.message)
  process.exitCode = 1
} finally {
  clearTimeout(timeout)
  lines.close()
}
