import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import api from '../services/api'

export default function Upload() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isGuest, setIsGuest] = useState(false)
  const [guestUploadLocked, setGuestUploadLocked] = useState(false)

  useEffect(() => {
    const userId = localStorage.getItem('user_id')
    const guestUploadCount = localStorage.getItem('guest_upload_count')
    setIsGuest(!userId)

    if (!userId && guestUploadCount && parseInt(guestUploadCount) >= 1) {
      setError('You have used your one-time guest upload. Please sign up to continue.')
      setGuestUploadLocked(true)
    } else {
      setGuestUploadLocked(false)
    }

  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile)
      setError(null)
    } else {
      setError('Please select a valid PDF file')
      setFile(null)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    setError(null)
    
    try {
      const userId = localStorage.getItem('user_id')
      const guestUploadCount = localStorage.getItem('guest_upload_count')

      if (!userId) {
        if (guestUploadCount && parseInt(guestUploadCount) >= 1) {
          throw new Error('You have used your one-time guest upload. Please sign up to continue.')
        }
      }

      await api.uploadResume(userId || 'guest', file)

      if (!userId) {
        const currentCount = guestUploadCount ? parseInt(guestUploadCount) : 0
        localStorage.setItem('guest_upload_count', (currentCount + 1).toString())
      }

      router.push('/?view=dashboard', undefined, { shallow: true })
    } catch (err: any) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Premium Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 tracking-tight">
            <span className="gradient-text">Upload Your Resume</span>
          </h1>
          <p className="text-stone-500 text-lg font-light max-w-xl mx-auto">
            Let AI analyze your skills and experience to create personalized career recommendations
          </p>
        </div>

        <div className="glass-card p-10">
          {/* Upload Zone */}
          <div>
            <label htmlFor="resume-upload" className="block">
              <div className={`
                border-2 border-dashed rounded-3xl p-14 text-center transition-all duration-500
                ${file 
                  ? 'border-indigo-400 bg-indigo-50/50' 
                  : 'border-stone-300 hover:border-indigo-400 hover:bg-stone-50 cursor-pointer'
                }
              `}>
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                
                {file ? (
                  <div className="space-y-4">
                    <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/25">
                      <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-stone-900 mb-1">{file.name}</p>
                      <p className="text-sm text-stone-500">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setFile(null)
                      }}
                      className="text-stone-400 hover:text-stone-600 text-sm font-medium transition-colors"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-24 h-24 mx-auto rounded-3xl bg-stone-100 flex items-center justify-center border border-stone-200 group-hover:border-indigo-400 transition-colors">
                      <svg className="w-12 h-12 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-stone-900 mb-2">Drop your resume here</p>
                      <p className="text-sm text-stone-500">or click to browse</p>
                    </div>
                    <p className="text-xs text-stone-400">PDF files only, max 10MB</p>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

        </div>

        <div className="mt-6 glass-card p-6">
          {/* Upload Button */}
          <button
            onClick={handleUpload}
            disabled={!file || uploading || (isGuest && guestUploadLocked)}
            className="w-full gradient-btn py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing Resume...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Analyze Resume
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
