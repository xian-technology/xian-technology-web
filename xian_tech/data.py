def _slugify(value: str) -> str:
    return value.lower().replace(" ", "-").replace("/", "-").replace("_", "-").replace("—", "-")


SITE_URL = "https://xian.technology"
DOCS = "https://docs.xian.technology"
GITHUB = "https://github.com/xian-technology"
SOCIAL_PREVIEW_TITLE = "Xian — Smart contracts in Python"
SOCIAL_PREVIEW_DESCRIPTION = (
    "Write and test smart contracts locally in a restricted subset of Python. "
    "Explore the Xian blockchain, developer tools and resources for AI agents."
)
SOCIAL_PREVIEW_IMAGE_PATH = "/social-preview.png"
SOCIAL_PREVIEW_IMAGE_URL = f"{SITE_URL}{SOCIAL_PREVIEW_IMAGE_PATH}"
HOME_SOCIAL_META = [
    {"property": "og:type", "content": "website"},
    {"property": "og:site_name", "content": "Xian Technology"},
    {"property": "og:url", "content": SITE_URL},
    {"property": "og:title", "content": SOCIAL_PREVIEW_TITLE},
    {"property": "og:description", "content": SOCIAL_PREVIEW_DESCRIPTION},
    {"property": "og:image:secure_url", "content": SOCIAL_PREVIEW_IMAGE_URL},
    {"property": "og:image:type", "content": "image/png"},
    {"property": "og:image:width", "content": "1200"},
    {"property": "og:image:height", "content": "630"},
    {"property": "og:image:alt", "content": SOCIAL_PREVIEW_TITLE},
    {"name": "twitter:card", "content": "summary_large_image"},
    {"name": "twitter:title", "content": SOCIAL_PREVIEW_TITLE},
    {"name": "twitter:description", "content": SOCIAL_PREVIEW_DESCRIPTION},
    {"name": "twitter:image", "content": SOCIAL_PREVIEW_IMAGE_URL},
    {"name": "twitter:image:alt", "content": SOCIAL_PREVIEW_TITLE},
    {"name": "twitter:site", "content": "@xian_technology"},
]


PROJECTS = (
    ("Playground", "https://playground.xian.technology", "play", "Try contracts in your browser"),
    ("IDE", "https://ide.xian.technology", "square-code", "Write and debug contracts"),
    ("Contracting Hub", "https://hub.xian.technology", "library", "Browse versioned contracts"),
    (
        "Explorer",
        "https://explorer.xian.technology",
        "scan-search",
        "Inspect blocks and transactions",
    ),
    (
        "XIDEX",
        "https://xidex.xian.technology",
        "arrow-left-right",
        "Swap tokens and provide liquidity",
    ),
    ("Governance", "https://governance.xian.technology", "vote", "Follow proposals and votes"),
    ("Map", "https://map.xian.technology", "globe", "See where nodes are running"),
    ("NFT", "https://nft.xian.technology", "images", "Explore digital collections"),
)

AGENT_RESOURCES = (
    ("Agent guide · llms.txt", "/llms.txt", "file-text"),
    ("MCP server", f"{DOCS}/tools/mcp-server.html", "unplug"),
    ("Contract guide", f"{GITHUB}/xian-ai-guides/blob/main/contracting-guide.md", "book-open"),
    ("Agent skills", f"{GITHUB}/xian-ai-skills", "blocks"),
)

NAV_GROUPS = {
    "Developers": (
        ("Start building", f"{DOCS}/getting-started/"),
        ("Contract examples", "/#examples"),
        ("Developer hub", "/developers"),
        ("Tutorials", "/tutorials"),
        ("Samples & SDKs", "/samples"),
        ("API reference", "/api"),
    ),
    "Technology": (
        ("Python contracts", "/contracting"),
        ("Xian VM", f"{DOCS}/concepts/xian-vm.html"),
        ("Consensus", "/consensus"),
        ("Application", "/abci"),
        ("Node & network", "/node-network"),
        ("Tooling", "/tooling"),
    ),
    "About": (
        ("Foundation", "/about"),
        ("Roadmap", "/roadmap"),
        ("FAQ", "/faq"),
        ("Contact", "/contact"),
    ),
}


CORE_COMPONENTS = [
    {
        "title": "Malachite Consensus",
        "description": "Validator agreement, deterministic finality, and certified block history.",
        "href": "/consensus",
        "icon": "satellite",
    },
    {
        "title": "Xian Application",
        "description": "The node application that connects consensus, deterministic execution, queries, and operational services.",
        "href": "/abci",
        "icon": "link",
    },
    {
        "title": "Python-Friendly Contract Engine",
        "description": "Deterministic contract execution designed to keep smart contracts easy to write, test, and understand.",
        "href": "/contracting",
        "icon": "code",
    },
    {
        "title": "Tooling & Interfaces",
        "description": "SDKs, indexed reads, monitoring, and deployment tooling for integrating Xian into real software systems.",
        "href": "/tooling",
        "icon": "wrench",
    },
]

BDS_COMPONENTS = [
    {
        "title": "Opt-in at install",
        "description": "Enable BDS when provisioning the node. It runs inside the ABCI app—no extra daemon to manage.",
        "icon": "plug",
    },
    {
        "title": "Complete transaction history",
        "description": "Capture every transaction—successes and failures—with status, chi, contract/function, and block metadata for auditing.",
        "icon": "history",
    },
    {
        "title": "PostgreSQL + GraphQL",
        "description": "Data lands in PostgreSQL and is served through PostGraphile, so you can query with GraphQL or tap Postgres directly.",
        "icon": "database",
    },
]

TECHNOLOGY_TRACKS = [
    {
        "title": "Pure Python Contracts",
        "icon": "code",
        "description": (
            "Advance libraries that let developers express useful decentralized application "
            "logic in idiomatic Python with deterministic execution and strong tooling."
        ),
        "points": [
            "Comprehensive standard library with battle-tested primitives",
            "Robust audit harnesses and differential testing utilities",
            "Accelerated developer onboarding with curated blueprints",
        ],
        "code_sample": (
            "# Deploy a contract\n"
            "@export\n"
            "def transfer(to: str, amount: int):\n"
            "    assert amount > 0\n"
            "    balances[to] += amount"
        ),
    },
    {
        "title": "Operator-Ready Node",
        "icon": "zap",
        "description": (
            "Refine the Xian node with deterministic execution, transparent monitoring, "
            "and deployment surfaces that are straightforward to operate."
        ),
        "points": [
            "Deterministic execution and clear operational boundaries",
            "Observability-first metrics, structured logs, and tracing adapters",
            "Replay from genesis or restore a verified full node-store snapshot",
        ],
        "code_sample": "# Check a local node\nxian node health localnet-1",
    },
    {
        "title": "Secure Upgrades",
        "icon": "shield",
        "description": (
            "Provide upgrade and migration tooling that keeps production networks evolving "
            "without making the operational story fragile."
        ),
        "points": [
            "Versioned contract archetypes with automated changelog diffing",
            "On-chain governance frameworks aligned with community mandates",
            "Gradual rollout pipelines with rigorous rollback strategies",
        ],
        "code_sample": (
            "# Upgrade contract\n"
            "upgrade_contract(\n"
            "    name='token',\n"
            "    version='2.0.0',\n"
            "    migration=migrate_v2\n"
            ")"
        ),
    },
]
