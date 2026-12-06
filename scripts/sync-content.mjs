// 데이터 저장소(portfolio_website_data_prod)에서 문서를 가져와 사이트용 데이터를 만든다
//
//   node scripts/sync-content.mjs <데이터 저장소 경로> [--only-public]
//   (또는 환경 변수 DATA_REPO)
//
// 하는 일
//   1) <폴더>/README.md 맨 위 메타 정보를 읽어 src/data/records.generated.json 생성
//   2) <폴더>/index.html만 public/docs/<id>/index.html로 복사 (full.html, 강의 원본, _private는 가져오지 않음)
//   3) 사이트에 맞게 문서 복사본을 손본다
//      - 각주에 붙은 날짜 지우기 ("(2026-10-29 확인)", ", 2026-11-05" 등)
//      - 문서 맨 위 틀의 한 줄 설명을 scripts/summaries.json 의 설명으로 바꾸기
//   4) --only-public: README에 public_ok: true인 문서만 가져오고, 가져오지 않은 문서로 가는 링크는 비활성 처리
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const args = process.argv.slice(2)
const onlyPublic = args.includes('--only-public')
const repo = resolve(args.find((a) => !a.startsWith('--')) ?? process.env.DATA_REPO ?? '')

if (!args.length && !process.env.DATA_REPO) {
  console.error('사용법: node scripts/sync-content.mjs <데이터 저장소 경로> [--only-public]')
  process.exit(1)
}
if (!existsSync(repo)) {
  console.error(`데이터 저장소를 찾을 수 없음: ${repo}`)
  process.exit(1)
}

// ---- 메타 정보 읽기 -------------------------------------------------------
function splitTop(s) {
  // 괄호 안의 쉼표는 나누지 않는다 (예: "문법 전체(타입, 제네릭, LINQ)")
  const out = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if (ch === '(' || ch === '[') depth++
    if (ch === ')' || ch === ']') depth--
    if (ch === ',' && depth === 0) {
      out.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  if (cur.trim()) out.push(cur.trim())
  return out.filter(Boolean)
}

const unquote = (v) => v.replace(/^["'](.*)["']$/, '$1').trim()

function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return null
  const lines = m[1].split(/\r?\n/)
  const out = {}
  for (let i = 0; i < lines.length; i++) {
    const km = lines[i].match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!km) continue
    const [, key, restRaw] = km
    const rest = restRaw.trim()
    if (rest === '') {
      // 아래 줄이 들여쓴 목록이면 목록, 아니면 빈 값
      const items = []
      let cur = null
      let j = i + 1
      for (; j < lines.length && /^\s+\S/.test(lines[j]); j++) {
        const dash = lines[j].match(/^\s+-\s+(?:([A-Za-z_][\w-]*):\s*(.*)|(.*))$/)
        const kv = lines[j].match(/^\s+([A-Za-z_][\w-]*):\s*(.*)$/)
        if (dash && dash[1]) {
          cur = { [dash[1]]: unquote(dash[2]) }
          items.push(cur)
        } else if (dash) {
          items.push(unquote(dash[3]))
          cur = null
        } else if (kv && cur) {
          cur[kv[1]] = unquote(kv[2])
        }
      }
      out[key] = items.length ? items : ''
      i = j - 1
    } else if (rest.startsWith('[') && rest.endsWith(']')) {
      out[key] = splitTop(rest.slice(1, -1)).map(unquote)
    } else if (rest === 'true' || rest === 'false') {
      out[key] = rest === 'true'
    } else {
      out[key] = unquote(rest)
    }
  }
  return out
}

// ---- 문서 복사본 손보기 --------------------------------------------------------
const summaries = JSON.parse(readFileSync(join(here, 'summaries.json'), 'utf8'))

/** 각주(<div class="footnotes">) 안에서만 날짜를 지운다 */
function stripFootnoteDates(html) {
  return html.replace(/<div class="footnotes"[\s\S]*?<\/ol>/, (block) =>
    block
      .replace(/ \(\d{4}-\d{2}-\d{2}(?: [^)]*)?\)/g, '') // " (2026-10-29 확인)", " (2026-11-10)"
      .replace(/,\s*\d{4}-\d{2}-\d{2}/g, ''), // ", 2026-11-05"
  )
}

