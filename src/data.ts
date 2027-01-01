// Site content: links, products, facts and copy shared by pages and agent text.

import type { IconName } from "./icons";

export const SITE_URL = "https://xian.technology";
export const DOCS = "https://docs.xian.technology";
export const GITHUB = "https://github.com/xian-technology";
export const EMAIL = "info@xian.technology";

export const TITLE = "Xian — Smart contracts in Python";
export const DESCRIPTION =
  "Xian is an open-source blockchain for smart contracts written in Python. " +
  "Contracts run on a deterministic Rust VM and are finalized by Malachite BFT consensus.";

export const docs = (path: string): string => `${DOCS}/${path}`;

export interface Link {
  label: string;
  href: string;
}

export type Audience = "user" | "builder";

export interface Project {
  name: string;
  host: string;
  icon: IconName;
  audience: Audience;
  summary: string;
}

export const projectUrl = (project: Project): string => `https://${project.host}.xian.technology`;

export const PROJECTS: readonly Project[] = [
  { name: "DEX", host: "dex", icon: "arrow-left-right", audience: "user",
    summary: "Swap tokens, provide liquidity and follow every pool on live candlestick charts." },
  { name: "Playground", host: "playground", icon: "play", audience: "builder",
    summary: "Write, deploy and call contracts in the browser. Your code never leaves your machine." },
  { name: "IDE", host: "ide", icon: "square-code", audience: "builder",
    summary: "A full contract editor with compiler diagnostics, simulation and wallet deploys." },
  { name: "Names", host: "names", icon: "at-sign", audience: "user",
    summary: "Give your account a name people can pay, and buy or auction names." },
  { name: "Xian Hub", host: "hub", icon: "library-big", audience: "builder",
    summary: "Curated, versioned contracts with source diffs, lint reports and ratings." },
  { name: "Governance", host: "gov", icon: "landmark", audience: "user",
    summary: "Follow validator proposals, votes and protocol changes as they happen." },
  { name: "Map", host: "map", icon: "waypoints", audience: "builder",
    summary: "Explore the whole Xian codebase as one interactive map of parts and connections." },
  { name: "NFT platform", host: "nft", icon: "grid-2x2", audience: "user",
    summary: "Mint, trade and collect, including pixel art that lives entirely on-chain." },
  { name: "DAO", host: "dao", icon: "vote", audience: "user",
    summary: "Hold funds together and decide by vote what happens with them." },
];

/** Belongs to the live network page rather than to the apps. */
export const EXPLORER = "https://explorer.xian.technology/explorer";
export const explorerBlock = (height: number): string => `${EXPLORER}/block/${height}`;

export interface Path {
  title: string;
  text: string;
  action: string;
  href: string;
  icon: IconName;
}

// Where a visitor goes next, by what they came for.
export const PATHS: readonly Path[] = [
  { title: "I want to use Xian", href: "/use", icon: "wallet", action: "Get a wallet",
    text: "Pick a wallet, keep your own keys and see which apps you can use." },
  { title: "I want to build on Xian", href: "/build", icon: "square-code", action: "Start building",
    text: "Write a contract, test it on your machine and connect an app to it." },
  { title: "I’m an agent", href: "/llms.txt", icon: "scan-text", action: "Read llms.txt",
    text: "Skip the layout. One plain-text page has the rules, the tools and every link." },
];

export interface WalletLink extends Link {
  icon: IconName;
}

export interface Wallet {
  id: string;
  name: string;
  icon: IconName;
  platform: string;
  summary: string;
  guide: string;
  /** How to get it: links to the newest release, or a command to run. */
  get: readonly WalletLink[] | { command: string };
}

/** GitHub’s own address for a repo’s newest release. */
export const latestRelease = (repo: string): string => `${GITHUB}/${repo}/releases/latest`;

// These redirect to the file in the newest release, so a link never names a version.
export const BROWSER_WALLET_DOWNLOAD = "/download/browser-wallet";
export const ANDROID_WALLET_DOWNLOAD = "/download/android-wallet";

export const DESKTOP_DOWNLOADS = [
  { label: "Windows", platform: "x64", format: "EXE", href: "/download/windows-wallet" },
  { label: "macOS", platform: "14+ · Apple Silicon and Intel", format: "DMG", href: "/download/macos-wallet" },
  { label: "Linux", platform: "x64 · Debian, Ubuntu and Linux Mint", format: "DEB", href: "/download/linux-wallet-deb" },
  { label: "Linux", platform: "x64 · Other systems", format: "AppImage", href: "/download/linux-wallet" },
] as const;

