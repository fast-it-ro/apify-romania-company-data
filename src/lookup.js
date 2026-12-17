import { isValidCui, normalizeCui } from './cui.js';

/** Offline result for one entry, used when no key is given. */
export function checkOnly(input) {
    const cui = normalizeCui(input);
    return isValidCui(cui)
        ? { input, cui, status: 'valid_cui' }
        : { input, status: 'invalid_cui', error: 'Wrong format or control digit.' };
}

export const API_URL = 'https://api.mentorsync.ro/v1';

/**
 * One output record per input entry. Wrong CUIs are refused locally and use no lookup.
 * Returns { record, stop } where stop is true when further lookups cannot succeed (bad key, monthly limit).
 */
export async function lookupOne(input, apiKey, { fetchImpl = fetch, baseUrl = API_URL } = {}) {
    const cui = normalizeCui(input);
    if (!isValidCui(cui)) {
        return { record: { input, status: 'invalid_cui', error: 'Wrong format or control digit.' }, stop: false };
    }
    let res;
    try {
        res = await fetchImpl(`${baseUrl}/firme/${cui}`, {
            headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json', 'User-Agent': 'apify-romania-company-data/1.0' },
            signal: AbortSignal.timeout(20000),
        });
    } catch (e) {
        return { record: { input, cui, status: 'network_error', error: String(e.message ?? e) }, stop: false };
    }
    const body = await res.json().catch(() => ({}));
    if (res.status === 200) return { record: { input, status: 'found', ...body }, stop: false };
    const status = body.error ?? `http_${res.status}`;
    return {
        record: { input, cui, status, error: body.message ?? `HTTP ${res.status}` },
        stop: status === 'invalid_key' || status === 'quota_exceeded',
    };
}
