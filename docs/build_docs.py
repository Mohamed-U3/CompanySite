"""
Offline Markdown to HTML converter.
Uses ONLY Python standard library — no pip, no internet required.

Usage:
    python build_docs.py

This converts all .md files in the docs/ folder to .html files in docs/html/.
"""

import os
import re
import html
from pathlib import Path


DOCS_DIR = Path(__file__).parent
OUTPUT_DIR = DOCS_DIR / "html"


def escape(text: str) -> str:
    """Escape HTML special characters."""
    return html.escape(text, quote=False)


def convert_inline(text: str) -> str:
    """Convert inline Markdown to HTML."""
    # Bold: **text** or __text__
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'__(.+?)__', r'<strong>\1</strong>', text)
    # Italic: *text* or _text_
    text = re.sub(r'\*(.+?)\*', r'<em>\1</em>', text)
    text = re.sub(r'_(.+?)_', r'<em>\1</em>', text)
    # Inline code: `code`
    text = re.sub(r'`(.+?)`', r'<code>\1</code>', text)
    # Links: [text](url)
    text = re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', text)
    # Images: ![alt](url)
    text = re.sub(r'!\[(.+?)\]\((.+?)\)', r'<img src="\2" alt="\1">', text)
    return text


def convert_table(lines: list, start: int) -> tuple:
    """Convert a Markdown table to HTML."""
    if start + 1 >= len(lines):
        return "", start

    header_line = lines[start]
    separator_line = lines[start + 1]

    # Check if it looks like a table (has pipes)
    if '|' not in header_line or '|' not in separator_line:
        return "", start

    # Parse header
    header_cells = [c.strip() for c in header_line.strip('|').split('|')]
    header_html = "<thead><tr>" + "".join(f"<th>{convert_inline(c)}</th>" for c in header_cells) + "</tr></thead>"

    # Check separator (must contain dashes)
    if not re.match(r'^[\s|:.-]+$', separator_line):
        return "", start

    # Parse body rows
    body_rows = []
    idx = start + 2
    while idx < len(lines) and lines[idx].strip().startswith('|'):
        cells = [c.strip() for c in lines[idx].strip('|').split('|')]
        body_rows.append("<tr>" + "".join(f"<td>{convert_inline(c)}</td>" for c in cells) + "</tr>")
        idx += 1

    body_html = "<tbody>" + "".join(body_rows) + "</tbody>" if body_rows else ""
    return f"<table>{header_html}{body_html}</table>", idx - 1


def markdown_to_html(markdown_text: str) -> str:
    """Convert a full Markdown document to HTML."""
    lines = markdown_text.split('\n')
    html_lines = []
    i = 0
    in_code_block = False
    code_lang = ""
    code_content = []
    in_list = False
    list_type = None  # 'ul' or 'ol'

    def flush_code():
        nonlocal in_code_block, code_lang, code_content
        if code_content:
            lang_attr = f' language="{code_lang}"' if code_lang else ""
            html_lines.append(f'<pre><code{lang_attr}>{escape("\n".join(code_content))}</code></pre>')
            code_content = []
        in_code_block = False
        code_lang = ""

    def flush_list():
        nonlocal in_list, list_type
        if in_list:
            html_lines.append(f"</{list_type}>")
            in_list = False
            list_type = None

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # Code blocks
        if stripped.startswith("```"):
            if in_code_block:
                flush_code()
            else:
                flush_list()
                in_code_block = True
                code_lang = stripped[3:].strip()
                code_content = []
            i += 1
            continue

        if in_code_block:
            code_content.append(line)
            i += 1
            continue

        # Horizontal rule
        if re.match(r'^(-{3,}|_{3,}|\*{3,})$', stripped):
            flush_list()
            html_lines.append("<hr>")
            i += 1
            continue

        # Tables
        if stripped.startswith('|') and i + 1 < len(lines) and lines[i + 1].strip().startswith('|'):
            flush_list()
            table_html, i = convert_table(lines, i)
            html_lines.append(table_html)
            i += 1
            continue

        # Headings
        heading_match = re.match(r'^(#{1,6})\s+(.+)', stripped)
        if heading_match:
            flush_list()
            level = len(heading_match.group(1))
            content = convert_inline(heading_match.group(2).strip())
            html_lines.append(f"<h{level}>{content}</h{level}>")
            i += 1
            continue

        # Lists
        list_match = re.match(r'^(\s*)([*-])\s+(.+)', stripped)
        ordered_match = re.match(r'^(\s*)(\d+)\.\s+(.+)', stripped)

        if list_match or ordered_match:
            if list_match:
                indent, marker, content = list_match.groups()
                current_type = 'ul'
            else:
                indent, marker, content = ordered_match.groups()
                current_type = 'ol'

            if not in_list:
                in_list = True
                list_type = current_type
                html_lines.append(f"<{current_type}>")
            elif list_type != current_type:
                html_lines.append(f"</{list_type}>")
                list_type = current_type
                html_lines.append(f"<{current_type}>")

            html_lines.append(f"<li>{convert_inline(content.strip())}</li>")
            i += 1
            continue

        # Blank line
        if stripped == "":
            flush_list()
            i += 1
            continue

        # Blockquote
        if stripped.startswith(">"):
            flush_list()
            content = convert_inline(stripped[1:].strip())
            html_lines.append(f"<blockquote>{content}</blockquote>")
            i += 1
            continue

        # Regular paragraph
        flush_list()
        para_lines = [stripped]
        i += 1
        while i < len(lines) and lines[i].strip() != "" and not lines[i].strip().startswith("#") and not lines[i].strip().startswith("```") and not lines[i].strip().startswith("|") and not re.match(r'^(\s*)([*-])\s+', lines[i].strip()) and not re.match(r'^(\s*)(\d+)\.\s+', lines[i].strip()):
            para_lines.append(lines[i].strip())
            i += 1
        i -= 1  # back up one since the loop will increment
        para_text = " ".join(para_lines)
        if para_text:
            html_lines.append(f"<p>{convert_inline(para_text)}</p>")

        i += 1

    flush_code()
    flush_list()

    return "\n".join(html_lines)


