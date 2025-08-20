'use client'

import { useState, useEffect } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import PostsList from './PostsList'
import CreatePost from './CreatePost'
import SearchComponent from './SearchComponent'
import ProfileSection from './ProfileSection'
import SocialFeatures from './SocialFeatures'

interface Props {
  user: User
}

interface UserProfile {
  id: string
  username: string
  email: string
  bio?: string
  avatar_url?: string
  role: string
  created_at: string
}

export default function Dashboard({ user }: Props) {
  const { signOut } = useAuth()
  const [activeTab, setActiveTab] = useState<'feed' | 'search' | 'profile' | 'social'>('feed')
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const { data, error } = await supabase
          .from('users')
          .select('*')
          .eq('id', user.id)
          .single()
        
        if (error) {
          console.error('Error fetching profile:', error)
        } else {
          setUserProfile(data)
        }
      } catch (error) {
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, [user.id])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">SocialConnect</h1>
              <div className="hidden md:flex items-center text-sm text-gray-600">
                <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                  Backend Connected ✓
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {userProfile?.username || 'Loading...'}
                </div>
                <div className="text-xs text-gray-500">
                  {userProfile?.role === 'admin' ? '👑 Admin' : '👤 User'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-sm bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
          
          {/* Navigation Tabs */}
          <nav className="flex gap-6 mt-4 border-b">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'feed' 
                  ? 'text-blue-600 border-blue-600' 
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📰 Feed
            </button>
            <button
              onClick={() => setActiveTab('search')}
              className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'search' 
                  ? 'text-blue-600 border-blue-600' 
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              🔍 Search
            </button>
            <button
              onClick={() => setActiveTab('social')}
              className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'social' 
                  ? 'text-blue-600 border-blue-600' 
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              👥 Social
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'profile' 
                  ? 'text-blue-600 border-blue-600' 
                  : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              ⚙️ Profile
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <CreatePost user={user} onPostCreated={() => window.location.reload()} />
              <PostsList type="feed" user={user} />
            </div>
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Posts</span>
                    <span className="font-medium">Loading...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Following</span>
                    <span className="font-medium">Loading...</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Followers</span>
                    <span className="font-medium">Loading...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'search' && <SearchComponent user={user} />}
        
        {activeTab === 'social' && <SocialFeatures user={user} />}
        
        {activeTab === 'profile' && userProfile && (
          <ProfileSection user={user} userProfile={userProfile} setUserProfile={setUserProfile} />
        )}
      </main>
    </div>
  )
}
