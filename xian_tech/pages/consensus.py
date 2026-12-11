import reflex as rx

from ..components.common import (
    hover_icon_chip,
    icon_watermark_hover_card,
    linked_heading,
    page_layout,
    section,
    section_action_links,
    section_panel,
    subsection,
)
from ..theme import (
    ACCENT,
    ACCENT_GLOW,
    ACCENT_SOFT,
    TEXT_MUTED,
    TEXT_PRIMARY,
)

SEARCH_SECTIONS = [
    {
        "title": "Malachite Consensus",
        "subtitle": "Byzantine fault-tolerant agreement and certified block history.",
        "category": "Technology",
        "badge": "Page",
        "href": "/consensus",
        "keywords": ["Malachite", "Consensus", "ABCI", "BFT"],
    },
    {
        "title": "Application boundary",
        "subtitle": "The consensus node and Xian application communicate over a private Unix socket.",
        "category": "Technology",
        "badge": "Section",
        "href": "/consensus",
        "keywords": ["ABCI", "Application", "Language-agnostic"],
    },
    {
        "title": "Block execution flow",
        "subtitle": "The application executes the decided block and commits the resulting state.",
        "category": "Technology",
        "badge": "Section",
        "href": "/consensus",
        "keywords": ["CheckTx", "FinalizeBlock", "Commit"],
    },
    {
        "title": "Validator security",
        "subtitle": "Validators sign proposals and votes with dedicated consensus keys.",
        "category": "Technology",
        "badge": "Section",
        "href": "/consensus",
        "keywords": ["Evidence", "Validators", "Signing"],
    },
    {
        "title": "How it works",
        "subtitle": "Propose, prevote, precommit, commit—the simplified consensus flow.",
        "category": "Technology",
        "badge": "Section",
        "href": "/consensus",
        "keywords": ["Propose", "Prevote", "Precommit", "Commit"],
    },
]


def consensus_page() -> rx.Component:
    """Malachite consensus overview."""

    def choice_card(title: str, body: str, icon: str) -> rx.Component:
        return icon_watermark_hover_card(
            rx.flex(
                hover_icon_chip(icon),
                rx.heading(title, size="5", weight="bold", color=TEXT_PRIMARY),
                direction={"base": "row", "lg": "column"},
                align={"base": "center", "lg": "start"},
                spacing="3",
            ),
            rx.text(body, size="3", color=TEXT_MUTED, line_height="1.7"),
            icon=icon,
            padding="2rem",
        )

    return page_layout(
        section(
            rx.vstack(
                rx.box(
                    rx.text("CONSENSUS", size="2", letter_spacing="0.15em", color=ACCENT, weight="medium"),
                    padding="0.625rem 1.25rem",
                    background=ACCENT_SOFT,
                    border=f"1px solid {ACCENT_GLOW}",
                    border_radius="8px",
                ),
                rx.heading(
                    "Network Consensus",
                    size="8",
                    color=TEXT_PRIMARY,
                    line_height="1.15",
                    weight="bold",
                ),
                rx.text(
                    "Network consensus keeps all validators aligned on one ordered history so blocks are finalized "
                    "predictably and every node sees the same state. Malachite coordinates proposals and votes, relays "
                    "pending transactions, and synchronizes certified decisions between peers.",
                    size="4",
                    color=TEXT_MUTED,
                    width="100%",
                    line_height="1.7",
                ),
                spacing="6",
                align_items="start",
            ),
        ),
        section(
            section_panel(
                rx.vstack(
                    rx.flex(
                        linked_heading("Malachite", size="6", color=TEXT_PRIMARY, weight="bold"),
                        section_action_links(
                            [
                                {"label": "Node source", "icon": "github", "href": "https://github.com/xian-technology/xian-abci/tree/main/malachite-node"},
                                {"label": "Consensus guide", "icon": "book_open", "href": "https://docs.xian.technology/concepts/consensus"},
                            ]
                        ),
                        direction={"base": "column", "md": "row"},
                        align_items={"base": "start", "md": "center"},
                        justify="between",
                        gap="0.75rem",
                        width="100%",
                    ),
                    rx.text(
                        "The Rust node establishes an ordered history through Byzantine fault-tolerant consensus. "
                        "The Xian application executes the same decided block on each node. A private Unix socket "
                        "connects the two processes.",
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
                    choice_card(
                        "Security",
                        "Byzantine fault tolerance keeps the network secure as long as less than one-third of voting power is byzantine.",
                        "shield",
                    ),
                    choice_card(
                        "Certified history",
                        "Replicas synchronize certified decisions and expose committed blocks and receipts by height.",
                        "layers",
                    ),
                    choice_card(
                        "Deterministic finality",
                        "A valid commit carries precommits from strictly more than two-thirds of voting power.",
                        "bolt",
                    ),
                    columns={
                        "base": "repeat(1, minmax(0, 1fr))",
                        "md": "repeat(2, minmax(0, 1fr))",
                        "lg": "repeat(3, minmax(0, 1fr))",
                    },
                    spacing="4",
                    width="100%",
                    align="stretch",
                ),
                subsection(
                    "How it works",
                    rx.text(
                        "Validators take turns proposing blocks and voting, weighted by their stake. Each round moves "
                        "through propose, prevote (for a block or nil), and precommit (for a block or nil). A block is "
                        "committed once more than two-thirds of voting power precommits the same block; otherwise the "
                        "process advances to a new round until consensus is reached, delivering deterministic finality.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                        width="100%",
                    ),
                ),
            ),
        ),
    )


__all__ = ["consensus_page"]
