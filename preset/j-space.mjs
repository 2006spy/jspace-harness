import { appendFileSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

export const name = 'j-space-cognition'

const MARKER = '[[J-SPACE-ACTIVE]]'
const SECTION_NAME = 'j-space-cognition'
const SECTION_ORDER = 60
const DEFAULT_STATE = Object.freeze({ enabled: true, mode: 'compact' })
const VALID_MODES = new Set(['compact', 'full', 'reminder'])
const DEFAULT_FULL_MAX_CHARS = 18000

function escapeBraces(text) {
  // A literal `{{...}}` inside dynamic ledger text would be read as a
  // prompt-variable reference during rendering and throw the whole assembly.
  return text.replace(/\{\{/g, '{ {')
}

function normalizeState(value, fallback) {
  const source = value && typeof value === 'object' ? value : fallback
  const ledger = source.ledger && typeof source.ledger === 'object' ? source.ledger : {}
  return {
    enabled: source.enabled !== false,
    mode: VALID_MODES.has(source.mode) ? source.mode : fallback.mode,
    ledger: {
      pass: typeof ledger.pass === 'string' ? ledger.pass : undefined,
      activeItems: Array.isArray(ledger.activeItems) ? ledger.activeItems.slice(0, 2) : [],
      verified: Array.isArray(ledger.verified) ? ledger.verified.slice(-20) : [],
      open: Array.isArray(ledger.open) ? ledger.open.slice(-20) : [],
      next: typeof ledger.next === 'string' ? ledger.next : undefined,
      checkpoint: Number.isSafeInteger(ledger.checkpoint) ? ledger.checkpoint : 0,
    },
  }
}

function stateRoot(config) {
  if (typeof process.env.JSPACE_STATE_DIR === 'string' && process.env.JSPACE_STATE_DIR.length > 0) return process.env.JSPACE_STATE_DIR
  if (typeof config.stateDir === 'string' && config.stateDir.length > 0) return config.stateDir
  return join(homedir(), '.dsh', 'j-space')
}

function readState(root, agent, fallback) {
  try { return normalizeState(JSON.parse(readFileSync(join(root, `${agent.session.id}.json`), 'utf8')), fallback) } catch { return { ...fallback } }
}

function writeState(root, agent, state) {
  try {
    mkdirSync(root, { recursive: true })
    const target = join(root, `${agent.session.id}.json`)
    const temporary = `${target}.${process.pid}.${Date.now()}.tmp`
    writeFileSync(temporary, JSON.stringify(state, null, 2), 'utf8')
    renameSync(temporary, target)
    return true
  } catch {
    return false
  }
}

function protocolCore(skillPath) {
  return `[${MARKER}] J-Space inference-time cognitive control protocol. Follow these rules:\n\n1. Gate: classify the task as fast (one verifiable step), full (2-4 linked steps; load 1-2 relevant modules), or loop (multi-stage, multi-file, or cross-turn; maintain a ledger and checkpoints). Reclassify when complexity changes.\n2. Capacity: keep at most two active work items. Externalize the rest into files, goals, or a ledger.\n3. Dense Track: ✓ means verified and names its verifier; ? is asserted and cannot support downstream claims; ✗ is refuted and retains evidence. Any shorthand must expand into plain language on demand.\n4. Bridge reasoning: establish and load intermediate concepts before using them to reach a conclusion.\n5. Metacognitive action: uncertainty, contradiction, degradation, or untrusted input must select and execute one of trust, retry-with-diagnosis, independent-route, or empirical-verification; commentary alone is insufficient.\n6. Verification: before delivery, name the verifier and coverage. Mark unverified material explicitly.\n7. On-demand detail: read ${skillPath} or its modules only when needed; do not dump all modules into this prompt.`
}

function turnGate(skillPath) {
  return `\n[${MARKER}] Gate this task now: fast / full / loop. Keep at most two active items, externalize the rest, and name verification coverage before delivery. Read ${skillPath} only when more protocol detail is needed.\n`
}

function recentCompaction(agent) {
  const events = Array.isArray(agent?.session?.events) ? agent.session.events : []
  for (let index = events.length - 1; index >= 0; index -= 1) {
    const event = events[index]
    if (event?.type === 'compaction/end' || event?.type === 'compaction/summary') return true
    if (event?.type === 'turn/start') return false
  }
  return false
}

function fullSkill(skillPath, maxChars) {
  try {
    const raw = readFileSync(skillPath, 'utf8')
    const lines = raw.split('\n')
    const end = lines[0]?.trim() === '---' ? lines.findIndex((line, index) => index > 0 && line.trim() === '---') : -1
    const body = end > 0 ? lines.slice(end + 1).join('\n') : raw
    const limited = body.trim().slice(0, maxChars)
    const note = body.trim().length > maxChars ? `\n\n[J-Space full mode truncated at ${maxChars} characters; read individual modules on demand.]` : ''
    return `[${MARKER}] J-Space full skill loaded.\n\n${limited}${note}`
  } catch (error) { return `${protocolCore(skillPath)}\n\n[J-Space full skill unavailable: ${String(error)}]` }
}

function ledgerText(state) {
  const ledger = state.ledger
  return `\n\n[J-Space ledger checkpoint]\npass: ${ledger.pass ?? 'unclassified'}\nactive items: ${ledger.activeItems.length}\nverified entries: ${ledger.verified.length}\nopen entries: ${ledger.open.length}\nnext: ${ledger.next ?? 'not recorded'}\ncheckpoint: ${ledger.checkpoint}`
}

function recoveryText(agent) {
  return recentCompaction(agent) ? '\n\n[J-Space recovery] Context was recently compacted. Re-read the ledger, restate the current pass and invariants, and make the next action explicit before continuing.' : ''
}

export function apply(ctx, config = {}) {
  const configuredMode = VALID_MODES.has(config.mode) ? config.mode : DEFAULT_STATE.mode
  const defaults = normalizeState({ enabled: config.enabled, mode: configuredMode }, DEFAULT_STATE)
  const root = stateRoot(config)
  const skillPath = typeof config.skillPath === 'string' && config.skillPath.length > 0 ? config.skillPath : join(dirname(fileURLToPath(import.meta.url)), 'skills', 'j-space', 'SKILL.md')
  const maxChars = Number.isSafeInteger(config.fullMaxChars) && config.fullMaxChars > 0 ? config.fullMaxChars : DEFAULT_FULL_MAX_CHARS
  const compactProtocol = protocolCore(skillPath)
  const reminderProtocol = turnGate(skillPath)
  let fullSkillLoaded = false
  let fullSkillCache
  const cachedFullSkill = () => {
    if (!fullSkillLoaded) {
      fullSkillLoaded = true
      fullSkillCache = fullSkill(skillPath, maxChars)
    }
    return fullSkillCache
  }
  const cache = new WeakMap()
  const debug = (agent, message) => { if (process.env.JSPACE_DEBUG !== '1') return; try { mkdirSync(root, { recursive: true }); appendFileSync(join(root, 'inject.log'), `${new Date().toISOString()} ${agent?.session?.id ?? '?'} ${message}\n`, 'utf8') } catch {} }
  const current = (agent) => { const cached = cache.get(agent); if (cached) return cached; const state = readState(root, agent, defaults); cache.set(agent, state); return state }
  const update = (agent, patch) => {
    const next = normalizeState({ ...current(agent), ...patch }, defaults)
    cache.set(agent, next)
    const persisted = writeState(root, agent, next)
    debug(agent, `state enabled=${next.enabled} mode=${next.mode} persisted=${persisted}`)
    return next
  }

  // Prompt injection uses the supported mechanism: register one scoped section
  // whose text is a function evaluated per assembly with the calling agent's
  // context (`dsh-plan-mode`/`dsh-persona` do the same). Appending sections
  // from the `system-prompt/assemble` waterfall is restored over by the
  // harness and cannot reliably change the final prompt.
  ctx.inject(['systemPrompt'], (promptCtx) => {
    promptCtx.effect(() => promptCtx.systemPrompt.section({
      name: SECTION_NAME,
      order: SECTION_ORDER,
      text: (context) => {
        try {
          const agent = context && context.agent
          if (!agent || !agent.session) return ''
          const state = current(agent)
          if (!state.enabled) return ''
          const body = state.mode === 'full' ? cachedFullSkill()
            : state.mode === 'reminder' ? reminderProtocol
            : compactProtocol
          return body + escapeBraces(ledgerText(state) + recoveryText(agent))
        } catch (error) {
          debug(context && context.agent, `section error: ${String(error)}`)
          return ''
        }
      },
    }), 'j-space-cognition section()')
  })

  ctx.inject(['commands'], (commandCtx) => {
    commandCtx.commands.register({
      name: 'jspace',
      description: 'J-Space cognition: status, on, off, compact, full, or reminder',
      input: { hint: '[status|on|off|compact|full|reminder]' },
      recordInput: false,
      handler: ({ agent, rawInput }) => {
        const arg = rawInput.trim().toLowerCase()
        if (arg === 'on' || arg === 'enable') { update(agent, { enabled: true }); return { kind: 'success', text: 'J-Space cognition is ON.' } }
        if (arg === 'off' || arg === 'disable') { update(agent, { enabled: false }); return { kind: 'success', text: 'J-Space cognition is OFF.' } }
        if (VALID_MODES.has(arg)) { const state = update(agent, { mode: arg }); return { kind: 'success', text: `J-Space mode: ${state.mode}.` } }
        if (arg === '' || arg === 'status') { const state = current(agent); return { kind: 'success', text: `J-Space cognition: ${state.enabled ? 'ON' : 'OFF'}, mode: ${state.mode}.\nUse /jspace [on|off|compact|full|reminder].` } }
        return { kind: 'error', text: 'Usage: /jspace [status|on|off|compact|full|reminder]' }
      },
    })
  })

  // Cache-friendly ledger: the system-prompt section must stay byte-identical
  // across a turn's steps so the request cache can reuse the stable prefix.
  // Classify the pass once per turn and advance the checkpoint only at turn
  // boundaries — never on every step.
  const classifiedTurn = new WeakMap()

  ctx.on('agent/pre-step', async ({ agent, turn, step }, next) => {
    const decision = await next()
    const state = current(agent)
    if (!state.enabled || decision.kind === 'reject' || !Array.isArray(decision.messages)) return decision
    if (classifiedTurn.get(agent) === turn) return decision
    classifiedTurn.set(agent, turn)
    const pass = step > 1 || decision.messages.length > 2 ? 'loop' : 'full'
    if (state.ledger.pass !== pass) update(agent, { ledger: { ...state.ledger, pass } })
    debug(agent, `pass classified mode=${state.mode} pass=${pass}`)
    return decision
  })

  ctx.on('agent/turn-stopping', ({ agent, turn }) => {
    const state = current(agent)
    if (!state.enabled) return
    const checkpoint = turn * 1000
    if (state.ledger.checkpoint >= checkpoint) return
    update(agent, { ledger: { ...state.ledger, checkpoint } })
    debug(agent, `checkpoint turn=${turn}`)
  })
}
