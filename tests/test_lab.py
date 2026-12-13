"""Run the contracts the homepage displays through the browser distribution of the Xian VM."""

import json
import shutil
import subprocess

import pytest

from xian_tech.data import LAB_SOURCE, STEPS, TOKEN_SOURCE


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js is required")
def test_displayed_contracts_run_in_the_browser_vm():
    sources = {"lab": LAB_SOURCE, "token": TOKEN_SOURCE, "counter": STEPS[0].code}
    subprocess.run(["node", "tests/lab.mjs"], input=json.dumps(sources), check=True, text=True)


@pytest.mark.skipif(shutil.which("node") is None, reason="Node.js is required")
def test_homepage_scripts_behave_without_a_browser():
    subprocess.run(["node", "tests/scripts.mjs"], check=True, text=True)
