#!/usr/bin/env python3
# @module: signalloom.tests.stage2_live_e2e
# @purpose: Stage 2 live e2e-qa browser verification runner for SignalLoom.
# @depends-on: json, pathlib, subprocess, sys
# @exports: main
"""Runs live Stage 2 e2e-qa browser verification for SignalLoom."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

DEV_ROOT = Path(__file__).resolve().parents[1]


def main() -> int:
    """Execute Stage 2 live browser QA for SignalLoom."""
    browser_script = DEV_ROOT / "tests" / "e2e" / "browser_qa.mjs"
    node_proc = subprocess.run(
        ["node", str(browser_script)], cwd=str(DEV_ROOT), check=False
    )
    if node_proc.returncode != 0:
        return node_proc.returncode

    print(json.dumps({"suite": "e2e-qa", "stage2Passed": True}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
