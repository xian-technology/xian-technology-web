"""The foundation, its people and where Xian comes from."""

import reflex as rx

from ..components.layout import page
from ..data import HISTORY, TEAM


def about_page() -> rx.Component:
    return page(
        rx.el.section(
            rx.el.div(
                rx.el.h1("Python on-chain, carried forward since 2017."),
                rx.el.p(
                    "The Xian Technology Foundation is a small team of engineers and researchers. "
                    "We maintain the Xian stack in the open: the contract language, the VM, the "
                    "node and the tools around them."
                ),
                class_name="page-intro",
            ),
            class_name="band",
        ),
        rx.el.section(
            rx.el.h2("The team"),
            rx.el.div(
                *[
                    rx.el.article(
                        rx.el.img(src=person.image, alt=f"Portrait of {person.name}",
                                  width="400", height="400", loading="lazy"),
                        rx.el.h3(person.name),
                        rx.el.span(person.role, class_name="role"),
                        rx.el.p(person.bio),
                        rx.el.div(*[rx.el.a(link.label, href=link.href) for link in person.links],
                                  class_name="links"),
                        class_name="person",
                        data_reveal="",
                    )
                    for person in TEAM
                ],
                class_name="team",
            ),
            class_name="band",
        ),
        rx.el.section(
            rx.el.h2("History"),
            rx.el.ol(
                *[
                    rx.el.li(
                        rx.el.time(item.date),
                        rx.el.div(
                            rx.el.h3(item.title),
                            rx.el.p(item.text),
                            rx.el.a(item.source.label, rx.icon("arrow-up-right", size=14),
                                    href=item.source.href),
                        ),
                        data_reveal="",
                    )
                    for item in HISTORY
                ],
                class_name="timeline",
            ),
            class_name="band",
        ),
        class_name="inner",
    )
