"""The developer story: why Python, a live contract, the execution path and the workflow."""

import reflex as rx

from ..components.code import code_block, highlighted
from ..components.mark import seal
from ..data import (
    LAB_SOURCE,
    PYTHON_KEEPS,
    PYTHON_REMOVES,
    SOLIDITY_SOURCE,
    STAGES,
    STEPS,
    TOKEN_NOTES,
    TOKEN_SOURCE,
    docs,
)
from .intro import heading


def tabs(name: str, labels: list[tuple[str, str]], panels: list[rx.Component],
         class_name: str = "tabs") -> rx.Component:
    """Accessible tabs; the first tab starts selected and JavaScript switches them."""
    return rx.el.div(
        rx.el.div(
            *[
                rx.el.button(
                    label, rx.el.small(note) if note else "",
                    role="tab", type="button", id=f"{name}-tab-{i}",
                    aria_selected="true" if i == 0 else "false",
                    aria_controls=f"{name}-panel-{i}",
                    tab_index=0 if i == 0 else -1,
                )
                for i, (label, note) in enumerate(labels)
            ],
            role="tablist",
            class_name="tablist",
        ),
        *[
            rx.el.div(panel, role="tabpanel", id=f"{name}-panel-{i}",
                      aria_labelledby=f"{name}-tab-{i}", hidden=i != 0)
            for i, panel in enumerate(panels)
        ],
        class_name=class_name,
        data_tabs="",
    )


def lines(source: str) -> str:
    return f"{source.count(chr(10)) + 1} lines"


def python() -> rx.Component:
    notes = rx.el.ol(
        *[rx.el.li(rx.el.b(note.title), note.text, data_line=str(note.line), tab_index=0)
          for note in TOKEN_NOTES],
        class_name="notes",
    )
    return rx.el.section(
        rx.el.div(
            heading(
                "Why Python contracts?",
                "Python is one of the most widely used languages in the world. Xian keeps its "
                "syntax and removes everything that could make two validators disagree.",
            ),
            rx.el.div(
                rx.el.div(rx.el.h3("You keep"),
                          rx.el.ul(*[rx.el.li(rx.icon("check", size=16), item)
                                     for item in PYTHON_KEEPS])),
                rx.el.div(rx.el.h3("Xian removes"),
                          rx.el.ul(*[rx.el.li(rx.icon("minus", size=16), item)
                                     for item in PYTHON_REMOVES])),
                class_name="keep-remove",
                data_reveal="",
            ),
            rx.el.p(
                "Validators compile your source to a canonical IR and run it on the Xian VM, so "
                "Python is the language you write while Xian defines exactly what it does. ",
                rx.el.a("See the language rules", href=docs("smart-contracts/valid-code.html")),
                class_name="aside",
                data_reveal="",
            ),
            class_name="python-copy",
        ),
        rx.el.div(
            tabs("compare",
                 [("Xian", lines(TOKEN_SOURCE)), ("Solidity", lines(SOLIDITY_SOURCE))],
                 [rx.el.div(code_block(TOKEN_SOURCE, data_annotated=""), notes),
                  code_block(SOLIDITY_SOURCE, "solidity")],
                 class_name="tabs compare"),
            class_name="python-code",
            data_reveal="",
        ),
        id="python",
        class_name="python band",
    )


def lab_field(label: str, name: str, value: str, kind: str = "text") -> rx.Component:
    return rx.el.label(rx.el.span(label),
                       rx.el.input(name=name, default_value=value, type=kind, auto_complete="off",
                                   spell_check=False, input_mode="numeric" if kind == "number" else None))


def lab_call(method: str, signature: str, *fields: rx.Component) -> rx.Component:
    return rx.el.form(
        rx.el.code(signature),
        rx.el.div(*fields, class_name="fields"),
        rx.el.button(rx.icon("play", size=14), "Run", type="submit", class_name="button small"),
        class_name="call",
        data_method=method,
    )


