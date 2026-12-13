import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, X, ChevronRight, ArrowLeft, CheckCircle2, FileText } from 'lucide-react';

export default function TheoryModal({ onClose }) {
  const [sections, setSections] = useState([]);
  const [secIdx, setSecIdx] = useState(0);
  const [topicIdx, setTopicIdx] = useState(0);
  const [mobileRead, setMobileRead] = useState(false);
  const contentRef = useRef(null);

  useEffect(() => {
    fetch('/api/theory').then(r => r.json()).then(setSections).catch(() => {});
  }, []);

  const currentSec = sections[secIdx];
  const topics = currentSec?.topics || [];
  const currentTopic = topics[topicIdx];

  const openTopic = (idx) => {
    setTopicIdx(idx);
    setMobileRead(true);
    if (contentRef.current) contentRef.current.scrollTop = 0;
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center sm:p-6">
      <div className="bg-white sm:rounded-3xl max-w-5xl w-full h-full sm:h-[90vh] flex flex-col shadow-2xl border-slate-200 sm:border overflow-hidden">
        
        <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex items-center justify-between bg-gradient-to-r from-emerald-700 to-teal-700 text-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {mobileRead ? (
              <button onClick={() => setMobileRead(false)} className="md:hidden p-1.5 rounded-xl bg-white/20 hover:bg-white/30 flex items-center gap-1 text-xs font-extrabold">
                <ArrowLeft className="w-4 h-4" /><span>Темы</span>
              </button>
            ) : (
              <div className="p-2 bg-white/15 rounded-xl shrink-0"><BookOpen className="w-5 h-5" /></div>
            )}
            <div className="min-w-0">
              <h2 className="font-extrabold text-base sm:text-lg truncate">Учебник по охране труда РБ</h2>
              <p className="text-[11px] text-emerald-100 truncate hidden sm:block">Примерная учебная программа (РИПО)</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition-colors flex items-center gap-1 text-xs font-bold shrink-0">
            <span className="hidden sm:inline">Закрыть</span><X className="w-5 h-5" />
          </button>
        </div>

        <div className={`${mobileRead ? 'hidden md:grid' : 'grid'} grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-slate-100 border-b border-slate-200 shrink-0`}>
          {sections.map((s, idx) => (
            <button key={s.id} onClick={() => { setSecIdx(idx); setTopicIdx(0); setMobileRead(false); }}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold transition-all text-center ${secIdx === idx ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'}`}>
              Раздел {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          <div className={`${mobileRead ? 'hidden md:block' : 'block'} w-full md:w-80 bg-slate-50 md:border-r border-slate-200 p-4 overflow-y-auto shrink-0 space-y-2.5`}>
            {currentSec ? (
              <>
                <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/70 mb-3">
                  <div className="text-xs font-extrabold text-emerald-900 leading-snug">{currentSec.title}</div>
                  <div className="text-[11px] text-emerald-700 mt-1">{currentSec.subtitle}</div>
                </div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 px-1">Выберите тему для изучения:</div>
                {topics.map((t, idx) => (
                  <button key={t.code} onClick={() => openTopic(idx)}
                    className={`w-full text-left p-3.5 rounded-2xl transition-all flex items-center justify-between gap-3 ${topicIdx === idx ? 'md:bg-emerald-600 md:text-white bg-white text-slate-800 border-emerald-500 border-2 md:border-0 shadow-sm' : 'bg-white text-slate-700 hover:bg-emerald-50 border border-slate-200'}`}>
                    <div className="min-w-0">
                      <div className={`text-[11px] font-extrabold mb-0.5 ${topicIdx === idx ? 'md:text-emerald-200 text-emerald-600' : 'text-emerald-600'}`}>Тема {t.code}</div>
                      <div className="text-xs sm:text-sm font-bold leading-snug">{t.name}</div>
                    </div>
                    <ChevronRight className={`w-5 h-5 shrink-0 ${topicIdx === idx ? 'md:text-white text-emerald-600' : 'text-slate-400'}`} />
                  </button>
                ))}
              </>
            ) : <div className="text-center text-sm text-slate-400 py-10">Загрузка разделов...</div>}
          </div>

          <div ref={contentRef} className={`${mobileRead ? 'block' : 'hidden md:block'} flex-1 p-4 sm:p-8 overflow-y-auto bg-white`}>
            {currentSec && currentTopic ? (
              <div className="max-w-3xl mx-auto space-y-5 pb-8">
                <div className="border-b border-slate-100 pb-4">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-extrabold mb-2">
                    <FileText className="w-3.5 h-3.5 shrink-0" /> <span>{currentSec.title}</span>
                  </div>
                  <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">Тема {currentTopic.code}. {currentTopic.name}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1.5">{currentTopic.summary}</p>
                </div>

                <div className="space-y-4">
                  {currentTopic.blocks?.map((b, idx) => (
                    <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-2.5">
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-800 flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{b.heading}</span>
                      </h4>
                      <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line sm:pl-7">
                        {b.text}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100">
                  <button disabled={topicIdx === 0} onClick={() => openTopic(topicIdx - 1)}
                    className="px-4 py-2.5 rounded-xl text-xs font-extrabold border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50">
                    ← Назад
                  </button>
                  <button onClick={() => setMobileRead(false)} className="md:hidden px-3 py-2.5 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50">
                    Все темы
                  </button>
                  <button disabled={topicIdx >= topics.length - 1} onClick={() => openTopic(topicIdx + 1)}
                    className="px-4 py-2.5 rounded-xl text-xs font-extrabold bg-emerald-600 text-white disabled:opacity-40 hover:bg-emerald-700">
                    Следующая тема →
                  </button>
                </div>
              </div>
            ) : <div className="text-center text-slate-400 py-16">Выберите тему для изучения</div>}
          </div>

        </div>
      </div>
    </div>
  );
}