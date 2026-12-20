const fs = require('node:fs');
const source = fs.readFileSync('ReadMe.md', 'utf8');
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (text) => text.replace(/`([^`]+)`/g, '<code>$1</code>');
const output = [];
let code = false;
let list = false;
for (const line of source.split(/\r?\n/)) {
  if (line.startsWith('```')) {
    if (list) { output.push('</ul>'); list = false; }
    output.push(code ? '</code></pre>' : '<pre><code>');
    code = !code;
  } else if (code) {
    output.push(escape(line));
  } else if (line.startsWith('- ')) {
    if (!list) { output.push('<ul>'); list = true; }
    output.push('<li>' + inline(line.slice(2)) + '</li>');
  } else {
    if (list) { output.push('</ul>'); list = false; }
    const heading = line.match(/^(#{1,6}) (.*)$/);
    if (heading) output.push('<h' + heading[1].length + '>' + heading[2] + '</h' + heading[1].length + '>');
    else if (line.trim()) output.push('<p>' + inline(line) + '</p>');
  }
}
if (list) output.push('</ul>');
const html = '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My Notes are Mine</title><style>body{font:17px/1.6 system-ui,sans-serif;color:#17203b;background:#f5f7fb;margin:0}main{max-width:850px;margin:auto;padding:32px 24px;background:white}h1,h2,h3{line-height:1.25;color:#263c82}h2{margin-top:2em}pre{overflow:auto;background:#eef2fa;padding:16px;border-radius:8px}code{font-family:Consolas,monospace}li{margin:.3em 0}</style></head><body><main>' + output.join('\n') + '</main></body></html>\n';
fs.writeFileSync('ReadMe.html', html, 'utf8');
