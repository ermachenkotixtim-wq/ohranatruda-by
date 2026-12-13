import React, { useState, useEffect } from 'react';
import { BookOpen, X, ChevronRight, FileText, CheckCircle2 } from 'lucide-react';

export default function TheoryModal({ onClose }) {
  const [sections, setSections] = useState([]);
  const [secIdx, setSecIdx] = useState(0);
  const [topicIdx, setTopicIdx] = useState(0);

  useEffect(() => {
    fetch('/api/theory').then(r => r.json()).then(setSections).catch(() => {});
  }, []);

  const currentSec = sections[secIdx];
  const currentTopic = currentSec?.topics?.[topicIdx];

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-6">
      <div className="bg-white rounded-3xl max-w-5xl w-full h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-xl"><BookOpen className="w-6 h-6" /></div>
            <div>
              <h2 className="font-extrabold text-lg leading-tight">Учебник по охране труда РБ</h2>
              <p className="text-xs text-emerald-100">Теоретический курс по примерной учебной программе (РИПО)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors flex items-center gap-1.5 text-xs font-bold">
            <span>Закрыть</span><X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 px-6 py-3 bg-slate-100 border-b border-slate-200 overflow-x-auto shrink-0">
          {sections.map((s, idx) => (
            <button key={s.id} onClick={() => { setSecIdx(idx); setTopicIdx(0); }}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all ${secIdx === idx ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'}`}>
              Раздел {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <div className="md:w-80 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-4 overflow-y-auto shrink-0 space-y-2">
            {currentSec && (
              <>
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 px-2 mb-2">Темы раздела</div>
                {currentSec.topics.map((t, idx) => (
                  <button key={t.code} onClick={() => setTopicIdx(idx)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-start justify-between gap-2 ${topicIdx === idx ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'}`}>
                    <div>
                      <div className={`text-[11px] font-bold mb-0.5 ${topicIdx === idx ? 'text-emerald-200' : 'text-emerald-600'}`}>Тема {t.code}</div>
                      <div className="text-xs font-bold leading-snug">{t.name}</div>
                    </div>
                    <ChevronRight className={`w-4 h-4 shrink-0 mt-1 ${topicIdx === idx ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex-1 p-6 sm:p-8 overflow-y-auto space-y-6 bg-white">
            {currentSec && currentTopic ? (
              <>
                <div className="border-b border-slate-100 pb-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-extrabold mb-2">
                    <FileText className="w-3.5 h-3.5" /> {currentSec.title}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">Тема {currentTopic.code}. {currentTopic.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{currentTopic.summary}</p>
                </div>

                <div className="space-y-5">
                  {currentTopic.blocks?.map((b, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                      <h4 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>{b.heading}</span>
                      </h4>
                      <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line pl-7">
                        {b.text}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : <div className="text-center text-slate-400 py-16">Загрузка учебного материала...</div>}
          </div>
        </div>
      </div>
    </div>
  );
}