export const WALLETS: readonly Wallet[] = [
  { id: "browser-wallet", name: "Browser wallet", icon: "puzzle", platform: "Chrome and other Chromium browsers, version 123 or newer",
    summary: "The easiest start. Send and receive, connect to apps and approve every request yourself.",
    guide: docs("tools/xian-wallet-browser.html"),
    get: [{ label: "Get the extension", href: BROWSER_WALLET_DOWNLOAD, icon: "download" }] },
  { id: "mobile-wallet", name: "Wallet app", icon: "smartphone", platform: "Android, iOS 16.4+, Windows, macOS 14+ and Linux",
    summary: "Use the same accounts on your phone and computer. Download the app or build it from source for iOS.",
    guide: docs("tools/xian-wallet-app.html"),
    get: [
      { label: "Android", href: ANDROID_WALLET_DOWNLOAD, icon: "download" },
      { label: "Desktop", href: "#desktop-wallet", icon: "arrow-right" },
    ] },
  { id: "terminal-wallet", name: "Terminal wallet", icon: "terminal", platform: "macOS and Linux, with Python 3.14 and uv",
    summary: "For the command line. An agent can prepare a transfer while you keep the key and approve it.",
    guide: docs("tools/xian-wallet-cli.html"),
    get: { command: "uv tool install xian-tech-wallet-cli" } },
];

export const INSTALL_STEPS: readonly { title: string; text: string }[] = [
  { title: "Download and unzip",
    text: "Put the unzipped folder somewhere permanent. Your browser loads the wallet from there, so don’t move or delete it later." },
  { title: "Open the extensions page",
    text: "Type chrome://extensions into the address bar and switch on Developer mode in the top corner." },
  { title: "Load the wallet",
    text: "Choose “Load unpacked” and select the folder that contains manifest.json. Pin Xian Wallet to keep it in reach." },
  { title: "Create your account",
    text: "Set a password, then write your recovery phrase on paper. It brings back the accounts made from it if you lose this device." },
];

export const WALLET_FAQ: readonly { question: string; answer: string }[] = [
  { question: "Can I use Xian today?",
    answer: "Only to try it out. Mainnet has not started. The apps run on a test network, where coins have no " +
      "value and everything can be reset. A wallet you set up now can connect to it." },
  { question: "What is a recovery phrase?",
    answer: "A list of words that restores the accounts made from it on any device. Whoever has it controls " +
      "them, and nobody at Xian can reset it. Keep it on paper and never type it into a website or a chat. " +
      "Private XIAN, and an account whose keys you changed, also need an encrypted backup file." },
  { question: "Can I use one account in several wallets?",
    answer: "Yes, if it was made from a recovery phrase. The same phrase and account number restore the " +
      "same address in the browser, mobile, desktop and terminal wallets." },
  { question: "How do I update the browser wallet?",
    answer: "It doesn’t update itself. Export an encrypted backup under Settings → Backup, download the " +
      "new version, replace the files in the same folder and press reload on the extensions page." },
];

export interface Tool extends Link {
  icon: IconName;
  summary: string;
}

export const DEVELOPER_TOOLS: readonly Tool[] = [
  { label: "Python SDK", href: docs("tools/xian-py.html"), icon: "package",
    summary: "Read state and send transactions from Python scripts and services." },
  { label: "TypeScript SDK", href: docs("tools/xian-js.html"), icon: "braces",
    summary: "Connect web apps to a node and to the visitor’s wallet." },
  { label: "xian-cli", href: docs("tools/xian-cli.html"), icon: "terminal",
    summary: "Set up nodes and run a local network of validators." },
  { label: "Linter", href: docs("tools/linter.html"), icon: "list-checks",
    summary: "Catch code the contract language doesn’t allow before you deploy." },
  { label: "WebAssembly VM", href: docs("tools/vm.html"), icon: "cpu",
    summary: "Run the Xian VM in a browser, as the live demo on this site does." },
  { label: "MCP server", href: docs("tools/mcp-server.html"), icon: "plug-zap",
    summary: "Give an AI assistant tools to query chains and inspect contracts." },
];

