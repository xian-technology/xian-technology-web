"""Public introduction and short paths into the developer and agent documentation."""

import re
from typing import NamedTuple

import reflex as rx

from ..components.common import page_layout
from ..data import AGENT_RESOURCES, DOCS, PROJECTS


class Example(NamedTuple):
    name: str
    call: str
    initial: str
    source: str
    description: str


EXAMPLES = (
    Example(
        "counter",
        "increment",
        "0",
        """count = Variable(default_value=0)

@export
def increment() -> int:
    count.set(count.get() + 1)
    return count.get()""",
        "Each call adds one. The contract stores the new count for the next caller.",
    ),
    Example(
        "switch",
        "toggle",
        "False",
        """enabled = Variable(default_value=False)

@export
def toggle() -> bool:
    enabled.set(not enabled.get())
    return enabled.get()""",
        "Each call flips a stored setting between False and True.",
    ),
)

BENEFITS = (
    (
        "braces",
        "Readable contracts",
        "Write rules in familiar Python syntax so your whole team can review what a contract does.",
        "/contracting",
    ),
    (
        "terminal",
        "Local testing",
        "Run contracts in the Xian VM with pytest. You can start without a node, wallet or tokens.",
        f"{DOCS}/getting-started/first-contract.html",
    ),
    (
        "layers",
        "Predictable execution",
        "Malachite orders transactions. Each validator runs the same compiled code and reaches the same result.",
        "/consensus",
    ),
)

SEARCH_SECTIONS = [
    {"title": title, "category": "Home", "href": href, "subtitle": description}
    for title, href, description in (
        ("Why Xian?", "/#why", "Smart contracts, local testing and consensus"),
        ("Why Python?", "/#examples", "Walk through a counter and a switch"),
        ("For agents", "/#agents", "MCP, contract guides, skills and llms.txt"),
        ("Ecosystem", "/#ecosystem", "Explore Xian projects"),
    )
] + [
    {
        "title": name,
        "category": "Ecosystem",
        "href": url,
        "subtitle": description,
        "badge": "Planned",
    }
    for name, url, _, description in PROJECTS
]


def network() -> rx.Component:
    return rx.el.div(
        rx.el.canvas(class_name="wires", aria_hidden="true"),
        rx.el.div(
            *[
                rx.el.img(src=f"/brand/{name}.webp", alt="", class_name=f"layer {name}")
                for name in ("consensus", "runtime", "contract")
            ],
            class_name="stack",
        ),
        *[rx.el.img(src="/brand/cube.webp", alt="", class_name=f"node node-{i}") for i in range(5)],
        rx.el.button(
            rx.icon("pause", size=14),
            rx.icon("play", size=14),
            aria_label="Pause animation",
            aria_pressed="false",
            class_name="motion",
        ),
        class_name="network",
    )


def hero() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.div(
                rx.el.p(rx.icon("box", size=17), "Open-source blockchain", class_name="kicker"),
                rx.el.h1("Smart contracts", rx.el.br(), "in ", rx.el.span("Python.")),
                rx.el.p(
                    "Build on Xian with familiar Python syntax. Test contracts locally with pytest before you deploy.",
                    class_name="lead",
                ),
                rx.el.div(
                    rx.el.a(
                        "Start building",
                        rx.icon("arrow-right", size=18),
                        href=f"{DOCS}/getting-started/",
                        class_name="action primary",
                    ),
                    rx.el.a(
                        rx.icon("code-xml", size=18),
                        "View examples",
                        href="#examples",
                        class_name="action",
                    ),
                    class_name="actions",
                ),
                class_name="hero-copy",
            ),
            network(),
            class_name="wrap hero-grid",
        ),
        class_name="hero",
    )


