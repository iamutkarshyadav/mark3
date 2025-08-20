import { supabase } from './supabase'

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null
  return user
}

export async function getUserProfile(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error) return null
  return data
}

export async function canModifyPost(postId: string, userId: string): Promise<boolean> {
  const userProfile = await getUserProfile(userId)
  if (!userProfile) return false
  
  if (userProfile.role === 'admin') return true
  
  const { data: post } = await supabase
    .from('posts')
    .select('author_id')
    .eq('id', postId)
    .single()
  
  return post?.author_id === userId
}

export async function canModifyComment(commentId: string, userId: string): Promise<boolean> {
  const userProfile = await getUserProfile(userId)
  if (!userProfile) return false
  
  if (userProfile.role === 'admin') return true
  
  const { data: comment } = await supabase
    .from('comments')
    .select('author_id')
    .eq('id', commentId)
    .single()
  
  return comment?.author_id === userId
}
