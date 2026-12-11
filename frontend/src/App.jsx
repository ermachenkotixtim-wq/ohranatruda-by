import React, { useState, useEffect } from 'react';
import { HardHat, Flame, Award, CheckCircle, Lock, Play, Download, ShieldCheck } from 'lucide-react';
import QuizEngine from './components/QuizEngine';

export default function App() {
  const [modules, setModules] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('ot_xp')) || 0);
  const [streak, setStreak] = useState(() => Number(localStorage.getItem('ot_streak')) || 1);
  const [completedIds, setCompletedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ot_completed')) || []; } catch { return []; }
  });
  const [userName, setUserName] = useState(() => localStorage.getItem('ot_user') || 'Иванов И.И.');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/modules')
      .then((res) => res.json())
      .then((data) => { setModules(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleModuleComplete = (earnedXp) => {
    const newXp = xp + earnedXp;
    const updatedCompleted = Array.from(new Set([...completedIds, activeModule.id]));
    setXp(newXp);
    setCompletedIds(updatedCompleted);
    localStorage.setItem('ot_xp', String(newXp));
    localStorage.setItem('ot_completed', JSON.stringify(updatedCompleted));
    setActiveModule(null);

    fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userName, xp: newXp, completedModules: updatedCompleted })
    }).catch(() => {});
  };

  const downloadCertificate = async () => {
    try {
      const res = await fetch('/api/certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName, xp })
      });
      if (!res.ok) throw new Error('Ошибка');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Сертификат_ОхранаТруд_${userName.replace(/\s+/g, '_')}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Не удалось сформировать PDF-сертификат.');
    }
  };

  const allCompleted = modules.length > 0 && completedIds.length >= modules.length;
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-sm">
              <HardHat className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-extrabold text-lg leading-none text-slate-900">
                ОхранаТруд<span className="text-emerald-600">.by</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">Законодательство РБ</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full font-bold text-sm">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{streak} дн.</span>
            </div>
            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full font-bold text-sm">
              <Award className="w-4 h-4" />
              <span>{xp} XP</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 space-y-8">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white shadow-lg flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Инструктаж без скуки!</h2>
            <p className="text-sm text-emerald-50">
              Изучайте требования Трудового кодекса и Закона об охране труда РБ за 5 минут в день.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">
            Программа обучения (8 тем)
          </h3>

          {loading ? (
            <div className="text-center py-10 text-slate-400">Загрузка модулей...</div>
          ) : (
            <div className="space-y-4">
              {modules.map((mod, idx) => {
                const isCompleted = completedIds.includes(mod.id);
                const isUnlocked = idx === 0 || completedIds.includes(modules[idx - 1]?.id);

                return (
                  <div
                    key={mod.id}
                    className={`p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                      isCompleted
                        ? 'bg-white border-emerald-500 shadow-sm'
                        : isUnlocked
                        ? 'bg-white border-slate-200 hover:border-emerald-400 shadow-sm'
                        : 'bg-slate-100 border-slate-200 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shrink-0 ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-700'
                            : isUnlocked
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {isCompleted ? <CheckCircle className="w-6 h-6" /> : isUnlocked ? idx + 1 : <Lock className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{mod.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">{mod.description}</p>
                      </div>
                    </div>

                    <button
                      disabled={!isUnlocked}
                      onClick={() => setActiveModule(mod)}
                      className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 shrink-0 transition-colors ${
                        isCompleted
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : isUnlocked
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isCompleted ? 'Повторить' : 'Начать'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Сертификат о прохождении</h3>
              <p className="text-xs text-slate-500">
                {allCompleted
                  ? 'Поздравляем! Все 8 тем пройдены, можно скачать PDF.'
                  : 'Пройдите все 8 тем курса, чтобы открыть генерацию сертификата.'}
              </p>
            </div>
            <Award className={`w-8 h-8 ${allCompleted ? 'text-emerald-600' : 'text-slate-300'}`} />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={userName}
              onChange={(e) => {
                setUserName(e.target.value);
                localStorage.setItem('ot_user', e.target.value);
              }}
              placeholder="Введите ФИО для сертификата"
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
            />
            <button
              disabled={!allCompleted}
              onClick={downloadCertificate}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Скачать PDF-сертификат</span>
            </button>
          </div>
        </div>
      </main>

      {activeModule && (
        <QuizEngine
          moduleData={activeModule}
          onComplete={handleModuleComplete}
          onClose={() => setActiveModule(null)}
        />
      )}
    </div>
  );
}
