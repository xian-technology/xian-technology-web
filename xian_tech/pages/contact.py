"""Contact form. Delivery, validation and rate limits live in the backend state."""

import reflex as rx

from ..components.layout import page
from ..contact_guard import (
    MAX_MESSAGE_LENGTH,
    MAX_NAME_LENGTH,
    MAX_ORGANIZATION_LENGTH,
    MAX_TOPIC_LENGTH,
)
from ..data import EMAIL, GITHUB
from ..state import State

EMAIL_PATTERN = (
    r"^(?=.{3,254}$)(?=.{1,64}@)[A-Za-z0-9](?:[A-Za-z0-9._%+-]{0,62}[A-Za-z0-9])?@"
    r"(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$"
)


def field(label: str, name: str, placeholder: str, max_length: int, *, error="", **props):
    return rx.el.label(
        rx.el.span(label),
        rx.el.input(name=name, id=name, placeholder=placeholder, max_length=max_length, **props),
        rx.cond(error != "", rx.el.small(error, class_name="field-error")),
        class_name="field",
    )


def contact_form() -> rx.Component:
    sending = State.contact_submission_inflight
    waiting = State.contact_cooldown_remaining > 0
    return rx.form(
        rx.el.div(
            field("Name", "name", "Ada Lovelace", MAX_NAME_LENGTH, auto_complete="name"),
            field("Email *", "email", "ada@example.com", 254, type="email", required=True,
                  pattern=EMAIL_PATTERN, auto_complete="email",
                  title="Enter a valid email address, like name@example.com.",
                  error=State.contact_email_error, value=State.contact_form_email,
                  on_change=State.set_contact_email),
            field("Organization", "organization", "Company or DAO", MAX_ORGANIZATION_LENGTH,
                  auto_complete="organization"),
            field("Topic", "topic", "Partnership, support or other", MAX_TOPIC_LENGTH),
            class_name="field-grid",
        ),
        rx.el.label(
            rx.el.span("Message *"),
            rx.el.textarea(name="message", id="message", rows=7, required=True,
                           max_length=MAX_MESSAGE_LENGTH,
                           placeholder="Tell us what you’re building and how we can help.",
                           value=State.contact_form_message, on_change=State.set_contact_message),
            rx.cond(State.contact_message_error != "",
                    rx.el.small(State.contact_message_error, class_name="field-error")),
            class_name="field",
        ),
        rx.cond(State.contact_error != "",
                rx.el.p(rx.icon("triangle-alert", size=17), State.contact_error,
                        class_name="notice error", role="alert")),
        rx.cond(State.contact_status != "",
                rx.el.p(rx.icon("check", size=17), State.contact_status,
                        class_name="notice", role="status")),
        rx.el.button(
            rx.cond(sending, "Sending…",
                    rx.cond(waiting,
                            "Wait " + State.contact_cooldown_remaining.to_string() + " s",
                            "Send message")),
            type="submit",
            class_name="button",
            disabled=sending | waiting,
        ),
        on_submit=State.submit_contact_form,
        reset_on_submit=False,
        key=State.contact_form_key,
        class_name="contact-form",
    )


def contact_page() -> rx.Component:
    return page(
        rx.el.section(
            rx.el.div(
                rx.el.h1("Talk to the people building Xian."),
                rx.el.p("Partnerships, integrations, security reports or a question about "
                        "the stack. We read every message."),
                rx.el.ul(
                    rx.el.li(rx.icon("mail", size=18), rx.el.a(EMAIL, href=f"mailto:{EMAIL}")),
                    rx.el.li(rx.icon("send", size=18),
                             rx.el.a("Telegram community", href="https://t.me/xian_technology")),
                    rx.el.li(rx.icon("git-fork", size=18),
                             rx.el.a("Issues on GitHub", href=GITHUB)),
                    class_name="channels",
                ),
                class_name="page-intro",
            ),
            contact_form(),
            class_name="contact band",
            on_mount=State.reset_contact_view,
        ),
        class_name="inner",
    )
