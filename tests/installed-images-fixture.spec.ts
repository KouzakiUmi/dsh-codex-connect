import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { expect, it } from 'vitest'
import * as CodexConnect from '../src/index.ts'
import { checkInstalledImages } from '../scripts/check-installed-images.mjs'

const require = createRequire(import.meta.url)
const importHost = (specifier: string) => import(pathToFileURL(require.resolve(specifier)).href)

it('exercises Native/PTC generation, seeded originals and editing with the local Host', async () => {
  const toolsManifest = JSON.parse(await readFile(require.resolve('@deepseek-ai/dsh-tools/package.json'), 'utf8'))
  const tools = await importHost('@deepseek-ai/dsh-tools')
  const separateExecutor = typeof tools.default.prototype.setExecutor === 'function'
    ? JSON.parse(await readFile(require.resolve('@deepseek-ai/dsh-tool-executor-ptc/package.json'), 'utf8')) : undefined
  const report = await checkInstalledImages(importHost, CodexConnect, toolsManifest, separateExecutor)
  expect(report).toMatchObject({
    generated: 2, edited: 2, codeRuns: 2, realProviderRequests: 0,
    originalDownloadVerified: true, originalAuthenticationVerified: true,
    inheritedOriginalVerified: true, earlierForkDenied: true, unrelatedSessionDenied: true,
    inheritedEditVerified: true, invalidEditRefused: true, selectionHandlesVerified: true,
  })
})
