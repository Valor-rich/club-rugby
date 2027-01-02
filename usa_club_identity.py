"""Resolve USA men's club sides independently of annual Rugby Xplorer IDs.

Importers call Registry.resolve before writing a canonical fixture. Publication
runs the same lookup against the submitted WCR IDs before any Elo is replayed.
"""
import json
from pathlib import Path

PATH = "data/usa-club-identities.json"


def normalize(label):
    return " ".join(label.split()).casefold()


class Registry:
    def __init__(self, root):
        self.clubs = json.loads((Path(root) / PATH).read_text(encoding="utf-8"))
        self.parents = {}
        self.aliases = {}
        self.scoped = {}
        self.owners = {}
        self.archives = {}
        for parent, club in self.clubs.items():
            # Historical ARP entrants without a Rugby Xplorer club or geographic union.
            if "archive_competition" in club:
                if (club != {"archive_competition": "american-rugby-premiership", "sides": {parent: []}}
                        or parent in self.owners):
                    raise ValueError(f"Invalid archive club {parent}")
                self.archives[parent] = club["archive_competition"]
                self.owners[parent] = parent
                continue
            rx = str(club["rx_club"])
            if not rx or rx in self.parents or parent not in club["sides"]:
                raise ValueError(f"Invalid or duplicate USA club {parent} / {rx}")
            self.parents[rx] = parent
            for team, labels in club["sides"].items():
                if team in self.owners:
                    raise ValueError(f"Two USA parents for {team}")
                self.owners[team] = parent
                for label in labels:
                    key = (rx, normalize(label))
                    if key in self.aliases and self.aliases[key] != team:
                        raise ValueError(f"Ambiguous USA alias {key}")
                    self.aliases[key] = team
            for label, season, group, team in club.get("scoped", []):
                key = (rx, normalize(label), season, normalize(group))
                if key in self.scoped or key[:2] in self.aliases or team not in club["sides"]:
                    raise ValueError(f"Invalid USA squad exception {key}")
                self.scoped[key] = team

    def resolve(self, rx_club, label, season="", group=""):
        """Never infer XV order from a division, annual team key or missing sibling."""
        key = (str(rx_club), normalize(label))
        if key in self.aliases:
            return self.aliases[key]
        scope = (*key, str(season), normalize(group))
        if scope not in self.scoped:
            raise ValueError(f"Review USA club/squad alias {scope} in {PATH}")
        return self.scoped[scope]

    def validate(self, rows, teams, competitions, members):
        usa = {cid for cid, c in competitions.items() if c.get("country") == "USA"
               and c.get("rugby_category") == "club" and c.get("status") != "historical"}
        for team, parent in self.owners.items():
            t = teams[team]
            if team in self.archives:
                if (t["status"] != "historical" or t["country"] != "USA" or t["rugby_category"] != "club"
                        or t["parent_team_id"] != team or t["team_role"] != "flagship"):
                    raise ValueError(f"Invalid historical ARP metadata for {team}")
                continue
            union_id = self.clubs[parent]["union"]
            union = competitions[union_id]
            role = "flagship" if team == parent else "additional"
            if (union_id not in usa or union.get("governing_body") != "USA Club Rugby"
                    or union_id.endswith("-super-regional") or union_id.endswith("-nationals")
                    or " / " in union["union"] or not union["union"]
                    or t["geographic_union"] != union["union"] or t["parent_team_id"] != parent
                    or t["team_role"] != role or t["country"] != "USA" or t["rugby_category"] != "club"):
                raise ValueError(f"Check USA home union, parent and XV role for {team} in {PATH}")
        entries = set()
        for m in members:
            if m["competition_id"] in usa:
                if m["team_id"] not in self.owners:
                    raise ValueError(f"Unregistered USA squad {m['team_id']} in {PATH}")
                if self.archives.get(m["team_id"], m["competition_id"]) != m["competition_id"]:
                    raise ValueError(f"Archive club outside its competition: {m}")
                entries.add((m["competition_id"], str(m["season"]), m["team_id"]))
        seen, source_ids = {}, set()
        for m in rows:
            cid = m["competition_id"]
            if cid not in usa:
                continue
            mid = m["match_id"]
            sid = m.get("source_match_id")
            if sid:
                if sid in source_ids:
                    raise ValueError(f"Duplicate USA source fixture {sid} at {mid}")
                source_ids.add(sid)
            for side in ("home", "away"):
                team = m[side + "_team_id"]
                rx = m.get(side + "_club_source_id")
                label = m.get(side + "_team_source")
                if self.archives.get(team, cid) != cid:
                    raise ValueError(f"{mid}: archive club outside its competition")
                if team not in self.owners:
                    # Preserve explicitly unrated, non-Rugby-Xplorer cross-category
                    # friendlies against known collegiate opponents. Never register
                    # the collegiate side as a USA club or bypass rated validation.
                    other = m[("away" if side == "home" else "home") + "_team_id"]
                    opponent = teams.get(team, {})
                    if (m.get("rating_eligible") is False
                            and m.get("match_type") == "CROSS_CATEGORY_FRIENDLY"
                            and m.get("stage") == "friendly"
                            and m.get("rugby_category") == "club"
                            and opponent.get("rugby_category") == "collegiate"
                            and opponent.get("country") == "USA"
                            and other in self.owners
                            and not (rx or label or sid or m.get(side + "_team_source_id"))):
                        continue
                    raise ValueError(f"{mid}: unregistered USA squad {team}")
                if label and not rx and not m.get(side + "_team_source_id"):
                    # Supplemental scorecards sometimes carry just a team label.
                    clubs = {owner for owner, name in self.aliases if name == normalize(label)}
                    clubs.update(owner for owner, name, _, _ in self.scoped if name == normalize(label))
                    if len(clubs) == 1:
                        rx = clubs.pop()
                if rx or label or sid or m.get(side + "_team_source_id"):
                    if not rx or not label:
                        raise ValueError(f"{mid}: incomplete Rugby Xplorer identity on {side}")
                    expected = self.resolve(rx, label, m.get("source_season") or m["season"],
                                            m.get("source_group") or "")
                    if team != expected:
                        raise ValueError(f"{mid}: {label} belongs to {expected}, got {team}")
                key = (cid, str(m["season"]), team)
                if m["rating_eligible"] and key not in entries:
                    raise ValueError(f"{mid}: missing USA season membership {key}")
            if m["rating_eligible"]:
                # Use sides, not just parent clubs. Both X firsts and reserves can
                # legitimately record the same score against Y on the same day.
                pair = tuple(sorted((m[s + "_team_id"], m[s + "_score"]) for s in ("home", "away")))
                key = (cid, m["date_utc"], pair)
                if key in seen:
                    raise ValueError(f"Duplicate rated USA result {mid} and {seen[key]}")
                seen[key] = mid
