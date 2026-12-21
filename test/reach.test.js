import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatEngagement } from '../src/reach.js'

test('a format scores the average engagement of its platforms', () => {
  assert.equal(formatEngagement('TikTok, Instagram'), (8.9 + 4.6) / 2)
})
test('X maps to the twitter numbers', () => {
  assert.equal(formatEngagement('X'), 2.2)
})
test('unknown platforms score zero rather than failing', () => {
  assert.equal(formatEngagement('Myspace'), 0)
})
