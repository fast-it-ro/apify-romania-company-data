import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidCui, normalizeCui } from '../src/cui.js';
import { checkOnly, lookupOne } from '../src/lookup.js';

const res = (status, body) => async () => ({ status, json: async () => body });

test('CUI checks', () => {
    assert.equal(normalizeCui(' ro 14.399.840 '), '14399840');
    assert.ok(isValidCui('RO14399840'));
    assert.ok(!isValidCui('14399841'));
});

test('found', async () => {
    const { record, stop } = await lookupOne('RO14399840', 'k', { fetchImpl: res(200, { name: 'DANTE INTERNATIONAL SA' }) });
    assert.equal(record.status, 'found');
    assert.equal(record.name, 'DANTE INTERNATIONAL SA');
    assert.equal(stop, false);
});

test('invalid CUI makes no request', async () => {
    let called = false;
    const { record } = await lookupOne('14399841', 'k', { fetchImpl: async () => { called = true; } });
    assert.equal(record.status, 'invalid_cui');
    assert.equal(called, false);
});

test('not found continues, quota stops', async () => {
    assert.equal((await lookupOne('19', 'k', { fetchImpl: res(404, { error: 'not_found', message: 'x' }) })).stop, false);
    assert.equal((await lookupOne('19', 'k', { fetchImpl: res(429, { error: 'quota_exceeded', message: 'x' }) })).stop, true);
    assert.equal((await lookupOne('19', 'k', { fetchImpl: res(401, { error: 'invalid_key' }) })).stop, true);
});

test('offline check without key', () => {
    assert.equal(checkOnly('RO14399840').status, 'valid_cui');
    assert.equal(checkOnly('14399841').status, 'invalid_cui');
});
