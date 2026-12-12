# MX Field Lineage Workbench

**Can a technically successful payment conversion silently change its meaning?** This interactive case study shows how to spot semantic changes before approving a payment-message migration.

[Open the demo](https://rpate2000.github.io/mx-field-lineage/)
 
![Desktop demo showing a changed currency and the field evidence](screenshot.png)

## Walkthrough

1. Start with **Clean conversion**. Click **Settlement amount & currency** to see why a decimal separator change is harmless here.
2. Switch to **Ambiguous address** and turn on **Show only issues**. The target deliberately omits town and country until the originator provides verified address data.
3. Compare **Remittance clipped**, **Currency changed**, and **Reference replaced**. Each blocks release for a different reason. Inspect both raw excerpts and download the evidence as JSON.

4. Open **Try your own edit**. Change the target amount, currency, address, reference or narrative to see the evidence, XML and release gate recompute as you type. Each trial edits one field; picking another field restores the original base. The field search and issues toggle can be combined without changing the release gate itself.

## Decision rules

| Finding | Lab decision |
|---|---|
| Exact matches or equivalent normalized values across all selected fields | Pass |
| Address cannot be derived from explicit source components, without any material damage elsewhere | Hold for review |
| Changed currency/value, truncated narrative, or replaced reference | Block release, even if another field is ambiguous |

The cases demonstrate field mapping, exact decimal comparison, requirements traceability, risk prioritization, and UAT. The release gate acts on semantic evidence, not XML syntax alone.

## Run and reproduce

Python 3.9+ is sufficient; there are no third-party dependencies.

```bash
python build.py
python -m unittest -v
python -m http.server 8000
```

Open <http://localhost:8000/>. GitHub Pages can serve the repository root directly. The browser runs on versioned, Python-generated data and makes no external API calls. All five fixtures are synthetic; the audit output is identical on repeat builds.

## Scope and references

The source fields are simplified legacy excerpts, **not complete valid SWIFT MT messages**. The XML fragments use selected pacs.008-inspired local names, **not official namespace/versioned, schema-validated or CBPR+ compliant messages**. This lab does not send payments, nor does it use bank, employer or customer data. The supported country codes, address splitting convention, and direct reference copy are artificial project fixtures, not production translation rules. Official profiles, schema validation, business-rule validation, controlled integration testing, and real reference provenance would be required before a production release.

- [ISO 20022 official message definitions catalogue](https://www.iso20022.org/iso-20022-message-definitions?search=pacs.008)
- [Swift FAQ: address structuring and associated fields](https://www.swift.com/standards/iso-20022/iso-20022-faqs/swift-ai-address-structuring-model)
