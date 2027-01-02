import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import {
  ChildExitError,
  EXPECTED_REPO,
  MAIN_REF,
  SECRET_NAME,
  WifSecretError,
  runNpmProvenancePublish,
} from './org-wif-secret.mjs'

function pinnedResp(token, name = `${SECRET_NAME}/versions/1`) {
  return {
    status: 200,
    text: async () =>
      JSON.stringify({
        name,
        payload: { data: Buffer.from(token, 'utf8').toString('base64') },
      }),
  }
}

function baseEnv(overrides = {}) {
  return {
    GITHUB_ACTIONS: 'true',
    GITHUB_REPOSITORY: EXPECTED_REPO,
    GITHUB_REF: MAIN_REF,
    GITHUB_EVENT_NAME: 'workflow_dispatch',
    GOOGLE_AUTH_TOKEN: 'ya29.fixture-google-auth-token-123456',
    ACTIONS_ID_TOKEN_REQUEST_TOKEN: 'oidc-for-npm-provenance',
    ACTIONS_ID_TOKEN_REQUEST_URL: 'https://oidc.example',
    ...overrides,
  }
}

test('runNpmProvenancePublish masks token, scrubs GOOGLE_AUTH_TOKEN, keeps OIDC for provenance, and cleans up npmrc', async () => {
  const token = 'npm_Fixture%Token1234567890'
  const masks = []
  let npmrcPath = null

  await assert.rejects(
    () =>
      runNpmProvenancePublish(['pnpm', 'release:publish'], baseEnv(), {
        fetchImpl: async (_url, opts) => {
          assert.equal(opts.redirect, 'error')
          return pinnedResp(token)
        },
        writeLine: (l) => masks.push(l),
        runProc: (cmd, args, opts) => {
          assert.equal(cmd, 'pnpm')
          assert.deepEqual(args, ['release:publish'])
          assert.equal(opts.shell, false)
          assert.equal(opts.env.GOOGLE_AUTH_TOKEN, undefined)
          assert.equal(opts.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN, 'oidc-for-npm-provenance')
          assert.equal(opts.env.NODE_AUTH_TOKEN, token)
          assert.equal(opts.env.NPM_CONFIG_PROVENANCE, 'true')
          npmrcPath = opts.env.npm_config_userconfig
          assert.equal(readFileSync(npmrcPath, 'utf8'), `//registry.npmjs.org/:_authToken=${token}\n`)
          return { status: 3 }
        },
      }),
    (err) => err instanceof ChildExitError && err.code === 3,
  )
  assert.ok(npmrcPath)
  assert.equal(existsSync(npmrcPath), false)
  assert.ok(masks.includes('::add-mask::npm_Fixture%25Token1234567890'))
})

test('runNpmProvenancePublish rejects untrusted contexts, non-allowlisted commands, and non-version-1 receipts', async () => {
  for (const [argv, envPatch] of [
    [['bash', '-c', 'env'], {}],
    [['pnpm', 'publish'], {}],
    [['pnpm', 'release:publish'], { GITHUB_EVENT_NAME: 'pull_request' }],
    [['pnpm', 'release:publish'], { GITHUB_REF: 'refs/heads/feature' }],
  ]) {
    await assert.rejects(
      () =>
        runNpmProvenancePublish(argv, baseEnv(envPatch), {
          fetchImpl: async () => {
            throw new Error('must not touch network')
          },
          writeLine: () => {},
        }),
      WifSecretError,
    )
  }

  await assert.rejects(
    () =>
      runNpmProvenancePublish(['pnpm', 'release:publish'], baseEnv(), {
        fetchImpl: async () => pinnedResp('npm_FixtureToken1234567890', `${SECRET_NAME}/versions/2`),
        writeLine: () => {},
      }),
    /Unexpected Secret Manager version receipt/,
  )
})
