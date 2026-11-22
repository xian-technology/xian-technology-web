from xian_tech.components.common import footer, section_action_links
from xian_tech.pages.about import team_section


def test_footer_links_have_names_and_resolve_icons():
    result = str(footer())
    assert "LucideCircleHelp" not in result
    for icon in ("LucideGitFork", "LucideAtSign", "LucideCirclePlay"):
        assert icon in result
    for label in ("Email", "Contact form", "GitHub", "Telegram", "X", "YouTube"):
        assert f'"aria-label":"{label}"' in result


def test_repository_and_team_links_resolve_icons():
    repo_link = section_action_links(
        [{"label": "Repo", "icon": "github", "href": "https://example.com/repo"}]
    )
    assert "LucideGitFork" in str(repo_link)
    team = str(team_section())
    assert "LucideGitFork" in team
    assert "LucideBriefcaseBusiness" in team
    assert "LucideCircleHelp" not in team
