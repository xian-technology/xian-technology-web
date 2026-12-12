"""Public introduction and short paths into the developer and agent documentation."""

from typing import NamedTuple

import reflex as rx

from ..components.common import page_layout
from ..data import AGENT_RESOURCES, DOCS, PROJECTS


class Example(NamedTuple):
    name: str
    call: str
    source: str
    description: str


EXAMPLES = (
    Example(
        "counter",
        "increment",
        """count = Variable(default_value=0)

@export
def increment() -> int:
    count.set(count.get() + 1)
    return count.get()""",
        "Run twice to see the count persist. Change + 1 to + 5 to start a new contract.",
    ),
    Example(
        "switch",
        "toggle",
        """enabled = Variable(default_value=False)

@export
def toggle() -> bool:
    enabled.set(not enabled.get())
    return enabled.get()""",
        "Flip the switch twice. Try changing the starting value to True.",
    ),
)

SEARCH_SECTIONS = [
    {"title": title, "category": "Home", "href": href, "subtitle": description}
    for title, href, description in (
        ("Why Xian?", "/#why", "Smart contracts, local testing and consensus"),
        ("Why Python?", "/#examples", "Edit and run a counter or switch in your browser"),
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


LAYERS = (
    (
        "contract",
        "Write the rules in Python",
        "A smart contract is a program that keeps its own state. Express a rule as a Python "
        "function and test it with pytest before you start a node.",
        "/contracting",
    ),
    (
        "runtime",
        "Run them in the Xian VM",
        "The compiler checks your code and turns it into instructions for the Xian virtual "
        "machine. Each validator can run the same call and get the same result.",
        f"{DOCS}/concepts/xian-vm.html",
    ),
    (
        "consensus",
        "Agree on one history",
        "Malachite lets validators agree on the order of transactions. Once they commit "
        "a block, your app can read the final result with the Python or TypeScript SDK.",
        "/consensus",
    ),
)

PROMPTS = (
    (
        "Contract",
        "Build and test a Xian counter contract with ContractingClient and pytest. "
        "Add an owner-only reset and prove a failed reset preserves the count.",
    ),
    (
        "App",
        "Write a TypeScript example that reads a contract variable from a local Xian "
        "node. Use the Xian SDK and show how to handle a missing value.",
    ),
    (
        "Network",
        "Walk me through starting a local Xian network and checking validator "
        "agreement. Explain each step and wait for approval before changing my machine.",
    ),
)


def landscape() -> rx.Component:
    return rx.el.div(
        rx.el.div(class_name="sky"),
        rx.el.canvas(class_name="lights"),
        rx.el.div(
            rx.el.div(
                *[
                    rx.el.img(src=f"/brand/{name}.webp", alt="", class_name=f"slab {name}")
                    for name, *_ in reversed(LAYERS)
                ],
                class_name="stack",
            ),
            class_name="artifact",
        ),
        class_name="landscape",
        aria_hidden="true",
    )


def hero() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.h1("The ", rx.el.em("Python"), " blockchain."),
            rx.el.p(
                "Write smart contracts in Python, test them with pytest, "
                "and build apps with Python or TypeScript.",
            ),
            rx.el.div(
                rx.el.a(
                    "Start building",
                    rx.icon("arrow-up-right", size=18),
                    href=f"{DOCS}/getting-started/",
                    class_name="action primary",
                ),
                rx.el.a(
                    rx.icon("play", size=15),
                    "Run a contract",
                    href="#examples",
                    class_name="action",
                ),
                class_name="actions",
            ),
            class_name="hero-copy",
        ),
        rx.el.div(
            rx.el.a(rx.icon("arrow-down", size=17), "Explore Xian", href="#why"),
            rx.el.div(
                rx.el.button(
                    rx.icon("audio-lines", size=18),
                    rx.el.span("Sound off"),
                    class_name="sound",
                    aria_pressed="false",
                ),
                rx.el.button(
                    rx.icon("pause", size=16),
                    rx.icon("play", size=16),
                    aria_label="Pause animation",
                    title="Pause animation",
                    aria_pressed="false",
                    class_name="motion",
                ),
            ),
            class_name="scene-controls",
        ),
        class_name="hero",
    )


def why_xian() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.span("Why Xian?", class_name="eyebrow"),
            rx.el.h2("One contract,", rx.el.br(), rx.el.em("three layers.")),
            rx.el.div(
                *[
                    rx.el.details(
                        rx.el.summary(rx.el.small(f"0{i}"), title, rx.icon("plus", size=18)),
                        rx.el.p(description),
                        rx.el.a(
                            "Learn more",
                            rx.icon("arrow-up-right", size=15),
                            href=href,
                            class_name="more",
                        ),
                        open=i == 1,
                        custom_attrs={"data-layer": layer, "name": "layers"},
                    )
                    for i, (layer, title, description, href) in enumerate(LAYERS, 1)
                ],
                class_name="chapters",
            ),
            class_name="explanation",
        ),
        id="why",
        class_name="wrap",
    )


