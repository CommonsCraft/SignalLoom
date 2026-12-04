#!/usr/bin/env python3
# @module: signalloom.tests.stage2_live_e2e
# @purpose: Stage 2 live Chrome browser E2E orchestrator for SignalLoom.
# @depends-on: json, pathlib, subprocess, sys, urllib.request
# @exports: main
"""Runs live Stage 2 Chrome browser QA for SignalLoom."""

from __future__ import annotations

import json
from pathlib import Path
import subprocess
import sys
import urllib.error
import urllib.request

DEV_ROOT = Path(__file__).resolve().parents[1]
VIEWER_HEALTH_URL = "http://127.0.0.1:5005/api/v1/health"


def _check_test_viewer_health() -> bool:
    """Check whether local TestViewerHub (:5005) is listening without failing if offline."""
    try:
        with urllib.request.urlopen(VIEWER_HEALTH_URL, timeout=1.5) as resp:
            return resp.status == 200
    except (OSError, urllib.error.URLError):
        return False


def main() -> int:
    """Execute Stage 2 live browser QA for SignalLoom."""
    viewer_online = _check_test_viewer_health()
    browser_script = DEV_ROOT / "tests" / "e2e" / "browser_qa.mjs"

    proc = subprocess.run(["node", str(browser_script)], cwd=str(DEV_ROOT), check=False)
    if proc.returncode != 0:
        return proc.returncode

    print(json.dumps({"stage2Passed": True, "testViewerHubOnline": viewer_online}))
    return 0


if __name__ == "__main__":
    sys.exit(main())
