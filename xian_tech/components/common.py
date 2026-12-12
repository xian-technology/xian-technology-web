import json
import re
from hashlib import md5
from typing import Any, Optional, TypedDict

import reflex as rx

from ..data import DOCS, GITHUB, NAV_GROUPS
from ..state import State
from ..theme import (
    ACCENT,
    ACCENT_GLOW,
    BORDER_COLOR,
    CODE_BG,
    SURFACE,
    TEXT_MUTED,
    TEXT_PRIMARY,
)


class SectionActionLink(TypedDict, total=False):
    """Config for a compact section action link."""

    label: str
    href: str
    icon: str
    is_external: bool
    show_label: bool
    show_label_from: str
    icon_size: int
    aria_label: str


def section(*children: rx.Component, **kwargs) -> rx.Component:
    """Wrap content in a centered section with generous spacing."""
    identifier = kwargs.pop("id", None)
    kwargs.setdefault("width", "min(90%, 1216px)")
    kwargs.setdefault("margin", "0 auto")
    kwargs.setdefault("padding_top", "2rem")
    kwargs.setdefault("padding_bottom", "2rem")
    return rx.box(*children, id=identifier, **kwargs)


def _anchor_id(value: str) -> str:
    """Create a URL-safe anchor id from a heading."""
    slug = value.lower().replace("&", "and")
    slug = re.sub(r"[^\w\s-]", "", slug)
    slug = slug.replace("_", "-")
    slug = re.sub(r"\s+", "-", slug).strip("-")
    slug = re.sub(r"-{2,}", "-", slug)
    return slug


def linked_heading(
    title: str,
    *,
    href: Optional[str] = None,
    anchor_id: Optional[str] = None,
    size: str = "6",
    icon_size: int = 18,
    scroll_margin_top: str = "2rem",
    **heading_kwargs: Any,
) -> rx.Component:
    """Heading with a hover-revealed anchor link icon."""
    anchor = anchor_id or _anchor_id(title)
    link_href = href or f"#{anchor}"
    return rx.link(
        rx.heading(title, size=size, **heading_kwargs),
        rx.icon(tag="link", size=icon_size, class_name="anchor-icon"),
        href=link_href,
        id=anchor,
        aria_label=f"Link to {title}",
        display="inline-flex",
        align_items="center",
        gap="0.5rem",
        text_decoration="none",
        color="inherit",
        style={
            "scrollMarginTop": scroll_margin_top,
            "& .anchor-icon": {
                "opacity": "0",
                "transform": "translateY(1px)",
                "transition": "opacity 0.2s ease, transform 0.2s ease, color 0.2s ease",
                "color": TEXT_MUTED,
            },
            "&:hover .anchor-icon": {
                "opacity": "1",
                "transform": "translateY(0)",
                "color": ACCENT,
            },
            "&:focus-visible .anchor-icon": {
                "opacity": "1",
                "transform": "translateY(0)",
                "color": ACCENT,
            },
        },
    )


def subsection(title: str, *children: rx.Component, **kwargs) -> rx.Component:
    """Section block with consistent spacing and a title."""
    spacing = kwargs.pop("spacing", "3")
    margin_top = kwargs.pop("margin_top", "1.5rem")
    heading_size = kwargs.pop("heading_size", "5")
    heading_id = kwargs.pop("id", None)
    heading_href = kwargs.pop("href", None)
    return rx.vstack(
        linked_heading(
            title,
            size=heading_size,
            color=TEXT_PRIMARY,
            weight="bold",
            href=heading_href,
            anchor_id=heading_id,
            scroll_margin_top="0.5rem",
        ),
        *children,
        spacing=spacing,
        align_items="start",
        width="100%",
        min_width="0",
        margin_top=margin_top,
        **kwargs,
    )


def inline_code(text: str) -> rx.Component:
    """Inline code token with shared theme styling."""
    return rx.el.code(
        text,
        style={
            "fontFamily": "'SF Mono', 'Monaco', monospace",
            "fontSize": "0.9em",
            "background": CODE_BG,
            "border": f"1px solid {BORDER_COLOR}",
            "borderRadius": "6px",
            "padding": "0.08rem 0.35rem",
            "color": TEXT_PRIMARY,
        },
    )


