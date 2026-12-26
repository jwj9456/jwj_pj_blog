import type { Metadata } from 'next'
import { withBasePath } from '@/lib/assets'
import type { Post } from './types'

export function postMetadata(post?: Post): Metadata {
  if (!post) return { title: '포스팅을 찾을 수 없습니다' }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: 'article',
      publishedTime: post.publishedAt ?? undefined,
      images: post.thumbnailUrl ? [withBasePath(post.thumbnailUrl)] : undefined,
    },
  }
}

export const postsArchiveMetadata: Metadata = {
  title: '전체 포스팅',
  description: '인터페이스 설계와 프런트엔드 개발에 관한 모든 기록을 검색하고 필터링하세요.',
}
