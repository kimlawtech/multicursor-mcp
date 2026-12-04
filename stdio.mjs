// Embedded clients can expose IPC-backed JavaScript streams without matching
// OS file descriptors. Keep MCP traffic on the streams supplied by the host.
export function connectStdio(child, { stdin, stdout, stderr } = process) {
  stdin.pipe(child.stdin)
  child.stdout.pipe(stdout, { end: false })
  child.stderr.pipe(stderr, { end: false })
  child.stdin.on('error', error => {
    if (error.code !== 'EPIPE') stderr.write(`MultiCursor: ${error.message}\n`)
  })
  child.once('close', () => {
    stdin.unpipe(child.stdin)
    stdin.pause()
  })
}
