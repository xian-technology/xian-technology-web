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
        "title": "The Xian Application Boundary",
        "subtitle": "The interface between Malachite consensus and the Xian application.",
        "category": "Technology",
        "badge": "Page",
        "href": "/abci",
        "keywords": ["ABCI", "Malachite", "Application", "FinalizeBlock", "Commit"],
    },
    {
        "title": "Private application socket",
        "subtitle": "A versioned Unix socket connects the two node processes.",
        "category": "Technology",
        "badge": "Section",
        "href": "/abci",
        "keywords": ["ABCI", "Socket", "Interface"],
    },
    {
        "title": "Execution pipeline",
        "subtitle": "Admission, execution, and persistence have distinct responsibilities.",
        "category": "Technology",
        "badge": "Section",
        "href": "/abci",
        "keywords": ["CheckTx", "FinalizeBlock", "Commit"],
    },
    {
        "title": "Consistent checkpoints",
        "subtitle": "The node publishes a committed height after both processes agree on it.",
        "category": "Technology",
        "badge": "Section",
        "href": "/abci",
        "keywords": ["Checkpoint", "Commit", "Recovery"],
    },
]


def abci_page() -> rx.Component:
    """Xian application overview."""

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
                    rx.text("ABCI", size="2", letter_spacing="0.15em", color=ACCENT, weight="medium"),
                    padding="0.625rem 1.25rem",
                    background=ACCENT_SOFT,
                    border=f"1px solid {ACCENT_GLOW}",
                    border_radius="8px",
                ),
                rx.heading(
                    "The Xian Application Boundary",
                    size="8",
                    color=TEXT_PRIMARY,
                    line_height="1.15",
                    weight="bold",
                ),
                rx.text(
                    "A Xian node runs Malachite consensus and the Xian application in separate processes. "
                    "A versioned private Unix socket carries transaction admission, proposal checks, block "
                    "execution, and state queries.",
                    size="4",
                    color=TEXT_MUTED,
                    width="100%",
                    line_height="1.7",
                ),
                spacing="5",
                align_items="start",
            ),
        ),
        section(
            section_panel(
                rx.vstack(
                        rx.flex(
                            linked_heading("Xian Application", size="6", color=TEXT_PRIMARY, weight="bold"),
                            section_action_links(
                                [
                                    {"label": "Repo", "icon": "github", "href": "https://github.com/xian-technology/xian-abci"},
                                    {"label": "DeepWiki", "icon": "brain", "href": "https://deepwiki.com/xian-technology/xian-abci"},
                                    {"label": "Application guide", "icon": "book_open", "href": "https://docs.xian.technology/concepts/abci"},
                                ]
                            ),
                            direction={"base": "column", "md": "row"},
                            align_items={"base": "start", "md": "center"},
                            justify="between",
                            gap="0.75rem",
                            width="100%",
                        ),
                        rx.text(
                            "The application validates inputs, executes the decided transaction sequence with the "
                            "native Xian VM, and persists the resulting state in LMDB. The public node RPC keeps "
                            "the familiar abci_query method for current state, simulation, and optional indexed reads.",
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
                        "Transaction admission",
                        "The node checks signed bytes before queuing and relaying a transaction.",
                        "check",
                    ),
                    choice_card(
                        "Decided block execution",
                        "The application stages execution and returns transaction results, validator updates, and the next application root.",
                        "bolt",
                    ),
                    choice_card(
                        "Committed checkpoint",
                        "The node advances its RPC head once the block history and application state agree on the checkpoint.",
                        "shield",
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
                    "Recovering an interrupted commit",
                    rx.text(
                        "On startup, a pending checkpoint lets the consensus process finish or verify an interrupted "
                        "application commit before serving the new height.",
                        size="3",
                        color=TEXT_MUTED,
                        line_height="1.7",
                        width="100%",
                    ),
                ),
            ),
        ),
    )


__all__ = ["abci_page"]
