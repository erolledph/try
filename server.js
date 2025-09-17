const express = require('express')
const path = require('path')
const metascraper = require('metascraper')([
  require('metascraper-description')(),
  require('metascraper-image')(),
  require('metascraper-logo')(),
  require('metascraper-title')(),
  require('metascraper-url')()
])
const got = require('got')

const app = express()

// Serve static files (including index.html)
app.use(express.static('.'))

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*')
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept')
  next()
})

app.get('/metascraper', async (req, res) => {
  try {
    const { url: targetUrl } = req.query
    
    if (!targetUrl) {
      return res.status(400).json({ error: 'URL parameter is required' })
    }
    
    const { body: html, url } = await got(targetUrl)
    const metadata = await metascraper({ html, url })

    res.json({
      data: metadata
    })
  } catch (error) {
    console.error('Error scraping metadata:', error)
    res.status(500).json({ 
      error: 'Failed to scrape metadata: ' + error.message 
    })
  }
})

app.listen(8000, () => {
  console.log('Server running on http://localhost:8000')
})
