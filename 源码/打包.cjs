// Build with: node --expose-internals 源码/打包.cjs
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { gzipSync, gunzipSync } = require('node:zlib');
const { Script } = require('node:vm');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');

function compact(source) {
  const tokens = [...acorn.tokenizer(source, { ecmaVersion: 'latest' })];
  let output = '', previous = '', end = 0;
  for (const token of tokens) {
    const raw = source.slice(token.start, token.end);
    const gap = source.slice(end, token.start);
    const keepBreak = gap.includes('\n') && ![';','{','(','[',',',':'].includes(previous) && ![';',')',']',',','}'].includes(raw);
    if (keepBreak) {
      // Keep statement boundaries used by automatic semicolon insertion.
      output += '\n';
    } else if (gap.length && (
      /[\w$\u0080-\uffff]$/.test(previous) && /^[\w$\u0080-\uffff]/.test(raw) ||
      /[+-]$/.test(previous) && /^[+-]/.test(raw) ||
      previous.endsWith('/') && /^[/*]/.test(raw) ||
      /\d$/.test(previous) && raw.startsWith('.')
    )) {
      output += ' ';
    }
    output += raw;
    previous = raw;
    end = token.end;
  }

  const resultTokens = [...acorn.tokenizer(output, { ecmaVersion: 'latest' })];
  if (resultTokens.length !== tokens.length || tokens.some((token, i) =>
    source.slice(token.start, token.end) !== output.slice(resultTokens[i].start, resultTokens[i].end)
  )) throw new Error('Compaction changed JavaScript tokens');
  const ast = value => JSON.stringify(acorn.parse(value, { ecmaVersion: 'latest' }), (key, item) => key==='start'||key==='end'||key==='raw'?undefined:item);
  if (ast(source) !== ast(output)) throw new Error('Compaction changed JavaScript syntax tree');
  new Script(output);
  return output;
}

const alphabet = Array.from({ length: 94 }, (_, i) => String.fromCharCode(i + 33))
  .filter(c => !'"\'<>\\&`'.includes(c)).slice(0, 85).join('');

function encode85(bytes) {
  let output = '';
  for (let i = 0; i < bytes.length; i += 4) {
    let value = 0;
    for (let j = 0; j < 4; j++) value = value * 256 + (bytes[i + j] || 0);
    let group = '';
    for (let j = 0; j < 5; j++) {
      group = alphabet[value % 85] + group;
      value = Math.floor(value / 85);
    }
    output += group;
  }
  return output;
}

// Tiny offline DEFLATE decoder for browsers without DecompressionStream.
// The archive is generated here with gzip's standard 10-byte header.
function inflateGzip(data) {
  const size = new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(data.length - 4, true);
  const output = new Uint8Array(size);
  let bit = 80, cursor = 0;
  function read(count) {
    let value = 0;
    for (let i = 0; i < count; i++, bit++) value |= ((data[bit >> 3] >> (bit & 7)) & 1) << i;
    return value;
  }
  function huffman(lengths) {
    const counts = new Uint16Array(16), next = new Uint16Array(16);
    const table = Array.from({length: 16}, () => new Map());
    for (const length of lengths) if (length) counts[length]++;
    for (let i = 1; i <= 15; i++) next[i] = (next[i - 1] + counts[i - 1]) << 1;
    lengths.forEach((length, symbol) => { if (length) table[length].set(next[length]++, symbol); });
    return () => {
      let code = 0;
      for (let length = 1; length <= 15; length++) {
        code = (code << 1) | read(1);
        if (table[length].has(code)) return table[length].get(code);
      }
      throw new Error('Invalid Huffman code');
    };
  }
  const lengthBase = [3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258];
  const lengthExtra = [0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0];
  const distanceBase = [1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  const distanceExtra = [0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
  let final;
  do {
    final = read(1);
    const type = read(2);
    if (type === 0) {
      bit = (bit + 7) & ~7;
      const count = read(16);
      read(16);
      for (let i = 0; i < count; i++) output[cursor++] = read(8);
      continue;
    }
    let lit, dist;
    if (type === 1) {
      lit = huffman(Array.from({length: 288}, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8));
      dist = huffman(Array(32).fill(5));
    } else if (type === 2) {
      const nl = read(5) + 257, nd = read(5) + 1, nc = read(4) + 4;
      const order = [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
      const codes = new Array(19).fill(0), lengths = [];
      for (let i = 0; i < nc; i++) codes[order[i]] = read(3);
      const code = huffman(codes);
      while (lengths.length < nl + nd) {
        const symbol = code();
        if (symbol < 16) lengths.push(symbol);
        else {
          const count = symbol === 16 ? read(2) + 3 : symbol === 17 ? read(3) + 3 : read(7) + 11;
          const value = symbol === 16 ? lengths[lengths.length - 1] : 0;
          for (let i = 0; i < count; i++) lengths.push(value);
        }
      }
      lit = huffman(lengths.slice(0, nl));
      dist = huffman(lengths.slice(nl));
    } else throw new Error('Invalid DEFLATE block');

    while (true) {
      const symbol = lit();
      if (symbol < 256) output[cursor++] = symbol;
      else if (symbol === 256) break;
      else {
        const index = symbol - 257;
        const count = lengthBase[index] + read(lengthExtra[index]);
        const slot = dist();
        const offset = distanceBase[slot] + read(distanceExtra[slot]);
        for (let i = 0; i < count; i++, cursor++) output[cursor] = output[cursor - offset];
      }
    }
  } while (!final);
  if (cursor !== size) throw new Error('Incomplete gzip stream');
  return output;
}

async function loadGame(alphabet, size) {
  const encoded = document.getElementById('packed').textContent;
  const bytes = new Uint8Array(size);
  const digits = new Map(Array.from(alphabet, (char, index) => [char, index]));
  for (let i = 0, offset = 0; i < encoded.length; i += 5, offset += 4) {
    let value = 0;
    for (let j = 0; j < 5; j++) value = value * 85 + digits.get(encoded[i + j]);
    for (let j = 0; j < 4 && offset + j < size; j++) bytes[offset + j] = value >>> (24 - j * 8);
  }
  let source;
  if (typeof DecompressionStream === 'function') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      source = new Uint8Array(await new Response(stream).arrayBuffer());
    } catch (_) {}
  }
  if (!source) source = inflateGzip(bytes);
  const script = document.createElement('script');
  script.textContent = new TextDecoder().decode(source);
  document.body.appendChild(script);
  document.getElementById('packed').remove();
}

function writeSecurityHeaders(root, home, game, gameScripts) {
  const cspHash = text => `'sha256-${createHash('sha256').update(text).digest('base64')}'`;
  const inlineStyles = [home, game].flatMap(html =>
    Array.from(html.matchAll(/<style>([\s\S]*?)<\/style>/g), match => match[1])
  );
  const homeScripts = Array.from(home.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
  const scriptHashes = [...new Set([...homeScripts, ...gameScripts].map(cspHash))];
  const styleHashes = [...new Set(inlineStyles.map(cspHash))];
  const policy = [
    "default-src 'none'",
    `script-src ${scriptHashes.join(' ')}`,
    `style-src ${styleHashes.join(' ')}`,
    "img-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'"
  ].join('; ');
  fs.writeFileSync(path.join(root, '_headers'), [
    '# Generated by node --expose-internals 源码/打包.cjs',
    '/*',
    `  Content-Security-Policy: ${policy}`,
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    ''
  ].join('\n'));
}

const root = path.join(__dirname, '..');
const sourcePath = path.join(__dirname, '月下灯舟.html');
const outputPath = path.join(root, '月下灯舟.html');
const html = fs.readFileSync(sourcePath, 'utf8').replace(/\r\n?/g, '\n');
const match = html.match(/<script>([\s\S]*?)<\/script>/);
if (!match) throw new Error('Cannot find game script');
const code = Buffer.from(compact(match[1]));
const gzip = gzipSync(code, { level: 9 });
if (!gunzipSync(gzip).equals(code) || !Buffer.from(inflateGzip(gzip)).equals(code)) throw new Error('Archive verification failed');
const payload = encode85(gzip);
const loader = compact(inflateGzip.toString() + '\n' + loadGame.toString() + `\nloadGame(${JSON.stringify(alphabet)},${gzip.length}).catch(error => {console.error(error);document.body.textContent='月下灯舟加载失败';});`);
const result = html.slice(0, match.index) + '<script id="packed" type="application/octet-stream">' + payload + '</script>\n<script>' + loader + '</script>' + html.slice(match.index + match[0].length);
fs.writeFileSync(outputPath, result);
const webEntry=path.join(root,'game.html');
if(fs.existsSync(webEntry))fs.writeFileSync(webEntry,result);
const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n?/g, '\n');
writeSecurityHeaders(root, home, html, [match[1], loader, code.toString('utf8')]);
console.log(`Game: ${code.length} bytes of compact JavaScript; ${gzip.length} bytes compressed; ${Buffer.byteLength(result)} bytes standalone HTML.`);
