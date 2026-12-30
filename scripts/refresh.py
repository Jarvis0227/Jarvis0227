"""Refresh the public counters and newest posts without touching the rest of README.md."""

import json
import os
import time
from datetime import timedelta, timezone
from email.utils import parsedate_to_datetime
from html import escape
from pathlib import Path
from urllib.error import HTTPError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree

README = Path(__file__).resolve().parents[1] / "README.md"
LOCAL = timezone(timedelta(hours=8))
THEME_API = "https://api.github.com/repos/Jarvis0227/Aemeath"


def download(url):
    for attempt in range(3):
        try:
            req = Request(url, headers={"User-Agent": "Jarvis0227/profile-readme"})
            if url == THEME_API and (token := os.environ.get("GITHUB_TOKEN")):
                req.add_unredirected_header("Authorization", f"Bearer {token}")
            with urlopen(req, timeout=20) as response:
                result = response.read(8_000_001)
            if len(result) > 8_000_000:
                raise ValueError("Unexpected response size")
            return result
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def stars(data):
    repo = json.loads(data)
    count = repo["stargazers_count"]
    if repo["full_name"] != "Jarvis0227/Aemeath" or type(count) is not int or count < 0:
        raise ValueError("Invalid repository data")
    return f"`★ {count:,}`"


def sites(data):
    members = json.loads(data)
    if not isinstance(members, list) or not members:
        raise ValueError("No registered sites")
    urls = {entry["siteUrl"].rstrip("/") for entry in members}
    if not all(urlsplit(url).hostname for url in urls):
        raise ValueError("Invalid site URL")
    return f"`{len(urls)} 站互联`"


def posts(data):
    articles = {}
    for item in ElementTree.fromstring(data).findall("./channel/item"):
        link = item.findtext("link", "").strip()
        title = " ".join(item.findtext("title", "").split())
        url = urlsplit(link)
        if (url.scheme, url.netloc) != ("https", "rainzt.cn") or not title:
            continue
        if not url.path.startswith("/posts/") or "\\" in link or link in articles:
            continue
        try:
            published = parsedate_to_datetime(item.findtext("pubDate", ""))
            if published.tzinfo is None:
                continue
        except (ValueError, TypeError, OverflowError):
            continue
        articles[link] = published.astimezone(LOCAL), title
    if not articles:
        raise ValueError("No valid articles")
    # Pinned posts can precede newer articles in the feed.
    newest = sorted(articles.items(), key=lambda pair: pair[1][0], reverse=True)[:3]
    rows = [
        f'<samp>{date:%m.%d}</samp> <a href="{escape(link)}">{escape(title)}</a>'
        for link, (date, title) in newest
    ]
    return "\n<p>\n" + "<br>\n".join(rows) + "\n</p>\n"


SOURCES = {
    "stars": (THEME_API, stars),
    "sites": ("https://raw.githubusercontent.com/Jarvis0227/federated-chat/main/members.json", sites),
    "posts": ("https://rainzt.cn/rss.xml", posts),
}


def refresh(text, fetch=download):
    for tag, (url, render) in SOURCES.items():
        start, end = f"<!-- {tag} -->", f"<!-- /{tag} -->"
        if text.count(start) != 1 or text.count(end) != 1 or text.index(start) > text.index(end):
            raise ValueError(f"Expected one {tag} section in README")
        try:
            contents = render(fetch(url))
        except (OSError, ValueError, KeyError, AttributeError, TypeError, ElementTree.ParseError) as error:
            reason = f"HTTP {error.code}" if isinstance(error, HTTPError) else type(error).__name__
            print(f"::warning::Keeping the previous {tag} section ({reason})")
            continue
        text = text[:text.index(start) + len(start)] + contents + text[text.index(end):]
    return text


if __name__ == "__main__":
    current = README.read_text(encoding="utf-8")
    updated = refresh(current)
    if current != updated:
        README.write_text(updated, encoding="utf-8", newline="\n")
