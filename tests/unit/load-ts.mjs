import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
const require = createRequire(import.meta.url)
async function moduleURL(path, mocks, cache) {
  if (cache.has(path)) return cache.get(path)
  const source = await readFile(
    new URL(`../../${path}`, import.meta.url),
    'utf8',
  )
  let { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  })
  const imports = [
    ...outputText.matchAll(/(?:from\s+|import\s*)['"]([^'"]+)['"]/g),
  ]
  for (const match of imports) {
    const specifier = match[1]
    let url = mocks[specifier]
    if (!url && (specifier.startsWith('.') || specifier.startsWith('@/'))) {
      const file = specifier.startsWith('@/')
        ? `src/${specifier.slice(2)}`
        : resolve(dirname(path), specifier)
      let relative = file.startsWith('/')
        ? file.slice(process.cwd().length + 1)
        : file
      if (!/\.(tsx?|mjs|js)$/.test(relative)) {
        try {
          await readFile(new URL(`../../${relative}.ts`, import.meta.url))
          relative += '.ts'
        } catch {
          relative += '.tsx'
        }
      }
      url = await moduleURL(relative, mocks, cache)
    }
    if (!url) {
      const resolved = require.resolve(specifier)
      url = resolved.startsWith('node:')
        ? resolved
        : pathToFileURL(resolved).href
    }
    outputText = outputText
      .replaceAll(`'${specifier}'`, `'${url}'`)
      .replaceAll(`"${specifier}"`, `"${url}"`)
  }
  const url = `data:text/javascript;base64,${Buffer.from(outputText + `\n//# sourceURL=${path}`).toString('base64')}`
  cache.set(path, url)
  return url
}
export async function loadTS(path, mocks = {}) {
  return import(await moduleURL(path, mocks, new Map()))
}
