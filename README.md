# Romania Company Data by CUI (ANAF)

Get the official data ANAF holds for Romanian companies, from a list of CUIs (fiscal codes, also called CIF).

## What you get for each company

- Company name, CUI, and the VAT code (`RO` + CUI) for VAT payers
- Trade register number (Reg. Com.), CAEN code, legal form, registration date
- Registered address: street, number, city, county, postcode
- VAT payer, VAT on collection, split VAT
- RO e-Factura registration
- Fiscally inactive, deleted (radiată), and since when

Data comes from ANAF's public VAT-payer service, through the [MentorSync Date Firme API](https://mentorsync.ro/date-firme). It is cached for at most a day. When ANAF is down, the last saved copy is returned with `stale: true`.

## Input

- **CUIs**: one per line, with or without `RO`, e.g. `RO14399840`
- **MentorSync API key** (optional): get a free one by e-mail at https://mentorsync.ro/date-firme#cheie (100 lookups a month). Each valid CUI uses one lookup. **Without a key**, the actor only checks each CUI's format and control digit (`valid_cui` / `invalid_cui`), at no cost.

CUIs with a wrong control digit are refused before any lookup and use nothing. Duplicates are looked up once.

## Output

One dataset item per CUI, with `status`:

| status | meaning |
|---|---|
| `found` | the company data is in the item |
| `valid_cui` | no key given: the CUI is well formed (company not looked up) |
| `invalid_cui` | wrong format or control digit |
| `not_found` | ANAF has no company with this CUI |
| `quota_exceeded` | the key's monthly limit is used up; the run stops |
| `invalid_key` | the key is wrong or revoked; the run stops |
| `anaf_unavailable` | ANAF is down and there is no saved copy |

Example item:

```json
{
  "input": "RO14399840",
  "status": "found",
  "cui": "14399840",
  "vat_code": "RO14399840",
  "name": "DANTE INTERNATIONAL SA",
  "trade_register": "J2002000372404",
  "caen": "4754",
  "vat_payer": true,
  "e_invoice_registered": false,
  "inactive": false,
  "deleted": false,
  "address": { "street": "…", "city": "…", "county": "…", "postcode": "…" },
  "source": "ANAF",
  "stale": false
}
```

## Other ways to use the same data

- REST API: `GET https://api.mentorsync.ro/v1/firme/{cui}`
- PHP: `composer require mentorsync/date-firme`
- n8n: community node `n8n-nodes-date-firme`
- AI assistants: MCP server `https://api.mentorsync.ro/mcp` (`ro.mentorsync/date-firme` in the MCP Registry)
- WooCommerce checkout: plugin "Facturare pe firmă cu CUI din ANAF"
