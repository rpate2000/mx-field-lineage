import json
from pathlib import Path
import unittest
import xml.etree.ElementTree as ET
from build import build, make_case, SCENARIOS

class LineageTests(unittest.TestCase):
    def setUp(self):
        self.cases = {x["id"]: x for x in build()}
    def row(self, case, field):
        return next(x for x in self.cases[case]["rows"] if x["key"]==field)
    def test_expected_release_decisions(self):
        self.assertEqual([x["gate"] for x in self.cases.values()],["pass","review","blocked","blocked","blocked"])
    def test_normalization_preserves_money(self):
        self.assertEqual(self.row("preserved","value")["after"],"CAD 12450.00")
        self.assertEqual(self.row("preserved","value")["state"],"normalized")
    def test_currency_detected_even_when_amount_unchanged(self):
        self.assertEqual(self.row("currency","value")["state"],"blocked")
    def test_ambiguous_address_not_guessed(self):
        for field in ["town","country"]:
            self.assertIsNone(self.row("ambiguous",field)["after"])
            self.assertEqual(self.row("ambiguous",field)["state"],"review")
    def test_readable_target_xml(self):
        self.assertEqual(ET.fromstring(self.cases["preserved"]["target"]).find(".//TwnNm").text,"Toronto")
        self.assertIsNone(ET.fromstring(self.cases["ambiguous"]["target"]).find(".//Ctry"))
    def test_block_takes_priority_over_review(self):
        combined=make_case(("both","Both","",{"town":"London"},{"currency":"USD"}))
        self.assertEqual(combined["gate"],"blocked")
    def test_remittance_and_reference_separately(self):
        self.assertEqual(self.row("truncated","note")["state"],"blocked")
        self.assertEqual(self.row("reference","id")["state"],"blocked")
    def test_generated_bundle_current(self):
        raw=Path(__file__).with_name("evidence.js").read_text()
        self.assertEqual(json.loads(raw.removeprefix("window.LINEAGE = ").strip().removesuffix(";")),build())

if __name__ == "__main__":
    unittest.main()
