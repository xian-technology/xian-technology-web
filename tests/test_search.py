from urllib.parse import urlsplit

from xian_tech.search import SEARCH_ENTRIES
from xian_tech.xian_tech import app


def test_internal_search_results_link_to_registered_pages():
    routes = {route if route != "index" else "" for route in app._unevaluated_pages}
    missing = {
        entry["href"]
        for entry in SEARCH_ENTRIES
        if not entry["external"] and urlsplit(entry["href"]).path.strip("/") not in routes
    }
    assert missing == set()
