'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export type AuthFormState = { error?: string; fieldErrors?: Record<string, string> } | undefined

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function adminSignIn(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') ?? '').trim().slice(0, 254)
  const password = String(formData.get('password') ?? '').slice(0, 128)
  if (!EMAIL.test(email) || !password)
    return { error: '이메일과 비밀번호를 입력해 주세요.' }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    if (error.code === 'email_not_confirmed') return { error: '이메일 인증이 완료되지 않은 계정입니다.' }
    if (error.status === 429) return { error: '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.' }
    if (error.code === 'invalid_credentials' || error.status === 400)
      return { error: '이메일 또는 비밀번호가 올바르지 않습니다.' }
    console.error('[admin] sign-in failed', error.code, error.status)
    return { error: '로그인 중 예기치 않은 오류가 발생했습니다.' }
  }

  const { data: admin } = await supabase
    .from('admins')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()
  if (!admin) {
    await supabase.auth.signOut()
    return { error: '이메일 또는 비밀번호가 올바르지 않습니다.' }
  }
  redirect('/admin/posts')
}

async function hasAnyAdmin(): Promise<boolean> {
  const service = createServiceClient()
  const { count, error } = await service.from('admins').select('user_id', { count: 'exact', head: true })
  if (error) throw new Error('관리자 정보를 확인하지 못했습니다.')
  return (count ?? 0) > 0
}

function canBootstrapAdmin(): boolean {
  return process.env.NODE_ENV === 'development' && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
}

export async function needsAdminSetup(): Promise<boolean> {
  return canBootstrapAdmin() && !(await hasAnyAdmin())
}

/** Creates the first admin in local development. */
export async function createFirstAdmin(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (!canBootstrapAdmin()) return { error: '관리자 계정은 Supabase에서 등록해 주세요.' }

  const displayName = String(formData.get('displayName') ?? '').trim().slice(0, 40)
  const email = String(formData.get('email') ?? '').trim().slice(0, 254)
  const password = String(formData.get('password') ?? '').slice(0, 128)

  const fieldErrors: Record<string, string> = {}
  if (!displayName) fieldErrors.displayName = '표시할 이름을 입력해 주세요.'
  if (!EMAIL.test(email)) fieldErrors.email = '올바른 이메일 주소를 입력해 주세요.'
  if (password.length < 10) fieldErrors.password = '비밀번호는 10자 이상이어야 합니다.'
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  if (await hasAnyAdmin()) return { error: '이미 관리자 계정이 있습니다. 로그인해 주세요.' }

  const service = createServiceClient()
  const { data, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })
  if (error || !data.user) {
    if (error?.code === 'weak_password') return { fieldErrors: { password: '더 강한 비밀번호를 사용해 주세요.' } }
    console.error('[admin] create user failed', error?.code)
    return { error: '계정을 만들지 못했습니다. 다른 이메일로 시도해 주세요.' }
  }

  const { error: insertError } = await service
    .from('admins')
    .insert({ user_id: data.user.id, display_name: displayName })
  if (insertError) {
    await service.auth.admin.deleteUser(data.user.id)
    return { error: '관리자 등록에 실패했습니다. 다시 시도해 주세요.' }
  }

  // Existing seed posts were authored by a placeholder; attribute them to the first admin.
  await service.from('posts').update({ author: displayName }).eq('author', 'INTERFACE 샘플')
  await service.from('post_drafts').update({ author: displayName }).eq('author', 'INTERFACE 샘플')

  const supabase = await createClient()
  await supabase.auth.signInWithPassword({ email, password })
  redirect('/admin/posts')
}
