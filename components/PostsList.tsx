'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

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
}

export default function PostsList({ type, searchQuery }: Props) {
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
        alert(data.error || 'Failed to delete post')
      }
    } catch (err) {
      alert('Network error. Please try again.')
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
        // Refresh posts to show new comment count
        fetchPosts()
      } else {
        const data = await response.json()
        alert(data.error || 'Failed to add comment')
      }
    } catch (err) {
      alert('Network error. Please try again.')
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading posts...</div>
  }

  if (error) {
    return (
      <div className="text-red-600 text-center py-8 bg-red-50 rounded-lg">
        {error}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="text-gray-500 text-center py-8">
        {type === 'search' ? 'No posts found for your search.' : 'No posts in your feed yet.'}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <PostCard 
          key={post.id} 
          post={post} 
          onDelete={handleDeletePost}
          onAddComment={addComment}
        />
      ))}
    </div>
  )
}

interface PostCardProps {
  post: Post
  onDelete: (postId: string) => void
  onAddComment: (postId: string, text: string) => void
}

function PostCard({ post, onDelete, onAddComment }: PostCardProps) {
  const [commentText, setCommentText] = useState('')
  const [showCommentForm, setShowCommentForm] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setCurrentUser(user)
    }
    getCurrentUser()
  }, [])

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAddComment(post.id, commentText)
    setCommentText('')
    setShowCommentForm(false)
  }

  const canDelete = currentUser && (currentUser.id === post.author.id)

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
            {post.author.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{post.author.username}</h3>
            <p className="text-sm text-gray-500">
              {new Date(post.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
        {canDelete && (
          <button
            onClick={() => onDelete(post.id)}
            className="text-red-600 text-sm hover:text-red-800"
          >
            Delete
          </button>
        )}
      </div>
      
      <div className="mb-4">
        <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
        {post.category && (
          <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            {post.category}
          </span>
        )}
      </div>
      
      <div className="flex items-center gap-4 pt-4 border-t">
        <span className="text-sm text-gray-500">
          {post.comments?.[0]?.count || 0} comments
        </span>
        <button
          onClick={() => setShowCommentForm(!showCommentForm)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Add Comment
        </button>
      </div>
      
      {showCommentForm && (
        <form onSubmit={handleCommentSubmit} className="mt-4 pt-4 border-t">
          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              maxLength={500}
              required
            />
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
            >
              Post
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
