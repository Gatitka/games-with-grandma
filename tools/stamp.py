#!/usr/bin/env python3
"""Ставит метки версий на CSS и JS в index.html и parent.html.

Телефоны (особенно Chrome на Android) держат старые файлы в кеше, и после
обновления сайта показывают смесь старого и нового. Скрипт считает хеш
содержимого каждого файла и дописывает его как ?v=<хеш>: изменился файл —
изменился адрес, и браузер обязан скачать новую версию. Для JS-модулей,
которые импортируют друг друга, адреса подменяются через <script type="importmap">.

Запускать после любых правок в css/ или js/:  python3 tools/stamp.py
"""
import hashlib, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = ['index.html', 'parent.html']


def ver(path):
    return hashlib.sha1((ROOT / path).read_bytes()).hexdigest()[:10]


def main():
    js = sorted(p.relative_to(ROOT).as_posix() for p in (ROOT / 'js').rglob('*.js'))
    imap = {'imports': {f'./{p}': f'./{p}?v={ver(p)}' for p in js}}
    block = ('<script type="importmap">\n' + json.dumps(imap, indent=2, ensure_ascii=False)
             + '\n</script>')
    for page in PAGES:
        f = ROOT / page
        s = f.read_text(encoding='utf-8')
        # css/... и js/... в link/script получают свежую метку
        s = re.sub(r'(href|src)="((?:css|js)/[^"?]+)(\?v=[0-9a-f]+)?"',
                   lambda m: f'{m[1]}="{m[2]}?v={ver(m[2])}"', s)
        s = re.sub(r'<script type="importmap">.*?</script>', lambda m: block, s, flags=re.S)
        if '<script type="importmap">' not in s:
            s = s.replace('</head>', block + '\n</head>', 1)
        f.write_text(s, encoding='utf-8')
        print('stamped', page)


if __name__ == '__main__':
    main()
