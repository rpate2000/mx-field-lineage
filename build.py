"""Build deterministic ISO 20022-inspired field lineage evidence. Standard library only."""
from pathlib import Path
from decimal import Decimal, InvalidOperation
import json
import xml.etree.ElementTree as ET

FIELDS = [
 ("value", "Settlement amount & currency", "32A excerpt", "IntrBkSttlmAmt + @Ccy", "Compare currency and exact decimal value; punctuation and scale may change."),
 ("town", "Debtor town", "50K town line", "Dbtr/PstlAdr/TwnNm", "Extract the town only when the final token is a recognized country code."),
 ("country", "Debtor country", "50K country token", "Dbtr/PstlAdr/Ctry", "Never infer country from a town name. This demo accepts CA, GB, IN and US."),
 ("id", "End-to-end reference", "20 excerpt", "PmtId/EndToEndId", "Compare the original reference exactly. Direct copying here is a lab assumption, not a production mapping rule."),
 ("note", "Remittance narrative", "70 excerpt", "RmtInf/Ustrd", "Preserve the full narrative; truncation is a material loss.")
]

BASE = dict(value="CAD 12450,00", town="Toronto / CA", id="INV-4826-A", note="INVOICE 4826 / MAY SERVICES")
SCENARIOS = [
 ("preserved", "Clean conversion", "Formatting changes, meaning survives", {}, {}),
 ("ambiguous", "Ambiguous address", "The source could refer to more than one country", {"town": "London"}, {}),
 ("truncated", "Remittance clipped", "An invoice reference is dropped during conversion", {"note": "INVOICE 4826 / MAY SERVICES / CONTRACT-117"}, {"note": "INVOICE 4826 / MAY SERVICES"}),
 ("currency", "Currency changed", "The numeric value matches, but the currency does not", {}, {"currency": "USD"}),
 ("reference", "Reference replaced", "A generated ID overwrites the originator's reference", {}, {"id": "AUTO-9910"}),
]

def make_case(case):
    key, title, subtitle, overrides, edit = case
    source = BASE | overrides
    cur, raw = source["value"].split()
    norm = Decimal(raw.replace(",", "."))
    town, sep, country = source["town"].partition(" / ")
    clear = bool(sep and town and country in {"CA","GB","IN","US"})
    target = dict(value=str(norm), currency=cur, town=town if clear else None,
                  country=country if clear else None, id=source["id"], note=source["note"]) | edit

    root = ET.Element("Document")
    tx = ET.SubElement(ET.SubElement(root, "FIToFICstmrCdtTrf"), "CdtTrfTxInf")
    ET.SubElement(ET.SubElement(tx, "PmtId"), "EndToEndId").text = target["id"]
    ET.SubElement(tx, "IntrBkSttlmAmt", Ccy=target["currency"]).text = target["value"]
    addr = ET.SubElement(ET.SubElement(tx, "Dbtr"), "PstlAdr")
    if target["town"] is not None:
        ET.SubElement(addr, "TwnNm").text = target["town"]
    if target["country"] is not None:
        ET.SubElement(addr, "Ctry").text = target["country"]
    ET.SubElement(ET.SubElement(tx, "RmtInf"), "Ustrd").text = target["note"]
    ET.indent(root, space="  ")

    rows = []
    for name, label, origin, path, rule in FIELDS:
        before = source["town"] if name=="country" else source[name]
        after = target[name]
        state, evidence = "preserved", "The source value is preserved exactly."
        if name == "value":
            after = target["currency"]+" "+target["value"]
            try:
                equal = Decimal(target["value"]) == norm and target["currency"] == cur
            except InvalidOperation:
                equal = False
            state, evidence = ("normalized","Decimal separator changed; currency and value still match.") if equal else ("blocked","Currency or decimal value differs. The same digits in a different currency are not equivalent.")
        elif name in {"town", "country"}:
            expected = town if name=="town" else country
            if not clear:
                state, evidence = "review","The source has no explicit supported country token. Ask for verified address data; guessing is not allowed."
            elif after != expected:
                state, evidence = "blocked","Target differs from the explicit source address component."
            else:
                state, evidence = "normalized","Extracted the explicit "+name+" from the source address without guessing."
        elif after != before:
            state, evidence = "blocked", ("The target removed part of the original narrative." if name=="note" else "The target no longer carries the originator’s reference.")
        rows.append(dict(key=name,label=label,origin=origin,path=path,rule=rule,before=before,after=after,state=state,evidence=evidence))
    states = {row["state"] for row in rows}
    gate = "blocked" if "blocked" in states else "review" if "review" in states else "pass"
    source_text = f":20:{source['id']}\n:32A:{source['value']}\n:50K:{source['town']}\n:70:{source['note']}"
    return dict(id=key,title=title,subtitle=subtitle,gate=gate,rows=rows,source=source_text,target=ET.tostring(root, encoding="unicode"))

def build():
    return [make_case(case) for case in SCENARIOS]

if __name__ == "__main__":
    Path(__file__).with_name("evidence.js").write_text("window.LINEAGE = "+json.dumps(build(),indent=2,ensure_ascii=False)+";\n",encoding="utf-8")
