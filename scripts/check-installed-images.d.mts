import type * as CodexConnect from '../src/index.ts'

export interface ImageFixtureManifest {
  name?: string
  version?: string
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

export function imageRuntimeService(manifest: ImageFixtureManifest, separateExecutor?: ImageFixtureManifest): 'codeRuntime' | 'ptcRuntime'

/** Real Host Native/PTC execution with synthetic image transport and credentials. */
export function checkInstalledImages(
  importHost: (specifier: string) => Promise<unknown>,
  plugin: typeof CodexConnect,
  toolsManifest: ImageFixtureManifest,
  separateExecutor?: ImageFixtureManifest,
): Promise<Readonly<Record<string, unknown>>>