def text_with_inline_code(text: str, **text_kwargs: Any) -> rx.Component:
    """Render `backticked` segments inside text as inline code."""
    tokens = re.split(r"(`[^`]+`)", text)
    parts: list[Any] = []
    for token in tokens:
        if not token:
            continue
        if token.startswith("`") and token.endswith("`"):
            parts.append(inline_code(token[1:-1]))
        else:
            parts.append(token)
    return rx.text(*parts, **text_kwargs)


_LINK_ICON_TAGS = {
    "github": "git_fork",
    "linkedin": "briefcase_business",
    "twitter": "at_sign",
    "youtube": "circle_play",
}


def link_icon(tag: str, size: int) -> rx.Component:
    return rx.icon(tag=_LINK_ICON_TAGS.get(tag, tag), size=size)


def section_action_links(
    links: list[SectionActionLink],
    *,
    spacing: str = "4",
    align_items: str = "center",
    text_size: str = "3",
) -> rx.Component:
    """Render compact icon/action links for section headers.

    Each link can define label/icon/url and responsive label visibility.
    """

    def action_link(link: SectionActionLink) -> rx.Component:
        label = link["label"]
        icon = link.get("icon", "link")
        is_external = link.get("is_external", True)
        show_label = link.get("show_label", True)
        show_label_from = link.get("show_label_from", "md")

        link_children: list[rx.Component] = [link_icon(icon, link.get("icon_size", 18))]
        if show_label:
            label_display: Any = "inline"
            if show_label_from != "base":
                label_display = rx.breakpoints(initial="none", **{show_label_from: "inline"})
            link_children.append(rx.text(label, size=text_size, display=label_display))

        return rx.link(
            rx.hstack(
                *link_children,
                spacing="2",
                align_items="center",
            ),
            href=link["href"],
            is_external=is_external,
            color=TEXT_MUTED,
            _hover={"color": ACCENT},
            aria_label=link.get("aria_label", label),
        )

    return rx.hstack(
        *[action_link(link) for link in links],
        spacing=spacing,
        align_items=align_items,
    )


def section_panel(header: rx.Component, *children: rx.Component, **kwargs) -> rx.Component:
    """Highlight a page section with a header band and consistent spacing."""
    header_padding = kwargs.pop(
        "header_padding",
        rx.breakpoints(
            initial="1rem 1rem 0.9rem 1rem",
            md="1.75rem 1.75rem 1.25rem 1.75rem",
            lg="2.5rem 2.5rem 1.75rem 2.5rem",
        ),
    )
    body_padding = kwargs.pop(
        "body_padding",
        rx.breakpoints(
            initial="1rem",
            md="1.35rem 1.75rem 1.75rem 1.75rem",
            lg="2rem 2.5rem 2.5rem 2.5rem",
        ),
    )
    body_spacing = kwargs.pop("body_spacing", "4")
    return rx.box(
        rx.box(
            header,
            padding=header_padding,
            background="var(--wash)",
            width="100%",
            box_sizing="border-box",
        ),
        rx.box(
            rx.vstack(*children, spacing=body_spacing, align_items="start", width="100%"),
            padding=body_padding,
            width="100%",
            box_sizing="border-box",
        ),
        background=SURFACE,
        border=f"1px solid {BORDER_COLOR}",
        border_radius="16px",
        overflow="hidden",
        width="100%",
        **kwargs,
    )


def brand() -> rx.Component:
    return rx.el.a(
        rx.el.img(src="/brand/mark.webp", alt=""),
        "Xian",
        class_name="brand",
        href="/",
        aria_label="Xian home",
    )


def nav_menu() -> rx.Component:
    return rx.el.nav(
        rx.el.a("Why Xian", href="/#why"),
        rx.el.details(
            rx.el.summary("Developers", rx.icon("chevron-down", size=14)),
            rx.el.div(
                *[rx.el.a(title, href=url) for title, url in NAV_GROUPS["Developers"]],
                class_name="nav-dropdown",
            ),
        ),
        rx.el.a("Ecosystem", href="/#ecosystem"),
        rx.el.a("For agents", href="/#agents"),
        id="site-nav",
        aria_label="Main",
    )


