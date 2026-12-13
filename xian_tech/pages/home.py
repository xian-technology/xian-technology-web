"""The homepage: Xian’s story for people, in sections an agent can also read in order."""

import reflex as rx

from ..components.layout import page
from ..sections.develop import architecture, build, lab, python
from ..sections.intro import facts, hero, reasons
from ..sections.network import agents, closing, ecosystem, faq


def home_page() -> rx.Component:
    return page(
        hero(),
        facts(),
        reasons(),
        python(),
        lab(),
        architecture(),
        build(),
        ecosystem(),
        agents(),
        faq(),
        closing(),
        class_name="home",
    )
