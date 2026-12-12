window.LINEAGE = [
  {
    "id": "preserved",
    "title": "Clean conversion",
    "subtitle": "Formatting changes, meaning survives",
    "gate": "pass",
    "rows": [
      {
        "key": "value",
        "label": "Settlement amount & currency",
        "origin": "32A excerpt",
        "path": "IntrBkSttlmAmt + @Ccy",
        "rule": "Compare currency and exact decimal value; punctuation and scale may change.",
        "before": "CAD 12450,00",
        "after": "CAD 12450.00",
        "state": "normalized",
        "evidence": "Decimal separator changed; currency and value still match."
      },
      {
        "key": "town",
        "label": "Debtor town",
        "origin": "50K town line",
        "path": "Dbtr/PstlAdr/TwnNm",
        "rule": "Extract the town only when the final token is a recognized country code.",
        "before": "Toronto / CA",
        "after": "Toronto",
        "state": "normalized",
        "evidence": "Extracted the explicit town from the source address without guessing."
      },
      {
        "key": "country",
        "label": "Debtor country",
        "origin": "50K country token",
        "path": "Dbtr/PstlAdr/Ctry",
        "rule": "Never infer country from a town name. This demo accepts CA, GB, IN and US.",
        "before": "Toronto / CA",
        "after": "CA",
        "state": "normalized",
        "evidence": "Extracted the explicit country from the source address without guessing."
      },
      {
        "key": "id",
        "label": "End-to-end reference",
        "origin": "20 excerpt",
        "path": "PmtId/EndToEndId",
        "rule": "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule.",
        "before": "INV-4826-A",
        "after": "INV-4826-A",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      },
      {
        "key": "note",
        "label": "Remittance narrative",
        "origin": "70 excerpt",
        "path": "RmtInf/Ustrd",
        "rule": "Preserve the full narrative; truncation is a material loss.",
        "before": "INVOICE 4826 / MAY SERVICES",
        "after": "INVOICE 4826 / MAY SERVICES",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      }
    ],
    "source": ":20:INV-4826-A\n:32A:CAD 12450,00\n:50K:Toronto / CA\n:70:INVOICE 4826 / MAY SERVICES",
    "target": "<Document>\n  <FIToFICstmrCdtTrf>\n    <CdtTrfTxInf>\n      <PmtId>\n        <EndToEndId>INV-4826-A</EndToEndId>\n      </PmtId>\n      <IntrBkSttlmAmt Ccy=\"CAD\">12450.00</IntrBkSttlmAmt>\n      <Dbtr>\n        <PstlAdr>\n          <TwnNm>Toronto</TwnNm>\n          <Ctry>CA</Ctry>\n        </PstlAdr>\n      </Dbtr>\n      <RmtInf>\n        <Ustrd>INVOICE 4826 / MAY SERVICES</Ustrd>\n      </RmtInf>\n    </CdtTrfTxInf>\n  </FIToFICstmrCdtTrf>\n</Document>"
  },
  {
    "id": "ambiguous",
    "title": "Ambiguous address",
    "subtitle": "The source could refer to more than one country",
    "gate": "review",
    "rows": [
      {
        "key": "value",
        "label": "Settlement amount & currency",
        "origin": "32A excerpt",
        "path": "IntrBkSttlmAmt + @Ccy",
        "rule": "Compare currency and exact decimal value; punctuation and scale may change.",
        "before": "CAD 12450,00",
        "after": "CAD 12450.00",
        "state": "normalized",
        "evidence": "Decimal separator changed; currency and value still match."
      },
      {
        "key": "town",
        "label": "Debtor town",
        "origin": "50K town line",
        "path": "Dbtr/PstlAdr/TwnNm",
        "rule": "Extract the town only when the final token is a recognized country code.",
        "before": "London",
        "after": null,
        "state": "review",
        "evidence": "The source has no explicit supported country token. Ask for verified address data; guessing is not allowed."
      },
      {
        "key": "country",
        "label": "Debtor country",
        "origin": "50K country token",
        "path": "Dbtr/PstlAdr/Ctry",
        "rule": "Never infer country from a town name. This demo accepts CA, GB, IN and US.",
        "before": "London",
        "after": null,
        "state": "review",
        "evidence": "The source has no explicit supported country token. Ask for verified address data; guessing is not allowed."
      },
      {
        "key": "id",
        "label": "End-to-end reference",
        "origin": "20 excerpt",
        "path": "PmtId/EndToEndId",
        "rule": "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule.",
        "before": "INV-4826-A",
        "after": "INV-4826-A",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      },
      {
        "key": "note",
        "label": "Remittance narrative",
        "origin": "70 excerpt",
        "path": "RmtInf/Ustrd",
        "rule": "Preserve the full narrative; truncation is a material loss.",
        "before": "INVOICE 4826 / MAY SERVICES",
        "after": "INVOICE 4826 / MAY SERVICES",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      }
    ],
    "source": ":20:INV-4826-A\n:32A:CAD 12450,00\n:50K:London\n:70:INVOICE 4826 / MAY SERVICES",
    "target": "<Document>\n  <FIToFICstmrCdtTrf>\n    <CdtTrfTxInf>\n      <PmtId>\n        <EndToEndId>INV-4826-A</EndToEndId>\n      </PmtId>\n      <IntrBkSttlmAmt Ccy=\"CAD\">12450.00</IntrBkSttlmAmt>\n      <Dbtr>\n        <PstlAdr />\n      </Dbtr>\n      <RmtInf>\n        <Ustrd>INVOICE 4826 / MAY SERVICES</Ustrd>\n      </RmtInf>\n    </CdtTrfTxInf>\n  </FIToFICstmrCdtTrf>\n</Document>"
  },
  {
    "id": "truncated",
    "title": "Remittance clipped",
    "subtitle": "An invoice reference is dropped during conversion",
    "gate": "blocked",
    "rows": [
      {
        "key": "value",
        "label": "Settlement amount & currency",
        "origin": "32A excerpt",
        "path": "IntrBkSttlmAmt + @Ccy",
        "rule": "Compare currency and exact decimal value; punctuation and scale may change.",
        "before": "CAD 12450,00",
        "after": "CAD 12450.00",
        "state": "normalized",
        "evidence": "Decimal separator changed; currency and value still match."
      },
      {
        "key": "town",
        "label": "Debtor town",
        "origin": "50K town line",
        "path": "Dbtr/PstlAdr/TwnNm",
        "rule": "Extract the town only when the final token is a recognized country code.",
        "before": "Toronto / CA",
        "after": "Toronto",
        "state": "normalized",
        "evidence": "Extracted the explicit town from the source address without guessing."
      },
      {
        "key": "country",
        "label": "Debtor country",
        "origin": "50K country token",
        "path": "Dbtr/PstlAdr/Ctry",
        "rule": "Never infer country from a town name. This demo accepts CA, GB, IN and US.",
        "before": "Toronto / CA",
        "after": "CA",
        "state": "normalized",
        "evidence": "Extracted the explicit country from the source address without guessing."
      },
      {
        "key": "id",
        "label": "End-to-end reference",
        "origin": "20 excerpt",
        "path": "PmtId/EndToEndId",
        "rule": "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule.",
        "before": "INV-4826-A",
        "after": "INV-4826-A",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      },
      {
        "key": "note",
        "label": "Remittance narrative",
        "origin": "70 excerpt",
        "path": "RmtInf/Ustrd",
        "rule": "Preserve the full narrative; truncation is a material loss.",
        "before": "INVOICE 4826 / MAY SERVICES / CONTRACT-117",
        "after": "INVOICE 4826 / MAY SERVICES",
        "state": "blocked",
        "evidence": "The target removed part of the original narrative."
      }
    ],
    "source": ":20:INV-4826-A\n:32A:CAD 12450,00\n:50K:Toronto / CA\n:70:INVOICE 4826 / MAY SERVICES / CONTRACT-117",
    "target": "<Document>\n  <FIToFICstmrCdtTrf>\n    <CdtTrfTxInf>\n      <PmtId>\n        <EndToEndId>INV-4826-A</EndToEndId>\n      </PmtId>\n      <IntrBkSttlmAmt Ccy=\"CAD\">12450.00</IntrBkSttlmAmt>\n      <Dbtr>\n        <PstlAdr>\n          <TwnNm>Toronto</TwnNm>\n          <Ctry>CA</Ctry>\n        </PstlAdr>\n      </Dbtr>\n      <RmtInf>\n        <Ustrd>INVOICE 4826 / MAY SERVICES</Ustrd>\n      </RmtInf>\n    </CdtTrfTxInf>\n  </FIToFICstmrCdtTrf>\n</Document>"
  },
  {
    "id": "currency",
    "title": "Currency changed",
    "subtitle": "The numeric value matches, but the currency does not",
    "gate": "blocked",
    "rows": [
      {
        "key": "value",
        "label": "Settlement amount & currency",
        "origin": "32A excerpt",
        "path": "IntrBkSttlmAmt + @Ccy",
        "rule": "Compare currency and exact decimal value; punctuation and scale may change.",
        "before": "CAD 12450,00",
        "after": "USD 12450.00",
        "state": "blocked",
        "evidence": "Currency or decimal value differs. The same digits in a different currency are not equivalent."
      },
      {
        "key": "town",
        "label": "Debtor town",
        "origin": "50K town line",
        "path": "Dbtr/PstlAdr/TwnNm",
        "rule": "Extract the town only when the final token is a recognized country code.",
        "before": "Toronto / CA",
        "after": "Toronto",
        "state": "normalized",
        "evidence": "Extracted the explicit town from the source address without guessing."
      },
      {
        "key": "country",
        "label": "Debtor country",
        "origin": "50K country token",
        "path": "Dbtr/PstlAdr/Ctry",
        "rule": "Never infer country from a town name. This demo accepts CA, GB, IN and US.",
        "before": "Toronto / CA",
        "after": "CA",
        "state": "normalized",
        "evidence": "Extracted the explicit country from the source address without guessing."
      },
      {
        "key": "id",
        "label": "End-to-end reference",
        "origin": "20 excerpt",
        "path": "PmtId/EndToEndId",
        "rule": "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule.",
        "before": "INV-4826-A",
        "after": "INV-4826-A",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      },
      {
        "key": "note",
        "label": "Remittance narrative",
        "origin": "70 excerpt",
        "path": "RmtInf/Ustrd",
        "rule": "Preserve the full narrative; truncation is a material loss.",
        "before": "INVOICE 4826 / MAY SERVICES",
        "after": "INVOICE 4826 / MAY SERVICES",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      }
    ],
    "source": ":20:INV-4826-A\n:32A:CAD 12450,00\n:50K:Toronto / CA\n:70:INVOICE 4826 / MAY SERVICES",
    "target": "<Document>\n  <FIToFICstmrCdtTrf>\n    <CdtTrfTxInf>\n      <PmtId>\n        <EndToEndId>INV-4826-A</EndToEndId>\n      </PmtId>\n      <IntrBkSttlmAmt Ccy=\"USD\">12450.00</IntrBkSttlmAmt>\n      <Dbtr>\n        <PstlAdr>\n          <TwnNm>Toronto</TwnNm>\n          <Ctry>CA</Ctry>\n        </PstlAdr>\n      </Dbtr>\n      <RmtInf>\n        <Ustrd>INVOICE 4826 / MAY SERVICES</Ustrd>\n      </RmtInf>\n    </CdtTrfTxInf>\n  </FIToFICstmrCdtTrf>\n</Document>"
  },
  {
    "id": "reference",
    "title": "Reference replaced",
    "subtitle": "A generated ID overwrites the originator's reference",
    "gate": "blocked",
    "rows": [
      {
        "key": "value",
        "label": "Settlement amount & currency",
        "origin": "32A excerpt",
        "path": "IntrBkSttlmAmt + @Ccy",
        "rule": "Compare currency and exact decimal value; punctuation and scale may change.",
        "before": "CAD 12450,00",
        "after": "CAD 12450.00",
        "state": "normalized",
        "evidence": "Decimal separator changed; currency and value still match."
      },
      {
        "key": "town",
        "label": "Debtor town",
        "origin": "50K town line",
        "path": "Dbtr/PstlAdr/TwnNm",
        "rule": "Extract the town only when the final token is a recognized country code.",
        "before": "Toronto / CA",
        "after": "Toronto",
        "state": "normalized",
        "evidence": "Extracted the explicit town from the source address without guessing."
      },
      {
        "key": "country",
        "label": "Debtor country",
        "origin": "50K country token",
        "path": "Dbtr/PstlAdr/Ctry",
        "rule": "Never infer country from a town name. This demo accepts CA, GB, IN and US.",
        "before": "Toronto / CA",
        "after": "CA",
        "state": "normalized",
        "evidence": "Extracted the explicit country from the source address without guessing."
      },
      {
        "key": "id",
        "label": "End-to-end reference",
        "origin": "20 excerpt",
        "path": "PmtId/EndToEndId",
        "rule": "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule.",
        "before": "INV-4826-A",
        "after": "AUTO-9910",
        "state": "blocked",
        "evidence": "The target no longer carries the originator’s reference."
      },
      {
        "key": "note",
        "label": "Remittance narrative",
        "origin": "70 excerpt",
        "path": "RmtInf/Ustrd",
        "rule": "Preserve the full narrative; truncation is a material loss.",
        "before": "INVOICE 4826 / MAY SERVICES",
        "after": "INVOICE 4826 / MAY SERVICES",
        "state": "preserved",
        "evidence": "The source value is preserved exactly."
      }
    ],
    "source": ":20:INV-4826-A\n:32A:CAD 12450,00\n:50K:Toronto / CA\n:70:INVOICE 4826 / MAY SERVICES",
    "target": "<Document>\n  <FIToFICstmrCdtTrf>\n    <CdtTrfTxInf>\n      <PmtId>\n        <EndToEndId>AUTO-9910</EndToEndId>\n      </PmtId>\n      <IntrBkSttlmAmt Ccy=\"CAD\">12450.00</IntrBkSttlmAmt>\n      <Dbtr>\n        <PstlAdr>\n          <TwnNm>Toronto</TwnNm>\n          <Ctry>CA</Ctry>\n        </PstlAdr>\n      </Dbtr>\n      <RmtInf>\n        <Ustrd>INVOICE 4826 / MAY SERVICES</Ustrd>\n      </RmtInf>\n    </CdtTrfTxInf>\n  </FIToFICstmrCdtTrf>\n</Document>"
  }
];
