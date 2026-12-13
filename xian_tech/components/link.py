"""Anchors that know whether they point at a page or at a static file."""

from pathlib import PurePosixPath

import reflex as rx


def is_file(href: str) -> bool:
    """A same-site path with an extension, such as /llms.txt, names a file, not a route."""
    path = href.split("#", 1)[0].split("?", 1)[0]
    return path.startswith("/") and bool(PurePosixPath(path).suffix)


def link(*children: rx.Component | str, href: str, **props) -> rx.Component:
    """Files load as documents, because the client router would answer them with the 404 page."""
    if is_file(href):
        props["reload_document"] = True
    return rx.el.a(*children, href=href, **props)


def more(label: str, href: str, size: int = 16) -> rx.Component:
    """The site's one text-link style: bold, underlined, with an arrow that steps out on hover."""
    return link(label, rx.icon("arrow-up-right", size=size), href=href, class_name="more")
