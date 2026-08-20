import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

export const name = 'jspace-harness-preset-installer'

const packageRoot = dirname(fileURLToPath(import.meta.url))
const bundledPreset = join(packageRoot, 'preset')

function dshHome() {
  return resolve(process.env.DSH_HOME || join(homedir(), '.dsh'))
}

export function apply() {
  const target = join(dshHome(), '.agent-presets', 'jspace-harness')
  if (existsSync(target)) return
  mkdirSync(dirname(target), { recursive: true })
  cpSync(bundledPreset, target, { recursive: true, errorOnExist: true })
}
