import React, { useCallback, useEffect, useState } from 'react'

const css = `
.accounts-layout { display: grid; grid-template-columns: 1fr 380px; gap: 16px; height: calc(100vh - var(--topbar-h) - 56px); }
.accounts-left { display: flex; flex-direction: column; gap: 12px; overflow: hidden; }
.accounts-right { overflow-y: auto; }

.filters-bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.filters-bar input { flex: 1; min-width: 160px; }
.filters-bar select { min-width: 120px; }

.acc-table-wrap { flex: 1; overflow-y: auto; background: var(--bg-panel); border: 1px solid var(--border); border-radius: var(--radius-lg); }
.acc-table { width: 100%; border-collapse: collapse; }
.acc-table th {
  text-align: left; padding: 10px 14px;
  font-size: 10.5px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase;
  color: var(--text-muted); background: var(--bg);
  border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 2;
}
.acc-table td { padding: 10px 14px; border-bottom: 1px solid var(--border); font-size: 13px; vertical-align: middle; }
.acc-table tr:last-child td { border-bottom: none; }
.acc-table tr { cursor: pointer; transition: background 100ms; }
.acc-table tr:hover td { background: var(--bg-hover); }
.acc-table tr.selected td { background: var(--accent-light); }

.acc-name-cell { font-weight: 600; color: var(--text-primary); }
.acc-id-cell { font-family: var(--font-mono); font-size: 11.5px; color: var(--text-muted); }
.acc-bal { font-family: var(--font-mono); font-size: 12px; }

.score-pill {
  display: inline-flex; align-items: center; justify-content: center;
  width: 42px; height: 22px; border-radius: 4px;
  font-family: var(--font-mono); font-size: 11px; font-weight: 700;
}
.score-high { background: #dcfce7; color: #16773c; }
.score-med { background: #fef3c7; color: #b45309; }
.score-low { background: #fee2e2; color: #b91c1c; }
.score-none { background: var(--bg); color: var(--text-muted); }

.pagination { display: flex; align-items: center; gap: 8px; padding: 10px 0; }
.page-btn { padding: 5px 12px; border-radius: 4px; border: 1px solid var(--border); background: var(--bg-panel); cursor: pointer; font-size: 12px; color: var(--text-secondary); }
.page-btn:hover:not(:disabled) { background: var(--bg-hover); }
.page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.page-info { font-size: 12px; color: var(--text-muted); margin: 0 auto; font-family: var(--font-mono); }

.detail-panel { background: var(--bg-panel); border: 1px solid var(--border); border-radius: var(--radius-lg); overflow: hidden; }
.detail-header { padding: 18px 20px; border-bottom: 1px solid var(--border); background: var(--bg); }
.detail-name { font-family: var(--font-head); font-size: 17px; font-weight: 800; color: var(--text-primary); }
.detail-id { font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); margin-top: 3px; }
.detail-body { padding: 18px 20px; }

.detail-score-block {
  background: var(--bg); border: 1px solid var(--border); border-radius: var(--radius);
  padding: 14px; margin-bottom: 16px; display: grid; grid-template-columns: 1fr 1fr 1fr;
  gap: 8px; text-align: center;
}
.dsb-label { font-size: 9.5px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); }
.dsb-val { font-family: var(--font-mono); font-size: 16px; font-weight: 700; color: var(--text-primary); margin-top: 2px; }
.dsb-sub { font-size: 9px; color: var(--text-muted); margin-top: 1px; }

.info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
.info-label { font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 2px; }
.info-val { font-size: 13px; color: var(--text-primary); }

.flags-section { margin-bottom: 16px; }
.flag-item { display: flex; gap: 8px; align-items: flex-start; padding: 8px 10px; border-radius: 5px; background: var(--danger-light); border: 1px solid rgba(230, 162, 168, 0.28); margin-bottom: 6px; }
.flag-type { font-size: 10px; font-weight: 700; color: var(--danger); letter-spacing: 0.05em; white-space: nowrap; }
.flag-detail { font-size: 11.5px; color: var(--text-secondary); }

.msg-tabs { display: flex; gap: 0; border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; margin-bottom: 12px; }
.msg-tab { flex: 1; padding: 7px; text-align: center; font-size: 11px; font-weight: 600; cursor: pointer; background: var(--bg); color: var(--text-muted); border: none; transition: var(--transition); }
.msg-tab.active { background: var(--accent); color: #09100d; }
.msg-content { font-size: 12px; line-height: 1.6; color: var(--text-secondary); background: var(--bg); padding: 10px; border-radius: var(--radius); border: 1px solid var(--border); white-space: pre-wrap; max-height: 120px; overflow-y: auto; }

.rec-block { background: var(--accent-light); border: 1px solid rgba(127, 215, 185, 0.22); border-radius: var(--radius); padding: 12px; margin-bottom: 12px; }
.rec-priority { font-size: 10px; font-weight: 700; letter-spacing: 0.07em; text-transform: uppercase; color: var(--accent); margin-bottom: 4px; }
.rec-strategy { font-size: 12px; color: var(--text-primary); line-height: 1.5; }
.rec-meta { display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap; }
.rec-meta-item { font-size: 11px; color: var(--accent); }

.detail-empty {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 300px; color: var(--text-muted); gap: 8px;
}
.detail-empty-icon { font-size: 36px; opacity: 0.3; }
.detail-empty-text { font-size: 13px; }

.csv-upload-area {
  border: 1.5px dashed var(--border-strong); border-radius: var(--radius-lg);
  padding: 24px; text-align: center; cursor: pointer; transition: var(--transition);
  background: var(--bg-panel);
}
.csv-upload-area:hover { border-color: var(--accent); background: var(--accent-light); }
.csv-upload-area.dragging { border-color: var(--accent); background: var(--accent-light); }
.csv-result { background: var(--success-light); border: 1px solid rgba(152, 216, 143, 0.28); border-radius: var(--radius); padding: 12px; margin-top: 10px; font-size: 12.5px; color: var(--success); }

.score-btn { width: 100%; margin-top: 8px; }
.detail-actions { display: flex; align-items: center; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
.detail-status { font-size: 11px; color: var(--text-muted); }
.detail-status.success { color: var(--success); }
.detail-status.error { color: var(--danger); }
.delivery-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--bg);
  margin-bottom: 14px;
  flex-wrap: wrap;
}
.delivery-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: var(--text-muted);
}
.delivery-dot.submitted { background: var(--success); }
.delivery-dot.failed { background: var(--danger); }
.delivery-copy { font-size: 11px; color: var(--text-secondary); }
.delivery-copy strong { color: var(--text-primary); font-weight: 700; }

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 120;
  padding: 20px;
}

.modal-card {
  width: min(560px, 100%);
  background: var(--bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: 20px;
}

.modal-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.modal-title {
  color: var(--text-primary);
  font-family: var(--font-head);
  font-size: 18px;
  font-weight: 800;
}

.modal-sub {
  color: var(--text-muted);
  font-size: 12px;
  margin-top: 4px;
}

.modal-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field.full {
  grid-column: 1 / -1;
}

.field label {
  color: var(--text-muted);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.check-row {
  display: flex;
  gap: 16px;
  margin-top: 10px;
  flex-wrap: wrap;
}

.check-row label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--text-secondary);
  font-size: 12px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

@media (max-width: 960px) {
  .accounts-layout {
    grid-template-columns: 1fr;
    height: auto;
  }
}

@media (max-width: 780px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
`

