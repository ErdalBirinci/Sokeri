import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join, relative } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const SW_PLACEHOLDER = '__BUILD_HASH__'

async function listFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name)
      return entry.isDirectory() ? listFiles(path) : Promise.resolve([path])
    }),
  )
  return nested.flat()
}

/**
 * The offline cache has to roll whenever anything a visitor can load changes,
 * and this used to be a number edited by hand — which is exactly the kind of
 * step that gets forgotten when a page is published. Hashing the build output
 * makes a stale cache impossible: a different build produces a different cache
 * name, the old cache becomes unreachable and the activate handler deletes it.
 */
function serviceWorkerCacheVersion(): Plugin {
  return {
    name: 'service-worker-cache-version',
    apply: 'build',
    async closeBundle() {
      const outDir = 'dist'
      const files = (await listFiles(outDir)).filter(
        (file) => !file.endsWith('sw.js') && !file.endsWith('.map'),
      )

      const hash = createHash('sha256')
      for (const file of files.sort()) {
        hash.update(relative(outDir, file).split('\\').join('/'))
        hash.update(await readFile(file))
      }

      const version = hash.digest('hex').slice(0, 12)
      const swPath = join(outDir, 'sw.js')
      const source = await readFile(swPath, 'utf8')

      if (!source.includes(SW_PLACEHOLDER)) {
        throw new Error(
          `dist/sw.js does not contain ${SW_PLACEHOLDER}, so the cache version cannot be set and returning visitors would keep the old cache.`,
        )
      }

      await writeFile(swPath, source.split(SW_PLACEHOLDER).join(version))
      console.log(`service worker cache name: sokeri-labs-${version}`)
    },
  }
}

// GitHub Pages serves this project from /SokeriLabs/, so the built asset URLs need
// that prefix. The dev server stays at the root.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/SokeriLabs/' : '/',
  plugins: [react(), serviceWorkerCacheVersion()],
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
}))
