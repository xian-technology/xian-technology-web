"""Exercise the published source snippets against the browser distribution of Xian VM."""

import json
import subprocess

from xian_tech.pages.home import EXAMPLES


def test_browser_contracts_and_edits():
    counter, switch = EXAMPLES
    cases = [
        (counter.source, counter.call, [1, 2]),
        (switch.source, switch.call, [True, False]),
        (counter.source.replace("+ 1", "+ 7"), counter.call, [7, 14]),
    ]
    subprocess.run(
        ["node", "tests/lab.mjs"], input=json.dumps(cases), check=True, text=True
    )
