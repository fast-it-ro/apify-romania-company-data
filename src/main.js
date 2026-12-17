import { Actor, log } from 'apify';
import { lookupOne } from './lookup.js';

await Actor.init();

const { cuis = [], apiKey = '' } = (await Actor.getInput()) ?? {};
if (!/^ms_[0-9a-f]{40}$/.test(String(apiKey).trim())) {
    await Actor.fail('Missing or malformed MentorSync API key (ms_ followed by 40 hex characters). Ask for one at https://mentorsync.ro/date-firme.');
}

const list = [...new Set(cuis.map((c) => String(c).trim()).filter(Boolean))];
log.info(`Looking up ${list.length} CUIs.`);

for (const [i, input] of list.entries()) {
    const { record, stop } = await lookupOne(input, String(apiKey).trim());
    await Actor.pushData(record);
    if (stop) {
        log.warning(`Stopped after ${i + 1} of ${list.length}: ${record.error}`);
        break;
    }
}

await Actor.exit();