function swapSummary(html, text) {
  return html.replace(/(<div class="top-frame">[\s\S]*?<div class="names"><b>[\s\S]*?<\/b><small>)[\s\S]*?(<\/small>)/, `$1${text}$2`)
}

// ---- 문서 폴더 훑기 ------------------------------------------------------------
const folders = readdirSync(repo, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_') && d.name !== 'tools')
  .map((d) => d.name)
  .filter((n) => existsSync(join(repo, n, 'index.html')) && existsSync(join(repo, n, 'README.md')))
  .sort()

const parsed = folders.map((folder) => {
  const meta = parseFrontMatter(readFileSync(join(repo, folder, 'README.md'), 'utf8'))
  if (!meta) throw new Error(`${folder}/README.md 에 메타 정보(---)가 없음`)
  const html = readFileSync(join(repo, folder, 'index.html'), 'utf8')
  return { folder, meta, html }
})

const included = parsed.filter((p) => !onlyPublic || p.meta.public_ok === true)
const includedIds = new Set(included.map((p) => p.meta.id ?? p.folder))
const allIds = parsed.map((p) => p.meta.id ?? p.folder)

// ---- 출력 --------------------------------------------------------------------
const docsDir = join(root, 'public', 'docs')
rmSync(docsDir, { recursive: true, force: true })
mkdirSync(docsDir, { recursive: true })

const records = []
for (const { folder, meta, html } of included) {
  const id = meta.id ?? folder
  const summary = summaries[id] ?? meta.tagline ?? ''
  let out = swapSummary(stripFootnoteDates(html), summary)
  if (onlyPublic) {
    // 가져오지 않은 문서로 가는 링크는 "작성 중"으로 막는다
    for (const other of allIds) {
      if (includedIds.has(other)) continue
      const re = new RegExp(`href="\\.\\./${other}/index\\.html(#[^"]*)?"`, 'g')
      out = out.replace(re, 'href="javascript:void(0)" title="작성 중" aria-disabled="true"')
    }
  }
  mkdirSync(join(docsDir, id), { recursive: true })
  writeFileSync(join(docsDir, id, 'index.html'), out)

  const projects = (Array.isArray(meta.projects) ? meta.projects : []).map((p) =>
    typeof p === 'string' ? { title: p } : { slug: p.slug, title: p.title, section: p.section },
  )
  records.push({
    id,
    title: meta.title ?? id,
    kind: meta.kind ?? 'study',
    activity: meta.activity || '',
    period: meta.period || '',
    category: meta.category || '',
    tagline: meta.tagline || '',
    summary,
    tech: Array.isArray(meta.tech) ? meta.tech : [],
    projects,
    github: meta.github || '',
    publicOk: meta.public_ok === true,
    added: meta.added || '',
    updated: meta.updated || '',
    figures: (html.match(/<svg[\s>]/g) || []).length,
    kb: Math.round(statSync(join(repo, folder, 'index.html')).size / 1024),
  })
}

const outFile = join(root, 'src', 'data', 'records.generated.json')
writeFileSync(outFile, JSON.stringify({ generatedFrom: 'portfolio_website_data_prod', onlyPublic, records }, null, 2) + '\n')

console.log(`문서 ${records.length}개 (${onlyPublic ? '공개 가능만' : '전체'}) -> public/docs, src/data/records.generated.json`)
for (const r of records) console.log(`  ${r.publicOk ? '공개' : '비공개'}  ${r.id}  (${r.kb}KB, 그림 ${r.figures}, 실습 ${r.projects.length})`)
