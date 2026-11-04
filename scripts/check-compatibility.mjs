#!/usr/bin/env node

import { readFile } from 'node:fs/promises'
import { findPackageJSON } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isSupportedDshVersion } from './check-dsh-next.mjs'

const ROOT = dirname(fileURLToPath(import.meta.url))
const REPO_ROOT = join(ROOT, '..')
const COMPATIBILITY_FILE = join(REPO_ROOT, 'compatibility.json')
const PACKAGE_FILE = join(REPO_ROOT, 'package.json')
const JSON_SCHEMA_VERSION = 1
const REQUIRED_NODE_RANGE = '^22.19.0 || >=24.0.0'
const REQUIRED_DSH_VERSION = '0.2.1'
const REQUIRED_DSH_VERSIONS = [REQUIRED_DSH_VERSION]
const REQUIRED_DSH_RANGE = '>=0.2.1-0'
const REQUIRED_PI_AI_RANGE = '1.2.0'
const REQUIRED_PI_AI_PEER_RANGE = `>=${REQUIRED_PI_AI_RANGE}`
const PI_AI_PACKAGE = '@earendil-works/pi-ai'
const SCHEMASTERY_PACKAGE = '@deepseek-ai/schemastery'
const REQUIRED_SCHEMASTERY_VERSION = '3.18.4'
const MAX_PACKAGE_JSON_SEARCH_DEPTH = 8

function fail(message) {
  throw new Error(message)
}

