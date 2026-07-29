import { useState } from 'react'

const API_URL = 'http://127.0.0.1:8000'

const FURNISHING_OPTIONS = ['Furnished', 'Semi-Furnished', 'Unfurnished']
const TRANSACTION_OPTIONS = ['New Property', 'Resale']
const FACING_OPTIONS = ['East', 'West', 'North', 'South', 'North-East', 'North-West', 'South-East', 'South-West']
const OWNERSHIP_OPTIONS = ['Freehold', 'Leasehold', 'Co-operative Society', 'Power of Attorney']

const initialForm = {
  location: 'other',
  carpet_area_sqft: 1200,
  floor_num: 2,
  bathroom: 2,
  balcony: 1,
  furnishing: 'Semi-Furnished',
  transaction: 'Resale',
  ownership: 'Freehold',
  facing: 'East',
}

function App() {
  const [form, setForm] = useState(initialForm)
  const [locations, setLocations] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Load the list of allowed locations from the backend for the dropdown
  useState(() => {
    fetch(`${API_URL}/locations`)
      .then((res) => res.json())
      .then((data) => setLocations(data.locations || []))
      .catch(() => setLocations([]))
  }, [])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!form.carpet_area_sqft || form.carpet_area_sqft <= 0) {
      setError('المساحة لازم تكون رقم أكبر من صفر')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}))
        throw new Error(errData.detail || 'حصل خطأ في السيرفر')
      }

      const data = await response.json()
      setResult(data.predicted_price)
    } catch (err) {
      setError(err.message || 'مقدرناش نتواصل مع السيرفر. تأكدي إن الـ backend شغال.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <header className="header">
        <span className="eyebrow">تقدير سعر عقار</span>
        <h1>House Price Predictor</h1>
        <p className="subtitle">
          دخّلي مواصفات العقار وهيتوقعلك السعر بناءً على موديل مدرّب على بيانات حقيقية.
        </p>
      </header>

      <div className="layout">
        <form className="card" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="location">الموقع</label>
            <select
              id="location"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
            >
              <option value="other">آخر (مش في القائمة)</option>
              {locations.filter((l) => l !== 'other').map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="carpet_area_sqft">
              المساحة <span className="hint">(قدم مربع)</span>
            </label>
            <input
              id="carpet_area_sqft"
              type="number"
              min="1"
              value={form.carpet_area_sqft}
              onChange={(e) => handleChange('carpet_area_sqft', Number(e.target.value))}
              required
            />
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="floor_num">رقم الدور</label>
              <input
                id="floor_num"
                type="number"
                min="-1"
                max="50"
                value={form.floor_num}
                onChange={(e) => handleChange('floor_num', Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="bathroom">عدد الحمامات</label>
              <input
                id="bathroom"
                type="number"
                min="0"
                max="10"
                value={form.bathroom}
                onChange={(e) => handleChange('bathroom', Number(e.target.value))}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="balcony">عدد البلكونات</label>
            <input
              id="balcony"
              type="number"
              min="0"
              max="10"
              value={form.balcony}
              onChange={(e) => handleChange('balcony', Number(e.target.value))}
            />
          </div>

          <div className="field">
            <label htmlFor="furnishing">حالة الفرش</label>
            <select
              id="furnishing"
              value={form.furnishing}
              onChange={(e) => handleChange('furnishing', e.target.value)}
            >
              {FURNISHING_OPTIONS.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="transaction">نوع الصفقة</label>
            <select
              id="transaction"
              value={form.transaction}
              onChange={(e) => handleChange('transaction', e.target.value)}
            >
              {TRANSACTION_OPTIONS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="ownership">نوع الملكية</label>
              <select
                id="ownership"
                value={form.ownership}
                onChange={(e) => handleChange('ownership', e.target.value)}
              >
                {OWNERSHIP_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="facing">اتجاه العقار</label>
              <select
                id="facing"
                value={form.facing}
                onChange={(e) => handleChange('facing', e.target.value)}
              >
                {FACING_OPTIONS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'جاري الحساب...' : 'احسب السعر المتوقع'}
          </button>

          {error && <p className="error">{error}</p>}
        </form>

        <div className="result-panel">
          <span className="result-label">السعر المتوقع</span>
          {result !== null ? (
            <div className="result-value">
              ₹{result.toLocaleString()}
            </div>
          ) : (
            <div className="result-placeholder">
              املي البيانات ودوسي "احسب" عشان تشوفي النتيجة هنا
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
