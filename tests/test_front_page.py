from pathlib import Path

import pytest

from xian_tech.components.code import tokens
from xian_tech.components.link import is_file
from xian_tech.data import AGENT_RESOURCES, PROJECTS
from xian_tech.pages.home import home_page
from xian_tech.sections.network import ecosystem

GUIDE = Path("assets/llms.txt").read_text()


def test_every_project_is_linked_on_its_subdomain():
    hosts = {
        "XIDEX": "xidex",
        "Playground": "playground",
        "IDE": "ide",
        "Explorer": "explorer",
        "Contracting Hub": "hub",
        "Governance": "governance",
        "Map": "map",
        "NFT": "nft",
    }
    assert {project.name: project.host for project in PROJECTS} == hosts
    page = str(ecosystem())
    for project in PROJECTS:
        assert project.url == f"https://{project.host}.xian.technology"
        assert project.url in page
        assert project.url in GUIDE


def test_the_agent_guide_matches_the_page():
    for resource in AGENT_RESOURCES:
        if resource.href.startswith("http"):
            assert resource.href in GUIDE, resource.title
    assert "no public testnet or mainnet" in GUIDE.lower()


def test_static_files_load_as_documents():
    # The client router answers /llms.txt with the app's 404 page unless the link reloads.
    page = str(home_page())
    assert 'to:"/llms.txt"' in page
    assert page.count('reloadDocument:true,to:"/llms.txt"') == page.count('to:"/llms.txt"')


@pytest.mark.parametrize(("href", "expected"), [
    ("/llms.txt", True),
    ("/favicon.svg?v=2", True),
    ("/roadmap", False),
    ("/#live", False),
    ("https://docs.xian.technology/index.html", False),
])
def test_file_links_are_recognized(href, expected):
    assert is_file(href) is expected


def test_highlighter_marks_python_and_shell():
    python = tokens('@export\ndef go(n: int = 1):  # hi\n    return "x"')
    kinds = {kind: text for kind, text in python if kind}
    assert kinds == {"decorator": "@export", "keyword": "return", "function": "go",
                     "builtin": "int", "number": "1", "comment": "# hi", "string": '"x"'}
    assert "".join(text for _, text in python).startswith("@export\ndef go")
    assert ("flag", "--home") in tokens("uv run xian --home ./a", "shell")


def test_every_route_has_one_main_landmark_and_known_icons():
    from xian_tech.xian_tech import app

    for route, page in app._unevaluated_pages.items():
        shell = page.component() if callable(page.component) else page.component
        site = shell.children[0] if len(shell.children) == 1 else shell
        tags = [element.tag for element in site.children]
        assert tags.count("main") == 1, route
        assert tags.index("header") < tags.index("main") < tags.index("footer"), route
        # Unknown Lucide names silently fall back to a question-mark icon.
        assert "CircleHelp" not in str(shell), route