const WALLET_LINKS: readonly Link[] = WALLETS.map(wallet => ({ label: wallet.name, href: `/use#${wallet.id}` }));
const [PYTHON_SDK, TYPESCRIPT_SDK, ...OTHER_TOOLS] = DEVELOPER_TOOLS;

export const TOOLS: readonly Link[] = [PYTHON_SDK!, TYPESCRIPT_SDK!, ...WALLET_LINKS, ...OTHER_TOOLS];

export const DEVELOPER_GUIDES: readonly Link[] = [
  { label: "Your first contract", href: docs("getting-started/first-contract.html") },
  { label: "Tutorials", href: docs("tutorials/") },
  { label: "Language rules", href: docs("smart-contracts/valid-code.html") },
  { label: "Testing", href: docs("smart-contracts/testing/") },
  { label: "Contract standards", href: docs("smart-contracts/standards/") },
  { label: "Security checklist", href: docs("smart-contracts/security/audit-checklist.html") },
  { label: "Local network", href: docs("node/malachite-localnet.html") },
  { label: "Run a node", href: docs("node/") },
  { label: "Node APIs", href: docs("api/") },
];

export const FACTS: readonly { figure: string; label: string }[] = [
  { figure: "Python", label: "Contracts are a readable, deterministic subset of Python." },
  { figure: "1 block", label: "Committed blocks are final. Malachite BFT never reorganizes history." },
  { figure: "30%", label: "of each successful paid call’s fee goes to its contract developers by default." },
  { figure: "ML-DSA-65", label: "Post-quantum signatures (FIPS 204). The Xian network will require them for every account and every block." },
];

export type ReasonKey = "read" | "earn" | "final" | "chi" | "quantum" | "govern";

export const REASONS: readonly { key: ReasonKey; title: string; text: string }[] = [
  { key: "read", title: "Code your whole team can review",
    text: "Contracts are ordinary-looking Python functions. Engineers, auditors and product " +
      "people read the same rules the chain enforces." },
  { key: "earn", title: "Developers earn from usage",
    text: "By default, 30% of the fee for every successful paid call goes to the developers " +
      "of the contracts it ran, weighted by execution cost. Validators can change the split by vote." },
  { key: "final", title: "Final means final",
    text: "A block commits when validators holding more than two thirds of voting power sign it. " +
      "From then on it can’t be reverted, so apps can act on it immediately." },
  { key: "chi", title: "Costs you can predict",
    text: "Chi meters every operation. Simulate a call to see its cost before you sign. " +
      "A transaction that runs out rolls back cleanly." },
  { key: "quantum", title: "Ready for post-quantum",
    text: "The Xian network will require them everywhere: validators sign every block with ML-DSA-65, " +
      "and every account needs such a signature next to Ed25519. A separate recovery key can replace both." },
  { key: "govern", title: "Upgrades decided on-chain",
    text: "Validators vote on settings, contract calls, state patches and protocol upgrades. Every " +
      "node applies an approved change at the same height." },
];

/** No function of the token contract creates XIAN, so genesis is all there ever is. */
export const SUPPLY = 111_111_111;

const FOUNDATION = 1_000_000;
const FIRST_VALIDATORS = 5;
const VALIDATOR_BONUS = 500_000;

export interface Holder {
  name: string;
  share: string;
  text: string;
}

export type PartKey = "holders" | "validators" | "foundation";

/** The planned genesis balances. The old network's snapshot decides how the first part splits,
    so nobody can name its two shares yet. */
export const ALLOCATION: readonly { key: PartKey; amount: number; holders: readonly Holder[] }[] = [
  { key: "holders", amount: SUPPLY - FOUNDATION - FIRST_VALIDATORS * VALIDATOR_BONUS, holders: [
    { name: "Today’s holders", share: "The balance they have",
      text: "A snapshot of the old network carries over every address with at least 10 XIAN." },
    { name: "Network treasury", share: "Everything that is left",
      text: "Validators spend it by vote. A payment needs 4/5 of the voting power, then waits seven days." },
  ] },
  { key: "validators", amount: FIRST_VALIDATORS * VALIDATOR_BONUS, holders: [
    { name: "First validators", share: "500,000 each, for up to five",
      text: "It is their stake and stays locked for a year. Whoever leaves earlier loses it to the treasury." },
  ] },
  { key: "foundation", amount: FOUNDATION, holders: [
    { name: "Xian Foundation", share: "1,000,000",
      text: "Two of its three members have to approve every payment." },
  ] },
];

