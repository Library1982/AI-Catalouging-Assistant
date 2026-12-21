// Browser-only export. Exclude cover bytes before passing the cart through JSON.
(() => {
  const encoder = new TextEncoder();
  function naturalAuthor(value) {
    if (typeof value !== 'string') return value;
    // Only invert unambiguous surname-first 100 $a. Preserve dates and roles.
    return value.replace(/^(100\s+)1([#\\0-9]\s*\$a\s*)([^$,\n،;؛]+?)[,،]\s*([^$,\n،;؛]+?)([.,،]?\s*)(?=\$|$)/u,
      (original, tag, rest, surname, given, suffix) => {
        if (!given.trim() || /\d|^(jr|sr|ii|iii|iv)$/i.test(given.trim())) return original;
        return tag + '0' + rest + given.trim() + ' ' + surname.trim() + suffix;
      });
  }

  function fields(record, date) {
    const rows = [];
    function add(tag, raw, indicators) {
      if (raw == null || !String(raw).trim()) return;
      if (!/^\d{3}$/.test(tag) || tag === '000') throw Error('Invalid tag: ' + tag);
      let value = String(raw).trim();
      if (/[\x00-\x08\x0b-\x1f]/.test(value)) throw Error('Control character in ' + tag);
      if (tag < '010') {
        value = String(raw).replace(new RegExp('^=?' + tag + '  '), '');
        if (tag === '008' && value.length !== 40) throw Error('Check 008 length');
      } else {
        const prefix = value.match(/^=?(\d{3})\s+([0-9a-z#\\]{2})\s*(?=\$)/);
        if (prefix && prefix[1] !== tag) throw Error('Check tag ' + tag);
        if (prefix) {
          indicators = prefix[2];
          value = value.slice(prefix[0].length);
        } else if (indicators == null) {
          const pair = value.match(/^([0-9a-z#\\]{2})\s*(?=\$)/);
          if (pair) {
            indicators = pair[1];
            value = value.slice(pair[0].length);
          } else if (/^=?\d{3}\s/.test(value) && value.includes('$')) {
            throw Error('Check indicators in ' + tag);
          }
        }
        indicators = String(indicators || '##').replace(/[#\\]/g, ' ');
        if (!/^[0-9a-z ]{2}$/.test(indicators)) throw Error('Check indicators in ' + tag);
        if (!/^\$[a-z0-9]/.test(value)) value = '$a ' + value;
        value = indicators + value.replace(/[ \t]*\$([a-z0-9])\s*/g, '\x1f$1');
      }
      rows.push([tag, value]);
    }
    for (const [key, raw] of Object.entries(record)) {
      const match = /^field_(\d{3})$/.exec(key);
      if (!match) continue;
      for (const item of Array.isArray(raw) ? raw : [raw]) {
        if (item == null) continue;
        for (const line of String(item).split(/\r?\n(?=\s*=?\d{3}\s)/)) {
          add(match[1], line.replace(/\r?\n/g, ' '));
        }
      }
    }
    for (const item of record.custom_fields || []) {
      add(String(item.tag), String(item.value ?? '').replace(/\r?\n/g, ' '), item.indicators || '##');
    }
    if (!rows.some(([tag,v]) => tag === '245' && /\x1fa\S/.test(v))) throw Error('Check title 245 $a');
    const thesis = /thesis|dissertation|أطروحة|رسالة/i.test(record.material_type) || rows.some(([tag]) => tag === '502');
    if (!rows.some(([tag]) => tag === '008')) {
      const get = tag => rows.find(([t]) => tag === t)?.[1] || '';
      const year = get('264').match(/\x1fc[^\d]*(\d{4})\b/)?.[1];
      const lang = get('041').match(/\x1fa([a-z]{3})/)?.[1] ||
        (/^(arabic|ara|العربية)$/i.test(record.language) ? 'ara' :
         /^(english|eng)$/i.test(record.language) ? 'eng' : 'und');
      rows.push(['008', date + (year ? 's'+year+'    ' : 'n        ') + 'xx ' +
        '      ' + (thesis ? 'm' : ' ') + '          ' + lang + ' d']);
    }
    rows.sort(([a],[b]) => Number(a)-Number(b));
    return {rows, leader: thesis ? '00000ntm a2200000   4500' : '00000nam a2200000   4500'};
  }

  function binary({rows,leader}) {
    function digits(n,width) {
      if (n >= 10**width) throw Error('MARC length limit exceeded');
      return String(n).padStart(width,'0');
    }
    let body = '', directory = '', offset = 0;
    for (const [tag,value] of rows) {
      const length = encoder.encode(value).length + 1;
      directory += tag + digits(length,4) + digits(offset,5);
      body += value + '\x1e';
      offset += length;
    }
    const base = 25 + directory.length;
    return digits(base+offset+1,5) + leader.slice(5,12) + digits(base,5) + leader.slice(17)
      + directory + '\x1e' + body + '\x1d';
  }

  function mnemonic({rows,leader}) {
    const lines = ['=LDR  ' + leader];
    for (const [tag,value] of rows) {
      const data = tag < '010' ? value.replace(/ /g,'\\') :
        value.slice(0,2).replace(/ /g,'\\') + value.slice(2).replace(/\$/g,'{dollar}').replace(/\x1f/g,'$');
      lines.push('=' + tag + '  ' + data);
    }
    return lines.join('\r\n') + '\r\n';
  }

  globalThis.catalibExport = (json, format, natural) => {
    const records = JSON.parse(json);
    if (natural) for (const r of records) {
      if (r.field_100) r.field_100 = naturalAuthor(r.field_100);
    }
    if (format === 'xlsx') return JSON.stringify({records});
    if (!['mrk','mrc'].includes(format)) throw Error('Unknown format');
    const date = new Date().toISOString().slice(2,10).replace(/-/g,'');
    return records.map((r,i) => {
      try {
        const data = fields(r,date);
        return format === 'mrk' ? mnemonic(data) : binary(data);
      } catch (error) {
        throw Error('Record ' + (i+1) + ' · ' + error.message);
      }
    }).join(format === 'mrk' ? '\r\n' : '');
  };
})();
