"""Live roadmap board. Cards come from Fizzy through the backend state."""

import reflex as rx

from ..components.layout import page
from ..data import GITHUB
from ..state import RoadmapCard, RoadmapColumn, State


def card(item: RoadmapCard) -> rx.Component:
    body = rx.el.div(
        rx.el.p(item["title"]),
        rx.cond(item["tags_text"] != "",
                rx.el.div(rx.foreach(item["tags"], lambda tag: rx.el.span(tag)), class_name="tags")),
        class_name="card",
    )
    return rx.cond(item["url"] != "", rx.el.a(body, href=item["url"], class_name="card-link"), body)


def column(group: RoadmapColumn) -> rx.Component:
    return rx.el.section(
        rx.el.header(rx.el.h2(group["name"]), rx.el.span(group["count"])),
        rx.el.div(rx.foreach(group["cards"], card), class_name="cards"),
        class_name="column",
    )


def skeleton() -> rx.Component:
    return rx.el.section(
        rx.el.header(rx.el.h2(rx.el.span(class_name="shimmer"))),
        rx.el.div(*[rx.el.div(rx.el.span(class_name="shimmer"), class_name="card") for _ in range(3)],
                  class_name="cards"),
        class_name="column loading",
        aria_hidden="true",
    )


def board() -> rx.Component:
    return rx.cond(
        State.roadmap_error != "",
        rx.el.div(
            rx.el.h2("The roadmap is unavailable right now."),
            rx.el.p("Development continues in the open on GitHub."),
            rx.el.a("Browse the repositories", rx.icon("arrow-up-right", size=16), href=GITHUB,
                    class_name="button ghost"),
            class_name="board-fallback",
        ),
        rx.cond(
            State.roadmap_show_loading,
            rx.el.div(*[skeleton() for _ in range(4)], class_name="board", aria_busy="true"),
            rx.fragment(
                rx.el.div(rx.foreach(State.roadmap_columns, column), class_name="board"),
                rx.cond(
                    State.roadmap_done_count > 0,
                    rx.el.section(
                        rx.el.header(rx.el.h2("Done"), rx.el.span(State.roadmap_done_count)),
                        rx.el.div(rx.foreach(State.roadmap_done_cards, card), class_name="cards"),
                        class_name="column done",
                    ),
                ),
            ),
        ),
    )


def roadmap_page() -> rx.Component:
    return page(
        rx.el.section(
            rx.el.div(
                rx.el.h1("What we’re building next."),
                rx.el.p("The live board the team works from: planned, in progress and shipped."),
                class_name="page-intro",
            ),
            board(),
            class_name="roadmap band",
        ),
        class_name="inner",
    )