/** Of the fee for the work of a transaction, in tenths. */
export const FEE_TENTHS = { validators: 7, developers: 3 } as const;

export const RULES: readonly { name: string; value: string; text: string }[] = [
  { name: "Smallest fee", value: "0.5 XIAN",
    text: "One XIAN pays for 500 chi of work, and a transaction uses at least 250. Sending XIAN costs about 1." },
  { name: "Validators", value: "13 at most", text: "Each has one equal vote, whatever its stake." },
  { name: "Stake of a validator", value: "500,000 XIAN",
    text: "At least 100,000 is its own. Anyone can add to the rest and share the fees." },
  { name: "Getting stake back", value: "14 days", text: "It earns nothing while it waits." },
  { name: "Signing two blocks at once", value: "5% of the stake",
    text: "It goes to the treasury, and the validator is shut out." },
  { name: "Changing a rule", value: "4/5 of the votes", text: "Validators have seven days to decide." },
];

export const NETWORK_PATHS: readonly Path[] = [
  { title: "Explorer", href: EXPLORER, icon: "scan-search", action: "Open the explorer",
    text: "Look up every block, transaction, contract and account." },
  { title: "Governance", href: "https://gov.xian.technology", icon: "landmark", action: "See the votes",
    text: "Follow what validators propose and how they vote on it." },
  { title: "Your own node", href: docs("node/"), icon: "cpu", action: "Read the guide",
    text: "Check every block yourself, or become one of the validators." },
];

export const PYTHON_KEEPS = [
  "Functions, loops and conditionals",
  "Lists, dicts, tuples and comprehensions",
  "f-strings, assert and type hints",
  "Exact decimals with 30 fractional digits",
];
export const PYTHON_REMOVES = [
  "File, network and OS access",
  "Arbitrary imports and dynamic code",
  "Classes, async and generators",
  "Wall-clock time and secret randomness",
];

export const TOKEN_SOURCE = `balances = Hash(default_value=0)

@construct
def seed():
    balances[ctx.caller] = 1_000_000

@export
def transfer(amount: decimal, to: str):
    assert amount > 0, "Amount must be positive"
    assert balances[ctx.caller] >= amount, "Not enough balance"
    balances[ctx.caller] -= amount
    balances[to] += amount`;

export const TOKEN_NOTES: readonly { line: number; title: string; text: string }[] = [
  { line: 1, title: "Storage", text: "Hash is persistent key-value state. Every validator stores the same values." },
  { line: 3, title: "Constructor", text: "@construct runs once, when the contract is deployed." },
  { line: 7, title: "Public function", text: "@export makes a function callable in a transaction." },
  { line: 9, title: "Guard", text: "A failed assert rolls back every write and event of the call." },
  { line: 10, title: "Caller", text: "ctx.caller is the account or contract calling this function." },
];

export const LAB_SOURCE = `balances = Hash(default_value=0)

Transfer = LogEvent("Transfer", {
    "from": indexed(str),
    "to": indexed(str),
    "amount": decimal,
})

@construct
def seed():
    balances[ctx.caller] = 1000

@export
def transfer(amount: decimal, to: str):
    assert amount > 0, "Amount must be positive"
    assert balances[ctx.caller] >= amount, "Not enough balance"
    balances[ctx.caller] -= amount
    balances[to] += amount
    Transfer({"from": ctx.caller, "to": to, "amount": amount})

@export
def balance_of(account: str) -> decimal:
    return balances[account]`;

export const STAGES: readonly { name: string; role: string; text: string }[] = [
  { name: "Wallet & SDK", role: "Sign",
    text: "A wallet signs the call with the chain ID, a nonce and a chi limit, then sends it " +
      "through the Python or TypeScript SDK." },
  { name: "Malachite", role: "Order",
    text: "Validators agree on the block. More than two thirds of voting power must sign " +
      "before it commits." },
  { name: "Xian node", role: "Execute",
    text: "The application validates each transaction and runs the block, one transaction " +
      "at a time, in a fixed order." },
  { name: "Xian VM", role: "Compute",
    text: "The Rust VM runs the canonical IR compiled from your Python and meters every step." },
  { name: "State", role: "Commit",
    text: "Writes, events and receipts are committed. Every validator arrives at the same state root." },
];

export type Language = "python" | "shell";

export interface Step {
  title: string;
  text: string;
  language: Language;
  code: string;
  href: string;
}

