"""The Xian monogram, traced from the brand artwork, and the seal built from it."""

import reflex as rx

MARK_VIEWBOX = "0 0 435 440"
MARK_PATH = (
    "M11 0L65.5 0L115 77.5L119.5 76L167 0L222.5 0L152.5 115L153.5 120.5L220.5 224L220.5 248.5"
    "L219 252.5L214 255.5L54.5 310.5L48.5 313.5L48 317.5L51.5 320L140.5 349L141.5 334L143 332.5"
    "L185.5 305.5L188.5 305L189.5 365L225.5 377.5L229.5 376.5L229.5 0L276 0L277 204L385 352.5"
    "L387.5 354L387.5 190.5L389 189L434.5 189.5L433.5 427.5L385 427.5L382.5 426L278 279"
    "L276.5 279L276.5 426L275 427.5L230 427.5L190 414.5L189 440L175.5 439.5L143.5 428L141.5 425"
    "L140.5 396.5L18 353.5L3 346.5L0 336L0 290L3.5 280.5L154 228.5L160.5 224.5L159 219.5L119 157"
    "L114.5 155.5L71 224L66 229.5L57 231.5L9.5 231L15.5 219L80.5 118L79 109.5Z"
)


def mark(class_name: str = "mark", **props) -> rx.Component:
    """The bare monogram, filled with the current text colour."""
    return rx.el.svg(
        rx.el.svg.path(d=MARK_PATH),
        view_box=MARK_VIEWBOX,
        class_name=class_name,
        aria_hidden="true",
        focusable="false",
        **props,
    )


def seal(class_name: str = "seal", **props) -> rx.Component:
    """The monogram cut into a red seal, the way a signature is stamped."""
    return rx.el.span(mark(), class_name=class_name, aria_hidden="true", **props)
