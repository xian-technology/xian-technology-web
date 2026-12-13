"""Page for unknown routes."""

import reflex as rx

from ..components.layout import page
from ..components.mark import seal


def not_found_page() -> rx.Component:
    return page(
        rx.el.section(
            seal("seal large"),
            rx.el.h1("This block was never committed."),
            rx.el.p("The page you asked for doesn’t exist. It may have moved to the documentation."),
            rx.el.div(
                rx.el.a("Back home", href="/", class_name="button"),
                rx.el.a("Open the docs", rx.icon("arrow-up-right", size=16),
                        href="https://docs.xian.technology", class_name="button ghost"),
                class_name="actions",
            ),
            class_name="closing band",
        ),
        class_name="inner",
    )
