import { useState } from 'react'
import { GoogleGenAI } from '@google/genai'
import ReactMarkdown from 'react-markdown'
import './App.css'


function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_key') || '')
  const [projName, setProjName] = useState('')
  const [notes, setNotes] = useState('')
  const [lang, setLang] = useState('Same as my notes')

  const [imgBase64, setImgBase64] = useState('')
  const [imgType, setImgType] = useState('')
  const [imgPreview, setImgPreview] = useState('')

  const [report, setReport] = useState('')
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)


  function handleKeyChange(e) {
    const val = e.target.value
    setApiKey(val)
    localStorage.setItem('gemini_key', val)
  }


  // convert uploaded image to base64 for gemini
  function handleImg(e) {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const fullData = reader.result
      setImgPreview(fullData)
      setImgBase64(fullData.split(',')[1])
      setImgType(file.type)
    }
    reader.readAsDataURL(file)
  }


  function removeImg() {
    setImgPreview('')
    setImgBase64('')
    setImgType('')
  }


  async function runAI() {
    setErr('')
    setCopied(false)

    if (!apiKey.trim()) {
      setErr('Please paste your Gemini API key first.')
      return
    }
    if (!notes.trim() && !imgBase64) {
      setErr('Write some site notes or upload a photo first.')
      return
    }

    setLoading(true)
    setReport('')

    const today = new Date().toLocaleDateString()

    const prompt = `
You are an experienced civil site engineer and HSE safety officer.
Turn these messy site notes (and photo if provided) into a clean, professional Daily Site Report.

Project Name: ${projName || 'Not specified'}
Date: ${today}
Report Language: ${lang} (If "Same as my notes", write in Arabic if notes are mainly Arabic, or English if mainly English).

Site Notes:
${notes || 'No text notes provided, rely on the attached site photo.'}

Format the output clearly with these exact sections:
1. General Info (Project & Date)
2. Executed Works Today
3. Manpower & Equipment
4. Issues / Delays / Obstacles
5. Plan for Tomorrow
6. Site Safety Checklist (HSE) - give 3 to 5 specific safety reminders based on the work and hazards mentioned in the notes or seen in the photo.

Keep it practical, direct, and easy to read for managers on WhatsApp or email.
`

    // fallback models list in case one is busy (503)
    const models = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.6-flash']

    const ai = new GoogleGenAI({ apiKey: apiKey.trim() })

    let contentToSend = prompt
    if (imgBase64) {
      contentToSend = [
        { inlineData: { mimeType: imgType, data: imgBase64 } },
        { text: prompt }
      ]
    }

    let gotResult = false
    let lastError = ''

    for (let i = 0; i < models.length; i++) {
      try {
        const res = await ai.models.generateContent({
          model: models[i],
          contents: contentToSend
        })
        setReport(res.text)
        gotResult = true
        break
      } catch (error) {
        lastError = error.message || String(error)
      }
    }

    if (!gotResult) {
      setErr('Could not generate report right now: ' + lastError)
    }

    setLoading(false)
  }


  function copyText() {
    if (!report) return
    navigator.clipboard.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }


  function makePdf() {
    window.print()
  }


  return (
    <div className="page-wrap">

      <div className="no-print">
        <h1>Smart Site Report & Safety Assistant</h1>
        <p className="sub">Turn messy site notes into an organized daily report + safety checklist.</p>

        <div className="card">
          <label>Gemini API Key (saved only in your browser)</label>
          <input
            type="password"
            placeholder="Paste your API key here..."
            value={apiKey}
            onChange={handleKeyChange}
          />

          <div className="row">
            <div className="col">
              <label>Project Name (optional)</label>
              <input
                type="text"
                placeholder="e.g. Building B - New Cairo"
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
              />
            </div>

            <div className="col">
              <label>Output Language</label>
              <select value={lang} onChange={(e) => setLang(e.target.value)}>
                <option value="Same as my notes">Same as my notes</option>
                <option value="Arabic">Arabic</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          <label>Quick / Messy Site Notes (Arabic or English)</label>
          <textarea
            rows="5"
            dir="auto"
            placeholder="Example: We poured the second-floor slab today with a crew of 14 workers. The concrete arrived an hour late, the scaffolding on the facade needs to be secured properly, and we’ll be stripping the formwork tomorrow..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <label>Site Photo (optional)</label>
          <input type="file" accept="image/*" onChange={handleImg} />

          {imgPreview && (
            <div className="preview-area">
              <img src={imgPreview} alt="site" />
              <button type="button" className="small-btn" onClick={removeImg}>Remove photo</button>
            </div>
          )}

          {err && <div className="err-box">{err}</div>}

          <button className="main-btn" onClick={runAI} disabled={loading}>
            {loading ? 'Generating Report...' : 'Generate Daily Report'}
          </button>
        </div>
      </div>


      {report && (
        <div className="report-section">
          <div className="actions no-print">
<button
  onClick={copyText}
  style={{
    backgroundColor: '#2563EB',
    color: '#FFFFFF',
    border: 'none',
    padding: '10px 18px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  }}
>
  {copied ? 'Copied!' : 'Copy for WhatsApp / Email'}
</button>
            <button onClick={makePdf} className="pdf-btn">
              Download / Save as PDF
            </button>
          </div>

          <div className="report-box" dir="auto">
            <ReactMarkdown>{report}</ReactMarkdown>
          </div>
        </div>
      )}

    </div>
  )
}

export default App