def code_sample(example: Example) -> rx.Component:
    return rx.tabs.content(
        rx.el.div(
            rx.el.p(example.description),
            rx.el.button(
                rx.icon("copy", size=16),
                aria_label="Copy code",
                title="Copy code",
                class_name="copy",
            ),
            class_name="hint",
        ),
        rx.el.div(
            rx.el.pre(aria_hidden="true"),
            rx.el.textarea(
                default_value=example.source,
                aria_label=f"Edit {example.name}.py",
                spell_check=False,
                auto_capitalize="off",
                auto_complete="off",
                max_length=4096,
                wrap="off",
            ),
            class_name="editor",
        ),
        rx.el.div(
            rx.el.button(
                rx.icon("play", size=14),
                "Run ",
                example.call + "()",
                class_name="step",
                value=example.call,
            ),
            rx.el.button(
                rx.icon("rotate-ccw", size=16),
                "Reset",
                class_name="reset",
                aria_label="Reset example",
            ),
            class_name="demo-controls",
        ),
        rx.el.output("Ready to run", aria_label="Example result", aria_live="polite"),
        value=example.name,
        class_name="example",
    )


def examples() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.div(
                rx.el.span("Contract lab", class_name="eyebrow"),
                rx.el.h2("Why ", rx.el.em("Python?")),
                rx.el.p(
                    "Your team can read the rules in the same language it uses for tests. "
                    "Xian supports a restricted subset of Python so contracts can’t depend "
                    "on files, network calls or a particular machine."
                ),
                rx.el.p(
                    "Change a line and run it here. The Xian VM runs in your browser. "
                    "Each edit starts a fresh contract."
                ),
                rx.el.a(
                    "Test with pytest",
                    rx.icon("arrow-up-right", size=16),
                    href=f"{DOCS}/getting-started/first-contract.html",
                    class_name="more",
                ),
                class_name="copy-block",
            ),
            rx.tabs.root(
                rx.tabs.list(
                    *[
                        rx.tabs.trigger(example.name + ".py", value=example.name)
                        for example in EXAMPLES
                    ],
                    rx.el.small(rx.icon("cpu", size=14), "Local VM"),
                ),
                *[code_sample(example) for example in EXAMPLES],
                default_value="counter",
                class_name="lab",
            ),
            class_name="wrap split",
        ),
        id="examples",
        class_name="band",
    )


def ecosystem() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.span("Ecosystem", class_name="eyebrow"),
            rx.el.h2("Explore ", rx.el.em("Xian.")),
            rx.el.p("These project sites are in development and may be offline."),
            class_name="copy-block",
        ),
        rx.el.div(
            *[
                rx.el.a(
                    rx.icon(icon, size=22),
                    rx.el.div(rx.el.h3(name), rx.el.p(description)),
                    rx.icon("arrow-up-right", size=18),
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
                rx.el.span("For agents", class_name="eyebrow"),
                rx.el.h2("Build with ", rx.el.em("an agent.")),
                rx.el.p(
                    "Give your assistant a starting task, or connect it to a local node "
                    "via MCP. Xian currently runs locally, with no public testnet or mainnet."
                ),
                rx.el.div(
                    *[
                        rx.el.a(
                            title,
                            rx.icon("arrow-up-right", size=14),
                            href=href,
                            reload_document=True,
                        )
                        for title, href, _ in AGENT_RESOURCES
                    ],
                    class_name="agent-links",
                ),
                class_name="copy-block",
            ),
            rx.tabs.root(
                rx.tabs.list(
                    *[rx.tabs.trigger(topic, value=topic) for topic, _ in PROMPTS],
                ),
                *[
                    rx.tabs.content(
                        rx.el.p(
                            "Read https://xian.technology/llms.txt. ",
                            task,
                            " Use only local test data. Never ask for private keys.",
                        ),
                        rx.el.button(rx.icon("copy", size=16), "Copy prompt", class_name="copy"),
                        value=topic,
                    )
                    for topic, task in PROMPTS
                ],
                default_value="Contract",
                class_name="prompts",
            ),
            class_name="wrap split",
        ),
        class_name="band",
        id="agents",
    )


def home_page() -> rx.Component:
    return page_layout(
        rx.script(src="/js/home.js", type="module"),
        rx.el.div(landscape(), hero(), why_xian(), class_name="journey"),
        examples(),
        ecosystem(),
        agents(),
    )
