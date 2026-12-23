import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

const LETTERS = 'INTERFACE'.split('')

export function Hero({ postCount }: { postCount: number }) {
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-6xl px-5 pt-12 md:px-8 md:pt-20">
      <h1 id="hero-title" className="sr-only">
        INTERFACE/LOG — 인터페이스 설계 노트
      </h1>
      <div
        aria-hidden="true"
        className="grid grid-cols-9 border border-border bg-background"
      >
        {LETTERS.map((letter, i) => (
          <span
            key={i}
            style={{ animationDelay: `${i * 60}ms` }}
            className="flex aspect-[3/5] items-center justify-center border-r border-border font-mono text-[11vw] font-medium leading-none text-foreground last:border-r-0 animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700 md:text-[7.5rem]"
          >
            {letter}
          </span>
        ))}
      </div>

      <div className="flex flex-col gap-10 border-x border-b border-border px-5 py-10 md:flex-row md:items-end md:justify-between md:px-10 md:py-14">
        <div className="flex max-w-xl flex-col gap-5">
          <p className="label-mono text-primary">/ LOG</p>
          <p className="text-3xl font-medium tracking-tight text-balance md:text-4xl">
            화면이 아니라, 동작하는 시스템을 기록합니다.
          </p>
          <p className="leading-relaxed text-muted-foreground text-pretty">
            인터페이스 설계, 디자인 시스템, 프런트엔드 개발에서 실험하고 배운 것들을 정리합니다.
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <Link
            href="/posts"
            className="group inline-flex items-center gap-3 border border-foreground/80 px-6 py-3.5 font-mono text-sm tracking-[0.2em] transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
          >
            전체 포스팅 보기
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground">
            {String(postCount).padStart(2, '0')} ENTRIES
          </p>
        </div>
      </div>
    </section>
  )
}
