const required = ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY']
const missing = required.filter((name) => !process.env[name]?.trim())

if (missing.length) {
  console.error(`Missing Vercel environment variables: ${missing.join(', ')}`)
  process.exitCode = 1
} else {
  const url = URL.parse(process.env.NEXT_PUBLIC_SUPABASE_URL)
  if (!url || !['https:', 'http:'].includes(url.protocol)) {
    console.error('NEXT_PUBLIC_SUPABASE_URL must be an HTTP(S) URL.')
    process.exitCode = 1
  }
}