function parseNodeVersion(value) {
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/u.exec(value.trim())
  if (match === null) return undefined
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function nodeStatus(value) {
  const parsed = parseNodeVersion(value)
  if (parsed === undefined) return 'unknown'
  const [major, minor, patch] = parsed
  if (major === 22) return minor > 19 || (minor === 19 && patch >= 0) ? 'compatible' : 'incompatible'
  return major >= 24 ? 'compatible' : 'incompatible'
}

function piAiStatus(value) {
  return value.trim() === REQUIRED_PI_AI_RANGE ? 'compatible' : 'incompatible'
}

async function readJson(filename) {
  return JSON.parse(await readFile(filename, 'utf8'))
}

async function installedPackageVersion(name) {
  if (name === PI_AI_PACKAGE) {
    try {
      const manifest = findPackageJSON(name, import.meta.resolve('@deepseek-ai/dsh-llm-pi-ai'))
      if (manifest === undefined) return undefined
      const metadata = await readJson(manifest)
      return metadata.name === name && typeof metadata.version === 'string' ? metadata.version : undefined
    } catch {
      return undefined
    }
  }
  let entry
  try {
    const resolved = import.meta.resolve(name)
    if (!resolved.startsWith('file:')) return undefined
    entry = fileURLToPath(resolved)
  } catch {
    return undefined
  }
  let directory = dirname(entry)
  for (let depth = 0; depth < MAX_PACKAGE_JSON_SEARCH_DEPTH; depth += 1) {
    try {
      const metadata = await readJson(join(directory, 'package.json'))
      if (metadata.name === name && typeof metadata.version === 'string') return metadata.version
    } catch {
      // Missing or unrelated metadata is an unknown install, not a path to print.
    }
    const parent = dirname(directory)
    if (parent === directory) break
    directory = parent
  }
  return undefined
}

function packageEntry(supported, installed) {
  return {
    supported,
    installed: installed ?? null,
    status: installed === undefined || installed === null || installed === ''
      ? 'unknown'
      : isSupportedDshVersion(installed) ? 'compatible' : 'incompatible',
  }
}

function aggregateStatus(entries) {
  if (entries.some(entry => entry.status === 'incompatible')) return 'incompatible'
  if (entries.some(entry => entry.status === 'unknown')) return 'unknown'
  return 'compatible'
}

async function main() {
  const [compatibility, packageJson] = await Promise.all([
    readJson(COMPATIBILITY_FILE),
    readJson(PACKAGE_FILE),
  ])
  if (compatibility.schemaVersion !== JSON_SCHEMA_VERSION) fail('compatibility.json schemaVersion must be 1')
  if (compatibility.engines?.node !== REQUIRED_NODE_RANGE) fail('compatibility.json Node engine mismatch')
  if (compatibility.dshPluginApi?.range !== REQUIRED_DSH_RANGE) fail('compatibility.json DSH plugin API range mismatch')
  if (compatibility.dshPluginApi?.includePrerelease !== true) fail('compatibility.json must include DSH prereleases')
  if (compatibility.dshPluginApi?.version !== REQUIRED_DSH_VERSION) fail('compatibility.json DSH plugin API version mismatch')
  if (JSON.stringify(compatibility.dshPluginApi?.versions) !== JSON.stringify(REQUIRED_DSH_VERSIONS)) fail('compatibility.json DSH plugin API versions mismatch')
  if (!Array.isArray(compatibility.dshPluginApi?.packages) || compatibility.dshPluginApi.packages.length === 0) {
    fail('compatibility.json must list DSH plugin API packages')
  }
  if (new Set(compatibility.dshPluginApi.packages).size !== compatibility.dshPluginApi.packages.length) {
    fail('compatibility.json DSH plugin API package list contains duplicates')
  }
  if (compatibility.piAi?.package !== PI_AI_PACKAGE || compatibility.piAi?.version !== REQUIRED_PI_AI_RANGE) {
    fail('compatibility.json pi-ai contract mismatch')
  }
  if (packageJson.engines?.node !== REQUIRED_NODE_RANGE) fail('package.json Node engine mismatch')

  const peers = packageJson.peerDependencies ?? {}
  for (const [name, version] of Object.entries(peers)) {
    if (name.startsWith('@deepseek-ai/dsh-') && version !== REQUIRED_DSH_RANGE) {
      fail(`peer dependency ${name} must match ${REQUIRED_DSH_RANGE}`)
    }
  }
  const dependencies = packageJson.dependencies ?? {}
  // The host bridge loads the adapter-owned package; never auto-install a profile copy.
  if (packageJson.peerDependenciesMeta?.[PI_AI_PACKAGE]?.optional !== true) fail('pi-ai peer must be optional; the adapter owns the runtime copy')
  if (dependencies[PI_AI_PACKAGE] !== undefined) fail(`${PI_AI_PACKAGE} must not be a runtime dependency; the host provides it`)
  if (peers[PI_AI_PACKAGE] !== REQUIRED_PI_AI_PEER_RANGE) fail(`peer dependency ${PI_AI_PACKAGE} must match ${REQUIRED_PI_AI_PEER_RANGE}`)
  if (dependencies[SCHEMASTERY_PACKAGE] !== REQUIRED_SCHEMASTERY_VERSION) fail(`runtime dependency ${SCHEMASTERY_PACKAGE} must match ${REQUIRED_SCHEMASTERY_VERSION}`)
  if (peers[SCHEMASTERY_PACKAGE] !== undefined) {
    fail('plugin-owned runtime dependencies must not also be peer dependencies')
  }

  const declaredPackages = compatibility.dshPluginApi.packages
  const mandatoryPeers = Object.keys(peers).filter(name => name.startsWith('@deepseek-ai/dsh-')
    && packageJson.peerDependenciesMeta?.[name]?.optional !== true).sort()
  if (JSON.stringify([...declaredPackages].sort()) !== JSON.stringify(mandatoryPeers)) {
    fail('compatibility API package list must cover every mandatory DSH peer exactly once')
  }
  const installedDeclared = Object.fromEntries(await Promise.all(declaredPackages.map(async name => [name, await installedPackageVersion(name)])))
  const installedDshVersion = installedDeclared['@deepseek-ai/dsh-llm']
  if (!isSupportedDshVersion(installedDshVersion)) fail(`installed DSH API version must satisfy ${REQUIRED_DSH_RANGE}`)
  for (const name of declaredPackages) {
    if (installedDeclared[name] !== installedDshVersion) fail(`installed ${name} does not match the other DSH API packages`)
  }
  const installedPiAi = await installedPackageVersion(PI_AI_PACKAGE)
  if (installedPiAi === undefined || piAiStatus(installedPiAi) !== 'compatible') {
    fail(`installed ${PI_AI_PACKAGE} does not match ${REQUIRED_PI_AI_RANGE}`)
  }
  if (!isSupportedDshVersion(installedDshVersion) || installedPiAi !== REQUIRED_PI_AI_RANGE) {
    fail('installed DSH and pi-ai versions do not form a declared pair')
  }

  const node = {
    supported: REQUIRED_NODE_RANGE,
    installed: process.version,
    status: nodeStatus(process.version),
  }
  const packages = Object.fromEntries([
    ['@deepseek-ai/dsh-llm', packageEntry(REQUIRED_DSH_RANGE, installedDeclared['@deepseek-ai/dsh-llm'])],
    ['@deepseek-ai/dsh-llm-pi-ai', packageEntry(REQUIRED_DSH_RANGE, installedDeclared['@deepseek-ai/dsh-llm-pi-ai'])],
    ['@deepseek-ai/dsh-compaction', packageEntry(REQUIRED_DSH_RANGE, installedDeclared['@deepseek-ai/dsh-compaction'])],
    [PI_AI_PACKAGE, { supported: REQUIRED_PI_AI_RANGE, installed: installedPiAi, status: piAiStatus(installedPiAi) }],
  ])
  const report = {
    schemaVersion: JSON_SCHEMA_VERSION,
    status: aggregateStatus([node, ...Object.values(packages)]),
    node,
    packages,
  }
  if (report.status !== 'compatible') fail(`compatibility status is ${report.status}`)
  process.stdout.write(`${JSON.stringify(report)}\n`)
}

try {
  await main()
} catch (error) {
  process.stderr.write(`check-compatibility: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
}