def nav_bar() -> rx.Component:
    return rx.el.header(
        rx.el.div(
            brand(),
            nav_menu(),
            rx.el.div(
                rx.el.button(
                    rx.icon("search", size=19),
                    id="open-search",
                    aria_haspopup="dialog",
                    aria_label="Search the site",
                    title="Search (⌘/Ctrl K)",
                ),
                rx.el.button(
                    rx.icon("moon", size=19, class_name="moon"),
                    rx.icon("sun", size=20, class_name="sun"),
                    on_click=rx.toggle_color_mode,
                    aria_label="Toggle light and dark theme",
                ),
                rx.el.a(
                    "Docs", rx.icon("arrow-up-right", size=16), href=DOCS, class_name="docs-link"
                ),
                rx.el.button(
                    rx.icon("menu", size=22),
                    rx.icon("x", size=22),
                    id="mobile-menu",
                    aria_label="Navigation menu",
                    aria_expanded="false",
                    aria_controls="site-nav",
                ),
                class_name="header-tools",
            ),
            class_name="wrap header-inner",
        ),
        class_name="site-header",
    )


def code_block(code: str) -> rx.Component:
    """Syntax-highlight friendly code block."""
    return rx.box(
        rx.text(
            code,
            font_family="'SF Mono', 'Monaco', 'Menlo', 'Courier New', monospace",
            size="2",
            color=rx.color_mode_cond(light="#1f2937", dark="#c9d1d9"),
            white_space="pre",
            line_height="1.6",
        ),
        background=CODE_BG,
        border=f"1px solid {BORDER_COLOR}",
        border_radius="10px",
        padding=rx.breakpoints(initial="1rem", md="1.25rem", lg="1.5rem"),
        overflow_x="auto",
        width="100%",
        transition="all 0.3s ease",
    )


def copyable_code_block(
    code: str,
    *,
    copied: rx.Var | bool | None = None,
    on_copy: Any = None,
    copy_key: str | None = None,
    language: str = "python",
    show_line_numbers: bool = True,
    wrap_long_lines: bool = False,
    copy_button_top: str = "0.8rem",
    copy_button_right: str = "0.95rem",
    block_margin_top: str = "0",
    copy_icon_size: int = 20,
    copy_button_padding: str = "0.4rem",
) -> rx.Component:
    """Code block with a persistent top-right copy control and copy feedback state."""
    resolved_copy_key = copy_key
    if resolved_copy_key is None:
        digest = md5(f"{language}:{code}".encode("utf-8"), usedforsecurity=False).hexdigest()[:16]
        resolved_copy_key = f"code-{digest}"

    resolved_copied = copied
    if resolved_copied is None:
        resolved_copied = State.copied_code_key == resolved_copy_key

    on_copy_event = (
        on_copy if on_copy is not None else State.copy_code_with_feedback(code, resolved_copy_key)
    )
    icon_size_px = f"{copy_icon_size}px"

    return rx.box(
        rx.code_block(
            code,
            language=language,
            show_line_numbers=show_line_numbers,
            wrap_long_lines=wrap_long_lines,
            custom_style={"overflowX": "auto", "margin": "0"},
            margin="0",
            width="100%",
        ),
        rx.button(
            rx.box(
                rx.icon(
                    tag="clipboard_copy",
                    size=copy_icon_size,
                    color="currentColor",
                    opacity=rx.cond(resolved_copied, "0", "1"),
                    transform=rx.cond(resolved_copied, "scale(0.85)", "scale(1)"),
                    transition="opacity 0.2s ease, transform 0.2s ease",
                    position="absolute",
                    top="0",
                    left="0",
                ),
                rx.icon(
                    tag="check",
                    size=copy_icon_size,
                    color="currentColor",
                    opacity=rx.cond(resolved_copied, "1", "0"),
                    transform=rx.cond(resolved_copied, "scale(1)", "scale(0.85)"),
                    transition="opacity 0.2s ease, transform 0.2s ease",
                    position="absolute",
                    top="0",
                    left="0",
                ),
                width=icon_size_px,
                height=icon_size_px,
                position="relative",
                display="inline-block",
            ),
            on_click=on_copy_event,
            variant="ghost",
            cursor="pointer",
            padding=copy_button_padding,
            min_width="unset",
            color=rx.cond(resolved_copied, ACCENT, TEXT_MUTED),
            background=rx.color_mode_cond(
                light="rgba(248, 249, 250, 0.92)",
                dark="rgba(15, 20, 28, 0.88)",
            ),
            border=f"1px solid {BORDER_COLOR}",
            border_radius="6px",
            _hover={
                "color": ACCENT,
                "border": f"1px solid {ACCENT_GLOW}",
                "background": rx.color_mode_cond(
                    light="rgba(241, 243, 245, 0.98)",
                    dark="rgba(20, 28, 38, 0.92)",
                ),
            },
            aria_label="Copy code",
            title="Copy code",
            position="absolute",
            top=copy_button_top,
            right=copy_button_right,
            z_index="2",
        ),
        style={
            "& > pre": {
                "margin": "0 !important",
            },
        },
        position="relative",
        margin_top=block_margin_top,
        width="100%",
    )


