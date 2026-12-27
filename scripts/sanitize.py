"""Rebuild a strict subset of editorial HTML, never pass raw tags/attributes."""
from html import escape
from html.parser import HTMLParser
from urllib.parse import urlsplit
import sys

TAGS = set('div section article h1 h2 h3 h4 h5 h6 p pre code kbd span strong b em i u s small mark br hr ul ol li blockquote a img figure figcaption dl dt dd table caption thead tbody tfoot tr th td'.split())
VOID = {'img', 'br', 'hr'}
DROP = {'script', 'style', 'iframe', 'svg', 'math', 'object', 'form', 'template', 'textarea', 'noscript'}

class Clean(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.hidden = [], []

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        self.handle_endtag(tag)

    def handle_starttag(self, tag, attrs):
        if tag in DROP:
            self.hidden.append(tag)
        if self.hidden or tag not in TAGS:
            return
        safe = {}
        for key, value in attrs:
            if not value or any(ord(c) < 32 for c in value) or '\\' in value:
                continue
            if key in {'id', 'title'} or (tag == 'img' and key == 'alt'):
                safe[key] = value
            if tag == 'img' and key == 'src' and value.startswith('/api/media/file/') and not any(c in value for c in '?#'):
                safe[key] = value
            if tag == 'a' and key == 'href':
                try:
                    u = urlsplit(value.strip())
                    if u.scheme == 'https' and u.netloc == 'wpsafemode.com':
                        safe[key] = (u.path or '/') + ('?' + u.query if u.query else '') + ('#' + u.fragment if u.fragment else '')
                    elif (u.scheme in {'https', 'mailto'} or (not u.scheme and not u.netloc and not value.strip().startswith('//'))):
                        safe[key] = value.strip()
                except ValueError:
                    pass
        if tag == 'img' and 'src' not in safe:
            return
        self.out.append('<' + tag + ''.join(f' {k}="{escape(v, quote=True)}"' for k,v in safe.items()) + '>')

    def handle_endtag(self, tag):
        if self.hidden:
            if tag == self.hidden[-1]:
                self.hidden.pop()
        elif tag in TAGS - VOID:
            self.out.append(f'</{tag}>')

    def handle_data(self, data):
        if not self.hidden:
            self.out.append(escape(data))

if __name__ == '__main__':
    cleaner = Clean()
    cleaner.feed(sys.stdin.read())
    cleaner.close()
    sys.stdout.write(''.join(cleaner.out))
