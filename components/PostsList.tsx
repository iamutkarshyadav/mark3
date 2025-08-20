'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'

interface Post {
  id: string
  content: string
  category?: string
  created_at: string
  author: {
    id: string
    username: string
    avatar_url?: string
  }
  comments?: { count: number }[]
}

interface Props {
  type: 'feed' | 'search'
  searchQuery?: string
  user: User
}

export default function PostsList({ type, searchQuery, user }: Props) {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchPosts()
  }, [type, searchQuery])

  const fetchPosts = async () => {
    setLoading(true)
    setError('')

    try {
      let url = '/api/posts/feed'
      if (type === 'search' && searchQuery) {
        url = `/api/search/posts?query=${encodeURIComponent(searchQuery)}`
      }

      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setPosts(data.posts || [])
      } else {
        setError(data.error || 'Failed to fetch posts')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post?')) return

    try {
      const response = await fetch(`/api/posts/delete/${postId}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setPosts(posts.filter(post => post.id !== postId))
      } else {
        const data = await response.json()
        alert(`❌ ${data.error || 'Failed to delete post'}`)
      }
    } catch (err) {
      alert('❌ Network error. Please try again.')
    }
  }

  const addComment = async (postId: string, text: string) => {
    if (!text.trim()) return

    try {
      const response = await fetch('/api/comments/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          post_id: postId,
          text: text.trim()
        }),
      })

      if (response.ok) {
        fetchPosts() // Refresh posts to show new comment count
      } else {
        const data = await response.json()
        alert(`❌ ${data.error || 'Failed to add comment'}`)
      }
    } catch (err) {
      alert('❌ Network error. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <div className="text-gray-600">Loading posts...</div>
        <div className="text-sm text-gray-500 mt-2">
          📡 API: {type === 'search' ? '/api/search/posts' : '/api/posts/feed'}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <div className="text-red-800 font-medium mb-2">❌ {error}</div>
        <button 
          onClick={fetchPosts}
          className="text-red-600 hover:text-red-800 underline text-sm"
        >
          Try again
        </button>
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-6xl mb-4">📝</div>
        <div className="text-gray-600 font-medium mb-2">
          {type === 'search' ? 'No posts found for your search.' : 'No posts in your feed yet.'}
        </div>
        <div className="text-sm text-gray-500">
          {type !== 'search' && 'Create your first post or follow some users to see their content!'}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="text-sm text-gray-600 flex items-center justify-between">
          <span>📊 Found {posts.length} posts</span>
          <span>🔗 API: {type === 'search' ? '/api/search/posts' : '/api/posts/feed'}</span>
        </div>
      </div>
      
      {posts.map((post) => (
        <PostCard 
          key={post.id} 
          post={post} 
          onDelete={handleDeletePost}
          onAddComment={addComment}
          currentUser={user}
        />
      ))}
    </div>
  )
}

interface PostCardProps {
  post: Post
  onDelete: (postId: string) => void
  onAddComment: (postId: string, text: string) => void
  currentUser: User
}

function PostCard({ post, onDelete, onAddComment, currentUser }: PostCardProps) {
  const [commentText, setCommentText] = useState('')
  const [showCommentForm, setShowCommentForm] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [loadingComments, setLoadingComments] = useState(false)

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAddComment(post.id, commentText)
    setCommentText('')
    setShowCommentForm(false)
  }

  const fetchComments = async () => {
    if (showComments) {
      setShowComments(false)
      return
    }

    setLoadingComments(true)
    try {
      const response = await fetch(`/api/comments/post/${post.id}`)
      const data = await response.json()
      if (response.ok) {
        setComments(data.comments || [])
        setShowComments(true)
      }
    } catch (err) {
      console.error('Failed to fetch comments:', err)
    } finally {
      setLoadingComments(false)
    }
  }

  const canDelete = currentUser && (currentUser.id === post.author.id)

  return (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
            {post.author.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{post.author.username}</h3>
            <p className="text-sm text-gray-500">
              {new Date(post.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        </div>
        {canDelete && (
          <button
            onClick={() => onDelete(post.id)}
            className="text-red-600 hover:text-red-800 text-sm px-3 py-1 rounded-md hover:bg-red-50 transition-colors"
          >
            🗑️ Delete
          </button>
        )}
      </div>
      
      <div className="mb-4">
        <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{post.content}</p>
        {post.category && (
          <span className="inline-block mt-3 px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
            #{post.category}
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
        <button
          onClick={fetchComments}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-blue-600 transition-colors"
          disabled={loadingComments}
        >
          {loadingComments ? (
            <div className="w-4 h-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600"></div>
          ) : (
            <span>💬</span>
          )}
          {post.comments?.[0]?.count || 0} comments
        </button>
        <button
          onClick={() => setShowCommentForm(!showCommentForm)}
          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition-colors"
        >
          ✍️ Add Comment
        </button>
      </div>
      
      {showCommentForm && (
        <form onSubmit={handleCommentSubmit} className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a thoughtful comment..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              maxLength={500}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Post
            </button>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            📡 API: /api/comments/create
          </div>
        </form>
      )}

      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="text-sm text-gray-600 mb-3">
            📡 API: /api/comments/post/{post.id}
          </div>
          {comments.length === 0 ? (
            <p className="text-gray-500 text-sm">No comments yet. Be the first to comment!</p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment: any) => (
                <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{comment.author?.username}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800">{comment.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
