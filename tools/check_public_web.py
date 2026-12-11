"""Compare anonymous public static files against this release; no auth or retries."""
import concurrent.futures
import datetime
import hashlib
import json
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / 'reports'
release = json.loads((REPORTS / 'web-release-inputs.json').read_text())
deployment = json.loads((REPORTS / 'web-deployment.json').read_text())
base = deployment['url'].rstrip('/')


def check(item):
    path, expected = item
    url = base + ('/' if path == 'index.html' else '/' + path)
    try:
        with urllib.request.urlopen(url, timeout=30) as response:
            body = response.read()
            digest = hashlib.sha256(body).hexdigest()
            return dict(path=path, status=response.status, sha256=digest,
                        bytes=len(body), matches_current_source=digest == expected)
    except urllib.error.HTTPError as error:
        return dict(path=path, status=error.code, matches_current_source=False)
    except (OSError, TimeoutError) as error:
        return dict(path=path, status=None, error=type(error).__name__,
                    matches_current_source=False)


with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    checks = list(pool.map(check, release['runtime_sha256'].items()))
passed = all(item.get('status') == 200 and item['matches_current_source'] for item in checks)
report = dict(url=base, build=release['build'],
              site_version=deployment['site_version_number'],
              checked_at_utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),
              native_publication=deployment['status'],
              browser_gpu_validation=False, china_network_validation=False,
              files=checks, anonymous_asset_access=passed)
(REPORTS / 'public-web-check.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(dict(passed=passed, files=len(checks), build=release['build'])))
if not passed:
    raise SystemExit('Public static-file check failed; see reports/public-web-check.json')