def build_html_page(body_content: str, title: str) -> str:
    """Wrap converted body content in a full HTML page."""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{title} — IoT Smart Home Company</title>
    <style>
        :root {{
            --primary: #0f172a;
            --accent: #22d3ee;
            --bg: #f8fafc;
            --card: #ffffff;
            --text: #1e293b;
            --text-muted: #64748b;
            --border: #e2e8f0;
        }}
        * {{ box-sizing: border-box; }}
        body {{
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            background: var(--bg);
            color: var(--text);
            line-height: 1.6;
            margin: 0;
            padding: 0;
        }}
        .container {{
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
        }}
        header {{
            background: var(--primary);
            color: white;
            padding: 2rem;
            margin-bottom: 2rem;
            border-radius: 0 0 12px 12px;
        }}
        header h1 {{ margin: 0; font-size: 2rem; }}
        header p {{ margin: 0.5rem 0 0; color: #cbd5e1; }}
        .content {{
            background: var(--card);
            padding: 2rem;
            border: 1px solid var(--border);
            border-radius: 12px;
        }}
        h1, h2, h3, h4, h5, h6 {{ color: var(--primary); }}
        h1 {{ font-size: 2rem; border-bottom: 2px solid var(--border); padding-bottom: 0.5rem; }}
        h2 {{ font-size: 1.5rem; margin-top: 1.5rem; }}
        h3 {{ font-size: 1.25rem; }}
        p {{ margin: 1rem 0; }}
        code {{ background: #f1f5f9; padding: 0.2rem 0.4rem; border-radius: 4px; font-family: monospace; }}
        pre {{ background: #f1f5f9; padding: 1rem; border-radius: 8px; overflow-x: auto; }}
        pre code {{ background: none; padding: 0; }}
        a {{ color: var(--accent); text-decoration: none; }}
        a:hover {{ text-decoration: underline; }}
        table {{ border-collapse: collapse; width: 100%; margin: 1rem 0; }}
        th, td {{ border: 1px solid var(--border); padding: 0.75rem; text-align: left; }}
        th {{ background: #f8fafc; }}
        blockquote {{ border-left: 4px solid var(--accent); margin: 1rem 0; padding-left: 1rem; color: var(--text-muted); }}
        ul, ol {{ margin: 1rem 0; padding-left: 2rem; }}
        li {{ margin: 0.5rem 0; }}
        hr {{ border: none; border-top: 1px solid var(--border); margin: 2rem 0; }}
        .nav {{ margin-bottom: 2rem; }}
        .nav a {{ margin-right: 1.5rem; color: var(--text-muted); font-weight: 500; }}
        .nav a:hover {{ color: var(--accent); }}
        .badge {{
            display: inline-block;
            padding: 0.2rem 0.6rem;
            border-radius: 999px;
            font-size: 0.8rem;
            font-weight: 600;
            text-transform: uppercase;
            margin-right: 0.5rem;
        }}
        .badge-admin {{ background: #fef2f2; color: #991b1b; }}
        .badge-manager {{ background: #fef3c7; color: #92400e; }}
        .badge-user {{ background: #dbeafe; color: #1e40af; }}
        .badge-viewer {{ background: #f1f5f9; color: #475569; }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>IoT Smart Home Company</h1>
            <p>Documentation — {title}</p>
        </header>

        <nav class="nav">
            <a href="index.html">Home</a>
            <a href="API.html">API Reference</a>
            <a href="USER_GUIDE.html">User Guide</a>
            <a href="ADMIN_GUIDE.html">Admin Guide</a>
            <a href="DEVELOPER.html">Developer Guide</a>
        </nav>

        <div class="content">
            {body_content}
        </div>

        <footer style="margin-top: 3rem; padding-top: 1rem; border-top: 1px solid var(--border); color: var(--text-muted); font-size: 0.9rem; text-align: center;">
            &copy; 2026 IoT Smart Home Co. — Offline Documentation
        </footer>
    </div>
</body>
</html>"""


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    md_files = sorted(DOCS_DIR.glob("*.md"))
    print(f"Found {len(md_files)} Markdown file(s) in {DOCS_DIR}")
    print()

    for md_file in md_files:
        print(f"Converting: {md_file.name}")
        markdown_text = md_file.read_text(encoding="utf-8")
        body = markdown_to_html(markdown_text)
        title = md_file.stem.replace("_", " ").title()
        full_html = build_html_page(body, title)

        html_file = OUTPUT_DIR / f"{md_file.stem}.html"
        html_file.write_text(full_html, encoding="utf-8")
        print(f"  -> {html_file}")

    print()
    print("Done! Open the HTML files in docs/html/ folder, or run:")
    print("  python serve_docs.py")
    print("Then visit: http://127.0.0.1:8000")


if __name__ == "__main__":
    main()
