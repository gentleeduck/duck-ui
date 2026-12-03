import { parseAst } from 'vite'
import { describe, expect, test } from 'vitest'
import { applyEdits, staticCodeEdits } from '../static-code'

const rewrite = (code: string) => applyEdits(code, staticCodeEdits(parseAst(code) as never))

describe('staticCodeEdits', () => {
  test('turns a highlighted block into one HTML string, escaped, with its styles and classes', () => {
    const code = [
      'jsx(_components.pre, { children: jsx(_components.code, { "data-language": "tsx", children: [',
      'jsxs(_components.span, { class: "line", children: [',
      'jsx(_components.span, { style: { "--dmc-light": "#40A02B", "--dmc-dark": "#A6E3A1" }, children: "a < b && c" }),',
      'jsx(_components.span, { children: "\\n" })] })] }) })',
    ].join('')

    expect(rewrite(code)).toBe(
      'jsx(_components.pre, { children: jsx(_components.code, { "data-language": "tsx", dangerouslySetInnerHTML: { __html: ' +
        JSON.stringify(
          '<span class="line"><span style="--dmc-light:#40A02B;--dmc-dark:#A6E3A1">a &lt; b &amp;&amp; c</span><span>\n</span></span>',
        ) +
        ' } }) })',
    )
  })

  test('leaves inline code, which has no data-language, as it is', () => {
    const code = 'jsx(_components.code, { children: "npm i" })'

    expect(rewrite(code)).toBe(code)
  })

  test('leaves a block as it is when any part of it is not a literal', () => {
    const code =
      'jsx(_components.code, { "data-language": "tsx", children: [jsx(_components.span, { children: name })] })'

    expect(rewrite(code)).toBe(code)
  })
})
