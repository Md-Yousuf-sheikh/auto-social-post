import { useState } from 'react'

export default function ApiKeyInput({ value, onChange }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="card card-input">
      <div className="section-label">API</div>
      <label className="field-label" htmlFor="api-key">
        Anthropic API Key
      </label>
      <p className="field-sublabel">
        Stored in localStorage · Never sent to any server you own
      </p>
      <div className="input-with-toggle">
        <input
          id="api-key"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="input"
          placeholder="sk-ant-..."
        />
        <button
          type="button"
          className="btn-ghost btn-eye"
          onClick={() => setVisible(v => !v)}
        >
          👁
        </button>
      </div>
    </div>
  )
}