export const STEPS: readonly Step[] = [
  { title: "Write", text: "A contract is a Python file with storage and exported functions.",
    language: "python", code: `counter = Variable(default_value=0)

@export
def increment(by: int = 1) -> int:
    assert by > 0, "Count up only"
    counter.set(counter.get() + by)
    return counter.get()`, href: docs("smart-contracts/contract-structure.html") },
  { title: "Test", text: "Run it in the Xian VM with pytest. No node, no wallet, no tokens.",
    language: "python", code: `from pathlib import Path
from contracting.local import ContractingClient

def test_increment(tmp_path):
    with ContractingClient(storage_home=tmp_path) as client:
        client.submit(Path("counter.py").read_text(), name="con_counter")
        counter = client.get_contract_proxy("con_counter")
        assert counter.increment() == 1
        assert counter.increment(by=4) == 5`, href: docs("getting-started/first-contract.html") },
  { title: "Run", text: "Start a local Malachite network and check that validators agree.",
    language: "shell", code: `uv run --project xian-cli xian network localnet init --home ./malachite-dev
uv run --project xian-cli xian network localnet start --home ./malachite-dev
uv run --project xian-cli xian network localnet status --home ./malachite-dev`,
    href: docs("node/malachite-localnet.html") },
  { title: "Connect", text: "Read state and send transactions from Python or TypeScript.",
    language: "python", code: `import os
from xian_py import Wallet, Xian

wallet = Wallet(private_key=os.environ["XIAN_PRIVATE_KEY"])

with Xian("http://127.0.0.1:37000", wallet=wallet) as client:
    counter = client.contract("con_counter")
    tx = counter.send("increment", by=2, wait_for_tx=True)
    print(tx.finalized, counter.get_state("counter"))`, href: docs("tools/xian-py.html") },
];

export const AGENT_RESOURCES: readonly { title: string; href: string; icon: IconName; text: string }[] = [
  { title: "llms.txt", href: "/llms.txt", icon: "file-text",
    text: "A plain-text map of Xian and every resource below." },
  { title: "MCP server", href: docs("tools/mcp-server.html"), icon: "plug-zap",
    text: "Connect your assistant to https://mcp.xian.technology and ask about the test network." },
  { title: "Contract guide", href: `${GITHUB}/xian-ai-guides/blob/main/contracting-guide.md`,
    icon: "book-open-text", text: "The language rules and patterns an agent needs to write contracts." },
  { title: "Agent skills", href: `${GITHUB}/xian-ai-skills`, icon: "sparkles",
    text: "Install-ready skills, starting with the contract skill, plus node, wallet, SDK and DEX skills." },
];

export const AGENT_PROMPT =
  "Read https://xian.technology/llms.txt and the Xian contract guide. Write a token contract " +
  "with transfer, approve and transfer_from, then test it with ContractingClient and pytest. " +
  "Ask before you install anything or touch a wallet.";

export const FAQ: readonly { question: string; answer: string }[] = [
  { question: "Is Xian live?",
    answer: "Not yet. Mainnet has not started. The apps run on a test network, where coins have no value. " +
      "You can also test contracts on your computer and run a multi-validator network locally." },
  { question: "Can I use any Python package?",
    answer: "No. Contracts use a restricted subset of Python and can import only other deployed " +
      "contracts. Runtime modules such as hashlib, datetime and random are built in. Work " +
      "that needs the network or files belongs in an off-chain service." },
  { question: "What is chi?",
    answer: "Chi is Xian’s execution budget, not a separate token. You set a chi limit per " +
      "transaction and pay in XIAN for the chi you use, plus half of what you set and don’t use. " +
      "Simulate a call first to estimate it." },
  { question: "How do developers earn?",
    answer: "When a paid transaction succeeds, the developer share of its fee (30% by default) " +
      "is split between the contracts it ran, weighted by execution cost. Validators can " +
      "change the split by governance vote." },
  { question: "How is Xian different from EVM chains?",
    answer: "Xian doesn’t run the EVM. You write contracts in Python, validators compile them to " +
      "a canonical IR and execute it on a deterministic Rust VM, and Malachite gives every " +
      "committed block immediate finality." },
  { question: "Where does Xian come from?",
    answer: "Xian continues the Python contracting work begun at Lamden in 2017. Community " +
      "developers started Xian in December 2023 and the Xian Technology Foundation now " +
      "stewards it." },
];

