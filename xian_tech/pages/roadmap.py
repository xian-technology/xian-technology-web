import reflex as rx

from ..components.common import icon_watermark_hover_card, page_layout, section
from ..state import RoadmapCard, RoadmapColumn, State
from ..theme import (
    ACCENT,
    ACCENT_GLOW,
    ACCENT_SOFT,
    BORDER_COLOR,
    SURFACE,
    SURFACE_HOVER,
    TEXT_MUTED,
    TEXT_PRIMARY,
)

SEARCH_SECTIONS = [
    {
        "title": "Roadmap",
        "subtitle": "Upcoming milestones for the Xian Technology stack and ecosystem.",
        "category": "Technology",
        "badge": "Page",
        "href": "/roadmap",
        "keywords": ["Roadmap", "Milestones", "Stack"],
    }
]


def roadmap_page() -> rx.Component:
    """Roadmap page."""
    column_header_background = rx.color_mode_cond(
        light="linear-gradient(180deg, rgba(35, 78, 245, 0.18) 0%, rgba(248, 249, 250, 0) 100%)",
        dark="linear-gradient(180deg, rgba(35, 78, 245, 0.22) 0%, rgba(15, 20, 28, 0) 100%)",
    )

    def roadmap_card_skeleton() -> rx.Component:
        return rx.box(
            rx.vstack(
                rx.skeleton(height="12px", width="80%", loading=True),
                rx.skeleton(height="10px", width="45%", loading=True),
                spacing="2",
                align_items="start",
                width="100%",
            ),
            padding="0.65rem 0.75rem",
            background=ACCENT_SOFT,
            border=f"1px solid {BORDER_COLOR}",
            border_radius="6px",
            width="100%",
        )

    def roadmap_column_skeleton() -> rx.Component:
        return rx.box(
            rx.box(
                rx.vstack(
                    rx.skeleton(height="18px", width="60%", loading=True),
                    rx.skeleton(height="12px", width="30%", loading=True),
                    spacing="2",
                    align_items="start",
                    width="100%",
                ),
                padding="1.25rem 1.5rem 1rem 1.5rem",
                background=column_header_background,
                width="100%",
                box_sizing="border-box",
            ),
            rx.box(
                rx.vstack(
                    *[roadmap_card_skeleton() for _ in range(3)],
                    spacing="2",
                    align_items="stretch",
                    width="100%",
                ),
                padding="1rem 0.75rem 0.75rem 0.75rem",
                width="100%",
                box_sizing="border-box",
            ),
            background=SURFACE,
            border=f"1px solid {BORDER_COLOR}",
            border_radius="6px 6px 16px 16px",
            overflow="hidden",
            width="100%",
        )

    def roadmap_card(card: RoadmapCard) -> rx.Component:
        card_body = icon_watermark_hover_card(
            rx.text(card["title"], size="2", weight="bold", color=TEXT_PRIMARY),
            rx.cond(
                card["tags_text"] != "",
                rx.flex(
                    rx.foreach(
                        card["tags"],
                        lambda tag: rx.badge(
                            tag,
                            variant="soft",
                            color_scheme="blue",
                            radius="small",
                            size="1",
                        ),
                    ),
                    wrap="wrap",
                    gap="0.4rem",
                    width="100%",
                ),
                rx.box(),
            ),
            icon="flag",
            show_watermark=False,
            watermark_icon_size=72,
            content_spacing="1",
            padding="0.65rem 0.75rem",
            background=ACCENT_SOFT,
            border=f"1px solid {BORDER_COLOR}",
            border_radius="6px",
            _hover={
                "backgroundColor": SURFACE_HOVER,
                "borderColor": ACCENT,
                "boxShadow": f"0 0 0 1px {ACCENT_GLOW}, 0 0 10px {ACCENT_SOFT}",
            },
            width="100%",
        )
        return rx.cond(
            card["url"] != "",
            rx.link(card_body, href=card["url"], is_external=True, _hover={"textDecoration": "none"}),
            card_body,
        )

    def roadmap_column(column: RoadmapColumn) -> rx.Component:
        return rx.box(
            rx.box(
                rx.vstack(
                    rx.text(column["name"], size="4", weight="bold", color=TEXT_PRIMARY),
                    rx.hstack(
                        rx.text(column.get("count", 0), size="2", color=TEXT_MUTED),
                        rx.text("cards", size="2", color=TEXT_MUTED),
                        spacing="1",
                        align_items="center",
                    ),
                    spacing="1",
                    align_items="start",
                    width="100%",
                ),
                padding="1.25rem 1.5rem 1rem 1.5rem",
                background=column_header_background,
                width="100%",
                box_sizing="border-box",
            ),
            rx.box(
                rx.vstack(
                    rx.foreach(column["cards"], roadmap_card),
                    spacing="2",
                    align_items="stretch",
                    width="100%",
                ),
                padding="1rem 0.75rem 0.75rem 0.75rem",
                width="100%",
                box_sizing="border-box",
            ),
            background=SURFACE,
            border=f"1px solid {BORDER_COLOR}",
            border_radius="6px 6px 16px 16px",
            overflow="hidden",
            width="100%",
        )

    board_view = rx.grid(
        rx.foreach(State.roadmap_columns, roadmap_column),
        columns={"base": "1", "md": "2", "lg": "4"},
        spacing="4",
        align="start",
        width="100%",
    )

    loading_view = rx.grid(
        *[roadmap_column_skeleton() for _ in range(4)],
        columns={"base": "1", "md": "2", "lg": "4"},
        spacing="4",
        align="start",
        width="100%",
    )

    done_section = rx.vstack(
        rx.hstack(
            rx.text("Done", size="4", weight="bold", color=TEXT_PRIMARY),
            rx.text(State.roadmap_done_count, size="2", color=TEXT_MUTED),
            spacing="2",
            align_items="center",
        ),
        rx.grid(
            rx.foreach(State.roadmap_done_cards, roadmap_card),
            columns={"base": "1", "sm": "2", "md": "3", "lg": "4"},
            spacing="4",
            width="100%",
        ),
        spacing="3",
        align_items="start",
        width="100%",
        padding_top="1.5rem",
    )

    return page_layout(
        section(
            rx.vstack(
                rx.el.h1("Roadmap", class_name="page-title"),
                rx.text(
                    "Follow the work planned, in progress and completed across Xian.",
                    size="4", color=TEXT_MUTED,
                ),
                spacing="6",
                align_items="start",
            ),
        ),
        section(
            rx.box(
                rx.cond(
                    State.roadmap_error != "",
                    rx.el.div(
                        rx.el.h2("The roadmap is currently unavailable."),
                        rx.el.a(
                            "Browse development on GitHub", rx.icon("arrow-up-right", size=17),
                            href="https://github.com/xian-technology", class_name="more",
                        ),
                        class_name="board-fallback",
                    ),
                    rx.cond(
                        State.roadmap_show_loading,
                        loading_view,
                        rx.vstack(
                            board_view,
                            rx.cond(State.roadmap_done_count > 0, done_section, rx.box()),
                            spacing="4",
                            align_items="start",
                            width="100%",
                        ),
                    ),
                ),
            ),
        ),
    )


__all__ = ["roadmap_page"]
