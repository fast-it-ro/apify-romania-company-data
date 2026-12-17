import { Actor, log } from 'apify';
import { checkOnly, lookupOne } from './lookup.js';

await Actor.init();

const { cuis = [], apiKey = '' } = (await Actor.getInput()) ?? {};
const key = String(apiKey ?? '').trim();
const list = [...new Set(cuis.map((c) => String(c).trim()).filter(Boolean))];

if (!key) {
    // No key: only the offline CUI check, so the actor is useful (and testable) without an account.
    log.info(`No API key: checking ${list.length} CUIs offline. Get a free key at https://mentorsync.ro/date-firme#cheie for company data.`);
    for (const input of list) await Actor.pushData(checkOnly(input));
    await Actor.exit();
}
if (!/^ms_[0-9a-f]{40}$/.test(key)) {
    await Actor.fail('Malformed MentorSync API key (ms_ followed by 40 hex characters). Get one at https://mentorsync.ro/date-firme#cheie.');
}

log.info(`Looking up ${list.length} CUIs.`);

for (const [i, input] of list.entries()) {
    const { record, stop } = await lookupOne(input, key);
    await Actor.pushData(record);
    if (stop) {
        log.warning(`Stopped after ${i + 1} of ${list.length}: ${record.error}`);
        break;
    }
}

await Actor.exit();