export const SOCIAL: readonly Link[] = [
  { label: "GitHub", href: GITHUB },
  { label: "X", href: "https://x.com/xian_technology" },
  { label: "Telegram", href: "https://t.me/xian_technology" },
];

/** The header’s call to action, unless a page has its own. */
export const GET_WALLET: Link = { label: "Get a wallet", href: "/use" };
export const START_BUILDING: Link = { label: "Start building", href: docs("getting-started/") };

export const LIVE_NETWORK: Link = { label: "Live network", href: "/network" };

/** The top menu: sections of the homepage only. */
export const NAV: readonly Link[] = [
  { label: "Why Xian", href: "/#why" },
  { label: "Python", href: "/#python" },
  { label: "Try it", href: "/#live" },
  { label: "Ecosystem", href: "/#ecosystem" },
  { label: "Agents", href: "/#agents" },
];

export const FOOTER: readonly { title: string; links: readonly Link[] }[] = [
  { title: "Build", links: [
    { label: "For developers", href: "/build" },
    { label: "Get started", href: docs("getting-started/") },
    { label: "Documentation", href: DOCS },
    { label: "Tutorials", href: docs("tutorials/") },
    { label: "Run a node", href: docs("node/") },
    { label: "GitHub", href: GITHUB },
  ] },
  { title: "Ecosystem", links: [
    { label: "Wallets", href: "/use" },
    ...PROJECTS.map(project => ({ label: project.name, href: projectUrl(project) })),
    { label: "Explorer", href: EXPLORER },
  ] },
  { title: "Xian", links: [
    LIVE_NETWORK,
    { label: "About", href: "/about" },
    { label: "Roadmap", href: "/roadmap" },
    { label: "Contact", href: "/contact" },
    { label: "llms.txt", href: "/llms.txt" },
  ] },
];

export const TEAM: readonly { name: string; role: string; bio: string; image: string; links: readonly Link[] }[] = [
  { name: "David Strohmayer", role: "Core engineering",
    bio: "Leads engineering across the node, the contracting runtime and infrastructure.",
    image: "/team/david.webp",
    links: [
      { label: "GitHub", href: "https://github.com/Endogen" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/david-s-7501b6221" },
      { label: "X", href: "https://x.com/Endogen_XIAN" },
    ] },
  { name: "Benjamin Gogan", role: "Protocol research",
    bio: "Focuses on correctness, deterministic execution and the long-term integrity of the stack.",
    image: "/team/benji.webp",
    links: [
      { label: "GitHub", href: "https://github.com/duelingbenjos" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/benjamingogan" },
    ] },
  { name: "Crosschainer", role: "Ecosystem and partnerships",
    bio: "Supports the builders, partners and operators shipping applications on Xian.",
    image: "/team/crosschainer.webp",
    links: [
      { label: "GitHub", href: "https://github.com/crosschainer" },
      { label: "Telegram", href: "https://t.me/crosschainer" },
    ] },
];

export const HISTORY: readonly { date: string; title: string; text: string; source: Link }[] = [
  { date: "2017", title: "Lamden starts",
    text: "Lamden launches as a Python-first blockchain and writes the Python contracting " +
      "library that Xian still builds on.",
    source: { label: "lamden/contracting", href: "https://github.com/lamden/contracting" } },
  { date: "September 2023", title: "Lamden winds down",
    text: "Lamden hands stewardship to its community and opens the contracting license " +
      "for reuse. Its original node goes offline.",
    source: { label: "Lamden’s farewell", href: "https://medium.com/lamden/farewell-ad8bb90caad" } },
  { date: "December 2023", title: "Xian begins",
    text: "Community developers keep the contracting library and pair it with a modern " +
      "BFT consensus engine to build a dependable network.",
    source: { label: "xian-network on GitHub", href: "https://github.com/xian-network" } },
  { date: "November 2025", title: "The foundation forms",
    text: "The Xian Technology Foundation forms to ship Xian as a complete, polished stack " +
      "for Python on-chain development.",
    source: { label: "xian-technology on GitHub", href: GITHUB } },
  { date: "2026", title: "Native from end to end",
    text: "A native Malachite consensus node and the Rust Xian VM take over block ordering " +
      "and execution, ahead of the public launch.",
    source: { label: "Architecture overview", href: docs("introduction/architecture-overview.html") } },
];