def hover_icon_chip(icon: str, *, size: int = 28) -> rx.Component:
    """Icon chip tuned for the card watermark hover effect."""
    return rx.box(
        rx.icon(tag=icon, size=size, color=ACCENT, class_name="wm-card-chip-icon"),
        class_name="wm-card-icon-chip",
    )


def icon_watermark_hover_card(
    *children: rx.Component,
    icon: str,
    show_watermark: bool = True,
    watermark_icon_size: int = 128,
    content_spacing: str = "3",
    content_align_items: str = "start",
    **kwargs: Any,
) -> rx.Component:
    """Keep content panels restrained, with an accent for linked cards."""
    padding = kwargs.pop("padding", "2rem")
    if isinstance(padding, str) and re.fullmatch(r"[0-9.]+rem", padding):
        padding = f"min(5vw, {padding})"
    kwargs.setdefault("background", "var(--paper)")
    kwargs.setdefault("border", "1px solid var(--line)")
    kwargs.setdefault("border_radius", "15px")
    kwargs.setdefault("height", "100%")
    kwargs.setdefault("width", "100%")
    return rx.box(
        rx.icon(icon, size=watermark_icon_size, class_name="watermark")
        if show_watermark
        else rx.fragment(),
        rx.vstack(
            *children,
            spacing=content_spacing,
            align_items=content_align_items,
            width="100%",
            position="relative",
        ),
        class_name="panel",
        padding=padding,
        **kwargs,
    )


def feature_card(title: str, description: str, icon: str) -> rx.Component:
    """Feature card with animated icon watermark hover affordance."""
    return icon_watermark_hover_card(
        hover_icon_chip(icon),
        rx.heading(title, size="5", color=TEXT_PRIMARY, weight="bold"),
        rx.text(
            description,
            size="3",
            color=TEXT_MUTED,
            line_height="1.7",
        ),
        icon=icon,
        padding="2.5rem",
        content_spacing="5",
    )


def command_palette() -> rx.Component:
    # Search discovers sections from page modules, which import this layout.
    from ..search import SEARCH_ENTRIES

    return rx.fragment(
        rx.script(src="/js/command-palette.js", type="module"),
        rx.el.dialog(
            rx.el.div(
                rx.icon("search", size=19),
                rx.el.input(
                    id="site-search",
                    type="search",
                    placeholder="Search contracts, tools and guides…",
                    aria_label="Search the site",
                    auto_complete="off",
                ),
                rx.el.button(rx.icon("x", size=19), id="close-search", aria_label="Close search"),
                class_name="search-bar",
            ),
            rx.el.div(id="matches"),
            rx.el.p("No results found", id="no-results", role="status"),
            id="search-dialog",
            aria_label="Site search",
            custom_attrs={"data-index": json.dumps(SEARCH_ENTRIES, ensure_ascii=False)},
        ),
    )


