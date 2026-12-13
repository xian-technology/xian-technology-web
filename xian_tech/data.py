"""Site content: links, products, facts and copy shared by pages and agent text."""

from typing import NamedTuple

SITE_URL = "https://xian.technology"
DOCS = "https://docs.xian.technology"
GITHUB = "https://github.com/xian-technology"
EMAIL = "info@xian.technology"

TITLE = "Xian — Smart contracts in Python"
DESCRIPTION = (
    "Xian is an open-source blockchain for smart contracts written in Python. "
    "Contracts run on a deterministic Rust VM and are finalized by Malachite BFT consensus."
)
SOCIAL_IMAGE_URL = f"{SITE_URL}/social-preview.png"
SOCIAL_META = [
    {"property": "og:type", "content": "website"},
    {"property": "og:site_name", "content": "Xian Technology"},
    {"property": "og:url", "content": SITE_URL},
    {"property": "og:title", "content": TITLE},
    {"property": "og:description", "content": DESCRIPTION},
    {"property": "og:image", "content": SOCIAL_IMAGE_URL},
    {"property": "og:image:width", "content": "1200"},
    {"property": "og:image:height", "content": "630"},
    {"property": "og:image:alt", "content": TITLE},
    {"name": "twitter:card", "content": "summary_large_image"},
    {"name": "twitter:site", "content": "@xian_technology"},
    {"name": "twitter:title", "content": TITLE},
    {"name": "twitter:description", "content": DESCRIPTION},
    {"name": "twitter:image", "content": SOCIAL_IMAGE_URL},
]


def docs(path: str) -> str:
    return f"{DOCS}/{path}"


class Link(NamedTuple):
    label: str
    href: str


class Project(NamedTuple):
    name: str
    host: str
    icon: str
    summary: str

    @property
    def url(self) -> str:
        return f"https://{self.host}.xian.technology"


PROJECTS = (
    Project("XIDEX", "xidex", "arrow-left-right",
            "Swap tokens, provide liquidity and follow every pool on live candlestick charts."),
    Project("Playground", "playground", "play",
            "Write, deploy and call contracts in the browser. Your code never leaves your machine."),
    Project("IDE", "ide", "square-code",
            "A full contract editor with compiler diagnostics, simulation and wallet deploys."),
    Project("Explorer", "explorer", "scan-search",
            "Look up blocks, transactions, contracts and accounts."),
    Project("Contracting Hub", "hub", "library-big",
            "Curated, versioned contracts with source diffs, lint reports and ratings."),
    Project("Governance", "governance", "landmark",
            "Follow validator proposals, votes and protocol changes as they happen."),
    Project("Map", "map", "waypoints",
            "Explore the whole Xian codebase as one interactive map of parts and connections."),
    Project("NFT", "nft", "grid-2x2",
            "Mint, trade and collect, including pixel art that lives entirely on-chain."),
)

TOOLS = (
    Link("Python SDK", docs("tools/xian-py.html")),
    Link("TypeScript SDK", docs("tools/xian-js.html")),
    Link("Browser wallet", docs("tools/xian-wallet-browser.html")),
    Link("Mobile wallet", docs("tools/xian-wallet-mobile.html")),
    Link("Terminal wallet", docs("tools/xian-wallet-cli.html")),
    Link("xian-cli", docs("tools/xian-cli.html")),
    Link("Linter", docs("tools/linter.html")),
    Link("WebAssembly VM", docs("tools/vm.html")),
)


class Fact(NamedTuple):
    figure: str
    label: str


FACTS = (
    Fact("Python", "Contracts are a readable, deterministic subset of Python."),
    Fact("1 block", "Committed blocks are final. Malachite BFT never reorganizes history."),
    Fact("30%", "of each successful paid call’s fee goes to its contract developers by default."),
    Fact("ML-DSA-65", "Every block and transaction is signed with post-quantum keys (FIPS 204)."),
)


class Reason(NamedTuple):
    key: str
    title: str
    text: str