def lab() -> rx.Component:
    console = rx.el.div(
        rx.el.div(
            rx.el.span("Sender"),
            rx.el.div(
                *[rx.el.button(name, type="button", value=name,
                               aria_pressed="true" if name == "alice" else "false")
                  for name in ("alice", "bob")],
                class_name="segmented", role="group", aria_label="Sender",
            ),
            class_name="sender",
        ),
        lab_call("transfer", "transfer(amount, to)",
                 lab_field("amount", "amount", "100", "number"), lab_field("to", "to", "bob")),
        lab_call("balance_of", "balance_of(account)", lab_field("account", "account", "bob")),
        rx.el.div(
            rx.el.span("Try"),
            rx.el.button("Overspend as bob", type="button",
                         data_preset='{"sender":"bob","method":"transfer","amount":"5000","to":"alice"}'),
            rx.el.button("A negative amount", type="button",
                         data_preset='{"sender":"alice","method":"transfer","amount":"-5","to":"bob"}'),
            class_name="presets",
        ),
        rx.el.div(
            rx.el.h3("State"),
            rx.el.table(rx.el.tbody(rx.el.tr(rx.el.td("Run a call to deploy the contract.",
                                                      col_span=2)))),
            class_name="state",
        ),
        rx.el.ol(class_name="log", aria_live="polite"),
        class_name="console",
    )
    editor = rx.el.div(
        rx.el.div(
            rx.el.span("con_token.py"),
            rx.el.button(rx.icon("rotate-ccw", size=14), "Reset", type="button",
                         class_name="reset"),
            class_name="editor-bar",
        ),
        rx.el.div(
            rx.el.pre(rx.el.code(*highlighted(LAB_SOURCE)), aria_hidden="true"),
            rx.el.textarea(default_value=LAB_SOURCE, spell_check=False, auto_capitalize="off",
                           auto_complete="off", aria_label="Contract source", wrap="off"),
            class_name="editor",
        ),
        class_name="editor-pane",
    )
    return rx.el.section(
        heading("Run a real contract, right here.",
                "This is the Xian VM, the same Rust engine validators run, compiled to "
                "WebAssembly. Edit the code, pick a sender and call a function. Nothing "
                "leaves your browser."),
        rx.el.div(
            editor,
            console,
            rx.el.div(seal(), rx.el.span("Executed"), class_name="stamp", aria_hidden="true"),
            class_name="lab",
            data_reveal="",
        ),
        rx.el.p("Local execution only: no signatures, consensus or fees. ",
                rx.el.a("Open the full Playground", href="https://playground.xian.technology"),
                " to deploy several contracts and edit state.", class_name="caption"),
        id="live",
        class_name="band",
    )


def architecture() -> rx.Component:
    return rx.el.section(
        heading("From signature to final state.",
                "Every transaction takes the same path through five parts, each with one job."),
        rx.el.ol(
            *[
                rx.el.li(rx.el.span(stage.role, class_name="station"), rx.el.h3(stage.name),
                         rx.el.p(stage.text), style={"--i": str(i)})
                for i, stage in enumerate(STAGES)
            ],
            rx.el.span(class_name="packet", aria_hidden="true"),
            class_name="path",
            data_reveal="",
        ),
        rx.el.a("Read the architecture overview", rx.icon("arrow-up-right", size=16),
                href=docs("introduction/architecture-overview.html"), class_name="more"),
        id="how",
        class_name="architecture band",
    )


def build() -> rx.Component:
    return rx.el.section(
        heading("From idea to app in an afternoon.",
                "Four steps take a contract from your editor to a running application."),
        tabs(
            "build",
            [(step.title, "") for step in STEPS],
            [
                rx.el.div(rx.el.p(rx.el.span(step.text),
                                  rx.el.a("Guide", rx.icon("arrow-up-right", size=14),
                                          href=step.href),
                                  class_name="step-lead"),
                          code_block(step.code, step.language))
                for step in STEPS
            ],
            class_name="tabs steps",
        ),
        id="build",
        class_name="band",
    )
