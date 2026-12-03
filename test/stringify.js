'use strict';

const chai = require('chai');
const lib = require('../');

const dat = {
  t0: {
    src: ['text', {a: 55}, ['tspan', 'so me']],
    dst: '<text a="55">\n  <tspan>so me</tspan>\n</text>\n'
  },
  t1: {
    src: ['A',
      'aaa',
      ['B',
        ['C', true],
        777,
        ['D',
          ['E']
        ]
      ]
    ],
    dst: '<A>\n  aaa\n  <B>\n    <C>true</C>\n    777\n    <D>\n      <E/>\n    </D>\n  </B>\n</A>\n'
  },
  t2: {
    src: ['div', {class: 'bar'}, null, 'hello', false, undefined, ['span', 0]],
    dst: '<div class="bar">\n  hello\n  <span>0</span>\n</div>\n'
  },
  textEscape: {
    src: ['text', 'a < b > c & d'],
    dst: '<text>a &lt; b &gt; c &amp; d</text>\n'
  },
  textInjection: {
    src: ['text', '</text><script>alert(1)</script>'],
    dst: '<text>&lt;/text&gt;&lt;script&gt;alert(1)&lt;/script&gt;</text>\n'
  },
  entitiesKept: {
    src: ['text', 'R&amp;W &#8594; &#x2192; &lt;b&gt; &nbsp;'],
    dst: '<text>R&amp;W &#8594; &#x2192; &lt;b&gt; &nbsp;</text>\n'
  },
  bareAmp: {
    src: ['text', 'a && b; &x &#; &#xZ;'],
    dst: '<text>a &amp;&amp; b; &amp;x &amp;#; &amp;#xZ;</text>\n'
  },
  attrEscape: {
    src: ['a', {title: 'x" onload="alert(1)', 'data-v': '<&>'}],
    dst: '<a title="x&quot; onload=&quot;alert(1)" data-v="&lt;&amp;&gt;"/>\n'
  },
  attrNumberArray: {
    src: ['g', {x: 0, cls: ['a', 'b&c']}],
    dst: '<g x="0" cls="a b&amp;c"/>\n'
  },
  attrInvalidName: {
    src: ['g', {'x="1"><script>': 1, 'xlink:href': '#a', 'stroke-width': 2}],
    dst: '<g xlink:href="#a" stroke-width="2"/>\n'
  },
  styleRaw: {
    src: ['style', 'a > b & c {fill:red}</style><script>'],
    dst: '<style>a > b & c {fill:red}<\\/style><script></style>\n'
  }
};

describe('stringify invalid element name', () => {
  ['', 'a b', 'x><script', 'a"', 5, null].map(name => {
    it(JSON.stringify(name), () => {
      chai.expect(() => lib.stringify([name])).to.throw(TypeError);
    });
  });
});

describe('stringify', () => {
  Object.keys(dat).map(name => {
    it(name, done => {
      var src = dat[name].src;
      var dst = dat[name].dst;
      chai.expect(lib.stringify(src, 2)).to.be.equal(dst);
      done();
    });
  });
});

/* eslint-env mocha */
