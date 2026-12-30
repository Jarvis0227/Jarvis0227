"""Refresh the public counters and newest posts without touching the rest of README.md."""

import json
import os
import re
import time
from datetime import datetime, timedelta, timezone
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


DOCS = README.parent / "docs"
SNAPSHOT = DOCS / "data.json"
GRAPH = "https://api.github.com/graphql"
MEMBERS = "https://raw.githubusercontent.com/Jarvis0227/federated-chat/main/members.json"
FEED = "https://rainzt.cn/rss.xml"
QUERY = """query {
  user(login:"Jarvis0227") {
    contributionsCollection {
      contributionCalendar { weeks { contributionDays {date contributionCount} } }
    }
  }
}"""


def download(url):
    for attempt in range(3):
        try:
            req = Request(url, headers={"User-Agent": "Jarvis0227/profile-readme"})
            if url == GRAPH:
                req.data = json.dumps({"query": QUERY}).encode()
                req.add_header("Content-Type", "application/json")
            if url.startswith("https://api.github.com/") and (token := os.environ.get("GITHUB_TOKEN")):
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


def theme(data):
    obj = json.loads(data)
    count = obj["stargazers_count"]
    if obj["full_name"] != "Jarvis0227/Aemeath" or type(count) is not int or count < 0:
        raise ValueError("Invalid repository")
    return count


def members(data):
    result = {}
    for site in json.loads(data):
        key = site["githubUsername"]
        link = site["chatUrl"].strip()
        dest = urlsplit(link)
        if not re.fullmatch(r"[a-zA-Z0-9-]{1,39}", key):
            continue
        if dest.scheme != "https" or not dest.hostname or dest.username or "\\" in link:
            continue
        result[key] = dict(id=key, name=site["siteName"].strip()[:40], link=link)
    if "Jarvis0227" not in result:
        raise ValueError("Missing home station")
    return [result.pop("Jarvis0227"), *result.values()]


def articles(data):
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
    newest = sorted(articles.items(), key=lambda pair: pair[1][0], reverse=True)
    return dict(total=len(newest), latest=[
        dict(date=date.date().isoformat(), title=title, url=link)
        for link, (date, title) in newest[:3]
    ])


def activity(data):
    weeks = json.loads(data)["data"]["user"]["contributionsCollection"]["contributionCalendar"]["weeks"]
    days = [row for week in weeks for row in week["contributionDays"]][-30:]
    # GitHub includes anonymized private contributions when the profile owner opts in.
    # Only publish dates and daily totals, never repository or event details.
    if len(days) != 30:
        raise ValueError("Incomplete calendar")
    result = []
    for row in days:
        day = datetime.strptime(row["date"], "%Y-%m-%d").date()
        count = row["contributionCount"]
        if type(count) is not int or count < 0:
            raise ValueError("Invalid contribution count")
        if result and (day - timedelta(days=1)).isoformat() != result[-1]["date"]:
            raise ValueError("Discontinuous calendar")
        result.append(dict(date=day.isoformat(), contributionCount=count))
    return result


def languages(data):
    items = json.loads(data)
    if not items or not all(type(n) is int and n > 0 for n in items.values()):
        raise ValueError("Empty languages")
    return dict(sorted(items.items(), key=lambda kv: -kv[1]))


def count_commits(data):
    items = json.loads(data)
    if not isinstance(items, list):
        raise ValueError("Invalid commits")
    return len(items)


def update_readme(text, data):
    rows = [
        f'<samp>{item["date"][5:].replace("-", ".")}</samp> <a href="{escape(item["url"])}">{escape(item["title"])}</a>'
        for item in data["articles"]["latest"]
    ]
    blocks = {
        "stars": f"`★ {data['stars']:,}`",
        "sites": f"`{len(data['sites'])} 站互联`",
        "posts": "\n<p>\n" + "<br>\n".join(rows) + "\n</p>\n",
    }
    for tag, contents in blocks.items():
        start, end = f"<!-- {tag} -->", f"<!-- /{tag} -->"
        if text.count(start) != 1 or text.count(end) != 1 or text.index(start) > text.index(end):
            raise ValueError(f"Expected one {tag} section in README")
        text = text[:text.index(start) + len(start)] + contents + text[text.index(end):]
    return text


def refresh(previous, fetch=download):
    today = datetime.now(LOCAL).date()
    since = (today - timedelta(days=29)).isoformat()
    sources = {
        "stars": (THEME_API, theme),
        "sites": (MEMBERS, members),
        "articles": (FEED, articles),
        "activity": (GRAPH, activity),
        "languages": (THEME_API + "/languages", languages),
        "commits": (THEME_API + "/commits?per_page=24&since=" + since + "T00:00:00Z", count_commits),
    }
    updated = dict(previous, day=today.isoformat())
    for tag, (url, parse) in sources.items():
        try:
            updated[tag] = parse(fetch(url))
        except (OSError, ValueError, KeyError, AttributeError, TypeError, ElementTree.ParseError) as error:
            if tag not in previous:
                raise
            reason = f"HTTP {error.code}" if isinstance(error, HTTPError) else type(error).__name__
            print(f"::warning::Keeping previous {tag} ({reason})")
    return updated


def cache_icon(member):
    # Never fetch an arbitrary URL supplied by a new member in Actions.
    name = member["id"]
    path = DOCS / "icons" / (name + ".jpg")
    if path.exists() or path.with_suffix(".png").exists() or not re.fullmatch(r"[a-zA-Z0-9-]{1,39}", name):
        return
    try:
        user = json.loads(download("https://api.github.com/users/" + name))
        number = int(user["id"])
        icon = download(f"https://avatars.githubusercontent.com/u/{number}?s=96")
        if len(icon) < 30000 and icon.startswith((b"\xff\xd8\xff", b"\x89PNG")):
            path.with_suffix(".png" if icon.startswith(b"\x89") else ".jpg").write_bytes(icon)
    except (OSError, KeyError, TypeError, ValueError):
        print("::warning::Using an initial for a missing avatar")


def save(data):
    data["icons"] = {site["id"]: ext for site in data["sites"] for ext in ["jpg", "png"]
                     if (DOCS / "icons" / (site["id"] + "." + ext)).is_file()}
    text = update_readme(README.read_text(encoding="utf-8"), data)
    README.write_text(text, encoding="utf-8", newline="\n")
    SNAPSHOT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    data = refresh(json.loads(SNAPSHOT.read_text(encoding="utf-8")))
    for member in data["sites"]:
        cache_icon(member)
    save(data)
