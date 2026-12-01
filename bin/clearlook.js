#!/usr/bin/env node
// clearlook symbols upload: sends a build's symbol files so crashes read as your code.
//
//   clearlook symbols upload --kind proguard --app com.shop --version 2.3.0 --build 230 mapping.txt
//   clearlook symbols upload --kind dsym     --app com.shop --version 2.3.0 --build 230 App.dSYM.zip
//   clearlook symbols upload --kind flutter  --app com.shop --version 2.3.0 --build 230 build/symbols/app.android-arm64.symbols
//   clearlook symbols upload --kind sourcemap --app com.shop --version 2.3.0 --build 230 \
//       --bundle index.android.bundle index.android.bundle.map
//
// The token comes from CLEARLOOK_UPLOAD_TOKEN, never from the command line or the app.
'use strict'
const fs = require('node:fs')
const path = require('node:path')

function usage(code) {
  console.log(`Usage: clearlook symbols upload --kind <proguard|dsym|flutter|sourcemap> --app <id> --version <v> [--build <n>] [--bundle <name>] [--host <url>] <file>

The upload token is read from CLEARLOOK_UPLOAD_TOKEN (make it on the App page in Clearlook, under Setup).`)
  process.exit(code)
}

async function main(argv) {
  if (argv[0] !== 'symbols' || argv[1] !== 'upload') usage(argv.includes('--help') ? 0 : 1)
  const opts = { host: process.env.CLEARLOOK_HOST || 'https://app.clearlook.dev' }
  const files = []
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i]
    if (a.startsWith('--')) {
      const v = argv[++i]
      if (v === undefined) usage(1)
      opts[a.slice(2)] = v
    } else files.push(a)
  }
  const token = process.env.CLEARLOOK_UPLOAD_TOKEN
  if (!token) {
    console.error('clearlook: set CLEARLOOK_UPLOAD_TOKEN (the App page in Clearlook, under Setup). Skipping the upload.')
    return 0 // never break a build over a missing token
  }
  if (!['proguard', 'dsym', 'flutter', 'sourcemap'].includes(opts.kind) || !opts.app || !opts.version || files.length !== 1) usage(1)
  const file = files[0]
  const body = new FormData()
  for (const k of ['kind', 'app', 'version', 'build', 'bundle']) if (opts[k]) body.set(k, opts[k])
  body.set('file', new Blob([fs.readFileSync(file)]), path.basename(file))
  const r = await fetch(opts.host.replace(/\/$/, '') + '/api/mobile/v1/symbols', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body })
  const text = await r.text()
  if (!r.ok) {
    console.error(`clearlook: upload failed (${r.status}): ${text.slice(0, 300)}`)
    return 1
  }
  console.log(`clearlook: ${path.basename(file)} sent for ${opts.app} ${opts.version}${opts.build ? ` (${opts.build})` : ''}`)
  return 0
}

main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { console.error('clearlook:', e.message); process.exit(1) })
