import { useState } from 'react'
import './App.css'

function App() {
  const [longUrl, setLongUrl] = useState('')
  const [shortUrl, setShortUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [urlHistory, setUrlHistory] = useState([])

  const shortenUrl = async () => {
    if (!longUrl.trim()) {
      setError('Please enter a valid URL')
      return
    }

    // Basic URL validation
    try {
      new URL(longUrl)
    } catch {
      setError('Please enter a valid URL (include http:// or https://)')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      const response = await fetch('http://localhost:3000/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ longUrl }),
      })

      if (!response.ok) {
        throw new Error('Failed to shorten URL')
      }

      const data = await response.json()
      setShortUrl(data.shortUrl)
      setUrlHistory(prev => [{ longUrl, shortUrl: data.shortUrl, timestamp: new Date() }, ...prev.slice(0, 4)])
      setLongUrl('')
    } catch (err) {
      setError('Failed to shorten URL. Make sure the backend server is running.')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = async (url) => {
    try {
      await navigator.clipboard.writeText(url)
      alert('URL copied to clipboard!')
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="app">
      <div className="container">
        <h1>🔗 URL Shortener</h1>
        <p className="subtitle">Shorten your long URLs quickly and easily</p>
        
        <div className="url-form">
          <div className="input-group">
            <input
              type="url"
              value={longUrl}
              onChange={(e) => setLongUrl(e.target.value)}
              placeholder="Enter your long URL here (e.g., https://example.com)"
              className="url-input"
              onKeyPress={(e) => e.key === 'Enter' && shortenUrl()}
            />
            <button 
              onClick={shortenUrl} 
              disabled={loading}
              className="shorten-btn"
            >
              {loading ? 'Shortening...' : 'Shorten'}
            </button>
          </div>
          
          {error && <div className="error">{error}</div>}
          
          {shortUrl && (
            <div className="result">
              <h3>✅ Your shortened URL:</h3>
              <div className="short-url-container">
                <input 
                  type="text" 
                  value={shortUrl} 
                  readOnly 
                  className="short-url-input"
                />
                <button 
                  onClick={() => copyToClipboard(shortUrl)}
                  className="copy-btn"
                >
                  📋 Copy
                </button>
              </div>
            </div>
          )}
        </div>

        {urlHistory.length > 0 && (
          <div className="history">
            <h3>📋 Recent URLs</h3>
            <div className="history-list">
              {urlHistory.map((item, index) => (
                <div key={index} className="history-item">
                  <div className="history-urls">
                    <div className="original-url">
                      <strong>Original:</strong> 
                      <span title={item.longUrl}>
                        {item.longUrl.length > 50 ? item.longUrl.substring(0, 50) + '...' : item.longUrl}
                      </span>
                    </div>
                    <div className="short-url">
                      <strong>Short:</strong> 
                      <span>{item.shortUrl}</span>
                      <button 
                        onClick={() => copyToClipboard(item.shortUrl)}
                        className="copy-btn-small"
                      >
                        📋
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="info">
          <p>💡 <strong>How it works:</strong></p>
          <ul>
            <li>Enter any long URL in the input field above</li>
            <li>Click "Shorten" to generate a short URL</li>
            <li>Use the short URL to redirect to your original link</li>
            <li>Copy URLs to clipboard with the copy button</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default App
