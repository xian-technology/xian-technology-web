"""Opening of the homepage: the promise, the key facts and the reasons to choose Xian."""

import reflex as rx

from ..components.link import link
from ..components.mark import mark, seal
from ..data import FACTS, REASONS, docs


def heading(title: str, text: str, *extra: rx.Component) -> rx.Component:
    return rx.el.div(rx.el.h2(title), rx.el.p(text), *extra, class_name="heading", data_reveal="")


def hero() -> rx.Component:
    return rx.el.section(
        rx.el.div(
            rx.el.a(rx.el.span(class_name="dot"), "Pre-launch: run Xian locally today",
                    rx.icon("arrow-right", size=15), href=docs("getting-started/"),
                    class_name="pill"),
            rx.el.h1("Smart contracts in plain ", rx.el.span("Python", class_name="inked"), "."),
            rx.el.p(
                "Xian is an open-source blockchain for applications you can read. Write "
                "contracts in Python, test them with pytest and run them on a deterministic "
                "Rust VM. Malachite consensus makes every committed block final.",
                class_name="lead",
            ),
            rx.el.div(
                rx.el.a("Start building", rx.icon("arrow-up-right", size=18),
                        href=docs("getting-started/"), class_name="button"),
                rx.el.a(rx.icon("play", size=16), "Run a contract", href="#live",
                        class_name="button ghost"),
                class_name="actions",
            ),
            rx.el.p("Are you an agent? Start with ", link("/llms.txt", href="/llms.txt"), ".",
                    class_name="hint"),
            class_name="hero-copy",
        ),
        rx.el.div(
            mark("hero-mark"),
            rx.el.canvas(class_name="blocks"),
            rx.el.span(class_name="glow"),
            class_name="hero-art",
            aria_hidden="true",
        ),
        class_name="hero band",
    )


def facts() -> rx.Component:
    return rx.el.section(
        rx.el.dl(
            *[rx.el.div(rx.el.dt(fact.figure), rx.el.dd(fact.label), data_reveal="")
              for fact in FACTS],
        ),
        class_name="facts band",
        aria_label="Xian at a glance",
    )


def reason_visual(key: str) -> rx.Component:
    """A small, looping illustration of each reason. Purely decorative."""
    visuals = {
        "read": [rx.el.i(style={"--w": f"{w}%"}) for w in (62, 84, 48, 76, 38)],
        "earn": [
            rx.el.span(rx.el.b("70%"), " validators", class_name="share validators"),
            rx.el.span(rx.el.b("30%"), " developers", class_name="share developers"),
        ],
        "final": [*[rx.el.i() for _ in range(4)], rx.el.i(seal(), class_name="sealed")],
        "chi": [rx.el.span(class_name="meter"), rx.el.span("chi", class_name="unit")],
        "quantum": [rx.el.i(style={"--d": f"{(i % 10 + i // 10) * .09:.2f}"}) for i in range(40)],
        "govern": [rx.el.i(style={"--v": f"{v}%"}) for v in (92, 74, 86, 64, 81)]
        + [rx.el.span(class_name="threshold")],
    }
    return rx.el.div(*visuals[key], class_name=f"visual v-{key}", aria_hidden="true")


def reasons() -> rx.Component:
    return rx.el.section(
        heading("Built for code you can trust.",
                "Xian keeps the language simple and makes the hard guarantees "
                "part of the protocol."),
        rx.el.div(
            *[
                rx.el.article(rx.el.span(f"{number:02d}", class_name="index", aria_hidden="true"),
                              reason_visual(reason.key), rx.el.h3(reason.title),
                              rx.el.p(reason.text), class_name=f"reason r-{reason.key}",
                              data_reveal="")
                for number, reason in enumerate(REASONS, start=1)
            ],
            class_name="reasons",
        ),
        id="why",
        class_name="band",
    )
