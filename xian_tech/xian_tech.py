import reflex as rx

from .data import DESCRIPTION, SOCIAL_IMAGE_URL, SOCIAL_META, TITLE
from .pages.about import about_page
from .pages.contact import contact_page
from .pages.home import home_page
from .pages.not_found import not_found_page
from .pages.roadmap import roadmap_page
from .state import State

FONTS = ("Archivo-Variable", "JetBrainsMono-Variable")

app = rx.App(
    stylesheets=["/css/site.css"],
    head_components=[
        rx.el.link(rel="icon", type="image/svg+xml", href="/favicon.svg"),
        rx.el.link(rel="icon", type="image/png", href="/favicon.png"),
        rx.el.link(rel="alternate", type="text/plain", href="/llms.txt", title="Xian for agents"),
        *[
            rx.el.link(rel="preload", href=f"/fonts/{font}.woff2", as_="font",
                       type="font/woff2", cross_origin="anonymous")
            for font in FONTS
        ],
        rx.el.meta(name="theme-color", content="#0b0b0d"),
        rx.script(src="/js/site.js", type="module"),
    ],
)

app.add_page(home_page, route="/", title=TITLE, description=DESCRIPTION,
             image=SOCIAL_IMAGE_URL, meta=SOCIAL_META)
app.add_page(about_page, route="/about", title="About · Xian",
             description="The Xian Technology Foundation, its team and the history of Xian.")
app.add_page(roadmap_page, route="/roadmap", title="Roadmap · Xian",
             description="What the Xian team is planning, building and shipping.",
             on_load=State.refresh_roadmap)
app.add_page(contact_page, route="/contact", title="Contact · Xian",
             description="Contact the Xian Technology Foundation.")
app.add_page(not_found_page, route="404", title="Page not found · Xian")
