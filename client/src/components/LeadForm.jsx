import { useState } from 'react';
import { SOURCE_OPTIONS, STATUS_OPTIONS } from '../utils/helpers';

const FIELDS = [
  { name: 'name',    label: 'Full Name',    type: 'text',   required: true,  placeholder: 'Jane Smith' },
  { name: 'email',   label: 'Email Address',type: 'email',  required: true,  placeholder: 'jane@company.com' },
  { name: 'phone',   label: 'Phone',        type: 'text',   required: false, placeholder: '+1 (555) 000-0000' },
  { name: 'company', label: 'Company',      type: 'text',   required: false, placeholder: 'Acme Corp' },
  { name: 'value',   label: 'Deal Value ($)',type: 'number', required: false, placeholder: '0' },
];

export default function LeadForm({ initial = {}, onSubmit, loading, submitLabel = 'Save Lead' }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', company: '',
    source: 'Website', status: 'New', value: '',
    ...initial
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) return setErrors(e2);
    onSubmit(form);
  };

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: undefined }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {FIELDS.map(({ name, label, type, required, placeholder }) => (
          <div key={name}>
            <label className="label">{label} {required && <span className="text-red-500">*</span>}</label>
            <input
              type={type}
              value={form[name]}
              onChange={e => set(name, e.target.value)}
              placeholder={placeholder}
              className={`input ${errors[name] ? 'border-red-400 focus:ring-red-400' : ''}`}
            />
            {errors[name] && <p className="mt-1 text-xs text-red-500">{errors[name]}</p>}
          </div>
        ))}

        <div>
          <label className="label">Source</label>
          <select value={form.source} onChange={e => set('source', e.target.value)} className="input">
            {SOURCE_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Status</label>
          <select value={form.status} onChange={e => set('status', e.target.value)} className="input">
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
            </svg>
            Saving...
          </span>
        ) : submitLabel}
      </button>
    </form>
  );
}
