import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AdminAuthForm } from '@/components/admin/admin-auth-form'
import { getAdminContext } from '@/lib/posts/admin'
import { SITE_NAME } from '@/lib/site'
import { needsAdminSetup } from '../auth-actions'

export const metadata: Metadata = { title: '관리자 로그인', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
  if (await getAdminContext()) redirect('/admin/posts')
  const setup = await needsAdminSetup()

  return (
    <main className="grid-backdrop flex min-h-svh items-center justify-center px-5 py-16">
      <div className="flex w-full max-w-md flex-col gap-8 border border-border bg-card p-8 md:p-10">
        <div className="flex flex-col gap-3">
          <Link href="/" className="label-mono text-muted-foreground hover:text-primary">
            {SITE_NAME}
          </Link>
          <p className="label-mono text-primary">{setup ? 'SETUP / FIRST ADMIN' : 'ADMIN / ACCESS'}</p>
          <h1 className="text-3xl font-bold tracking-tight">{setup ? '관리자 계정 만들기' : '관리자 로그인'}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {setup
              ? '아직 관리자가 없습니다. 첫 계정을 만들면 이 화면은 닫히고 로그인만 가능해집니다.'
              : '포스팅을 작성하고 관리하려면 로그인하세요.'}
          </p>
        </div>
        <AdminAuthForm mode={setup ? 'setup' : 'login'} />
      </div>
    </main>
  )
}
