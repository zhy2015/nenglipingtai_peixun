"""Run the course JavaScript assertions in native WebKit or Chromium."""
import argparse
import json
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIMENSIONS = [(1280, 720), (1366, 768), (1440, 900), (1920, 1080),
              (390, 844), (360, 760), (1024, 768)]


def browser(width, height, script, followup=None, delay=None):
    if ENGINE == 'webkit':
        args = [str(WKQA), 'site.html', '-', str(width), str(height), '@qa/' + script]
    else:
        args = ['node', 'qa/chromium.cjs', str(width), str(height), script]
    if followup:
        args.extend([followup, str(delay)])
    rows = [json.loads(line) for line in
            subprocess.check_output(args, cwd=ROOT, text=True).splitlines()]
    for item in rows:
        if isinstance(item, dict) and ('evalError' in item or item.get('errors')):
            raise AssertionError((script, width, height, item))
    return rows[:-1]


def layout(dimensions):
    width, height = dimensions
    data, = browser(width, height, 'all.js')
    errors = [issue for issue in data['bad']
              if width > 430 or issue[1] > width + 2 or issue[3]]
    if errors or data['total'] != 192:
        raise AssertionError((width, height, data['total'], errors))
    (REPORTS / f'check{width}.json').write_text(json.dumps(data, ensure_ascii=False))
    return f'{width}×{height}: {data["total"]} layouts'


def run():
    with ThreadPoolExecutor(max_workers=3) as pool:
        for result in pool.map(layout, DIMENSIONS):
            print(result)

    flow, = browser(1366, 768, 'behavior.js')
    assert len(flow['seen']) == 37 and flow['printed'] == 67
    print(f'{len(flow["seen"])} lecture states, {flow["printed"]} print pages')

    for width, height in [(1366, 768), (390, 844), (360, 760)]:
        # Keep the two suites in fresh pages to stay within WebKit's History API rate limit.
        history, = browser(width, height, 'history.js')
        print(f'{width}×{height}: {history["checks"]} history checks')
        cases, = browser(width, height, 'cases.js')
        assert cases['diagramLinks'] == 7 and cases['casePages'] == 7
        print(f'{width}×{height}: {cases["checks"]} case assertions')

    links, = browser(1366, 768, 'checklinks.js')
    assert not links['err'] and links['count'] == 116, links
    text_bounds, = browser(1280, 720, 'geometry.js')
    assert not text_bounds, text_bounds
    print(f'{links["count"]} index links, all diagram labels fit')

    hits, outputs = browser(1280, 720, 'intro.js', 'return window.out5', 1.2)
    assert hits and sorted(name.rsplit('.',1)[-1] for _, name in outputs) == ['png', 'png', 'svg']
    assert all(size > 0 for size, _ in outputs)
    assert dict((name,size) for size,name in outputs)['AI工作台-能力总览.png'] == (ROOT/'opening-ai-map.png').stat().st_size
    print(f'{hits} diagram checks, PNG and SVG exports produced')

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser', choices=['webkit', 'chromium'],
                        default='webkit' if sys.platform == 'darwin' else 'chromium')
    parser.add_argument('--report-dir', type=Path, default=ROOT / 'qa',
                        help='directory for check<width>.json reports')
    options = parser.parse_args()
    ENGINE = options.browser
    REPORTS = options.report_dir.resolve()
    REPORTS.mkdir(parents=True, exist_ok=True)
    if not (ROOT / 'site.html').is_file():
        parser.error('Missing site.html. Run the course build before QA.')
    if ENGINE == 'webkit' and sys.platform != 'darwin':
        parser.error('Native WebKit requires macOS. Choose --browser chromium on Linux.')
    with tempfile.TemporaryDirectory(prefix='training-qa-') as work:
        WKQA = Path(work) / 'wkqa'
        if ENGINE == 'webkit':
            subprocess.run(['xcrun', 'clang', '-fobjc-arc', '-Wno-deprecated-declarations',
                            '-framework', 'Cocoa', '-framework', 'WebKit',
                            str(ROOT / 'qa' / 'wkqa.m'), '-o', str(WKQA)], check=True)
        print(f'Running course checks with {ENGINE}', flush=True)
        run()
