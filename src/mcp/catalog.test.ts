import { describe, expect, it, vi } from 'vitest';
import { mcpCatalog } from './catalog';
import { createToolHandlers } from './server';

// As in the local MCP server: tools that load data (fonts, the MAC vendor
// database) use their bundled copy instead of fetching it.
vi.stubEnv('SSR', true);

const handlers = createToolHandlers({ tools: mcpCatalog });

interface CallResult { content: { text: string }[]; isError?: boolean }

async function callRunTool(name: string, args: Record<string, unknown>): Promise<CallResult> {
  return handlers.callTool({ name: 'run_tool', arguments: { name, arguments: args } })!;
}

async function run(name: string, args: Record<string, unknown>) {
  const { content, isError } = await callRunTool(name, args);
  return { text: content[0].text, isError: isError === true };
}

async function ok(name: string, args: Record<string, unknown>) {
  const { text, isError } = await run(name, args);
  expect(isError, text).toBe(false);
  return text;
}

// One real call per exposed tool: [tool, arguments, expected text or a check on it].
const calls: [string, Record<string, unknown>, string | ((text: string) => void | Promise<void>)][] = [
  ['base64_encode', { text: 'héllo wörld' }, 'aMOpbGxvIHfDtnJsZA=='],
  ['base64_encode', { text: '<<<????????>>>', urlSafe: true }, 'PDw8Pz8_Pz8_Pz8-Pj4'],
  ['base64_decode', { base64: 'aMOpbGxvIHfDtnJsZA==' }, 'héllo wörld'],
  ['base64_decode', { base64: 'PDw8Pz8_Pz8_Pz8-Pj4', urlSafe: true }, '<<<????????>>>'],
  ['convert_case', { text: 'hello big world', to: 'camel' }, 'helloBigWorld'],
  ['convert_case', { text: 'helloBigWorld', to: 'constant' }, 'HELLO_BIG_WORLD'],
  ['compute_hmac', { message: 'what do ya want for nothing?', secret: 'Jefe' }, '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843'],
  ['compute_hmac', { message: 'what do ya want for nothing?', secret: 'Jefe', algorithm: 'MD5', encoding: 'base64' }, 'dQx4PmqwtQPqqG4xCl23OA=='],
  ['hash_text', { text: 'abc' }, 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
  ['hash_text', { text: 'abc', algorithm: 'MD5', encoding: 'base64' }, 'kAFQmDzST7DWlj99KOF/cg=='],
  ['hash_text', { text: 'abc', algorithm: 'RIPEMD160' }, '8eb208f7e05d987a9b044a8e98c6b087f15a0bfc'],
  ['text_statistics', { text: 'h\u00E9llo w\u00F6rld\nsecond line \u{1F600}' }, text => expect(JSON.parse(text)).toEqual({ characters: 26, words: 5, lines: 2, bytes: 30 })],
  ['convert_date_time', { value: ' 2023-04-12T23:10:24+02:00 ' }, text => expect(JSON.parse(text)).toMatchObject({
    from: 'iso8601',
    formats: { unixTimestamp: '1681333824', timestamp: '1681333824000', utc: 'Wed, 12 Apr 2023 21:10:24 GMT', mongoObjectId: '64371e400000000000000000', excel: '45028.88222222222' },
  })],
  ['convert_date_time', { value: '1681333824000' }, text => expect(JSON.parse(text)).toMatchObject({ from: 'timestamp', formats: { rfc7231: 'Wed, 12 Apr 2023 21:10:24 GMT' } })],
  ['convert_date_time', { value: '1681333824', from: 'unixTimestamp' }, text => expect(JSON.parse(text).formats.timestamp).toBe('1681333824000')],
  ['convert_color', { color: '#1ea54c' }, text => expect(JSON.parse(text)).toEqual({
    hex: '#1ea54c',
    rgb: 'rgb(30, 165, 76)',
    hsl: 'hsl(140, 69%, 38%)',
    hwb: 'hwb(140 12% 35%)',
    lch: 'lch(59.62% 61.82 145.05)',
    cmyk: 'device-cmyk(82% 0% 54% 35%)',
    name: 'seagreen',
  })],
  ['convert_color', { color: 'rebeccapurple' }, text => expect(JSON.parse(text).hex).toBe('#663399')],
  ['validate_iban', { iban: 'FR76 3000 6000 0112 3456 7890 189' }, text => expect(JSON.parse(text)).toEqual({
    iban: 'FR7630006000011234567890189',
    isValid: true,
    errors: [],
    isQrIban: false,
    countryCode: 'FR',
    bban: '30006000011234567890189',
    friendlyFormat: 'FR76 3000 6000 0112 3456 7890 189',
  })],
  ['validate_iban', { iban: 'DE89370400440532013001' }, text => expect(JSON.parse(text)).toMatchObject({ isValid: false, errors: ['Wrong IBAN checksum'] })],
  ['parse_phone_number', { phoneNumber: '+33 6 12 34 56 78' }, text => expect(JSON.parse(text)).toEqual({
    countryCode: 'FR',
    country: 'France',
    countryCallingCode: '33',
    isValid: true,
    isPossible: true,
    type: 'Mobile',
    international: '+33 6 12 34 56 78',
    national: '06 12 34 56 78',
    e164: '+33612345678',
    rfc3966: 'tel:+33612345678',
  })],
  ['parse_phone_number', { phoneNumber: '020 7946 0958', defaultCountry: 'GB' }, text => expect(JSON.parse(text)).toMatchObject({ e164: '+442079460958', type: 'Fixed line' })],
  ['obfuscate_string', { text: 'sk-live 1234567890abcdef' }, 'sk-l*** ************cdef'],
  ['obfuscate_string', { text: 'a secret', keepFirst: 0, keepLast: 0, keepSpaces: false }, '********'],
  ['generate_svg_placeholder', {}, (text) => {
    expect(text).toContain('viewBox="0 0 600 350" width="600" height="350"');
    expect(text).toContain('fill="#333333">600x350</text>');
  }],
  ['generate_svg_placeholder', { width: 10, height: 20, text: 'hi', exactSize: false, asDataUrl: true }, (text) => {
    expect(text).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(atob(text.split(',')[1])).toContain('viewBox="0 0 10 20">');
  }],
  ['diff_json', { left: '{ name: "a", tags: ["x", "y"] }', right: '{"tags": ["x"], "name": "b"}' }, text => expect(JSON.parse(text)).toEqual([
    { path: '$.name', status: 'updated', oldValue: 'a', value: 'b' },
    { path: '$.tags[1]', status: 'removed', oldValue: 'y' },
  ])],
  ['diff_json', { left: '[1, 2]', right: '[1, 2]' }, '[]'],
  ['format_xml', { xml: '<?xml version="1.0"?><!DOCTYPE a><!-- c > d --><a x="1>2" y=\'3\'><b/><![CDATA[<c>]]></a>' }, (text) => {
    expect(text).toMatch(/<a x="1&gt;2|<a x="1>2"/);
    expect(text).toContain('<![CDATA[<c>]]>');
  }],
  ['generate_meta_tags', { tags: '{"title": "A \\"quoted\\" page", "type": "website", "image": ["a.png", "b.png"], "twitter:card": "summary"}' }, (text) => {
    expect(text).toContain('<meta property="og:title" content="A &quot;quoted&quot; page" />');
    expect(text).toContain('<meta property="og:image" content="b.png" />');
    expect(text).toContain('<meta name="twitter:card" content="summary" />');
    expect(text).toContain('<meta name="twitter:title" content="A &quot;quoted&quot; page" />');
  }],
  ['escape_html', { text: '<a href="x">&</a>' }, '&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;'],
  ['unescape_html', { text: '&lt;b&gt; &amp;amp; &nbsp;' }, '<b> &amp; &nbsp;'],
  ['ipv4_subnet_info', { cidr: '192.168.1.17/24' }, text => expect(JSON.parse(text)).toEqual({
    network: '192.168.1.0',
    prefixLength: 24,
    netmask: '255.255.255.0',
    netmaskBinary: '11111111.11111111.11111111.00000000',
    wildcardMask: '0.0.0.255',
    size: 256,
    firstAddress: '192.168.1.1',
    lastAddress: '192.168.1.254',
    broadcastAddress: '192.168.1.255',
    ipClass: 'C',
  })],
  ['minify_json', { json: '{ "a": [1, 2],\n "b": null }' }, '{"a":[1,2],"b":null}'],
  ['format_json', { json: '{b: 1, a: [1, 2], // c\n}' }, '{\n  "b": 1,\n  "a": [\n    1,\n    2\n  ]\n}'],
  ['format_json', { json: '{"b":1,"a":{"d":1,"c":2}}', indent: 0, sortKeys: true }, '{"a":{"c":2,"d":1},"b":1}'],
  ['format_yaml', { yaml: 'b:   1\na:\n      - x\n      - y\n' }, 'b: 1\na:\n  - x\n  - y\n'],
  ['format_yaml', { yaml: 'b: 1\na: 2\n', sortKeys: true, indent: 4 }, 'a: 2\nb: 1\n'],
  ['calculate_eta', { amount: 186, rateAmount: 3, timeSpan: 5, unit: 'minutes', startedAt: '2026-01-01T10:00:00.000Z' }, text => expect(JSON.parse(text)).toEqual({ duration: '5 hours 10 minutes', durationMs: 18_600_000, endsAt: '2026-01-01T15:10:00.000Z' })],
  ['sort_json_keys', { json: '{"b":1,"a":{"d":1,"c":2}}', indent: 0 }, '{"a":{"c":2,"d":1},"b":1}'],
  ['sort_json_keys', { json: '{"a":1,"b":2}', order: 'desc', indent: 0 }, '{"b":2,"a":1}'],
  ['json_to_yaml', { json: '{"a":{"b":[1,"two"]}}' }, 'a:\n  b:\n    - 1\n    - two\n'],
  ['yaml_to_json', { yaml: 'a:\n  b:\n    - 1\n    - two\n' }, text => expect(JSON.parse(text)).toEqual({ a: { b: [1, 'two'] } })],
  ['decode_jwt', { jwt: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c' }, (text) => {
    const { header, payload } = JSON.parse(text);
    expect(header.find((claim: any) => claim.claim === 'alg')).toMatchObject({ value: 'HS256', friendlyValue: 'HMAC using SHA-256' });
    expect(payload.find((claim: any) => claim.claim === 'name').value).toBe('John Doe');
  }],
  ['number_to_words', { number: '-1250.5' }, text => expect(text).toMatch(/^minus one thousand two hundred fifty point five$/i)],
  ['number_to_words', { number: '-1280.5', language: 'fr' }, 'moins mille deux cent quatre-vingts virgule cinq'],
  ['number_to_words', { number: '21000', language: 'zh' }, '两万一千'],
  ['number_to_roman', { number: 1994 }, 'MCMXCIV'],
  ['roman_to_number', { roman: 'MCMXCIV' }, '1994'],
  ['slugify', { text: 'Déjà Vu! Again' }, 'deja-vu-again'],
  ['slugify', { text: 'Hello World', separator: '_', lowercase: false }, 'Hello_World'],
  ['text_to_nato', { text: 'ab1' }, 'Alpha Bravo 1'],
  ['generate_token', { length: 40, symbols: false }, text => expect(text).toMatch(/^[A-Z0-9]{40}$/i)],
  ['generate_token', { length: 12, uppercase: false, lowercase: false }, text => expect(text).toMatch(/^\d{12}$/)],
  ['url_encode', { text: 'a b&c=d/é' }, 'a%20b%26c%3Dd%2F%C3%A9'],
  ['url_decode', { text: 'a%20b%26c%3Dd%2F%C3%A9' }, 'a b&c=d/é'],
  ['parse_url', { url: 'https://me:pw@example.com:8443/a/b?x=1&y=two#top' }, text => expect(JSON.parse(text)).toEqual({
    protocol: 'https:',
    username: 'me',
    password: 'pw',
    hostname: 'example.com',
    port: '8443',
    path: '/a/b',
    search: '?x=1&y=two',
    searchParams: [{ key: 'x', value: '1' }, { key: 'y', value: 'two' }],
    hash: '#top',
  })],
  ['search_emoji', { query: 'party popper', limit: 1 }, text => expect(JSON.parse(text)).toEqual([{ emoji: '🎉', name: 'party popper', group: 'Activities', codePoints: '0x1f389', unicode: '\\ud83c\\udf89' }])],
  ['search_emoji', { query: 'thumbs up' }, text => expect(JSON.parse(text).map((e: { emoji: string }) => e.emoji)).toContain('👍')],
  ['search_emoji', { query: 'zzqxjvk' }, text => expect(JSON.parse(text)).toEqual([])],
  ['wifi_qr_payload', { ssid: 'Café;Net', password: 'p:ss"word' }, 'WIFI:S:Café\\;Net;T:WPA;P:p\\:ss\\"word;;'],
  ['wifi_qr_payload', { ssid: 'Guest', encryption: 'nopass' }, 'WIFI:S:Guest;;'],
  ['wifi_qr_payload', { ssid: 'Hidden', password: 'secret', encryption: 'WEP', hidden: true }, 'WIFI:S:Hidden;T:WEP;P:secret;H:true;'],
  ['wifi_qr_payload', { ssid: 'Corp', password: 'pw', encryption: 'WPA2-EAP', eapMethod: 'PEAP', eapPhase2Method: 'MSCHAPV2', eapIdentity: 'alice' }, 'WIFI:S:Corp;T:WPA2-EAP;P:pw;E:PEAP;PH2:MSCHAPV2;I:alice;;'],
  ['encrypt_text', { text: 'héllo wörld', secret: 'pässword' }, async text => expect(await ok('decrypt_text', { text, secret: 'pässword' })).toBe('héllo wörld')],
  ['encrypt_text', { text: 'chacha', secret: 'pw', algorithm: 'ChaCha20-Poly1305' }, async (text) => {
    expect(atob(text).charCodeAt(1)).toBe(1);
    expect(await ok('decrypt_text', { text, secret: 'pw' })).toBe('chacha');
  }],
  ['decrypt_text', { text: '', secret: 'pw' }, ''],
  ['lookup_mac_vendor', { address: '20:37:06:12:34:56' }, text => expect(JSON.parse(text)).toEqual({ prefix: '20:37:06', vendor: 'Cisco Systems, Inc', address: '80 West Tasman Drive, San Jose CA 94568, United States' })],
  ['lookup_mac_vendor', { address: '2037.0612.3456' }, text => expect(JSON.parse(text).vendor).toBe('Cisco Systems, Inc')],
  ['lookup_mac_vendor', { address: 'ff-ff-ff-00-00-00' }, text => expect(JSON.parse(text)).toEqual({ prefix: 'FF:FF:FF', vendor: null, address: null })],
  ['draw_ascii_art', { text: 'Hi' }, ['  _   _ _ ', ' | | | (_)', ' | |_| | |', ' |  _  | |', ' |_| |_|_|', '          '].join('\n')],
  ['draw_ascii_art', { text: 'Hi', font: 'Slant' }, ['    __  ___ ', '   / / / (_)', '  / /_/ / / ', ' / __  / /  ', '/_/ /_/_/   ', '            '].join('\n')],
  ['draw_ascii_art', { text: 'one two three', width: 40 }, text => expect(text.split('\n').every(line => line.length <= 40)).toBe(true)],
  ['generate_uuid', {}, text => expect(JSON.parse(text)).toEqual([expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)])],
  ['generate_uuid', { version: 'v7', count: 3 }, text => expect(new Set(JSON.parse(text)).size).toBe(3)],
  ['generate_uuid', { version: 'v5', namespace: '6ba7b810-9dad-11d1-80b4-00c04fd430c8', name: 'www.example.com' }, text => expect(JSON.parse(text)).toEqual(['2ed6657d-e927-568b-95e1-2665a8aea6a2'])],
  ['generate_basic_auth_header', { username: 'Aladdin', password: 'open sesame' }, 'Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ=='],
  ['compute_chmod', { owner: 'rwx', group: 'r-x', public: 'r' }, text => expect(JSON.parse(text)).toEqual({ octal: '754', symbolic: 'rwxr-xr--' })],
  ['compute_chmod', {}, text => expect(JSON.parse(text)).toEqual({ octal: '000', symbolic: '---------' })],
  ['check_color_contrast', { foreground: '#000', background: 'white' }, text => expect(JSON.parse(text)).toMatchObject({ ratio: 21, normalAa: true, normalAaa: true })],
  ['check_color_contrast', { foreground: '#777', background: '#888' }, text => expect(JSON.parse(text)).toMatchObject({ normalAa: false, largeAa: false })],
  ['describe_cron', { expression: '*/5 9-17 * * 1-5' }, 'Every 5 minutes, between 09:00 and 17:59, Monday through Friday'],
  ['describe_cron', { expression: '0 12 * JAN MON', use24HourTime: false }, text => expect(text).toMatch(/12:00 PM.*Monday.*January/)],
  ['convert_css_unit', { value: 24, from: 'px', to: 'rem' }, '1.5'],
  ['convert_css_unit', { value: 2, from: 'em', to: 'px', baseFontSize: 10 }, '20'],
  ['csv_to_json', { csv: 'a,b\n1,"x,y"\n' }, text => expect(JSON.parse(text)).toEqual([{ a: '1', b: 'x,y' }])],
  ['csv_to_json', { csv: 'a;b\n1;2', delimiter: 'semicolon', header: false }, text => expect(JSON.parse(text)).toEqual([['a', 'b'], ['1', '2']])],
  ['convert_data_size', { value: 1, from: 'gibibyte', to: 'megabyte' }, '1073.741824'],
  ['convert_duration', { value: 93784, from: 'second', to: 'minute' }, text => expect(JSON.parse(text)).toEqual({ value: 93784 / 60, humanized: '1 day, 2 hours, 3 minutes, 4 seconds' })],
  ['normalize_emails', { emails: 'John.Doe+spam@Gmail.com\nnot-an-email' }, 'johndoe@gmail.com\nUnable to parse email: not-an-email'],
  ['convert_number_base', { value: '255', fromBase: 10, toBase: 16 }, 'ff'],
  ['convert_number_base', { value: 'ff', fromBase: 16, toBase: 2 }, '11111111'],
  ['convert_ipv4', { ip: '192.168.1.1' }, text => expect(JSON.parse(text)).toEqual({
    decimal: 3232235777,
    hexadecimal: 'C0A80101',
    binary: '11000000101010000000000100000001',
    ipv6: '0000:0000:0000:0000:0000:ffff:c0a8:0101',
    ipv6Short: '::ffff:c0a8:0101',
  })],
  ['ipv4_range_to_cidr', { startIp: '192.168.1.1', endIp: '192.168.6.255' }, text => expect(JSON.parse(text)).toEqual({
    newStart: '192.168.0.0',
    newEnd: '192.168.7.255',
    newCidr: '192.168.0.0/21',
    newSize: 2048,
    oldSize: 1535,
  })],
  ['json_to_toml', { json: '{"a":{"b":[1,2]},"c":"x"}' }, 'c = "x"\n\n[a]\nb = [ 1, 2 ]'],
  ['toml_to_json', { toml: '[a]\nb = [1, 2]\n' }, text => expect(JSON.parse(text)).toEqual({ a: { b: [1, 2] } })],
  ['toml_to_yaml', { toml: '[a]\nb = [1, 2]\n' }, 'a:\n  b:\n    - 1\n    - 2\n'],
  ['yaml_to_toml', { yaml: 'a:\n  b: [1, 2]\n' }, '[a]\nb = [ 1, 2 ]'],
  ['json_to_xml', { json: '{"a":{"_attributes":{"id":"1"},"b":"x"}}' }, '<a id="1"><b>x</b></a>'],
  ['xml_to_json', { xml: '<a id="1"><b>x</b></a>' }, text => expect(JSON.parse(text)).toEqual({ a: { _attributes: { id: '1' }, b: { _text: 'x' } } })],
  ['format_xml', { xml: '<a><b>x</b><c/></a>' }, '<a>\n  <b>x</b>\n  <c/>\n</a>'],
  ['format_xml', { xml: '<a><b>x</b></a>', indent: 4, collapseContent: false }, '<a>\n    <b>\n        x\n    </b>\n</a>'],
  ['json_to_csv', { json: '[{"a":1,"b":"x,y"},{"a":2,"c":null}]' }, 'a,b,c\n1,"x,y",\n2,,null'],
  ['query_jsonpath', { json: '{"items":[{"n":"a","p":5},{"n":"b","p":15}]}', path: '$.items[?(@.p < 10)].n' }, text => expect(JSON.parse(text)).toEqual(['a'])],
  ['generate_numeronym', { word: 'internationalization' }, 'i18n'],
  ['decode_safelink', { url: 'https://aus01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1&data=x' }, 'https://example.com/a?b=1'],
  ['docker_run_to_compose', { command: 'docker run -p 80:80 -v /data:/data --name web nginx' }, (text) => {
    const { yaml, messages } = JSON.parse(text);
    expect(yaml).toContain('image: nginx');
    expect(yaml).toContain('container_name: web');
    expect(yaml).toContain('- 80:80');
    expect(messages).toEqual([]);
  }],
  ['convert_list', { list: 'b\na\n b \n' }, 'b, a, b'],
  ['convert_list', { list: 'b\na\nb', removeDuplicates: true, sort: 'asc', itemPrefix: '"', itemSuffix: '"', listPrefix: '[', listSuffix: ']' }, '["a", "b"]'],
  ['generate_lorem_ipsum', { paragraphs: 2, sentencesPerParagraph: 1, wordsPerSentence: 3 }, text => expect(text).toMatch(/^Lorem ipsum dolor sit amet, consectetur adipiscing elit\.\n\n(?:\w+ ){2}\w+\.$/)],
  ['generate_lorem_ipsum', { startWithLoremIpsum: false, asHtml: true }, text => expect(text).toMatch(/^<p>(?:[A-Z][a-z ]+\. ?){3}<\/p>$/)],
  ['generate_mac_address', { count: 2, prefix: '64:16:7F', separator: 'hyphen' }, text => expect(text).toMatch(/^64-16-7F(?:-[0-9a-f]{2}){3}\n64-16-7F(?:-[0-9a-f]{2}){3}$/)],
  ['generate_mac_address', {}, text => expect(text).toMatch(/^[0-9a-f]{2}(?::[0-9a-f]{2}){5}$/)],
  ['percentage_of', { percentage: 15, value: 80 }, '12'],
  ['percentage_ratio', { value: 12, total: 80 }, '15'],
  ['percentage_change', { from: 80, to: 100 }, '25'],
  ['escape_string', { text: 'a "b"\n\tc\\' }, 'a \\"b\\"\\n\\tc\\\\'],
  ['unescape_string', { text: 'a \\"b\\"\\n\\u0041' }, 'a "b"\nA'],
  ['text_to_binary', { text: 'Hi' }, '01001000 01101001'],
  ['binary_to_text', { text: '01001000 01101001' }, 'Hi'],
  ['text_to_unicode', { text: 'Aé' }, '&#65;&#233;'],
  ['unicode_to_text', { text: '&#65;&#233;' }, 'Aé'],
  ['lookup_http_status', { query: '404' }, text => expect(JSON.parse(text)).toEqual([expect.objectContaining({ code: 404, name: 'Not Found', category: '4xx client error' })])],
  ['lookup_http_status', { query: 'too many requests' }, text => expect(JSON.parse(text)[0]).toMatchObject({ code: 429 })],
  ['mime_type_to_extensions', { mimeType: 'image/jpeg' }, text => expect(JSON.parse(text)).toEqual(['jpg', 'jpeg', 'jpe'])],
  ['extension_to_mime_type', { extension: 'png' }, 'image/png'],
  ['generate_ulid', { count: 2 }, text => expect(text).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}\n[0-9A-HJKMNP-TV-Z]{26}$/)],
  ['json_to_typescript', { json: '{"a":1,"b":{"c":"x"}}', rootName: 'Thing' }, 'export interface Thing {\n  a: number;\n  b: B;\n}\n\nexport interface B {\n  c: string;\n}'],
  ['generate_markdown_toc', { markdown: '# A\n## B c\n```\n# no\n```\n### D' }, '- [A](#a)\n  - [B c](#b-c)\n    - [D](#d)'],
  ['generate_markdown_toc', { markdown: '# A\n## B\n### C', minLevel: 2, bullet: 'numbered' }, text => expect(text).toMatch(/^1\. \[B\]\(#b\)\n\s+1\. \[C\]\(#c\)$/)],
  ['transform_lines', { text: ' b \na\n\na', trim: true, removeEmpty: true, unique: true, sort: 'asc', number: true }, '1. a\n2. b'],
  ['inspect_unicode', { text: 'A\u200B' }, text => expect(JSON.parse(text)).toMatchObject([
    { char: 'A', unicode: 'U+0041', decimal: 65, htmlEntity: '&#65;', utf8: '0x41' },
    { codePoint: 8203, unicode: 'U+200B' },
  ])],
  ['parse_user_agent', { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' }, text => expect(JSON.parse(text)).toMatchObject({
    browser: { name: 'Chrome', major: '120' },
    engine: { name: 'Blink' },
    os: { name: 'Windows', version: '10' },
    cpu: { architecture: 'amd64' },
  })],
  ['generate_ipv6_ula', { macAddress: '20:37:06:12:34:56' }, (text) => {
    const { ula, firstRoutableBlock, lastRoutableBlock } = JSON.parse(text);
    expect(ula).toMatch(/^fd[0-9a-f]{2}:[0-9a-f]{4}:[0-9a-f]{4}::\/48$/);
    expect(firstRoutableBlock).toBe(ula.replace('::/48', ':0::/64'));
    expect(lastRoutableBlock).toBe(ula.replace('::/48', ':ffff::/64'));
  }],
  ['estimate_password_strength', { password: 'correct horse' }, text => expect(JSON.parse(text)).toMatchObject({ charsetLength: 58, passwordLength: 13, crackDurationFormatted: '2,665 millennia, 3 centuries' })],
  ['generate_random_port', {}, (text) => {
    expect(Number(text)).toBeGreaterThanOrEqual(1024);
    expect(Number(text)).toBeLessThanOrEqual(65535);
  }],
  ['convert_temperature', { value: 100, from: 'celsius', to: 'fahrenheit' }, '212'],
  ['convert_temperature', { value: 0, from: 'kelvin', to: 'celsius' }, '-273.15'],
  ['convert_temperature', { value: 32, from: 'fahrenheit', to: 'kelvin' }, '273.15'],
  ['generate_bip39_mnemonic', { entropy: '00000000000000000000000000000000' }, text => expect(JSON.parse(text).mnemonic).toBe('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about')],
  ['generate_bip39_mnemonic', {}, async (text) => {
    const { entropy, mnemonic } = JSON.parse(text);
    expect(entropy).toMatch(/^[0-9a-f]{32}$/);
    expect(mnemonic.split(' ')).toHaveLength(12);
    expect(await ok('bip39_mnemonic_to_entropy', { mnemonic })).toBe(entropy);
  }],
  ['bip39_mnemonic_to_entropy', { mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about' }, '00000000000000000000000000000000'],
  ['generate_totp', { secret: 'JBSWY3DPEHPK3PXP' }, async text => expect(await ok('verify_totp', { secret: 'JBSWY3DPEHPK3PXP', code: text, window: 1 })).toBe('valid')],
  ['verify_totp', { secret: 'JBSWY3DPEHPK3PXP', code: 'abcdef' }, 'invalid'],
];

describe('mcp catalog', () => {
  it('follows the naming and documentation conventions', () => {
    const names = mcpCatalog.map(tool => tool.name);

    expect(new Set(names).size).toBe(names.length);
    for (const tool of mcpCatalog) {
      expect(tool.name).toMatch(/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/);
      expect(tool.name.length).toBeLessThanOrEqual(64);
      expect(['search_tools', 'run_tool']).not.toContain(tool.name);
      expect(tool.title.length).toBeGreaterThan(3);
      expect(tool.description.length).toBeGreaterThan(30);
      for (const required of tool.input.required ?? []) {
        expect(Object.keys(tool.input.properties), tool.name).toContain(required);
      }
      for (const [property, schema] of Object.entries(tool.input.properties)) {
        expect(schema.description.length, `${tool.name}.${property}`).toBeGreaterThan(3);
      }
    }
  });

  it('has a real call for every exposed tool', () => {
    const called = new Set(calls.map(([name]) => name));
    expect(mcpCatalog.map(tool => tool.name).filter(name => !called.has(name))).toEqual([]);
  });

  it.each(calls)('%s %j', async (name, args, expected) => {
    const text = await ok(name, args);
    if (typeof expected === 'string') {
      expect(text).toBe(expected);
    }
    else {
      await expected(text);
    }
  // encrypt_text runs scrypt twice (encrypt, then decrypt to check): over the
  // 5 s default on slower CI runners.
  }, 30_000);

  it.each([
    ['base64_decode', { base64: 'not base64!' }],
    ['url_decode', { text: '%E0%A4%A' }],
    ['parse_url', { url: 'not a url' }],
    ['minify_json', { json: '{' }],
    ['sort_json_keys', { json: '[1,' }],
    ['json_to_yaml', { json: '{"a":' }],
    ['yaml_to_json', { yaml: 'a: [1' }],
    ['decode_jwt', { jwt: 'a.b' }],
    ['number_to_words', { number: 'twelve' }],
    ['number_to_roman', { number: 4000 }],
    ['roman_to_number', { roman: 'IIII' }],
    ['ipv4_subnet_info', { cidr: '999.1.1.1/24' }],
    ['generate_token', { uppercase: false, lowercase: false, numbers: false }],
    ['search_emoji', { query: 'x'.repeat(101) }],
    ['search_emoji', { query: 'party', limit: 51 }],
    ['wifi_qr_payload', { ssid: '' }],
    ['wifi_qr_payload', { ssid: 'Home' }],
    ['wifi_qr_payload', { ssid: 'Corp', password: 'pw', encryption: 'WPA2-EAP' }],
    ['decrypt_text', { text: 'not base64!', secret: 'pw' }],
    ['decrypt_text', { text: 'AQDJZ2NIoYnYk/STSoRX9q4MopOCAyaNNUI4zNv+vOVy1f/5p7NRvFsNfxUr1HS4MW+f', secret: 'wrong' }],
    ['encrypt_text', { text: 'x', secret: 'x'.repeat(1001) }],
    ['lookup_mac_vendor', { address: 'zz:zz:zz' }],
    ['lookup_mac_vendor', { address: '12:34' }],
    ['draw_ascii_art', { text: 'x', font: 'Nope' }],
    ['draw_ascii_art', { text: 'x', width: 9 }],
    ['draw_ascii_art', { text: 'x'.repeat(81) }],
    ['generate_uuid', { version: 'v5', name: 'x' }],
    ['generate_uuid', { count: 101 }],
    ['convert_case', { text: 'x', to: 'sideways' }],
    ['compute_hmac', { message: 'a', secret: 'b', algorithm: 'constructor' }],
    ['hash_text', { text: 'a', algorithm: 'constructor' }],
    ['convert_date_time', { value: 'next tuesday' }],
    ['convert_date_time', { value: 'garbage', from: 'iso8601' }],
    ['convert_date_time', { value: '1', from: 'toString' }],
    ['convert_color', { color: 'nope' }],
    ['validate_iban', { iban: 'x'.repeat(101) }],
    ['parse_phone_number', { phoneNumber: '0612345678' }],
    ['parse_phone_number', { phoneNumber: 'hello' }],
    ['parse_phone_number', { phoneNumber: '0612345678', defaultCountry: 'XX' }],
    ['obfuscate_string', { text: 'x', keepFirst: -1 }],
    ['generate_svg_placeholder', { width: 0 }],
    ['generate_svg_placeholder', { text: 'x'.repeat(201) }],
    ['diff_json', { left: '{', right: '{}' }],
    ['diff_json', { left: '[]', right: `${'['.repeat(101)}${']'.repeat(101)}` }],
    ['generate_meta_tags', { tags: '[1]' }],
    ['generate_meta_tags', { tags: '{"a": {"b": 1}}' }],
    ['generate_meta_tags', { tags: '{"title": ""}' }],
    ['generate_meta_tags', { tags: 'nope' }],
    ['compute_chmod', { owner: 'abc' }],
    ['check_color_contrast', { foreground: 'nope', background: 'white' }],
    ['describe_cron', { expression: '@daily' }],
    ['convert_css_unit', { value: 1, from: 'px', to: 'furlong' }],
    ['convert_number_base', { value: 'zz', fromBase: 10, toBase: 2 }],
    ['convert_number_base', { value: '1', fromBase: 1, toBase: 2 }],
    ['convert_number_base', { value: '', fromBase: 10, toBase: 2 }],
    ['convert_ipv4', { ip: '999.1.1.1' }],
    ['ipv4_range_to_cidr', { startIp: '10.0.0.9', endIp: '10.0.0.1' }],
    ['json_to_toml', { json: '[1' }],
    ['toml_to_json', { toml: '= bad' }],
    ['toml_to_yaml', { toml: '= bad' }],
    ['yaml_to_toml', { yaml: 'a: [1' }],
    ['json_to_xml', { json: '{' }],
    ['xml_to_json', { xml: '<a><b></a>' }],
    ['format_xml', { xml: '<a><b></a>' }],
    ['format_xml', { xml: '' }],
    ['json_to_csv', { json: '{"a":1}' }],
    ['query_jsonpath', { json: '{}', path: '$[' }],
    ['decode_safelink', { url: 'https://example.com' }],
    ['generate_mac_address', { prefix: 'zz' }],
    ['generate_lorem_ipsum', { paragraphs: 21 }],
    ['percentage_ratio', { value: 1, total: 0 }],
    ['percentage_change', { from: 0, to: 5 }],
    ['binary_to_text', { text: '0101' }],
    ['lookup_http_status', { query: 'qqqqqqqzzzz' }],
    ['mime_type_to_extensions', { mimeType: 'x/y' }],
    ['extension_to_mime_type', { extension: '.png' }],
    ['generate_ulid', { count: 101 }],
    ['json_to_typescript', { json: '3' }],
    ['generate_markdown_toc', { markdown: 'no headings' }],
    ['inspect_unicode', { text: 'x'.repeat(501) }],
    ['generate_ipv6_ula', { macAddress: 'x' }],
    ['convert_temperature', { value: 1, from: 'celsius', to: 'warm' }],
    ['generate_bip39_mnemonic', { entropy: 'zz' }],
    ['bip39_mnemonic_to_entropy', { mnemonic: 'abandon abandon' }],
    ['generate_totp', { secret: 'not base32!' }],
    // Short inputs that describe a huge result or a lot of work (work budgets).
    ['query_jsonpath', { json: `${'['.repeat(1000)}${']'.repeat(1000)}`, path: '$..*..*..*' }],
    ['csv_to_json', { csv: `${'a,'.repeat(4000)}a${'\nx'.repeat(5000)}` }],
    ['json_to_xml', { json: `{"${'k'.repeat(10_000)}": [${'0,'.repeat(4000)}0]}` }],
    ['json_to_xml', { json: `{"a":${'{"a":'.repeat(100)}1${'}'.repeat(101)}` }],
    ['yaml_to_json', { yaml: `${'['.repeat(101)}${']'.repeat(101)}` }],
    ['yaml_to_json', { yaml: `- &a [${'0, '.repeat(3000)}0]\n${'- *a\n'.repeat(11)}` }],
    ['sort_json_keys', { json: `${'['.repeat(101)}${']'.repeat(101)}`, indent: 8 }],
    ['decode_jwt', { jwt: `eyJhbGciOiJub25lIn0.${btoa(`{"a":${'['.repeat(200)}${']'.repeat(200)}}`).replace(/=+$/, '')}.` }],
    ['json_to_typescript', { json: `[${'{},'.repeat(500)}{}]` }],
    ['format_xml', { xml: `${'<a>'.repeat(101)}${'</a>'.repeat(101)}` }],
    ['format_xml', { xml: `${'<a>'.repeat(100)}${'<b/>'.repeat(4000)}${'</a>'.repeat(100)}`, indent: 8 }],
    ['format_xml', { xml: '<a><!-- never closed' }],
    ['xml_to_json', { xml: `${'<a>'.repeat(101)}${'</a>'.repeat(101)}` }],
    ['format_json', { json: `${'['.repeat(101)}${']'.repeat(101)}` }],
    ['format_yaml', { yaml: `${'['.repeat(101)}${']'.repeat(101)}` }],
    ['format_yaml', { yaml: `- &a [${'0, '.repeat(3000)}0]\n${'- *a\n'.repeat(11)}` }],
    ['calculate_eta', { amount: 1, rateAmount: 1, timeSpan: 1, startedAt: 'yesterday' }],
    ['calculate_eta', { amount: 1e12, rateAmount: 1e-6, timeSpan: 1e6, unit: 'days' }],
    ['yaml_to_toml', { yaml: `a: ${'{b: '.repeat(101)}1${'}'.repeat(101)}` }],
    ['yaml_to_toml', { yaml: `x: &a [${'0, '.repeat(3000)}0]\ny: [${'*a, '.repeat(10)}*a]` }],
  ])('%s %j fails cleanly', async (name, args) => {
    const { text, isError } = await run(name, args);
    expect(isError).toBe(true);
    expect(text).toMatch(new RegExp(`^${name} failed: .+`));
    expect(text).not.toMatch(/\n\s+at /);
  });
});
