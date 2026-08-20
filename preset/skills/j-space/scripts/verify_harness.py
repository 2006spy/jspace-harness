#!/usr/bin/env python3
"""Verify the J-Space Harness adapter without requiring DSH at test time."""
import ast
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[3]
SKILL = ROOT / "skills" / "j-space" / "SKILL.md"
CONTROLLER = ROOT / "skills" / "j-space" / "scripts" / "jspace.py"
MODULE = ROOT / "j-space.mjs"
COMPOSITION = ROOT / "agent.cordis.yml"
HEAD = "You do not only produce words; you also think them before"
TAIL = "inside, decodable on demand."

def premise(text):
    start = text.find(HEAD)
    end = text.find(TAIL, start)
    return None if start < 0 or end < 0 else text[start:end + len(TAIL)]

def invariants(text):
    start = text.find("## The invariants")
    block = text[start:] if start >= 0 else ""
    next_head = block.find("\n## ", 1)
    if next_head >= 0:
        block = block[:next_head]
    rows, current = [], None
    for line in block.splitlines():
        stripped = line.lstrip()
        if len(stripped) > 2 and stripped[0].isdigit() and ". " in stripped[:5]:
            if current:
                rows.append(" ".join(current))
            current = [stripped.split(". ", 1)[1]]
        elif current and line.startswith((" ", "\t")) and line.strip():
            current.append(line.strip())
    if current:
        rows.append(" ".join(current))
    return rows

def literals(path):
    values = {}
    for node in ast.parse(path.read_text(encoding="utf-8")).body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            if node.targets[0].id in {"PREMISE", "INVARIANTS"}:
                values[node.targets[0].id] = ast.literal_eval(node.value)
    return values

def main():
    failures = []
    skill = SKILL.read_text(encoding="utf-8")
    controller = literals(CONTROLLER)
    module = MODULE.read_text(encoding="utf-8")
    composition = COMPOSITION.read_text(encoding="utf-8")
    if controller.get("PREMISE") != premise(skill):
        failures.append("controller PREMISE differs from SKILL.md")
    if controller.get("INVARIANTS") != invariants(skill):
        failures.append("controller INVARIANTS differ from SKILL.md")
    for marker in ("promptCtx.systemPrompt.section", "const compactProtocol = protocolCore(skillPath)", "const cachedFullSkill", "const classifiedTurn = new WeakMap()", "checkpoint = turn * 1000"):
        if marker not in module:
            failures.append("missing Harness adapter invariant: " + marker)
    if "name: ./j-space.mjs" not in composition:
        failures.append("composition no longer mounts j-space.mjs")
    if failures:
        print("verify_harness: %d finding(s)" % len(failures))
        for failure in failures:
            print("  x " + failure)
        return 1
    print("verify_harness: clean — upstream anchors and Harness cache/scope invariants hold.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
