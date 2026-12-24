import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

const local = { host: '127.0.0.1', port: 4315, strictPort: true }

// Vite's license report covers the main bundle only. Include the extraction
// worker and its nested dependencies using the exact npm installation paths.
function dependencyNotices() {
  const root = realpathSync(new URL('.', import.meta.url))
  const lock = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8'))
  const notices = ['# Production dependency licenses']
  for (const path of Object.keys(lock.packages).sort()) {
    const { dev, version, license } = lock.packages[path]
    if (!path || dev) continue
    const names = ('/' + path).split('/node_modules/')
    if (names.shift() !== '' || names.some(name => !/^(?:@[\w.-]+\/)?[\w-][\w.-]*$/.test(name))) {
      throw new Error('Unexpected dependency path')
    }
    const name = names.at(-1)
    const source = ['LICENSE', 'LICENSE.txt', 'LICENSE-MIT.txt']
      .map(file => resolve(root, path, file)).find(file => existsSync(file))
    if (!source || realpathSync(source) !== source) throw new Error(`Check the license for ${name}`)
    notices.push(`## ${name} ${version} (${license})`, readFileSync(source, 'utf8').trim())
  }
  return notices.join('\n\n') + '\n'
}

export default defineConfig({
  base: './',
  // This app uses no client-side environment variables.
  envDir: false,
  envPrefix: [],
  plugins: [{
    name: 'dependency-notices',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'third-party-licenses.md', source: dependencyNotices() })
    },
  }],
  publicDir: false,
  server: local,
  preview: local,
})
