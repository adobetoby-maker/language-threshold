// Run with Node 24+ and a checkout of the deployed PWA: node scripts/sync-starter-catalog.mjs ../pwa
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

if (!process.argv[2]) throw new Error('Pass the path to the production PWA checkout.')
process.env.LT_QA = '0'
const source = pathToFileURL(resolve(process.argv[2], 'src/data/modules.ts'))
const { MODULES } = await import(source.href)
const groups = new Map()
for (const course of MODULES.filter(course => course.id.startsWith('foundation-'))) {
  const target = course.authoredPair?.target ?? course.languages?.[0]
  const native = course.authoredPair?.native ?? course.nativeLanguages?.[0] ?? 'English'
  if (!target) throw new Error('Missing target language for ' + course.id)
  const key = target + '/' + native
  if (!groups.has(key)) groups.set(key, { target, native, courses: {} })
  groups.get(key).courses[course.id] = course.name.replace(/ Foundation$/, '')
}
const catalog = [...groups.values()].sort((a, b) => a.target.localeCompare(b.target))
for (const group of catalog) {
  group.courses = Object.fromEntries(Object.entries(group.courses).sort(([, a], [, b]) => a.localeCompare(b)))
}
await writeFile(new URL('../src/data/freeStarters.json', import.meta.url), JSON.stringify(catalog, null, 2) + '\n')
