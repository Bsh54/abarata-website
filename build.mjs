// esbuild-based dev server + build — avoids rollup/rolldown native addons
// (blocked by Windows Application Control on this PC). esbuild runs as a
// separate executable, so it is allowed.
import esbuild from 'esbuild'
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'

const serve = process.argv.includes('--serve')
const OUT = 'www'

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Abarata — Born to survive</title>
<meta name="description" content="Healthy, vaccinated, one-month-old birds for the farmers of Teso, Uganda. Chicks that survive, support that stays, a market that pays." />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,400;1,9..144,500;1,9..144,600&family=JetBrains+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="./main.css" />
</head>
<body>
<div id="root"></div>
<script src="./main.js"></script>
</body>
</html>
`

async function prep() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(OUT, { recursive: true })
  await cp('public', OUT, { recursive: true }) // img/*
  await writeFile(`${OUT}/index.html`, html)
}

const options = {
  entryPoints: ['src/main.jsx'],
  bundle: true,
  outdir: OUT,
  entryNames: '[name]',
  format: 'iife',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
  minify: !serve,
  sourcemap: serve,
  define: { 'process.env.NODE_ENV': serve ? '"development"' : '"production"' },
  logLevel: 'info',
}

await prep()

if (serve) {
  const ctx = await esbuild.context(options)
  await ctx.watch()
  const { host, port } = await ctx.serve({ servedir: OUT, host: '127.0.0.1', port: 5190 })
  console.log(`\n  Abarata dev → http://localhost:${port}\n`)
} else {
  await esbuild.build(options)
  console.log('Built to ./www')
}
