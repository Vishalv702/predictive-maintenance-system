import { useState } from 'react'
import { Activity, AlertTriangle, Gauge, Cpu, LoaderCircle } from 'lucide-react'
import { predictFailure } from './services/api'

const initial = { machine_type: 'M', air_temperature: '300.0', process_temperature: '310.0', rotational_speed: '1500', torque: '40', tool_wear: '100' }
const fields = [
  ['air_temperature','Air temperature (K)','number'], ['process_temperature','Process temperature (K)','number'],
  ['rotational_speed','Rotational speed (RPM)','number'], ['torque','Torque (Nm)','number'], ['tool_wear','Tool wear (min)','number']
]
export default function App() {
  const [form,setForm] = useState(initial); const [result,setResult] = useState(null); const [error,setError] = useState(''); const [loading,setLoading] = useState(false)
  const change = e => setForm({...form,[e.target.name]:e.target.value})
  async function submit(e) { e.preventDefault(); setLoading(true); setError(''); setResult(null); try { const payload = Object.fromEntries(Object.entries(form).map(([k,v]) => [k,k==='machine_type'?v:Number(v)])); setResult(await predictFailure(payload)) } catch(err) { setError(err.message) } finally { setLoading(false) } }
  return <main className="shell">
    <header className="topbar"><div className="brand"><div className="brand-icon"><Activity size={22}/></div><div><strong>MachineGuard</strong><span>Predictive maintenance intelligence</span></div></div><div className="status"><i/> Model API</div></header>
    <section className="hero"><div><p className="eyebrow">INDUSTRIAL MACHINE MONITORING</p><h1>Predict before<br/><em>failure happens.</em></h1><p className="sub">Enter operating conditions to estimate machine failure risk using a machine-learning model.</p></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><Cpu size={76} strokeWidth={1.1}/><span className="orbit-dot"/></div></section>
    <section className="content"><form className="panel form-panel" onSubmit={submit}><div className="panel-head"><div><p className="eyebrow">INPUT PARAMETERS</p><h2>Machine conditions</h2></div><span className="step">01 / 02</span></div>
      <label className="field"><span>Machine type</span><select name="machine_type" value={form.machine_type} onChange={change}><option value="L">L — Low</option><option value="M">M — Medium</option><option value="H">H — High</option></select></label>
      <div className="field-grid">{fields.map(([name,label])=><label className="field" key={name}><span>{label}</span><input name={name} type="number" step="any" required value={form[name]} onChange={change}/></label>)}</div>
      <button className="submit" disabled={loading}>{loading?<><LoaderCircle className="spin" size={18}/> Analyzing...</>:<>Analyze machine <Gauge size={18}/></>}</button>
      <p className="hint">Derived features (temperature difference and power) are calculated automatically.</p>
    </form>
    <aside className="panel result-panel"><div className="panel-head"><div><p className="eyebrow">MODEL OUTPUT</p><h2>Risk assessment</h2></div><span className="result-icon"><Activity size={20}/></span></div>
      {!result&&!error&&<div className="empty"><div className="empty-icon"><Gauge size={34}/></div><h3>Awaiting machine data</h3><p>Submit the operating conditions to see the model prediction and estimated failure probability.</p></div>}
      {error&&<div className="error"><AlertTriangle size={22}/><div><b>Could not generate prediction</b><p>{error}</p><small>Make sure the FastAPI server is running and the production model has been exported from Colab.</small></div></div>}
      {result&&<div className="prediction"><span className={`prediction-tag ${result.prediction==='Failure'?'danger':'safe'}`}>{result.prediction==='Failure'?'Potential failure':'Normal operation'}</span><div className="probability">{(result.failure_probability*100).toFixed(1)}<small>%</small></div><p className="muted">Estimated failure probability</p><div className="meter"><span style={{width:`${Math.min(100,result.failure_probability*100)}%`}}/></div><div className="result-meta"><span>Decision threshold</span><b>{(result.threshold*100).toFixed(0)}%</b></div><p className="recommendation">{result.message}</p></div>}
      <div className="footnote">Decision threshold currently configured from validation experiments: <b>0.27</b>.</div>
    </aside></section>
    <footer>AI4I 2020 benchmark dataset · Random Forest experiment · Decision-support demonstration</footer>
  </main>
}
