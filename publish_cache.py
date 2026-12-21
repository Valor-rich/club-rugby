"""Fingerprint canonical inputs and validated outputs; never trust timestamps."""
import argparse
import hashlib
import json
from pathlib import Path

INPUTS = ('usa_club_identity.py', 'data/usa-club-identities.json',
          'data/match-context.json', 'data/match-order.json', 'teams_meta.csv',
          'competitions_meta.csv', 'team_competitions.csv', 'league_strengths.csv',
          'rugby_rankings.py', 'nz_divisions.py', 'wcr_store.py', 'wcr_season_store.py',
          'publish_wcr.py', 'publish_cache.py', '.github/workflows/publish-wcr.yml')
OUTPUTS = ('data/matches.json', 'data/summary.json', 'data/ranking-history.json',
           'data/browser-matches/club.json', 'data/browser-matches/collegiate.json',
           'data/browser-matches/club-collegiate.json', 'data/browser-matches/professional.json',
           'global_rankings.csv', 'league_team_ratings.csv')
STAMP = 'data/publish-cache.json'


def fingerprint(root):
    root = Path(root)
    seasons = sorted((root / 'data/matches').glob('*/*.json'))
    if not seasons:
        raise ValueError('No canonical season files')
    def hashes(paths):
        return {p.relative_to(root).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
    return {'version': 1, 'inputs': hashes([root / p for p in INPUTS] + seasons),
            'outputs': hashes([root / p for p in OUTPUTS])}


def needs_rebuild(root):
    try:
        return json.loads((Path(root) / STAMP).read_text()) != fingerprint(root)
    except (OSError, ValueError):
        return True


def record(root):
    root = Path(root)
    path = root / STAMP
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(fingerprint(root), sort_keys=True, separators=(',', ':')) + '\n')
    temp.replace(path)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=('check', 'record'))
    args = parser.parse_args()
    root = Path(__file__).resolve().parent
    if args.command == 'check':
        print('true' if needs_rebuild(root) else 'false')
    else:
        record(root)