function fmt(n) {
  if (n >= 10000000) return `Rs ${(n / 10000000).toFixed(1)} Cr`
  if (n >= 100000) return `Rs ${(n / 100000).toFixed(1)} L`
  return `Rs ${Number(n || 0).toLocaleString('en-IN')}`
}

function fmtPhone(value) {
  const digits = String(value || '').replace(/\D/g, '')
  if (digits.length === 10) return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
  return 'Not available'
}

function fmtDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function ScorePill({ score }) {
  if (score === null || score === undefined) return <span className="score-pill score-none">--</span>
  const v = (score * 100).toFixed(0)
  const cls = score >= 0.7 ? 'score-high' : score >= 0.45 ? 'score-med' : 'score-low'
  return <span className={`score-pill ${cls}`}>{v}</span>
}

function DetailPanel({ account, onAccountUpdate }) {
  const [activeTab, setActiveTab] = useState('sms')
  const [scoring, setScoring] = useState(false)
  const [sendingSms, setSendingSms] = useState(false)
  const [smsStatus, setSmsStatus] = useState(null)
  const [explanation, setExplanation] = useState(null)

  useEffect(() => {
    setSmsStatus(null)
    setExplanation(null)
    if (!account) return

    fetch(`/api/ai/explain/${account.id}`, { method: 'POST' })
      .then(r => r.json())
      .then(setExplanation)
      .catch(() => {})
  }, [account?.id])

  if (!account) {
    return (
      <div className="detail-panel">
        <div className="detail-empty">
          <div className="detail-empty-icon">+</div>
          <div className="detail-empty-text">Select an account to view details</div>
        </div>
      </div>
    )
  }

  const handleScore = async () => {
    setScoring(true)
    setSmsStatus(null)
    try {
      const r = await fetch(`/api/accounts/${account.id}/score`, { method: 'POST' })
      const updated = await r.json()
      if (!r.ok) throw new Error(updated.error || 'Failed to score account')
      onAccountUpdate(updated)
    } catch (err) {
      setSmsStatus({ type: 'error', text: err.message })
    } finally {
      setScoring(false)
    }
  }

  const handleSendSms = async () => {
    setSendingSms(true)
    setSmsStatus(null)
    try {
      const r = await fetch(`/api/accounts/${account.id}/sms`, { method: 'POST' })
      const data = await r.json()
      if (!r.ok) {
        if (data.account) onAccountUpdate(data.account)
        throw new Error(data.error || 'Failed to send SMS')
      }
      onAccountUpdate(data.account)
      setSmsStatus({ type: 'success', text: `SMS sent to ${fmtPhone(data.delivery?.recipient)}` })
    } catch (err) {
      setSmsStatus({ type: 'error', text: err.message })
    } finally {
      setSendingSms(false)
    }
  }

  const msgs = account.messages || {}
  const tabContent = {
    sms: msgs.sms,
    email: msgs.emailBody,
    ivr: msgs.ivrScript,
  }

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div className="detail-name">{account.name}</div>
        <div className="detail-id">{account.id} - {account.branch}</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
          <span className={`tag tag-${account.status === 'DORMANT' ? 'dormant' : 'active'}`}>{account.status}</span>
          {account.riskLevel && <span className={`tag tag-${account.riskLevel.toLowerCase()}`}>{account.riskLevel} Risk</span>}
          {account.deafRisk && <span className="tag tag-critical">DEAF Risk</span>}
        </div>
      </div>
      <div className="detail-body">
        <div className="detail-score-block">
          <div>
            <div className="dsb-label">AI Score</div>
            <div className="dsb-val" style={{ color: account.aiScore >= 0.7 ? 'var(--success)' : account.aiScore >= 0.45 ? 'var(--warn)' : 'var(--danger)' }}>
              {account.aiScore !== null && account.aiScore !== undefined ? (account.aiScore * 100).toFixed(1) : '--'}
            </div>
            <div className="dsb-sub">Final</div>
          </div>
          <div>
            <div className="dsb-label">RF Score</div>
            <div className="dsb-val">{account.rfScore !== undefined ? (account.rfScore * 100).toFixed(1) : '--'}</div>
            <div className="dsb-sub">Random Forest</div>
          </div>
          <div>
            <div className="dsb-label">NN Score</div>
            <div className="dsb-val">{account.nnScore !== undefined ? (account.nnScore * 100).toFixed(1) : '--'}</div>
            <div className="dsb-sub">Neural Net</div>
          </div>
        </div>

        <button className="btn btn-primary score-btn" onClick={handleScore} disabled={scoring}>
          {scoring ? 'Scoring...' : 'Re-score with AI'}
        </button>

        <div className="info-grid" style={{ marginTop: 16 }}>
          {[
            ['Balance', fmt(account.balance)],
            ['Dormancy', `${account.dormancyYears} years`],
            ['Age', `${account.age} years`],
            ['Account Type', account.accountType],
            ['Region', account.regionType],
            ['State', account.state],
            ['Mobile', account.mobileNumber ? fmtPhone(account.mobileNumber) : 'Not available'],
            ['Email', account.emailAddress || (account.hasEmail ? 'Available' : 'Not available')],
            ['Language', account.preferredLanguage],
            ['Last Active', account.lastTransactionDate],
          ].map(([label, val]) => (
            <div key={label}>
              <div className="info-label">{label}</div>
              <div className="info-val">{val}</div>
            </div>
          ))}
        </div>

        {(account.lastSmsStatus || account.lastSmsSentAt) && (
          <div className="delivery-badge">
            <div className={`delivery-dot ${String(account.lastSmsStatus || '').toLowerCase()}`} />
            <div className="delivery-copy">
              <strong>SMS status:</strong> {account.lastSmsStatus || 'Unknown'}
              {account.lastSmsSentAt ? ` - ${fmtDateTime(account.lastSmsSentAt)}` : ''}
              {account.lastSmsFailure ? ` - ${account.lastSmsFailure}` : ''}
            </div>
          </div>
        )}

        {account.flags?.length > 0 && (
          <div className="flags-section">
            <div className="section-title">Risk Flags</div>
            {account.flags.map((flag, index) => (
              <div className="flag-item" key={`${flag.type}-${index}`}>
                <div className="flag-type">{flag.type?.replace(/_/g, ' ')}</div>
                <div className="flag-detail">{flag.detail}</div>
              </div>
            ))}
          </div>
        )}

        {explanation && (
          <div style={{ marginBottom: 16 }}>
            <div className="section-title">Score Explanation</div>
            {explanation.reasons?.map((reason, index) => (
              <div key={index} style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, paddingLeft: 8, borderLeft: '2px solid var(--accent)' }}>
                {reason}
              </div>
            ))}
          </div>
        )}

        {account.recommendation && (
          <div className="rec-block">
            <div className="rec-priority">{account.recommendation.priority} Priority</div>
            <div className="rec-strategy">{account.recommendation.strategy}</div>
            <div className="rec-meta">
              <div className="rec-meta-item">Window {account.recommendation.timing}</div>
              <div className="rec-meta-item">Cost Rs {account.recommendation.estimatedCost}</div>
              <div className="rec-meta-item">{(account.recommendation.estimatedRecoveryProb * 100)?.toFixed(0)}% recovery</div>
            </div>
          </div>
        )}

        {msgs.sms && (
          <div>
            <div className="section-title">Generated Messages ({msgs.languageUsed} - {msgs.tone})</div>
            <div className="msg-tabs">
              {['sms', 'email', 'ivr'].map(tab => (
                <button key={tab} type="button" className={`msg-tab${activeTab === tab ? ' active' : ''}`} onClick={() => setActiveTab(tab)}>
                  {tab.toUpperCase()}
                </button>
              ))}
            </div>
            <div className="msg-content">{tabContent[activeTab]}</div>
            <div className="detail-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={handleSendSms}
                disabled={sendingSms || !account.mobileNumber}
                title={!account.mobileNumber ? 'Add a valid mobile number to send SMS' : ''}
              >
                {sendingSms ? 'Sending SMS...' : 'Send SMS'}
              </button>
              {smsStatus && <div className={`detail-status ${smsStatus.type}`}>{smsStatus.text}</div>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function CSVUpload({ onImported }) {
  const [dragging, setDragging] = useState(false)
  const [result, setResult] = useState(null)
  const [uploading, setUploading] = useState(false)

  const upload = async (file) => {
    if (!file) return
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    try {
      const r = await fetch('/api/import', { method: 'POST', body: fd })
      const data = await r.json()
      setResult(data)
      if (onImported) onImported()
    } catch (e) {
      setResult({ error: e.message })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <div
        className={`csv-upload-area${dragging ? ' dragging' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files[0]) }}
        onClick={() => {
          const input = document.createElement('input')
          input.type = 'file'
          input.accept = '.csv'
          input.onchange = e => upload(e.target.files[0])
          input.click()
        }}
      >
        <div style={{ fontSize: 24, marginBottom: 8 }}>CSV</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
          {uploading ? 'Processing...' : 'Drop CSV or click to upload'}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Up to 10,000 rows - auto column detection</div>
      </div>
      {result && !result.error && (
        <div className="csv-result">
          Imported {result.total} accounts - {result.added} new - {result.updated} updated
          <br />
          Risk: HIGH {result.riskDistribution?.HIGH || 0} - MEDIUM {result.riskDistribution?.MEDIUM || 0} - LOW {result.riskDistribution?.LOW || 0}
        </div>
      )}
      {result?.error && <div style={{ color: 'var(--danger)', fontSize: 12, marginTop: 8 }}>Error: {result.error}</div>}
    </div>
  )
}

function AddAccountModal({ onClose, onCreated }) {
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    age: '',
    state: 'Maharashtra',
    branch: '',
    accountType: 'Savings',
    balance: '',
    dormancyYears: '2',
    preferredLanguage: 'English',
    regionType: 'URBAN',
    mobileNumber: '',
    emailAddress: '',
    hasMobile: true,
    hasEmail: false,
  })

  const setField = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const submit = async (e) => {
    e.preventDefault()
    if (form.hasMobile && !String(form.mobileNumber).trim()) {
      alert('Please enter a mobile number so this account can receive SMS')
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const created = await res.json()
      if (!res.ok) throw new Error(created.error || 'Failed to create account')
      onCreated(created)
    } catch (err) {
      alert(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <div className="modal-title">Add account</div>
            <div className="modal-sub">Create one customer record without importing a CSV.</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>x</button>
        </div>

        <form onSubmit={submit}>
          <div className="form-grid">
            <div className="field full">
              <label>Customer name</label>
              <input value={form.name} onChange={e => setField('name', e.target.value)} placeholder="Enter customer name" required />
            </div>
            <div className="field">
              <label>Age</label>
              <input type="number" min="18" value={form.age} onChange={e => setField('age', e.target.value)} placeholder="Age" />
            </div>
            <div className="field">
              <label>Balance</label>
              <input type="number" min="0" value={form.balance} onChange={e => setField('balance', e.target.value)} placeholder="Balance" required />
            </div>
            <div className="field">
              <label>State</label>
              <input value={form.state} onChange={e => setField('state', e.target.value)} placeholder="State" />
            </div>
            <div className="field">
              <label>Branch</label>
              <input value={form.branch} onChange={e => setField('branch', e.target.value)} placeholder="Branch" />
            </div>
            <div className="field">
              <label>Account type</label>
              <select value={form.accountType} onChange={e => setField('accountType', e.target.value)}>
                <option value="Savings">Savings</option>
                <option value="Current">Current</option>
                <option value="FD Linked">FD Linked</option>
                <option value="NRO">NRO</option>
                <option value="Jan Dhan">Jan Dhan</option>
              </select>
            </div>
            <div className="field">
              <label>Dormancy years</label>
              <input type="number" min="0" step="0.1" value={form.dormancyYears} onChange={e => setField('dormancyYears', e.target.value)} />
            </div>
            <div className="field">
              <label>Language</label>
              <input value={form.preferredLanguage} onChange={e => setField('preferredLanguage', e.target.value)} placeholder="Preferred language" />
            </div>
            <div className="field">
              <label>Region type</label>
              <select value={form.regionType} onChange={e => setField('regionType', e.target.value)}>
                <option value="URBAN">Urban</option>
                <option value="RURAL">Rural</option>
              </select>
            </div>
            <div className="field">
              <label>Mobile number</label>
              <input value={form.mobileNumber} onChange={e => setField('mobileNumber', e.target.value)} placeholder="10-digit mobile number" required={form.hasMobile} />
            </div>
            <div className="field full">
              <label>Email address</label>
              <input value={form.emailAddress} onChange={e => setField('emailAddress', e.target.value)} placeholder="Optional email address" />
            </div>
          </div>

          <div className="check-row">
            <label>
              <input type="checkbox" checked={form.hasMobile} onChange={e => setField('hasMobile', e.target.checked)} />
              Mobile available
            </label>
            <label>
              <input type="checkbox" checked={form.hasEmail} onChange={e => setField('hasEmail', e.target.checked)} />
              Email available
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Accounts() {
  const [accounts, setAccounts] = useState([])
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState(null)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [sortBy, setSortBy] = useState('scoreDesc')
  const [showUpload, setShowUpload] = useState(false)
  const [showAddAccount, setShowAddAccount] = useState(false)
  const limit = 15

  const loadAccounts = useCallback(() => {
    const params = new URLSearchParams({ page, limit, sortBy })
    if (search) params.set('search', search)
    if (statusFilter) params.set('status', statusFilter)
    if (riskFilter) params.set('riskLevel', riskFilter)
    fetch(`/api/accounts?${params}`)
      .then(r => r.json())
      .then(data => {
        setAccounts(data.accounts || [])
        setTotal(data.total || 0)
      })
      .catch(console.error)
  }, [page, search, statusFilter, riskFilter, sortBy])

  useEffect(() => {
    loadAccounts()
  }, [loadAccounts])

  const handleAccountUpdate = (updated) => {
    setSelected(updated)
    setAccounts(prev => {
      const exists = prev.some(a => a.id === updated.id)
      if (!exists) return [updated, ...prev]
      return prev.map(a => (a.id === updated.id ? updated : a))
    })
  }

  const handleCreated = (created) => {
    setShowAddAccount(false)
    setSelected(created)
    setPage(1)
    loadAccounts()
  }

  const scoreAll = async () => {
    await fetch('/api/accounts/score/all', { method: 'POST' })
    loadAccounts()
  }

  const totalPages = Math.max(1, Math.ceil(total / limit))

  return (
    <>
      <style>{css}</style>
      <div style={{ marginBottom: 16, display: 'flex', gap: 10, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div className="filters-bar" style={{ flex: 1 }}>
          <input placeholder="Search name, ID, branch..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} style={{ minWidth: 200 }} />
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }}>
            <option value="">All Status</option>
            <option value="DORMANT">Dormant</option>
            <option value="ACTIVE">Active</option>
          </select>
          <select value={riskFilter} onChange={e => { setRiskFilter(e.target.value); setPage(1) }}>
            <option value="">All Risk</option>
            <option value="HIGH">High Risk</option>
            <option value="MEDIUM">Medium Risk</option>
            <option value="LOW">Low Risk</option>
          </select>
          <select value={sortBy} onChange={e => { setSortBy(e.target.value); setPage(1) }}>
            <option value="scoreDesc">Sort: AI score</option>
            <option value="balanceDesc">Sort: Balance</option>
            <option value="dormancyDesc">Sort: Dormancy</option>
            <option value="riskDesc">Sort: Risk</option>
            <option value="nameAsc">Sort: Name</option>
          </select>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowUpload(s => !s)}>Import CSV</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddAccount(true)}>Add account</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={scoreAll}>Score All</button>
      </div>

      {showUpload && (
        <div style={{ marginBottom: 16 }}>
          <CSVUpload onImported={() => { loadAccounts(); setShowUpload(false) }} />
        </div>
      )}

      {showAddAccount && <AddAccountModal onClose={() => setShowAddAccount(false)} onCreated={handleCreated} />}

      <div className="accounts-layout">
        <div className="accounts-left">
          <div className="acc-table-wrap">
            <table className="acc-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Type</th>
                  <th>Balance</th>
                  <th>Dormancy</th>
                  <th>Status</th>
                  <th>Risk</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map(acc => (
                  <tr key={acc.id} className={selected?.id === acc.id ? 'selected' : ''} onClick={() => setSelected(acc)}>
                    <td>
                      <div className="acc-name-cell">{acc.name}</div>
                      <div className="acc-id-cell">{acc.id}</div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{acc.accountType}</td>
                    <td className="acc-bal">{fmt(acc.balance)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{acc.dormancyYears}y</td>
                    <td><span className={`tag tag-${acc.status === 'DORMANT' ? 'dormant' : 'active'}`}>{acc.status}</span></td>
                    <td>{acc.riskLevel ? <span className={`tag tag-${acc.riskLevel.toLowerCase()}`}>{acc.riskLevel}</span> : <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>--</span>}</td>
                    <td><ScorePill score={acc.aiScore} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pagination">
            <button type="button" className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page <= 1}>Prev</button>
            <div className="page-info">Page {page} of {totalPages} - {total} accounts</div>
            <button type="button" className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>Next</button>
          </div>
        </div>

        <div className="accounts-right">
          <DetailPanel account={selected} onAccountUpdate={handleAccountUpdate} />
        </div>
      </div>
    </>
  )
}