def why_xian() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.h2("Why Xian?"),
            rx.el.a(
                "How it works",
                rx.icon("arrow-up-right", size=17),
                class_name="more",
                href=f"{DOCS}/introduction/architecture-overview.html",
            ),
            class_name="section-title",
        ),
        rx.el.div(
            *[
                rx.el.a(
                    rx.icon(icon, size=28),
                    rx.el.h3(title, rx.icon("arrow-up-right", size=16)),
                    rx.el.p(description),
                    href=url,
                )
                for icon, title, description, url in BENEFITS
            ],
            class_name="benefits",
        ),
        id="why",
        class_name="wrap band",
    )


def code_sample(example: Example) -> rx.Component:
    tokens = re.split(
        r"(@export|\b(?:def|return|not|int|bool|False|Variable|\d+)\b)", example.source
    )
    return rx.tabs.content(
        rx.el.div(
            rx.el.pre(
                rx.el.code(*[rx.el.b(token) if i % 2 else token for i, token in enumerate(tokens)])
            ),
            rx.el.button(rx.icon("copy", size=17), aria_label="Copy code", class_name="copy"),
            class_name="source",
        ),
        rx.el.p(example.description),
        rx.el.div(
            rx.el.button(
                rx.icon("play", size=14), example.call + "()", class_name="step", value=example.call
            ),
            rx.el.output(example.initial, aria_label="Example result"),
            rx.el.button(
                rx.icon("rotate-ccw", size=17),
                class_name="reset",
                value=example.initial,
                aria_label="Reset example",
            ),
            class_name="demo-controls",
        ),
        value=example.name,
    )


def examples() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.div(
                rx.el.span("Contract examples", class_name="kicker"),
                rx.el.h2("Why Python?"),
                rx.el.p(
                    "A smart contract is a set of rules a blockchain runs for you. In Python, you can read those rules as ordinary functions. "
                    "Xian checks a restricted subset of Python before "
                    "deployment so every validator can run the same code."
                ),
                rx.el.p("Try each function to see how it changes the stored value."),
                rx.el.a(
                    "Test your first contract",
                    rx.icon("arrow-up-right", size=17),
                    href=f"{DOCS}/getting-started/first-contract.html",
                    class_name="more",
                ),
                class_name="intro",
            ),
            rx.tabs.root(
                rx.tabs.list(
                    *[
                        rx.tabs.trigger(example.name + ".py", value=example.name)
                        for example in EXAMPLES
                    ],
                ),
                *[code_sample(example) for example in EXAMPLES],
                default_value="counter",
                class_name="demo",
            ),
            class_name="wrap split band",
        ),
        id="examples",
        class_name="tint",
    )


def ecosystem() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.h2("Xian ecosystem"),
            rx.el.p("Project sites are in development. Links may be offline."),
            class_name="section-title",
        ),
        rx.el.div(
            *[
                rx.el.a(
                    rx.icon(icon, size=23),
                    rx.el.h3(name, rx.icon("arrow-up-right", size=16)),
                    rx.el.p(description),
                    href=url,
                )
                for name, url, icon, description in PROJECTS
            ],
            class_name="projects",
        ),
        id="ecosystem",
        class_name="wrap band",
    )


def agents() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.div(
                rx.el.span("For agents", class_name="kicker"),
                rx.el.h2("Give your agent context."),
                rx.el.p(
                    "Start with llms.txt for contract rules and setup guides. Connect the local "
                    "MCP server to inspect chain data with wallet tools disabled."
                ),
                rx.el.p("Xian runs locally. There’s no public testnet or mainnet."),
                class_name="intro",
            ),
            rx.el.div(
                *[
                    rx.el.a(
                        rx.icon(icon, size=19),
                        title,
                        rx.icon("arrow-up-right", size=17),
                        href=href,
                        reload_document=True,
                    )
                    for title, href, icon in AGENT_RESOURCES
                ],
                class_name="agent-links",
            ),
            class_name="wrap split band",
        ),
        class_name="tint",
        id="agents",
    )


def home_page() -> rx.Component:
    return page_layout(
        rx.script(src="/js/home.js", type="module"),
        hero(),
        why_xian(),
        examples(),
        ecosystem(),
        agents(),
    )
