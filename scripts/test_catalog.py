"""Exercise portable installs from independent, temporary folders."""

import json
from pathlib import Path
import tempfile
import unittest
from catalog import ROOT, START, END, update


class CatalogTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.readme = self.root / "README.md"
        self.readme.write_text(f"# Skills\n{START}\n{END}\n")
        self.folder = self.root / "skills" / "demo"
        self.folder.mkdir(parents=True)
        self.entry = self.folder / "SKILL.md"
        self.entry.write_text("---\nname: demo\ndescription: Trace requests.\n---\n# Demo\n")

    def test_catalog_roundtrip(self):
        with self.assertRaisesRegex(ValueError, "stale"):
            update(self.root)
        self.assertEqual(update(self.root, True), 1)
        self.assertEqual(update(self.root), 1)
        self.assertIn("[demo](skills/demo/SKILL.md)", self.readme.read_text())

    def test_dangling_link(self):
        self.entry.write_text(self.entry.read_text() + "[Read](references/missing.md)")
        with self.assertRaisesRegex(ValueError, "broken reference"):
            update(self.root, True)

    def test_broken_install_boundary(self):
        self.entry.write_text(self.entry.read_text() + "[Read](../../README.md)")
        with self.assertRaisesRegex(ValueError, "leaves skill"):
            update(self.root, True)

    def test_mismatched_name(self):
        self.entry.write_text(self.entry.read_text().replace("name: demo", "name: other"))
        with self.assertRaisesRegex(ValueError, "match"):
            update(self.root, True)

    def test_plugin_roots(self):
        read = lambda p: json.loads((ROOT / p).read_text())
        codex = read(".codex-plugin/plugin.json")
        claude = read(".claude-plugin/plugin.json")
        self.assertEqual(codex["name"], claude["name"])
        self.assertEqual(codex["version"], claude["version"])
        self.assertEqual(codex["skills"], "./skills/")
        for path in [".agents/plugins", ".claude-plugin"]:
            plugin = read(path + "/marketplace.json")
            self.assertEqual(plugin["name"], "ramulus-ai")
            self.assertEqual(plugin["plugins"][0]["name"], claude["name"])
            src = plugin["plugins"][0]["source"]
            self.assertEqual(src["path"] if isinstance(src, dict) else src, "./")


if __name__ == "__main__":
    unittest.main()
