#!/usr/bin/env node
/**
 * Federated GCP Secret Manager helper for reddb-io/red-ui npm publishing.
 * Fetches pinned org-npm-token/versions/1 via short-lived WIF, masks the token,
 * scrubs GOOGLE_AUTH_TOKEN while preserving GitHub OIDC env vars required by
 * npm --provenance, writes an ephemeral 0600 .npmrc cleaned in finally, and
 * executes only `pnpm release:publish`.
 */

import { spawnSync } from 'node:child_process'
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const API_BASE = 'https://secretmanager.googleapis.com/v1/'
export const EXPECTED_REPO = 'reddb-io/red-ui'
export const MAIN_REF = 'refs/heads/main'
export const SECRET_NAME = 'projects/551212850730/secrets/org-npm-token'

export class WifSecretError extends Error {
  constructor(message) {
    super(message)
    this.name = 'WifSecretError'
  }
}

export class ChildExitError extends Error {
  constructor(code) {
    super(`Child exited with status ${code}`)
    this.name = 'ChildExitError'
    this.code = code
  }
}

function check(valid, message) {
  if (!valid) throw new WifSecretError(message)
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function escapeMaskLine(line) {
  return line.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')
}

export async function emitMasks(values, env, writeLine = null) {
  if (env.GITHUB_ACTIONS !== 'true') return
  const seen = new Set()
  const lines = []
  for (const raw of values) {
    if (typeof raw !== 'string') continue
    for (const part of raw.split(/\r\n|\r|\n/)) {
      const trimmed = part.trim()
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed)
        lines.push(`::add-mask::${escapeMaskLine(trimmed)}`)
      }
    }
  }
  if (lines.length === 0) return
  if (writeLine) {
    for (const line of lines) await writeLine(line)
    return
  }
  const chunk = `${lines.join('\n')}\n`
  await new Promise((resolve, reject) => {
    process.stdout.write(chunk, 'utf8', (err) => (err ? reject(err) : resolve()))
  })
}

async function fetchPinnedVersion(secretName, headers, fetchImpl = fetch) {
  let resp
  let text
  try {
    resp = await fetchImpl(`${API_BASE}${secretName}/versions/1:access`, {
      method: 'GET',
      headers,
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    })
    text = await resp.text()
  } catch {
    throw new WifSecretError('Secret Manager request failed')
  }
  let body = null
  try {
    body = text ? JSON.parse(text) : null
  } catch {
    body = null
  }
  check(resp.status >= 200 && resp.status < 300, 'Pinned Secret Manager credential unavailable')
  check(
    isPlainObject(body) &&
      body.name === `${secretName}/versions/1` &&
      isPlainObject(body.payload) &&
      typeof body.payload.data === 'string' &&
      body.payload.data.length > 0 &&
      body.payload.data.length % 4 === 0 &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(body.payload.data),
    'Unexpected Secret Manager version receipt',
  )
  return Buffer.from(body.payload.data, 'base64').toString('utf8')
}

export async function runNpmProvenancePublish(
  childArgv,
  env = process.env,
  { fetchImpl = fetch, writeLine = null, runProc = spawnSync } = {},
) {
  check(env.GITHUB_REPOSITORY === EXPECTED_REPO, 'Unexpected repository')
  check(env.GITHUB_REF === MAIN_REF, 'Operation requires refs/heads/main')
  check(env.GITHUB_EVENT_NAME === 'workflow_dispatch', 'Operation requires workflow_dispatch')
  check(
    Array.isArray(childArgv) &&
      childArgv.length === 2 &&
      childArgv[0] === 'pnpm' &&
      childArgv[1] === 'release:publish',
    'Only `pnpm release:publish` is permitted',
  )

  const rawAuthToken = String(env.GOOGLE_AUTH_TOKEN ?? '')
  if (env === process.env) delete process.env.GOOGLE_AUTH_TOKEN
  await emitMasks([rawAuthToken], env, writeLine)
  check(/^[!-~]{16,4096}$/.test(rawAuthToken), 'Missing or invalid federated Google identity')

  const raw = await fetchPinnedVersion(
    SECRET_NAME,
    { Authorization: `Bearer ${rawAuthToken}`, 'Content-Type': 'application/json' },
    fetchImpl,
  )
  await emitMasks([raw], env, writeLine)
  check(/^[!-~]{16,512}$/.test(raw), 'org-npm-token is missing or invalid')

  const dir = mkdtempSync(join(env.RUNNER_TEMP || tmpdir(), 'red-ui-npm-'))
  try {
    const npmrcPath = join(dir, '.npmrc')
    writeFileSync(npmrcPath, `//registry.npmjs.org/:_authToken=${raw}\n`, { mode: 0o600 })
    const childEnv = {}
    for (const [k, v] of Object.entries(env)) {
      if (k === 'GOOGLE_AUTH_TOKEN' || v === undefined) continue
      childEnv[k] = v
    }
    childEnv.NODE_AUTH_TOKEN = raw
    childEnv.npm_config_userconfig = npmrcPath
    childEnv.NPM_CONFIG_USERCONFIG = npmrcPath
    childEnv.NPM_CONFIG_PROVENANCE = 'true'
    const res = runProc(childArgv[0], childArgv.slice(1), {
      env: childEnv,
      stdio: 'inherit',
      shell: false,
    })
    if (res.error) throw new WifSecretError('Failed to execute pnpm release:publish')
    const code = typeof res.status === 'number' ? res.status : 1
    if (code !== 0) throw new ChildExitError(code)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

function isMainEntrypoint() {
  if (!process.argv[1]) return false
  try {
    return realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1])
  } catch {
    return false
  }
}

if (isMainEntrypoint()) {
  const args = process.argv.slice(2)
  if (args[0] !== 'exec-npm-provenance' || args[1] !== '--' || args.length !== 4) {
    process.stderr.write('Usage: org-wif-secret.mjs exec-npm-provenance -- pnpm release:publish\n')
    process.exit(1)
  }
  runNpmProvenancePublish(args.slice(2), process.env).catch((err) => {
    if (err instanceof ChildExitError) {
      process.exitCode = err.code
      return
    }
    const msg = err instanceof WifSecretError ? err.message : 'Federated npm publish failed.'
    process.stderr.write(`${msg}\n`)
    process.exitCode = 1
  })
}