REASONS = (
    Reason("read", "Code your whole team can review",
           "Contracts are ordinary-looking Python functions. Engineers, auditors and product "
           "people read the same rules the chain enforces."),
    Reason("earn", "Developers earn from usage",
           "By default, 30% of the fee for every successful paid call goes to the developers "
           "of the contracts it ran, weighted by execution cost. Validators can change the split by vote."),
    Reason("final", "Final means final",
           "A block commits when validators holding more than two thirds of voting power sign it. "
           "From then on it can’t be reverted, so apps can act on it immediately."),
    Reason("chi", "Costs you can predict",
           "Chi meters every operation. Simulate a call to see its cost before you sign. "
           "A transaction that runs out rolls back cleanly."),
    Reason("quantum", "Ready for post-quantum",
           "Validators sign with ML-DSA-65 keys. Accounts use hybrid Ed25519 + ML-DSA-65 "
           "authorization with a separate recovery key."),
    Reason("govern", "Upgrades decided on-chain",
           "Validators propose and vote on contract calls and scheduled state patches. Every "
           "node applies an approved change at the same height."),
)

PYTHON_KEEPS = (
    "Functions, loops and conditionals",
    "Lists, dicts, tuples and comprehensions",
    "f-strings, assert and type hints",
    "Exact decimals with 30 fractional digits",
)
PYTHON_REMOVES = (
    "File, network and OS access",
    "Arbitrary imports and dynamic code",
    "Classes, async and generators",
    "Wall-clock time and secret randomness",
)


class Annotation(NamedTuple):
    line: int
    title: str
    text: str


TOKEN_SOURCE = """balances = Hash(default_value=0)

@construct
def seed():
    balances[ctx.caller] = 1_000_000

@export
def transfer(amount: int, to: str):
    assert amount > 0, "Amount must be positive"
    assert balances[ctx.caller] >= amount, "Not enough balance"
    balances[ctx.caller] -= amount
    balances[to] += amount"""

TOKEN_NOTES = (
    Annotation(1, "Storage", "Hash is persistent key-value state. Every validator stores the same values."),
    Annotation(3, "Constructor", "@construct runs once, when the contract is deployed."),
    Annotation(7, "Public function", "@export makes a function callable in a transaction."),
    Annotation(9, "Guard", "A failed assert rolls back every write and event of the call."),
    Annotation(10, "Signer", "ctx.caller is the account or contract calling this function."),
)

SOLIDITY_SOURCE = """// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Token {
    mapping(address => uint256) public balances;

    constructor() {
        balances[msg.sender] = 1_000_000;
    }

    function transfer(uint256 amount, address to) external {
        require(amount > 0, "Amount must be positive");
        require(balances[msg.sender] >= amount, "Not enough balance");
        balances[msg.sender] -= amount;
        balances[to] += amount;
    }
}"""

LAB_SOURCE = """balances = Hash(default_value=0)

Transfer = LogEvent("Transfer", {
    "sender": indexed(str),
    "to": indexed(str),
    "amount": int,
})

@construct
def seed():
    balances[ctx.caller] = 1000

@export
def transfer(amount: int, to: str):
    assert amount > 0, "Amount must be positive"
    assert balances[ctx.caller] >= amount, "Not enough balance"
    balances[ctx.caller] -= amount
    balances[to] += amount
    Transfer({"sender": ctx.caller, "to": to, "amount": amount})

@export
def balance_of(account: str) -> int:
    return balances[account]"""


class Stage(NamedTuple):
    name: str
    role: str
    text: str


STAGES = (
    Stage("Wallet & SDK", "Sign",
          "A wallet signs the call with the chain ID, a nonce and a chi limit, then sends it "
          "through the Python or TypeScript SDK."),
    Stage("Malachite", "Order",
          "Validators agree on the block. More than two thirds of voting power must sign "
          "before it commits."),
    Stage("Xian node", "Execute",
          "The application validates each transaction and runs the block, one transaction "
          "at a time, in a fixed order."),
    Stage("Xian VM", "Compute",
          "The Rust VM runs the canonical IR compiled from your Python and meters every step."),
    Stage("State", "Commit",
          "Writes, events and receipts are committed. Every validator arrives at the same state root."),
)


