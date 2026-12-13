"""The wider picture: the ecosystem, agent access, common questions and the final call."""

import reflex as rx

from ..components.code import text_block
from ..components.link import link
from ..components.mark import seal
from ..data import AGENT_PROMPT, AGENT_RESOURCES, FAQ, GITHUB, PROJECTS, TOOLS, docs
from .intro import heading


def ecosystem() -> rx.Component:
    return rx.el.section(
        heading("One stack. Every tool you need.",
                "Trade, build, inspect and govern with apps designed for Xian from day one. "
                "The hosted versions open with the public network."),
        rx.el.div(
            *[
                rx.el.a(
                    rx.el.span(rx.icon(project.icon, size=22), rx.icon("arrow-up-right", size=18),
                               class_name="project-top", aria_hidden="true"),
                    rx.el.h3(project.name),
                    rx.el.p(project.summary),
                    rx.el.span(f"{project.host}.xian.technology", class_name="host"),
                    href=project.url,
                    class_name="project",
                    data_reveal="",
                )
                for project in PROJECTS
            ],
            class_name="projects",
        ),
        rx.el.div(
            rx.el.span("SDKs and tools"),
            *[rx.el.a(tool.label, href=tool.href) for tool in TOOLS],
            class_name="toolbelt",
            data_reveal="",
        ),
        id="ecosystem",
        class_name="band",
    )


def agents() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            heading("Made for humans and agents.",
                    "Every page here is plain, structured HTML. Agents also get a text guide, "
                    "a tool server and task skills."),
            rx.el.button(rx.icon("scan-text", size=17), "Open the agent view", type="button",
                         data_view="agent", class_name="button ghost agent-open"),
            rx.el.ul(
                *[
                    rx.el.li(link(rx.icon(item.icon, size=20), rx.el.b(item.title),
                                  rx.el.span(item.text), href=item.href))
                    for item in AGENT_RESOURCES
                ],
                class_name="resources",
                data_reveal="",
            ),
            class_name="agents-copy",
        ),
        rx.el.div(
            rx.el.div(rx.el.span(), rx.el.span(), rx.el.span(), rx.el.b("Prompt"),
                      class_name="window-bar"),
            text_block(AGENT_PROMPT),
            rx.el.p(rx.icon("shield-check", size=16),
                    "The MCP server runs locally and keeps wallet tools off until you opt in. "
                    "Never paste a private key into a chat.", class_name="safety"),
            class_name="terminal",
            data_reveal="",
        ),
        id="agents",
        class_name="agents band",
    )


def faq() -> rx.Component:
    return rx.el.section(
        heading("Questions, answered.", "The short version. The documentation has the long one."),
        rx.el.div(
            *[
                # A shared name makes the browser keep one answer open at a time.
                rx.el.details(rx.el.summary(item.question, rx.icon("plus", size=18)),
                              rx.el.p(item.answer), data_reveal="", custom_attrs={"name": "faq"})
                for item in FAQ
            ],
            class_name="faq",
        ),
        id="faq",
        class_name="band",
    )


def closing() -> rx.Component:
    return rx.el.section(
        seal("seal large"),
        rx.el.h2("Write your first contract today."),
        rx.el.p("It takes one clone and one test run. No node, wallet or tokens required."),
        rx.el.div(
            rx.el.a("Start building", rx.icon("arrow-up-right", size=18),
                    href=docs("getting-started/first-contract.html"), class_name="button"),
            rx.el.a("Browse the code", rx.icon("git-fork", size=17), href=GITHUB,
                    class_name="button ghost"),
            class_name="actions",
        ),
        class_name="closing band",
        data_reveal="",
    )


__all__ = ["agents", "closing", "ecosystem", "faq"]