def image_lightbox() -> rx.Component:
    """Global image lightbox driven by shared app state."""
    return rx.cond(
        State.image_lightbox_open,
        rx.center(
            rx.box(
                rx.box(
                    rx.image(
                        src=State.image_lightbox_src,
                        alt=State.image_lightbox_alt,
                        width="auto",
                        max_width="94vw",
                        max_height="86vh",
                        object_fit="contain",
                        display="block",
                    ),
                    rx.button(
                        rx.icon(tag="x", size=20),
                        id="image-lightbox-close",
                        on_click=State.close_image_lightbox,
                        variant="ghost",
                        cursor="pointer",
                        color=TEXT_PRIMARY,
                        background=rx.color_mode_cond(
                            light="rgba(255, 255, 255, 0.78)",
                            dark="rgba(13, 17, 23, 0.78)",
                        ),
                        border=f"1px solid {BORDER_COLOR}",
                        border_radius="999px",
                        width="2.25rem",
                        min_width="2.25rem",
                        height="2.25rem",
                        position="absolute",
                        top="0.75rem",
                        right="0.75rem",
                        z_index="2",
                        _hover={"color": ACCENT, "borderColor": ACCENT},
                        aria_label="Close image preview",
                    ),
                    position="relative",
                    display="inline-block",
                    border_radius="12px",
                    overflow="hidden",
                ),
                animation="lightbox-zoom-in 220ms cubic-bezier(0.22, 1, 0.36, 1)",
                will_change="transform, opacity",
                on_click=rx.stop_propagation,
            ),
            id="image-lightbox-container",
            position="fixed",
            top="0",
            left="0",
            width="100%",
            height="100vh",
            z_index="1002",
            background="rgba(6, 11, 17, 0.72)",
            backdrop_filter="blur(6px)",
            on_click=State.close_image_lightbox,
            padding="2rem",
            animation="lightbox-fade-in 180ms ease-out",
            will_change="opacity",
        ),
        rx.box(),
    )


def terminal_prompt(command: str) -> rx.Component:
    """Terminal-style command prompt."""
    return rx.flex(
        rx.text("$", color=ACCENT, weight="bold", size="3"),
        rx.text(
            command,
            color=TEXT_PRIMARY,
            size="3",
            font_family="'SF Mono', 'Monaco', monospace",
        ),
        gap="1rem",
        padding="1rem 1.5rem",
        background=CODE_BG,
        border=f"1px solid {BORDER_COLOR}",
        border_radius="8px",
        align_items="center",
        width="100%",
    )


def footer() -> rx.Component:
    social = (
        ("Email", "mail", "mailto:info@xian.technology"),
        ("Contact form", "message_square_text", "/contact"),
        ("GitHub", "github", GITHUB),
        ("Telegram", "send", "https://t.me/xian_technology"),
        ("X", "twitter", "https://x.com/xian_technology"),
        ("YouTube", "youtube", "https://www.youtube.com/xian-technology"),
    )
    return rx.el.footer(
        rx.el.div(
            rx.el.div(
                brand(),
                rx.el.div(
                    *[
                        rx.el.a(link_icon(icon, 18), href=url, aria_label=label)
                        for label, icon, url in social
                    ],
                    class_name="social-links",
                ),
                rx.el.small("© 2026 Xian Technology"),
            ),
            *[
                rx.el.nav(
                    rx.el.strong(name),
                    *[rx.el.a(title, href=url) for title, url in links],
                    aria_label=name,
                )
                for name, links in NAV_GROUPS.items()
            ],
            class_name="wrap footer-inner",
        ),
        class_name="site-footer",
    )


def page_layout(*children: rx.Component) -> rx.Component:
    return rx.el.div(
        rx.el.a("Skip to content", class_name="skip-link", href="#main"),
        command_palette(),
        image_lightbox(),
        nav_bar(),
        rx.el.main(*children, id="main"),
        footer(),
        class_name="site",
    )


def check_item(text: str) -> rx.Component:
    return rx.hstack(
        rx.icon(tag="check", size=16, color=ACCENT),
        text_with_inline_code(
            text,
            size="3",
            color=TEXT_MUTED,
            line_height="1.6",
        ),
        spacing="2",
        align_items="center",
    )


def jump_card(
    *,
    title: str,
    description: str,
    target: str,
    icon: str,
) -> rx.Component:
    return rx.link(
        icon_watermark_hover_card(
            rx.hstack(
                hover_icon_chip(icon, size=24),
                rx.heading(title, size="5", weight="bold", color=TEXT_PRIMARY),
                spacing="3",
                align_items="center",
            ),
            rx.text(description, size="3", color=TEXT_MUTED, line_height="1.7"),
            icon=icon,
            padding="1.75rem",
            height="100%",
        ),
        href=f"#{target}",
        width="100%",
        display="block",
        _hover={"textDecoration": "none"},
    )
