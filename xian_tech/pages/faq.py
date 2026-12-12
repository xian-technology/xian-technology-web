import reflex as rx

from ..components.common import page_layout, section
from ..theme import (
    ACCENT,
    TEXT_MUTED,
)

SEARCH_SECTIONS = [
    {
        "title": "Frequently Asked Questions",
        "subtitle": "Answers about the foundation, stack, and how to get involved.",
        "category": "About",
        "badge": "Page",
        "href": "/faq",
        "keywords": ["FAQ", "Questions", "Foundation", "Stack"],
    }
]

FAQ_ITEMS = [
    {
        "id": "xian-network",
        "question": "Where can I run Xian?",
        "answer": [
            "The current Xian stack runs locally. There’s no active public testnet or mainnet. "
            "Use ContractingClient to test a contract without a node, or start a local network "
            "to try transactions across multiple validators.",
        ],
    },
    {
        "id": "general-purpose-competition",
        "question": "Who is Xian for?",
        "answer": [
            "Xian is designed for teams that want to write contracts in Python, connect an "
            "application using Python or TypeScript, or run their own blockchain.",
        ],
    },
    {
        "id": "xian-performance",
        "question": "How does Xian measure the cost of a contract?",
        "answer": [
            "Xian measures computation and storage in units called chi. A transaction carries "
            "an execution budget, and each network sets its own fee policy.",
        ],
    },
    {
        "id": "lamden-connection",
        "question": "What's the connection between Lamden and Xian?",
        "answer": [
            (
                "Lamden was a cryptocurrency project created in 2017 by Stuart Farmer and the original source of the "
                "Python contracting engine."
            ),
            (
                "Lamden was discontinued in 2023 due largely to financial constraints. Xian was created by Lamden community "
                "developers (Duelingbenjos, Endogen, and Crosschainer) to continue advancing the contracting engine, but "
                "they initially replaced Lamden's custom node with CometBFT. Current Xian nodes use Malachite consensus."
            ),
        ],
    },
    {
        "id": "xian-name",
        "question": "Where does the name Xian come from?",
        "answer": [
            (
                "Xian refers to mythological immortals in Chinese tradition, associated with transcendence, resilience, "
                "and renewal."
            ),
            (
                "The name reflects the project's history: it lived on after Lamden ended and was effectively reborn as a "
                "new community-led network and technology stack. Xian is meant to signal a project that does not die, but "
                "evolves."
            ),
        ],
    },
    {
        "id": "foundation-connection",
        "question": "What exactly is the Xian Foundation and what is its connection to the Xian Network?",
        "answer": [
            (
                "The Xian Foundation is a small group of software engineers focused on advancing the Xian Technology stack "
                "into a complete, easy-to-integrate platform."
            ),
            (
                "It is a working group rather than a registered legal entity, and it does not hold or require assets to "
                "execute its mission. The foundation is led by David Strohmayer, who is also a founder and core developer "
                "of the Xian Network, while the network itself remains independent."
            ),
        ],
    },
    {
        "id": "foundation-origin",
        "question": "How and why was the Xian Foundation created?",
        "answer": [
            (
                "The foundation was created by David Strohmayer, a core developer of the Xian Network, to focus on the technology "
                "itself. The Xian Network's day-to-day needs prioritized adoption and ecosystem growth, leaving less room to refine "
                "the core stack."
            ),
            (
                "The foundation exists to close that gap by driving the software platform forward and improving the out-of-the-box "
                "developer experience."
            ),
            (
                "It does not operate a standalone website. Instead, it is integrated into the Xian Technology site, which was built "
                "as a first step to create a single entry point for everything related to Xian and the technology stack."
            ),
        ],
    },
    {
        "id": "foundation-fulltime",
        "question": "Is anyone at the Xian Foundation or Xian Network working full time on Xian?",
        "answer": [
            (
                "No. The core contributors work on Xian in their free time so the project never depends on funding to keep "
                "moving forward. Continuing to build the Xian technology stack without direct financial incentives also "
                "signals long-term commitment and belief in the mission."
            ),
        ],
    },
    {
        "id": "foundation-vision",
        "question": "What's the vision of the Xian Foundation?",
        "answer": [
            (
                "Build Xian Technology into a Python-first decentralized application platform that individuals, communities, and companies can understand, deploy, and integrate without unnecessary friction."
            ),
            (
                "The aim is to make programmable decentralized networks simple to launch, straightforward to operate, and flexible enough to adapt when needed."
            ),
        ],
    },
    {
        "id": "use-xian-tech",
        "question": "Can I use Xian Technology for my own crypto project?",
        "answer": [
            (
                "Yes. The software is open source. The node/VM Python package "
                "(xian-tech-contracting) derives from Lamden's contracting and is licensed under "
                "GPLv3; the SDKs, the Rust VM packages and the rest of the stack are MIT. You can"
                " use them in your own projects as long as you keep the copyright and license "
                "notices; distributing the contracting package, or work based on it, follows the "
                "GPLv3 terms."
            )
        ],
    },
    {
        "id": "get-involved",
        "question": "I'm a Python developer and I'd like to get involved. How?",
        "answer": [
            (
                "Great to hear. The best way to start is by opening a pull request on one of the Xian repositories or by reaching "
                "out via our social channels."
            ),
            rx.text(
                "You can browse the Xian Foundation repositories at ",
                rx.link(
                    "https://github.com/orgs/xian-technology/repositories",
                    href="https://github.com/orgs/xian-technology/repositories",
                    is_external=True,
                    color=ACCENT,
                    _hover={"color": ACCENT},
                ),
                ". Contributors who make meaningful contributions to the ecosystem can be invited to the foundation.",
                size="3",
                color=TEXT_MUTED,
                line_height="1.7",
            ),
        ],
    },
]


def faq_page() -> rx.Component:
    return page_layout(
        section(
            rx.el.h1("Frequently asked questions", class_name="page-title"),
            *[
                rx.el.details(
                    rx.el.summary(item["question"], rx.icon("chevron-down", size=20)),
                    *[
                        rx.el.p(answer) if isinstance(answer, str) else answer
                        for answer in item["answer"]
                    ],
                    id=item["id"],
                    class_name="question",
                )
                for item in FAQ_ITEMS
            ],
            max_width="870px",
        )
    )
