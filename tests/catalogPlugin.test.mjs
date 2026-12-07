import test from 'node:test'
import assert from 'node:assert/strict'
import { writeRequestRejection } from '../scripts/catalog-plugin.mjs'

const json = { 'content-type': 'application/json', host: 'localhost:5173' }

test('catalog API: reads need no checks', () => {
  assert.equal(writeRequestRejection('GET', {}), null)
  assert.equal(writeRequestRejection('HEAD', { origin: 'https://evil.example' }), null)
})

test('catalog API: a JSON write from the dev server origin is allowed', () => {
  assert.equal(writeRequestRejection('PUT', { ...json, origin: 'http://localhost:5173' }), null)
  assert.equal(
    writeRequestRejection('POST', {
      'content-type': 'application/json; charset=utf-8',
      host: '127.0.0.1:5173',
      origin: 'http://127.0.0.1:5173',
    }),
    null,
  )
})

test('catalog API: a JSON write with no Origin (curl, scripts) is allowed', () => {
  assert.equal(writeRequestRejection('DELETE', json), null)
})

test('catalog API: a non-JSON write is refused', () => {
  assert.match(writeRequestRejection('POST', { host: 'localhost:5173' }), /Content-Type/)
  assert.match(
    writeRequestRejection('POST', { ...json, 'content-type': 'text/plain' }),
    /Content-Type/,
  )
})

test('catalog API: a write from another origin is refused', () => {
  assert.match(writeRequestRejection('POST', { ...json, origin: 'https://evil.example' }), /Origin/)
  assert.match(writeRequestRejection('PUT', { ...json, origin: 'http://localhost:3000' }), /Origin/)
  assert.match(writeRequestRejection('PUT', { ...json, origin: 'null' }), /Origin/)
})

test('catalog API: DNS rebinding (non-loopback Host and Origin) is refused', () => {
  assert.match(
    writeRequestRejection('POST', {
      'content-type': 'application/json',
      host: 'rebind.example:5173',
      origin: 'http://rebind.example:5173',
    }),
    /Origin/,
  )
})
