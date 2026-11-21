import ast
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ORDER = ["domain", "application", "adapters", "infrastructure"]
STDLIB_OK_DOMAIN = {"re", "dataclasses", "typing", "domain"}


def _imports(layer):
    out = []
    for p in (ROOT / layer).glob("*.py"):
        for n in ast.walk(ast.parse(p.read_text())):
            if isinstance(n, ast.Import):
                out += [(p.name, a.name.split(".")[0]) for a in n.names]
            elif isinstance(n, ast.ImportFrom) and n.module:
                out.append((p.name, n.module.split(".")[0]))
    return out


def test_no_reverse_imports():
    for i, layer in enumerate(ORDER):
        outer = set(ORDER[i + 1:])
        bad = [(f, m) for f, m in _imports(layer) if m in outer]
        assert bad == [], (layer, bad)


def test_domain_only_pure_stdlib():
    assert [(f, m) for f, m in _imports("domain") if m not in STDLIB_OK_DOMAIN] == []


def test_devvit_json_skeleton():
    j = json.loads((ROOT / "devvit.json").read_text())
    assert j["scheduler"]["tasks"]["daily-turn"]["cron"] == "0 0 * * *"
    assert "onCommentSubmit" in j["triggers"]
