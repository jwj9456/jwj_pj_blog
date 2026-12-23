export type PostStatus = 'draft' | 'published'

export type Post = {
  id: string
  slug: string
  title: string
  excerpt: string
  content: string
  thumbnailUrl: string | null
  category: string
  tags: string[]
  author: string
  status: PostStatus
  relatedPostIds: string[]
  createdAt: string
  updatedAt: string
  publishedAt: string | null
}

/** Card-level data: everything except the body. */
export type PostSummary = Omit<Post, 'content'>

/** Editable working copy stored in post_drafts. */
export type PostDraft = {
  postId: string
  slug: string
  title: string
  excerpt: string
  content: string
  thumbnailUrl: string | null
  category: string
  tags: string[]
  author: string
  relatedPostIds: string[]
  updatedAt: string
}

export type DraftInput = Omit<PostDraft, 'postId' | 'updatedAt' | 'author'>

export type AdminPostRow = {
  id: string
  title: string
  slug: string
  category: string
  status: PostStatus
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  hasUnpublishedChanges: boolean
}

export type FieldErrors = Partial<Record<keyof DraftInput, string>>

export type ActionResult<T = undefined> =
  | { ok: true; data: T; message?: string }
  | { ok: false; error: string; fieldErrors?: FieldErrors }
