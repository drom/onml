'use strict';

const isObject = o => o && Object.prototype.toString.call(o) === '[object Object]';

function indenter (indentation) {
  if (!(indentation > 0)) {
    return txt => txt;
  }
  var space = ' '.repeat(indentation);
  return txt => {

    if (typeof txt !== 'string') {
      return txt;
    }

    const arr = txt.split('\n');

    if (arr.length === 1) {
      return space + txt;
    }

    return arr
      .map(e => (e.trim() === '') ? e : space + e)
      .join('\n');
  };
}

const clean = txt => txt
  .split('\n')
  .filter(e => e.trim() !== '')
  .join('\n');

// XML Name subset accepted for element and attribute names.
// Anything else (spaces, quotes, `>`, `=`, `/`) would break out of the tag.
const nameRe = /^[A-Za-z_][A-Za-z0-9_.:-]*$/;

// Escape `&` unless it already starts a character / entity reference,
// so pre-escaped input (e.g. from `tspan`) and intentional entities
// (`&#8594;`, `&amp;`) keep working (idempotent escaping).
const ampRe = /&(?![A-Za-z][A-Za-z0-9]*;|#[0-9]+;|#x[0-9A-Fa-f]+;)/g;

const escText = txt => txt
  .replace(ampRe, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

const escAttr = txt => escText(txt)
  .replace(/"/g, '&quot;');

// Raw text elements: keep content verbatim (CSS / JS), only prevent closing-tag breakout.
const rawText = {style: true, script: true};
const escRaw = txt => txt.replace(/<\//g, '<\\/');

function stringify (a, indentation) {
  const cr = (indentation > 0) ? '\n' : '';
  const indent = indenter(indentation);

  function rec(a) {
    let body = '';
    let isFlat = true;
    const esc = rawText[a[0]] ? escRaw : escText;

    let res;
    const isEmpty = a.some((e, i, arr) => {
      if (i === 0) {
        if (typeof e !== 'string' || !nameRe.test(e)) {
          throw new TypeError('onml.stringify: invalid element name: ' + JSON.stringify(e));
        }
        res = '<' + e;
        return (arr.length === 1);
      }

      if (i === 1) {
        if (isObject(e)) {
          Object.keys(e).map(key => {
            if (!nameRe.test(key)) {
              return; // drop attributes with invalid names
            }
            let val = e[key];
            if (Array.isArray(val)) {
              val = val.join(' ');
            }
            res += ' ' + key + '="' + escAttr(String(val)) + '"';
          });
          if (arr.length === 2) {
            return true;
          }
          res += '>';
          return;
        }
        res += '>';
      }

      if (!e && e !== 0 && e !== '') {
        return;
      }

      switch (typeof e) {
      case 'string':
        body += esc(e) + cr;
        return;
      case 'number':
      case 'boolean':
      case 'undefined':
        body += e + cr;
        return;
      }

      isFlat = false;
      body += rec(e);
    });

    if (isEmpty) {
      return res + '/>' + cr; // short form
    }

    return isFlat
      ? res + clean(body) + '</' + a[0] + '>' + cr
      : res + cr + indent(body) + '</' + a[0] + '>' + cr;
  }

  return rec(a);
}

module.exports = stringify;
