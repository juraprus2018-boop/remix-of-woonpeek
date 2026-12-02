"""Bounded, manual HTML checks. No Google-indexing claims or database writes.
Run: python3 scripts/seo-html-audit.py http://localhost:8080
Requires requests and beautifulsoup4 in the audit environment.
"""
import concurrent.futures
import json
import sys
import requests
from bs4 import BeautifulSoup

BASE = sys.argv[1].rstrip('/') if len(sys.argv) > 1 else 'http://localhost:8080'
PATHS = ['/', '/huurwoningen', '/koopwoningen', '/huurwoningen/amersfoort',
         '/huurwoningen/leiden/appartement', '/huis-huren', '/blog', '/woningmarkt', '/en', '/de', '/fr',
         '/huurwoningen/geen-bestaande-stad-xyz', '/huurwoningen/leiden/onbekend-filter', '/blog/niet-bestaand-artikel']


def inspect(path):
    response = requests.get(BASE + path, timeout=60)
    soup = BeautifulSoup(response.text, 'html.parser')
    missing = 'geen-bestaande' in path or 'onbekend-filter' in path or 'niet-bestaand-artikel' in path
    errors = []
    if response.status_code != (404 if missing else 200):
        errors.append('unexpected_http_status')
    if len(soup.find_all('title')) != 1:
        errors.append('title_count')
    if len(soup.find_all('h1')) != 1:
        errors.append('h1_count')
    canonicals = [tag.get('href') for tag in soup.select('link[rel=canonical]')]
    if not missing and canonicals != ['https://www.woonaanbod-nl.nl' + ('' if path == '/' else path)]:
        errors.append('canonical')
    if path in ['/', '/huurwoningen', '/koopwoningen', '/huurwoningen/amersfoort', '/huurwoningen/leiden/appartement', '/huis-huren', '/en', '/de', '/fr']:
        if not soup.select('a:has(> article)'):
            errors.append('missing_initial_listing_html')
    if missing and not any('noindex' in (tag.get('content') or '') for tag in soup.select('meta[name=robots]')):
        errors.append('missing_404_noindex')
    for tag in soup.select('script[type="application/ld+json"]'):
        try:
            json.loads(tag.string or tag.get_text())
        except (ValueError, TypeError):
            errors.append('invalid_jsonld')
    return {'path': path, 'status': response.status_code, 'errors': errors}

with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
    results = list(pool.map(inspect, PATHS))
print(json.dumps(results, ensure_ascii=False, indent=2))
sys.exit(1 if any(row['errors'] for row in results) else 0)
