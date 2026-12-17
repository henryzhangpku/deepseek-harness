/** The API-key route follows the official or configured endpoint listing for the built-in catalog. */
import { expect, it } from 'vitest'
import { resolveAdapterOptions as resolveProtocolOptions } from '@deepseek-ai/dsh-llm-deepseek'
import { Config, plainOptions, resolveAdapterOptions } from '../src/config.ts'

const LISTING = { url: 'https://api.deepseek.com/models', timeoutMs: 5_000, maxAgeMs: 600_000 }

it('follows the official listing while the catalog is the built-in one', () => {
  expect(resolveAdapterOptions({}).listing).toEqual(LISTING)
  expect(resolveAdapterOptions(plainOptions(Config({}))).listing).toEqual(LISTING)
  expect(resolveAdapterOptions({ models: [...resolveProtocolOptions({}).models] }).listing).toEqual(LISTING)
  expect(resolveAdapterOptions({ baseURL: 'https://api.deepseek.com/anthropic/v1', modelsTimeoutMs: 7, modelsMaxAgeMs: 0 }).listing)
    .toEqual({ url: 'https://api.deepseek.com/models', timeoutMs: 7, maxAgeMs: 0 })
})

it('follows the configured endpoint listing when selected', () => {
  expect(resolveAdapterOptions({
    baseURL: 'http://127.0.0.1:8799/anthropic', modelListing: 'endpoint', modelsTimeoutMs: 7, modelsMaxAgeMs: 0,
  }).listing).toEqual({ url: 'http://127.0.0.1:8799/models', timeoutMs: 7, maxAgeMs: 0 })
  expect(resolveAdapterOptions({ baseURL: 'https://api.deepseek.com/anthropic', modelListing: 'endpoint' }).listing)
    .toEqual(LISTING)
})

it('defaults the listing source to the official API', () => {
  expect(plainOptions(Config({})).modelListing).toBe('official')
  expect(plainOptions(Config({ modelListing: 'endpoint' })).modelListing).toBe('endpoint')
})

it.each([
  [{ models: [{ id: 'custom' }] }],
  [{ models: [] }],
  [{ models: [{ id: 'custom' }], modelListing: 'endpoint' as const }],
  [{ models: [], modelListing: 'endpoint' as const }],
  [{ baseURL: 'https://gateway.example/anthropic' }],
  [{ baseURL: 'http://api.deepseek.com/anthropic' }],
])('keeps its own catalog for %j', (options) => {
  expect(resolveAdapterOptions(options)).not.toHaveProperty('listing')
})

it.each([
  [{ modelsTimeoutMs: 0 }, /^llm-deepseek-api-key: modelsTimeoutMs must be a positive finite number/],
  [{ modelsMaxAgeMs: 1.5 }, /^llm-deepseek-api-key: modelsMaxAgeMs must be a non-negative safe integer/],
])('rejects %j', (options, message) => {
  expect(() => resolveAdapterOptions({ models: [{ id: 'custom' }], ...options })).toThrow(message)
})
