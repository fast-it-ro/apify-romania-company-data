// Romanian CUI helpers, offline.
export function normalizeCui(value) {
    const v = String(value ?? '').toUpperCase().replace(/[\s.\-]+/g, '').replace(/^RO/, '');
    return /^[1-9]\d{1,9}$/.test(v) ? v : '';
}

export function isValidCui(value) {
    const cui = normalizeCui(value);
    if (!cui) return false;
    const body = cui.slice(0, -1).padStart(9, '0');
    const key = '753217532';
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += Number(body[i]) * Number(key[i]);
    const c = (sum * 10) % 11;
    return (c === 10 ? 0 : c) === Number(cui.slice(-1));
}
