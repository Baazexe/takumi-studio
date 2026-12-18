import { mkdirSync, copyFileSync, constants } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const out = resolve(process.argv[2] || 'takumi-project')
mkdirSync(out, { recursive: false })
for (const name of [
  'package.json',
  'package-lock.json',
  'studio.mjs',
  'compare.mjs',
  'readback.mjs',
  'ballot.mjs',
  'art.mjs',
  'plates.mjs',
  'editions.mjs',
  'test.mjs',
  'examples.json',
  'type-only.json',
  'type-only.lock.json',
  'studies.mjs',
]) {
  copyFileSync(
    fileURLToPath(new URL(name, import.meta.url)),
    join(out, name),
    constants.COPYFILE_EXCL,
  )
}
if (process.argv[3] !== '--demo')
  console.log(
    'Created ' +
      out +
      '\nEnter that directory, then run npm ci --ignore-scripts --no-audit --no-fund',
  )

// Optional, explicit smoke test for an agent with terminal access.
if (process.argv[3] === '--demo') {
  const { spawnSync } = await import('node:child_process')
  function run(program, args) {
    const result = spawnSync(program, args, { stdio: 'inherit', cwd: out })
    if (result.error) throw result.error
    if (result.status !== 0) process.exit(result.status || 1)
  }
  const install = ['ci', '--ignore-scripts', '--include=optional', '--no-audit', '--no-fund']
  if (process.platform === 'win32') run('cmd.exe', ['/d', '/c', 'npm', ...install])
  else run('npm', install)
  run(process.execPath, ['studio.mjs', 'type-only.json', 'type-only', 'type-only.lock.json'])
  run(process.execPath, ['studies.mjs', 'studies'])
  for (const name of ['repair', 'attention']) {
    const base = 'studies/' + name + '/'
    run(process.execPath, ['studio.mjs', base + 'brief.json', name, base + 'lock.json'])
  }
  run(process.execPath, ['editions.mjs', 'editions'])
  for (const name of ['continuum', 'drift']) {
    const base = 'editions/' + name + '/'
    run(process.execPath, ['studio.mjs', base + 'brief.json', name, base + 'lock.json'])
  }
}
