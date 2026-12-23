'use client'

import { useActionState } from 'react'
import { adminSignIn, createFirstAdmin, type AuthFormState } from '@/app/admin/auth-actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function Field({
  id,
  label,
  error,
  ...props
}: { id: string; label: string; error?: string } & React.ComponentProps<'input'>) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} className="label-mono text-muted-foreground">
        {label}
      </Label>
      <Input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="h-11 rounded-none"
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export function AdminAuthForm({ mode }: { mode: 'login' | 'setup' }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    mode === 'setup' ? createFirstAdmin : adminSignIn,
    undefined,
  )
  const fe = state?.fieldErrors ?? {}

  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {mode === 'setup' && (
        <Field id="displayName" label="표시 이름" autoComplete="name" required maxLength={40} error={fe.displayName} />
      )}
      <Field id="email" label="이메일" type="email" autoComplete="email" required error={fe.email} />
      <Field
        id="password"
        label="비밀번호"
        type="password"
        autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
        required
        minLength={mode === 'setup' ? 10 : undefined}
        error={fe.password}
      />
      {state?.error && (
        <p role="alert" className="border border-destructive/50 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-11 rounded-none font-mono tracking-[0.15em]">
        {pending ? '처리 중…' : mode === 'setup' ? '계정 만들고 시작하기' : '로그인'}
      </Button>
    </form>
  )
}
