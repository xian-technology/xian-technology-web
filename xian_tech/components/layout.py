"""Page shell shared by every route: header, agent view and footer."""

import reflex as rx

from ..data import EMAIL, FOOTER, NAV, SOCIAL, docs
from .link import link
from .mark import seal


def brand() -> rx.Component:
    return rx.el.a(seal(), rx.el.span("Xian"), href="/", class_name="brand",
                   aria_label="Xian home")


def audience_switch() -> rx.Component:
    """Shows the page as a person sees it, or as the plain text an agent reads."""
    return rx.el.div(
        rx.el.button("Human", type="button", aria_pressed="true", data_view="human"),
        rx.el.button("Agent", type="button", aria_pressed="false", data_view="agent",
                     aria_controls="agent-view"),
        class_name="audience",
        role="group",
        aria_label="Reading mode",
    )


def header() -> rx.Component:
    return rx.el.header(
        rx.el.div(
            brand(),
            rx.el.nav(*[rx.el.a(link.label, href=link.href) for link in NAV],
                      rx.el.button(rx.icon("scan-text", size=20), "Agent view", type="button",
                                   data_view="agent", aria_controls="agent-view",
                                   class_name="nav-agent"),
                      id="site-nav", aria_label="Main"),
            rx.el.div(
                audience_switch(),
                rx.el.button(
                    rx.icon("sun", size=18, class_name="sun"),
                    rx.icon("moon", size=18, class_name="moon"),
                    on_click=rx.toggle_color_mode,
                    type="button",
                    class_name="icon-button",
                    aria_label="Switch between light and dark theme",
                ),
                rx.el.a("Start building", rx.icon("arrow-up-right", size=16),
                        href=docs("getting-started/"), class_name="button small"),
                rx.el.button(
                    rx.el.span(), rx.el.span(),
                    type="button",
                    class_name="menu-button",
                    aria_label="Menu",
                    aria_expanded="false",
                    aria_controls="site-nav",
                ),
                class_name="tools",
            ),
            class_name="bar",
        ),
        class_name="site-header",
    )


def agent_view() -> rx.Component:
    return rx.el.dialog(
        rx.el.div(
            rx.el.div(
                rx.el.p(rx.el.code("GET /llms.txt"), rx.el.span("text/plain")),
                rx.el.button(rx.icon("x", size=18), type="button", class_name="icon-button",
                             data_view="human", aria_label="Back to the human view"),
                class_name="agent-bar",
            ),
            rx.el.pre(rx.el.code("Loading /llms.txt …"), tab_index=0),
            rx.el.p(
                "This is the page agents read. Fetch it directly at ",
                link("/llms.txt", href="/llms.txt"),
                ", or connect the ",
                rx.el.a("MCP server", href=docs("tools/mcp-server.html")),
                ".",
                class_name="agent-note",
            ),
            class_name="agent-panel",
        ),
        id="agent-view",
        aria_label="Agent view",
    )


def footer() -> rx.Component:
    return rx.el.footer(
        rx.el.div(
            rx.el.div(
                brand(),
                rx.el.p("The open-source blockchain for smart contracts in Python."),
                rx.el.div(
                    *[rx.el.a(link.label, href=link.href) for link in SOCIAL],
                    rx.el.a("Email", href=f"mailto:{EMAIL}"),
                    class_name="social",
                ),
                class_name="footer-brand",
            ),
            *[
                rx.el.nav(rx.el.h2(title), *[link(item.label, href=item.href) for item in links],
                          aria_label=title)
                for title, links in FOOTER
            ],
            class_name="footer-grid",
        ),
        rx.el.div(
            rx.el.small("© 2026 Xian Technology"),
            rx.el.small("No public testnet or mainnet yet. ",
                        rx.el.a("Run Xian locally", href=docs("getting-started/")), "."),
            class_name="footer-base",
        ),
        class_name="site-footer",
    )


def page(*children: rx.Component, class_name: str = "") -> rx.Component:
    return rx.el.div(
        rx.el.a("Skip to content", href="#main", class_name="skip"),
        header(),
        rx.el.main(*children, id="main", class_name=class_name),
        footer(),
        agent_view(),
        class_name="site",
    )


__all__ = ["brand", "page"]
