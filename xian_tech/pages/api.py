import reflex as rx

from ..components.common import (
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
        "title": "API References",
        "subtitle": "Reference endpoints for Xian node RPC, BDS, transactions, and contracts.",
        "category": "Developers",
        "badge": "Page",
        "href": "/api",
        "keywords": ["API", "References", "RPC", "Malachite", "BDS", "Endpoints"],
    }
]

RPC_DOCS = "https://docs.xian.technology/api/"

RPC_SECTIONS = [
    {
        "title": "Node and Chain Reads",
        "description": "Check node readiness and read the chain's committed history.",
        "items": [
            {"operation_id": "health", "description": "Check whether the RPC responds."},
            {"operation_id": "ready", "description": "Check whether the node has a recent block and consistent checkpoints."},
            {"operation_id": "status", "description": "Get the chain ID and latest committed height."},
            {"operation_id": "net_info", "description": "Inspect the node's peer connections."},
            {"operation_id": "genesis", "description": "Read the chain genesis."},
            {"operation_id": "validators", "description": "Read the validator set at a height."},
            {"operation_id": "blockchain", "description": "Read block metadata for a height range."},
            {"operation_id": "block", "description": "Read the block at a height."},
            {"operation_id": "block_results", "description": "Read execution results at a height."},
            {"operation_id": "commit", "description": "Read a block header with its native commit certificate."},
            {"operation_id": "committed_blocks", "description": "Read blocks and receipts after a saved height cursor."},
            {"operation_id": "tx", "description": "Look up a committed transaction by hash."},
        ],
    },
    {
        "title": "Transaction Routes",
        "description": "Submit signed transactions and inspect the pending queue.",
        "items": [
            {"operation_id": "broadcast_tx_sync", "description": "Wait for the admission result."},
            {"operation_id": "broadcast_tx_async", "description": "Return without waiting for admission."},
            {"operation_id": "broadcast_tx_commit", "description": "Wait for admission and an execution receipt."},
            {"operation_id": "unconfirmed_txs", "description": "Read pending transactions."},
            {"operation_id": "num_unconfirmed_txs", "description": "Read pending-queue totals."},
        ],
    },
    {
        "title": "Application Routes",
        "description": "Use the application surface for metadata, current state, and simulation.",
        "items": [
            {"operation_id": "abci_info", "description": "Get application metadata."},
            {"operation_id": "abci_query", "description": "Query the Xian application."},
        ],
    },
]


def api_page() -> rx.Component:
    """API references page."""
    def rpc_card(item: dict[str, str]) -> rx.Component:
        route = f"/{item['operation_id']}"
        return icon_watermark_hover_card(
            rx.text(
                route,
                size="4",
                weight="bold",
                color=TEXT_PRIMARY,
                font_family="'SF Mono', 'Monaco', 'Menlo', monospace",
            ),
            rx.text(item["description"], size="3", color=TEXT_MUTED, line_height="1.6"),
            icon="code",
            show_watermark=False,
            padding="1.5rem",
            width="100%",
        )

    return page_layout(
        section(
            rx.vstack(
                rx.box(
                    rx.text("API REFERENCES", size="2", letter_spacing="0.15em", color=ACCENT, weight="medium"),
                    padding="0.625rem 1.25rem",
                    background=ACCENT_SOFT,
                    border=f"1px solid {ACCENT_GLOW}",
                    border_radius="8px",
                ),
                rx.heading(
                    "API References",
                    size="8",
                    color=TEXT_PRIMARY,
                    weight="bold",
                    line_height="1.2",
                ),
                rx.text(
                    "Use the native Xian node RPC for status, blocks, validator sets, transactions, and application "
                    "queries. Supported methods preserve familiar CometBFT request and response shapes. "
                    "Use the committed history feed or BDS for event history and filtered searches.",
                    size="4",
                    color=TEXT_MUTED,
                    line_height="1.7",
                    width="100%",
                ),
                rx.text(
                    "If you are building in Python, many of these routes are already wrapped by the ",
                    rx.link("xian-py", href="https://github.com/xian-technology/xian-py", is_external=True, color=ACCENT),
                    " SDK. "
                    "In those cases, prefer SDK methods for safer defaults and cleaner integration flow instead of calling raw routes directly.",
                    size="3",
                    color=TEXT_MUTED,
                    line_height="1.7",
                    width="100%",
                ),
                spacing="6",
                align_items="start",
            ),
        ),
        section(
            section_panel(
                rx.vstack(
                    rx.flex(
                        linked_heading(
                            "Xian Node RPC Methods",
                            size="6",
                            color=TEXT_PRIMARY,
                            weight="bold",
                        ),
                        section_action_links(
                            [
                                {"label": "RPC Docs", "icon": "book_open", "href": RPC_DOCS},
                            ]
                        ),
                        direction={"base": "column", "md": "row"},
                        align_items={"base": "start", "md": "center"},
                        justify="between",
                        gap="0.75rem",
                        width="100%",
                    ),
                    rx.text(
                        "The native node exposes these methods over HTTP and JSON-RPC.",
                        size="3",
                        color=TEXT_MUTED,
                    ),
                    spacing="2",
                    align_items="start",
                    width="100%",
                ),
                rx.vstack(
                    *[
                        subsection(
                            group["title"],
                            rx.text(
                                group["description"],
                                size="3",
                                color=TEXT_MUTED,
                                line_height="1.7",
                                width="100%",
                            ),
                            rx.grid(
                                *[rpc_card(item) for item in group["items"]],
                                columns={"base": "1fr", "md": "repeat(2, minmax(0, 1fr))"},
                                gap="1.5rem",
                                width="100%",
                            ),
                            spacing="4",
                        )
                        for group in RPC_SECTIONS
                    ],
                    spacing="5",
                    width="100%",
                ),
            ),
        ),
    )


__all__ = ["api_page"]
