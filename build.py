"""build.py — Static site builder."""
import re, shutil, sys
from pathlib import Path
import markdown, yaml
from jinja2 import Environment, FileSystemLoader, select_autoescape

ROOT          = Path(__file__).parent

TEMPLATES_DIR = ROOT / "templates"
STATIC_DIR    = ROOT / "static"
DOCS_DIR      = ROOT / "docs"
CONFIG_FILE   = ROOT / "portfolio_config.yaml"
AWARDS_FILE   = ROOT / "content" / "awards.yaml"
SHARED_FILE   = ROOT / "content" / "templates.yaml"

def load_yaml(path):
    with open(path, encoding="utf-8") as f:
        return yaml.safe_load(f)

def copy_static(src, dest):
    if not src.exists():
        return
    for item in src.rglob("*"):
        if item.is_file():
            rel = item.relative_to(src)
            tgt = dest / rel
            tgt.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(item, tgt)
            print(f"  copied  static/{rel}")

TOKEN_PATTERN = re.compile(rb"github_pat_\w{10,}|gh[pousr]_\w{20,}|data-token=")

def check_for_tokens(folder):
    """Stop the build if any published file contains a GitHub token."""
    leaks = [p for p in folder.rglob("*") if p.is_file() and TOKEN_PATTERN.search(p.read_bytes())]
    if leaks:
        names = ", ".join(str(p.relative_to(folder)) for p in leaks)
        sys.exit(f"Build stopped. Possible GitHub token found in {names}")

def check_awards(awards, research_ids):
    """
    Stop the build if an award points to missing research.

    :param awards: list, the contents of awards.yaml
    :param research_ids: set, the names of the research entries
    :returns: None
    """
    for award in awards:
        if award.get("research") and award["research"] not in research_ids:
            sys.exit(f"Build stopped. No research entry is named {award['research']}, used by the award {award['title']}")

def build():
    print("=" * 50)
    print("  Building portfolio -> docs/")
    print("=" * 50)

    config      = load_yaml(CONFIG_FILE)
    theme       = config.get("theme", "editorial-dark")
    site_title  = config.get("site_title", "My Portfolio")
    student_rel = config.get("student_file", "content/my_profile.yaml")
    project_rel = config.get("projects", [])

    student = load_yaml(ROOT / student_rel)
    if student.get("about"):
        student["about"] = markdown.markdown(student["about"])
    for item in student.get("journey") or []:
        if item.get("description"):
            item["description"] = markdown.markdown(item["description"])
    print(f"Loaded: {student.get('name')}")

    projects = []
    for rel in project_rel:
        p = ROOT / rel
        if p.exists():
            projects.append({**load_yaml(p), "id": p.stem})
            print(f"  project: {p.name}")
        else:
            print(f"  [warn] not found: {rel}")

    DOCS_DIR.mkdir(exist_ok=True)

    research = [{**load_yaml(ROOT / rel), "id": Path(rel).stem} for rel in config.get("research") or []]
    awards = load_yaml(AWARDS_FILE) or []
    check_awards(awards, {item["id"] for item in research})

    # The CV is only published when cv_file is set in the profile
    cv_file = student.get("cv_file")
    cv_out  = DOCS_DIR / "cv.pdf"
    if cv_file:
        shutil.copy2(ROOT / cv_file, cv_out)
        print(f"  cv: {cv_file} -> docs/cv.pdf")
    else:
        cv_out.unlink(missing_ok=True)

    env = Environment(
        loader=FileSystemLoader(str(TEMPLATES_DIR)),
        autoescape=select_autoescape(["html"]),
    )

    shared = dict(
        site_title=site_title,
        theme=theme,
        student=student,
        projects=projects,
        research=research,
        awards=awards,
        templates=load_yaml(SHARED_FILE) or [],
        cv_url="cv.pdf" if cv_file else None,
    )

    for old in DOCS_DIR.glob("*.html"):
        old.unlink()

    # Each entry is the page name, its template and the project or study it shows
    pages = [("index.html", "index.html", None)]
    pages += [(f"project-{item['id']}.html", "project.html", item) for item in projects]
    pages += [(f"research-{item['id']}.html", "study.html", item) for item in research]
    for name, template, item in pages:
        # home is the address of the home page as seen from this page
        home = "index.html" if item else ""
        html = env.get_template(template).render(**shared, item=item, home=home)
        (DOCS_DIR / name).write_text(html, encoding="utf-8")
        print(f"Rendered -> docs/{name}")

    copy_static(STATIC_DIR, DOCS_DIR)
    check_for_tokens(DOCS_DIR)
    print("\nDone. Run: python serve.py")
    print("=" * 50)

if __name__ == "__main__":
    build()
