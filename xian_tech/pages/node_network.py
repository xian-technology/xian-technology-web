import reflex as rx

from ..components.common import (
    copyable_code_block,
    hover_icon_chip,
    icon_watermark_hover_card,
    linked_heading,
    page_layout,
    section,
    section_action_links,
    section_panel,
    subsection,
    text_with_inline_code,
)
from ..theme import (
    ACCENT,
    ACCENT_GLOW,
    ACCENT_SOFT,
    TEXT_MUTED,
    TEXT_PRIMARY,
)

SETUP_FLOW_COMMANDS = """uv sync --project xian-cli --frozen
cargo build --locked --release --manifest-path xian-abci/malachite-node/Cargo.toml
uv run --project xian-cli xian network localnet init --home ./malachite-dev
uv run --project xian-cli xian network localnet start --home ./malachite-dev
uv run --project xian-cli xian network localnet status --home ./malachite-dev"""

NODE_DOCS = "https://docs.xian.technology/node/"

SEARCH_SECTIONS = [
    {
        "title": "Node & Network",
        "subtitle": "Node installation, configuration, and network bootstrapping guides.",
        "category": "Technology",
        "badge": "Page",
        "href": "/node-network",
        "keywords": ["Nodes", "Network", "Installation", "Configuration"],
    },
    {
        "title": "Quickstart",
        "subtitle": "Build the native node and start a local Malachite network.",
        "category": "Technology",
        "badge": "Section",
        "href": "/node-network",
        "keywords": ["Quickstart", "Malachite", "Localnet", "Setup"],
    },
    {
        "title": "Node Roles",
        "subtitle": "Local development, validators, and archival replicas.",
        "category": "Technology",
        "badge": "Section",
        "href": "/node-network",
        "keywords": ["Validator", "Replica", "BDS", "Localnet"],
    },
    {
        "title": "Operations Checklist",
        "subtitle": "Key health, logging, and networking checks after startup.",
        "category": "Technology",
        "badge": "Section",
        "href": "/node-network",
        "keywords": ["Logs", "Troubleshooting", "Ports", "Operations"],
    },
]


def node_network_page() -> rx.Component:
    """Node & network page."""
    def command_block(code: str) -> rx.Component:
        return copyable_code_block(
            code,
            language="bash",
            show_line_numbers=False,
            wrap_long_lines=False,
        )

    def bullet(text: str) -> rx.Component:
        return rx.hstack(
            rx.icon(tag="check", size=18, color=ACCENT),
            text_with_inline_code(text, size="3", color=TEXT_MUTED, line_height="1.7"),
            spacing="3",
            align_items="center",
        )

    def role_card(title: str, body: str, icon: str) -> rx.Component:
        return icon_watermark_hover_card(
            rx.flex(
                hover_icon_chip(icon, size=22),
                rx.heading(title, size="5", color=TEXT_PRIMARY, weight="bold"),
                direction={"base": "row", "lg": "column"},
                align={"base": "center", "lg": "start"},
                spacing="3",
            ),
            rx.text(body, size="3", color=TEXT_MUTED, line_height="1.7"),
            icon=icon,
            padding="2rem",
            content_spacing="4",
        )

    return page_layout(
        section(
            rx.vstack(
                rx.box(
                    rx.text("NODE & NETWORK", size="2", letter_spacing="0.15em", color=ACCENT, weight="medium"),
                    padding="0.625rem 1.25rem",
                    background=ACCENT_SOFT,
                    border=f"1px solid {ACCENT_GLOW}",
                    border_radius="8px",
                ),
                rx.heading(
                    "Node & Network",
                    size="8",
                    color=TEXT_PRIMARY,
                    weight="bold",
                    line_height="1.2",
                ),
                rx.text(
                    "Run a native Malachite localnet, prepare a validator, or operate a replica for client traffic.",
                    size="4",
                    color=TEXT_MUTED,
                    line_height="1.7",
                    max_width="900px",
                ),
                spacing="6",
                align_items="start",
            ),
        ),
        section(
            section_panel(
                rx.vstack(
                    rx.flex(
                        linked_heading("Node Setup", size="6", color=TEXT_PRIMARY, weight="bold"),
                        section_action_links(
                            [
                                {"label": "Stack repo", "icon": "github", "href": "https://github.com/xian-technology/xian-stack"},
                                {"label": "Node guide", "icon": "book_open", "href": NODE_DOCS},
                            ]
                        ),
                        direction={"base": "column", "md": "row"},
                        align_items={"base": "start", "md": "center"},
                        justify="between",
                        gap="0.75rem",
                        width="100%",
                    ),
                    rx.text(
                        "A Xian node pairs the Malachite consensus process with the Xian application. Development networks "
                        "run native processes. The deployment playbooks manage prepared nodes on Linux.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                        width="100%",
                    ),
                    spacing="3",
                    align_items="start",
                    width="100%",
                ),
                rx.grid(
                    role_card(
                        "Validator",
                        "Runs a consensus signer with its own durable signing state. Keep validator RPC private.",
                        "server",
                    ),
                    role_card(
                        "Replica",
                        "Serves client RPC and can retain complete block history or run the optional BDS index.",
                        "database",
                    ),
                    role_card(
                        "Localnet",
                        "Creates fresh genesis and keys for a development network and runs its nodes on loopback.",
                        "flask_conical",
                    ),
                    columns={"base": "1", "lg": "3"},
                    spacing="4",
                    width="100%",
                    align="stretch",
                ),
                subsection(
                    "Setup Flow",
                    rx.text(
                        "Prepare the sibling checkouts from the ",
                        rx.link("localnet guide", href=f"{NODE_DOCS}malachite-localnet", color=ACCENT, is_external=True),
                        " and run these commands from the workspace root.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                    ),
                    command_block(SETUP_FLOW_COMMANDS),
                ),
                subsection(
                    "Operations Checklist",
                    rx.text(
                        "After startup, focus on observability and basic networking hygiene. "
                        "Use the full repo docs for advanced tuning and environment-specific hardening.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                    ),
                    rx.vstack(
                        bullet("Read `/ready` and `/status` on the reported RPC URL."),
                        bullet("Inspect process logs with `xian network localnet logs --home ./malachite-dev --node 0`."),
                        bullet("Stop the local network with `xian network localnet stop --home ./malachite-dev`."),
                        spacing="2",
                        align_items="start",
                    ),
                ),
            ),
        ),
        section(
            section_panel(
                rx.vstack(
                    rx.flex(
                        linked_heading("Agent Node Skill", size="6", color=TEXT_PRIMARY, weight="bold"),
                        section_action_links(
                            [
                                {
                                    "label": "Repo",
                                    "icon": "github",
                                    "href": "https://github.com/xian-technology/xian-ai-skills/tree/main/xian-node-skill",
                                }
                            ]
                        ),
                        direction={"base": "column", "md": "row"},
                        align_items={"base": "start", "md": "center"},
                        justify="between",
                        gap="0.75rem",
                        width="100%",
                    ),
                    rx.text(
                        "Use the workspace node skill with the current deployment and localnet guides for provisioning, "
                        "configuration, and operational checks.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                        width="100%",
                    ),
                    spacing="3",
                    align_items="start",
                    width="100%",
                ),
                rx.box(
                    rx.text(
                        "Use it to standardize node workflows for AI assistants or internal automation.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.6",
                    ),
                    padding="1rem 1.25rem",
                    background=ACCENT_SOFT,
                    border=f"1px solid {ACCENT_GLOW}",
                    border_radius="10px",
                    width="100%",
                ),
            ),
        ),
    )


__all__ = ["node_network_page"]
