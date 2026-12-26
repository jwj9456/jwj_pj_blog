import 'server-only'
import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'
import { POST_COLUMNS, toPost } from './mappers'

function parseSeedValue(value: string) {
  if (value === 'null') return null
  if (value === "'{}'") return []
  if (value.startsWith('$md$')) return value.slice(4, -4).trim()
  if (value.startsWith('array[')) {
    return [...value.matchAll(/'((?:''|[^'])*)'/g)].map((match) => match[1].replaceAll("''", "'"))
  }
  return value.slice(1, -1).replaceAll("''", "'")
}

async function loadSeedPosts() {
  const sql = await readFile('scripts/002_seed.sql', 'utf8')
  const insert = sql.match(/insert into public\.posts \(([^)]+)\) values\s+([\s\S]+?)\r?\n\);/)
  if (!insert) throw new Error('Could not find posts in scripts/002_seed.sql')

  const columns = insert[1].split(',').map((name) => name.trim())
  const tuples = (insert[2] + '\n)').matchAll(/\(\s*('[\da-f-]{36}',[\s\S]*?)\r?\n\)(?=[,\s]*\(|$)/gi)
  const posts = [...tuples].map(([, tuple]) => {
    const values = tuple.match(/\$md\$[\s\S]*?\$md\$|array\[(?:'(?:''|[^'])*'\s*,?\s*)*\](?:::uuid\[\])?|'(?:''|[^'])*'|\bnull\b/g)
    if (values?.length !== columns.length) throw new Error('Invalid post in scripts/002_seed.sql')
    const row = Object.fromEntries(columns.map((column, index) => [column, parseSeedValue(values[index])]))
    for (const field of ['created_at', 'updated_at', 'published_at']) {
      if (typeof row[field] === 'string') {
        row[field] = new Date(row[field].replace(/([+-]\d{2})$/, '$1:00')).toISOString()
      }
    }
    return toPost(row)
  })
  if (!posts.length) throw new Error('No seed posts found in scripts/002_seed.sql')

  return posts.filter((post) => post.status === 'published')
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
}

async function loadPagesPosts() {
  const url = process.env.PAGES_SUPABASE_URL
  const key = process.env.PAGES_SUPABASE_ANON_KEY
  if (!url && !key) return loadSeedPosts()
  if (!url || !key) throw new Error('Set both Pages Supabase variables to export database posts')

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  const posts = []
  const pageSize = 500
  let offset = 0
  for (;;) {
    const { data, error } = await supabase.from('posts').select(POST_COLUMNS)
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('id')
      .range(offset, offset + pageSize - 1)
    if (error) throw new Error(`Could not export published posts: ${error.message}`)
    if (data.length === 0) return posts
    posts.push(...data.map(toPost))
    offset += data.length
  }
}

let pagesPosts: ReturnType<typeof loadPagesPosts> | undefined

export function listPagesPosts() {
  return pagesPosts ??= loadPagesPosts()
}