class Step(NamedTuple):
    key: str
    title: str
    text: str
    language: str
    code: str
    href: str


STEPS = (
    Step("write", "Write", "A contract is a Python file with storage and exported functions.",
         "python", """counter = Variable(default_value=0)

@export
def increment(by: int = 1) -> int:
    assert by > 0, "Count up only"
    counter.set(counter.get() + by)
    return counter.get()""", docs("smart-contracts/contract-structure.html")),
    Step("test", "Test", "Run it in the Xian VM with pytest. No node, no wallet, no tokens.",
         "python", """from pathlib import Path
from contracting.local import ContractingClient

def test_increment(tmp_path):
    with ContractingClient(storage_home=tmp_path) as client:
        client.submit(Path("counter.py").read_text(), name="con_counter")
        counter = client.get_contract_proxy("con_counter")
        assert counter.increment() == 1
        assert counter.increment(by=4) == 5""", docs("getting-started/first-contract.html")),
    Step("run", "Run", "Start a local Malachite network and check that validators agree.",
         "shell", """uv run --project xian-cli xian network localnet init --home ./malachite-dev
uv run --project xian-cli xian network localnet start --home ./malachite-dev
uv run --project xian-cli xian network localnet status --home ./malachite-dev""",
         docs("node/malachite-localnet.html")),
    Step("connect", "Connect", "Read state and send transactions from Python or TypeScript.",
         "python", """import os
from xian_py import Wallet, Xian

wallet = Wallet(private_key=os.environ["XIAN_PRIVATE_KEY"])

with Xian("http://127.0.0.1:37000", wallet=wallet) as client:
    counter = client.contract("con_counter")
    tx = counter.send("increment", by=2, wait_for_tx=True)
    print(tx.finalized, counter.get_state("counter"))""", docs("tools/xian-py.html")),
)


class AgentResource(NamedTuple):
    title: str
    href: str
    icon: str
    text: str


AGENT_RESOURCES = (
    AgentResource("llms.txt", "/llms.txt", "file-text",
                  "A plain-text map of Xian and every resource below."),
    AgentResource("MCP server", docs("tools/mcp-server.html"), "plug-zap",
                  "Query chains, inspect contracts and draft transactions from any MCP client."),
    AgentResource("Contract guide", f"{GITHUB}/xian-ai-guides/blob/main/contracting-guide.md",
                  "book-open-text", "The language rules and patterns an agent needs to write contracts."),
    AgentResource("Agent skills", f"{GITHUB}/xian-ai-skills", "sparkles",
                  "Task skills for writing, testing, deploying and reviewing contracts."),
)

AGENT_PROMPT = (
    "Read https://xian.technology/llms.txt and the Xian contract guide. Write a token contract "
    "with transfer, approve and transfer_from, then test it with ContractingClient and pytest. "
    "Ask before you install anything or touch a wallet."
)


class Question(NamedTuple):
    question: str
    answer: str


FAQ = (
    Question("Is Xian live?",
             "Not yet. There is no public testnet or mainnet. You can test contracts on your "
             "computer today and run a multi-validator network locally."),
    Question("Can I use any Python package?",
             "No. Contracts use a restricted subset of Python and can import only other deployed "
             "contracts. Runtime modules such as hashlib, datetime and random are built in. Work "
             "that needs the network or files belongs in an off-chain service."),
    Question("What is chi?",
             "Chi is Xian’s execution budget, not a separate token. You set a chi limit per "
             "transaction and pay for the chi you use in XIAN. Simulate a call first to estimate it."),
    Question("How do developers earn?",
             "When a paid transaction succeeds, the developer share of its fee (30% by default) "
             "is split between the contracts it ran, weighted by execution cost. Validators can "
             "change the split by governance vote."),
    Question("How is Xian different from EVM chains?",
             "Xian doesn’t run the EVM. You write contracts in Python, validators compile them to "
             "a canonical IR and execute it on a deterministic Rust VM, and Malachite gives every "
             "committed block immediate finality."),
    Question("Where does Xian come from?",
             "Xian continues the Python contracting work begun at Lamden in 2017. Community "
             "developers started Xian in December 2023 and the Xian Technology Foundation now "
             "stewards it."),
)

