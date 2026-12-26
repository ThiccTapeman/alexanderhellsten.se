"use client";

export default function FeaturedWorkEvidence({ value, onChange, inputClass }) {
  function update(index, field, next) {
    onChange(value.map((item, i) => i === index ? { ...item, [field]: next } : item));
  }

  return <div className="space-y-3">
    <div className="flex items-center justify-between gap-3">
      <h3 className="font-medium text-sm">Evidence links</h3>
      <button type="button" disabled={value.length >= 12}
        className="text-sm underline disabled:opacity-50"
        onClick={() => onChange([...value, { label: "", title: "", url: "", status: "" }])}>Add link</button>
    </div>
    {value.map((item, index) => <div key={index} className="rounded-lg border border-slate-200 p-3 space-y-3">
      <div className="flex justify-between items-center">
        <p className="text-xs font-semibold">Evidence {index + 1}</p>
        <button type="button" className="text-sm text-red-700 underline" onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove</button>
      </div>
      {[["label", "Label (e.g. PR #10903)", "text"], ["title", "Title", "text"], ["url", "URL", "url"], ["status", "Status (e.g. Submitted)", "text"]].map(([field, label, type]) =>
        <label className="block text-sm font-medium" key={field}>{label}
          <input type={type} required={field === "title" || field === "url"} maxLength={field === "url" ? 2048 : 300}
            className={`${inputClass} mt-1`} value={item[field]} onChange={(event) => update(index, field, event.target.value)} />
        </label>
      )}
    </div>)}
  </div>;
}
