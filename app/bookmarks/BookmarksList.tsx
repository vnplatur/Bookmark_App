'use client'

import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'

interface Bookmark {
  id: string
  title: string
  url: string
  created_at: string
  user_id: string
}

export default function BookmarksList({ userId }: { userId: string }) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('connecting')

  const supabase = createClient()
  const fetchBookmarks = async () => {
      console.log('📥 Fetching bookmarks...')
      const { data, error } = await supabase
        .from('bookmarks')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('❌ Fetch error:', error)
      } else {
        console.log('✅ Fetched', data?.length || 0, 'bookmarks')
        setBookmarks(data || [])
      }
      setLoading(false)
    }
  useEffect(() => {
    

    console.log('🔵 Initializing for user:', userId)

    // Fetch initial bookmarks
    

    fetchBookmarks()

    // Set up real-time subscription
    console.log('🔔 Setting up real-time subscription')
    
    const channel = supabase
      .channel('bookmarks-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          console.log('🎉 REALTIME EVENT:', payload.eventType)
          console.log('   Payload:', payload)
          
          if (payload.eventType === 'INSERT') {
            console.log('   ➕ Adding bookmark to state')
            const newBookmark = payload.new as Bookmark
            setBookmarks((current) => {
              if (current.some(b => b.id === newBookmark.id)) {
                console.log('   ⚠️  Duplicate detected, skipping')
                return current
              }
              console.log('   ✅ Added to UI!')
              return [newBookmark, ...current]
            })
          } else if (payload.eventType === 'DELETE') {
            console.log('   ➖ Removing bookmark from state')
            setBookmarks((current) => {
              const filtered = current.filter(b => b.id !== payload.old.id)
              console.log('   ✅ Removed from UI!')
              return filtered
            })
          } else if (payload.eventType === 'UPDATE') {
            console.log('   ✏️  Updating bookmark in state')
            setBookmarks((current) =>
              current.map(b =>
                b.id === payload.new.id ? (payload.new as Bookmark) : b
              )
            )
            console.log('   ✅ Updated in UI!')
          }
        }
      )
      .subscribe((status) => {
        console.log('📡 Subscription status:', status)
        setConnectionStatus(status)
        
        if (status === 'SUBSCRIBED') {
          console.log('✅✅✅ REALTIME IS CONNECTED! ✅✅✅')
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Channel error - check Supabase settings')
        } else if (status === 'TIMED_OUT') {
          console.error('❌ Connection timed out')
        } else if (status === 'CLOSED') {
          console.log('🔴 Channel closed')
        }
      })

    // Cleanup
    return () => {
      console.log('🧹 Cleaning up subscription')
      supabase.removeChannel(channel)
    }
  }, [userId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || !url.trim()) {
      alert('Please fill in both fields')
      return
    }

    setSubmitting(true)
    const supabase = createClient()

    console.log('📝 Inserting bookmark...')
    const { data, error } = await supabase
      .from('bookmarks')
      .insert([{
        title: title.trim(),
        url: url.trim(),
        user_id: userId,
      }])
      .select()

    if (error) {
      console.error('❌ Insert error:', error)
      alert('Error adding bookmark: ' + error.message)
    } else {
      console.log('✅ Bookmark inserted:', data)
      console.log('⏳ Waiting for realtime event to update UI...')
      setTitle('')
      setUrl('')
    }
    fetchBookmarks() // Ensure UI is updated immediately
    setSubmitting(false)
  }

  const handleDelete = async (id: string) => {
    const supabase = createClient()
    
    console.log('🗑️  Deleting bookmark:', id)
    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('❌ Delete error:', error)
      alert('Error deleting bookmark: ' + error.message)
    } else {
      console.log('✅ Deleted from database')
      console.log('⏳ Waiting for realtime event to update UI...')
    }
  }

  return (
    <div className="space-y-6">
      {/* Connection Status Badge */}
      {connectionStatus !== 'SUBSCRIBED' && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          Realtime status: {connectionStatus} - Attempting to connect...
        </div>
      )}

      {/* Add Bookmark Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Add New Bookmark
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="My favorite website"
              disabled={submitting}
            />
          </div>
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
              URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://example.com"
              disabled={submitting}
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Adding...' : 'Add Bookmark'}
          </button>
        </form>
      </div>

      {/* Bookmarks List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Your Bookmarks
        </h2>
        
        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No bookmarks yet. Add your first one above!
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition duration-150"
              >
                <div className="flex-1 min-w-0 mr-4">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {bookmark.title}
                  </h3>
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 truncate block"
                  >
                    {bookmark.url}
                  </a>
                  <p className="text-xs text-gray-500 mt-1">
                    Added {new Date(bookmark.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(bookmark.id)}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition duration-200 flex-shrink-0"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