SOCIAL = (
    Link("GitHub", GITHUB),
    Link("X", "https://x.com/xian_technology"),
    Link("Telegram", "https://t.me/xian_technology"),
    Link("YouTube", "https://www.youtube.com/xian-technology"),
)

NAV = (
    Link("Why Xian", "/#why"),
    Link("Python", "/#python"),
    Link("Try it", "/#live"),
    Link("Ecosystem", "/#ecosystem"),
    Link("Agents", "/#agents"),
)

FOOTER = (
    ("Build", (
        Link("Get started", docs("getting-started/")),
        Link("Documentation", DOCS),
        Link("Tutorials", docs("tutorials/")),
        Link("Run a node", docs("node/")),
        Link("GitHub", GITHUB),
    )),
    ("Ecosystem", tuple(Link(project.name, project.url) for project in PROJECTS)),
    ("Xian", (
        Link("About", "/about"),
        Link("Roadmap", "/roadmap"),
        Link("Contact", "/contact"),
        Link("llms.txt", "/llms.txt"),
    )),
)


class Person(NamedTuple):
    name: str
    role: str
    bio: str
    image: str
    links: tuple[Link, ...]


TEAM = (
    Person("David Strohmayer", "Core engineering",
           "Leads engineering across the node, the contracting runtime and infrastructure.",
           "/team/david.webp",
           (Link("GitHub", "https://github.com/Endogen"),
            Link("LinkedIn", "https://www.linkedin.com/in/david-s-7501b6221"),
            Link("X", "https://x.com/Endogen_XIAN"))),
    Person("Benjamin Gogan", "Protocol research",
           "Focuses on correctness, deterministic execution and the long-term integrity of the stack.",
           "/team/benji.webp",
           (Link("GitHub", "https://github.com/duelingbenjos"),
            Link("LinkedIn", "https://www.linkedin.com/in/benjamingogan"))),
    Person("Crosschainer", "Ecosystem and partnerships",
           "Supports the builders, partners and operators shipping applications on Xian.",
           "/team/crosschainer.webp",
           (Link("GitHub", "https://github.com/crosschainer"),
            Link("Telegram", "https://t.me/crosschainer"))),
)


class Milestone(NamedTuple):
    date: str
    title: str
    text: str
    source: Link


HISTORY = (
    Milestone("2017", "Lamden starts",
              "Lamden launches as a Python-first blockchain and writes the Python contracting "
              "library that Xian still builds on.",
              Link("lamden/contracting", "https://github.com/lamden/contracting")),
    Milestone("September 2023", "Lamden winds down",
              "Lamden hands stewardship to its community and opens the contracting license "
              "for reuse. Its original node goes offline.",
              Link("Lamden’s farewell", "https://medium.com/lamden/farewell-ad8bb90caad")),
    Milestone("December 2023", "Xian begins",
              "Community developers keep the contracting library and pair it with a modern "
              "BFT consensus engine to build a dependable network.",
              Link("xian-network on GitHub", "https://github.com/xian-network")),
    Milestone("November 2025", "The foundation forms",
              "The Xian Technology Foundation forms to ship Xian as a complete, polished stack "
              "for Python on-chain development.",
              Link("xian-technology on GitHub", GITHUB)),
    Milestone("2026", "Native from end to end",
              "A native Malachite consensus node and the Rust Xian VM take over block ordering "
              "and execution, ahead of the public launch.",
              Link("Architecture overview", docs("introduction/architecture-overview.html"))),
)
