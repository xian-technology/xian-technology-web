"""Static syntax highlighting for the code shown on the site."""

import re

import reflex as rx

KEYWORDS = {
    "python": r"def|return|assert|if|elif|else|for|in|not|and|or|import|from|with|as|True|False|None",
    "solidity": r"pragma|solidity|contract|mapping|address|uint256|public|constructor|function"
    r"|external|require|returns",
    "shell": r"uv|run|xian",
}
BUILTINS = r"Hash|Variable|LogEvent|indexed|ctx|int|str|bool|decimal|print|os|msg"

TOKEN = {
    language: re.compile(
        rf"(?P<comment>(?:#|//)[^\n]*)"
        rf"|(?P<string>\"[^\"\n]*\"|'[^'\n]*')"
        rf"|(?P<decorator>@\w+)"
        rf"|(?P<flag>(?<![\w-])--[\w-]+)"
        rf"|\b(?P<keyword>{keywords})\b"
        rf"|\b(?P<builtin>{BUILTINS})\b"
        rf"|(?P<number>\b\d[\d_.]*\b)"
        rf"|(?P<function>\b\w+(?=\())"
    )
    for language, keywords in KEYWORDS.items()
}


def tokens(source: str, language: str = "python") -> list[tuple[str, str]]:
    """Split source into (kind, text) pairs; plain text has the kind ""."""
    result: list[tuple[str, str]] = []
    position = 0
    for match in TOKEN[language].finditer(source):
        if match.start() > position:
            result.append(("", source[position:match.start()]))
        result.append((match.lastgroup or "", match.group()))
        position = match.end()
    if position < len(source):
        result.append(("", source[position:]))
    return result


def highlighted(source: str, language: str = "python") -> list[rx.Component | str]:
    return [rx.el.span(text, class_name=f"t-{kind}") if kind else text
            for kind, text in tokens(source, language)]


def code_block(source: str, language: str = "python", **props) -> rx.Component:
    """A numbered, highlighted listing with a copy button."""
    lines = source.count("\n") + 1
    return rx.el.div(
        rx.el.pre(
            rx.el.span(*[rx.el.span(str(n)) for n in range(1, lines + 1)],
                       class_name="gutter", aria_hidden="true"),
            rx.el.code(*highlighted(source, language)),
        ),
        copy_button(),
        class_name="code",
        **props,
    )


def copy_button() -> rx.Component:
    return rx.el.button(rx.icon("copy", size=15), rx.el.span("Copy"),
                        class_name="copy", type="button", aria_label="Copy to clipboard")


def text_block(text: str) -> rx.Component:
    """Wrapped plain text, such as a prompt, with a copy button."""
    return rx.el.div(rx.el.pre(rx.el.code(text)), copy_button(), class_name="code text")
