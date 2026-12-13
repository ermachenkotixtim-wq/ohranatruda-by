import React, { useState, useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
export default function TheoryModal({ onClose }) {
  const [sec, setSec] = useState([]);
  const [i, setI] = useState(0);
  useEffect(() => { fetch('/api/theory').then(r => r.json()).then(setSec).catch(() => {}); }, []);
  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-emerald-50">
          <span className="font-bold flex items-center gap-2"><BookOpen className="w-5 h-5 text-emerald-600"/> База знаний (Программа РБ)</span>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-200"><X className="w-5 h-5"/></button>
        </div>
        <div className="flex gap-2 p-3 bg-slate-50 border-b overflow-x-auto">
          {sec.map((s, idx) => <button key={s.id} onClick={() => setI(idx)} className={`px-3 py-1 rounded-xl text-xs font-bold ${i === idx ? 'bg-emerald-600 text-white' : 'bg-white border'}`}>Раздел {idx + 1}</button>)}
        </div>
        <div className="p-5 overflow-y-auto space-y-4">
          {sec[i] && <><h3 className="font-bold text-slate-800">{sec[i].title}</h3>{sec[i].topics.map(t => (
            <div key={t.code} className="p-3 rounded-2xl bg-slate-50 border space-y-1">
              <div className="text-xs font-bold text-emerald-700">Тема {t.code}. {t.name}</div>
              <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1">{t.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
            </div>
          ))}</>}
        </div>
      </div>
    </div>
  );
}