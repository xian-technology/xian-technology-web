from pathlib import Path

from xian_tech.pages.home import agents, ecosystem
from xian_tech.search import SEARCH_ENTRIES


def test_projects_are_linked_and_searchable():
    page = str(ecosystem())
    results = {(entry["title"], entry["href"]) for entry in SEARCH_ENTRIES if entry["external"]}
    for name, host in {
        "XIDEX": "xidex",
        "Playground": "playground",
        "IDE": "ide",
        "Explorer": "explorer",
        "Contracting Hub": "hub",
        "Governance": "governance",
        "Map": "map",
        "NFT": "nft",
    }.items():
        url = f"https://{host}.xian.technology"
        assert url in page
        assert (name, url) in results


def test_agent_resources_are_available_as_static_text_and_in_the_page():
    page = str(agents())
    # A client-side route lookup for this static asset renders the app’s 404 page.
    assert 'reloadDocument:true,to:"/llms.txt"' in page
    guide = Path("assets/llms.txt").read_text()
    for path in ["tools/mcp-server.html", "xian-ai-skills", "xian-ai-guides"]:
        assert path in guide and path in page
    assert "no public testnet or mainnet" in guide


def test_search_can_open_without_a_backend_connection():
    from xian_tech.components.common import command_palette

    palette = str(command_palette())
    assert "XIDEX" in palette
    assert "MCP" in palette
    assert "Search the site" in palette


def test_examples_and_motion_controls_are_present():
    from xian_tech.pages.home import home_page

    page = str(home_page())
    for label in (
        "increment()",
        "toggle()",
        "counter.py",
        "switch.py",
        "Pause animation",
        "Copy code",
        "Reset example",
    ):
        assert label in page


def test_secondary_pages_keep_a_shared_header_and_main_landmark():
    from xian_tech.xian_tech import app

    for route, page in app._unevaluated_pages.items():
        shell = page.component() if callable(page.component) else page.component
        tags = [element.tag for element in shell.children]
        assert tags.count("main") == 1, route
        assert tags.index("header") < tags.index("main") < tags.index("footer"), route
