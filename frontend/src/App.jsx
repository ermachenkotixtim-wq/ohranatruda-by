import RoomModal from './components/RoomModal';
import TheoryModal from './components/TheoryModal';
import React, { useState, useEffect } from 'react';
import { User,  HardHat, Flame, Award, CheckCircle, Lock, Play, Download, ShieldCheck, GraduationCap, AlertTriangle, Briefcase  } from 'lucide-react';
import QuizEngine from './components/QuizEngine';

const THEORY_NOTES = {
  'mod-1': [
    'Ст. 11 Закона РБ «Об охране труда»: работник вправе отказаться от работы при непосредственной опасности для жизни и здоровья, письменно уведомив нанимателя.',
    'Ст. 232 ТК РБ: работник обязан соблюдать требования по охране труда, пользоваться СИЗ и проходить медосмотры.',
    'Ст. 49 ТК РБ: наниматель обязан отстранить от работы сотрудника в состоянии алкогольного или наркотического опьянения.'
  ],
  'mod-2': [
    'Постановление Минтруда № 175: повторный инструктаж проводится не реже 1 раза в 6 месяцев.',
    'Внеплановый инструктаж проводят при изменении техпроцесса, замене оборудования или нарушении требований безопасности.',
    'Стажировка перед допуском к работам с повышенной опасностью длится не менее 2 рабочих дней (смен).'
  ],
  'mod-3': [
    'Постановление Минтруда № 209: выдача, хранение, стирка и ремонт СИЗ производятся за счёт нанимателя.',
    'Работник без положенных по нормам СИЗ к работе не допускается.',
    'Все выданные СИЗ фиксируются в личной карточке учёта.'
  ],
  'mod-4': [
    'I группа по электробезопасности присваивается неэлектротехническому персоналу (офисным работникам, уборщикам).',
    'К оборванному проводу нельзя приближаться ближе 8 метров из-за шагового напряжения (отходить «гусиным шагом»).',
    'При поражении током первым делом обесточьте установку, затем вызовите 103 и приступайте к реанимации.'
  ],
  'mod-5': [
    'Декрет № 7: при пожаре первым делом позвоните в МЧС (101 или 112) и начните эвакуацию людей.',
    'Электрооборудование под напряжением тушат только углекислотными (ОУ) или порошковыми (ОП) огнетушителями.',
    'Двери эвакуационных выходов должны свободно открываться изнутри без ключа.'
  ],
  'mod-6': [
    'Оптимальное расстояние от глаз до монитора — 60–70 см (не ближе 50 см), центр экрана — чуть ниже уровня глаз.',
    'Естественный свет из окна должен падать сбоку, преимущественно слева, чтобы не было бликов.'
  ],
  'mod-7': [
    'Постановление Минздрава № 111: предельная масса груза для женщин постоянно в течение смены — 7 кг.',
    'Максимальная масса груза при разовом подъёме вручную для мужчин — 50 кг, перенос вручную — не далее 25 метров.'
  ],
  'mod-8': [
    'Правила расследования № 30: обычный несчастный случай расследуется в срок не более 3 рабочих дней.',
    'Кровоостанавливающий жгут накладывается не более чем на 1 час летом (до 30 минут зимой) с обязательной запиской о времени.'
  ]
};

export default function App() {
  const [modules, setModules] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [xp, setXp] = useState(() => Number(localStorage.getItem('ot_xp')) || 0);
  const [streak] = useState(() => Number(localStorage.getItem('ot_streak')) || 1);
  const [role, setRole] = useState(() => localStorage.getItem('ot_role') || 'all');
  const [showTheory, setShowTheory] = useState(false);
  const [showRoom, setShowRoom] = useState(false); const [roomState, setRoomState] = useState(() => { try { return JSON.parse(localStorage.getItem('ot_room')); } catch { return null; } });
  const [examPassed, setExamPassed] = useState(() => localStorage.getItem('ot_exam') === 'true');
  const [savedMistakes, setSavedMistakes] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ot_mistakes')) || []; } catch { return []; }
  });
  const [completedIds, setCompletedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ot_completed')) || []; } catch { return []; }
  });
  const [moduleErrors, setModuleErrors] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ot_mod_errors')) || {}; } catch { return {}; }
  });
  const [passedControls, setPassedControls] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ot_controls')) || []; } catch { return []; }
  });
  const [userName, setUserName] = useState(() => localStorage.getItem('ot_user') || '');
  const [userGroup, setUserGroup] = useState(() => localStorage.getItem('ot_group') || '');
  const [userOrg, setUserOrg] = useState(() => localStorage.getItem('ot_org') || 'УО «МГПК»');
  const [showProfile, setShowProfile] = useState(() => !localStorage.getItem('ot_user'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/modules')
      .then((res) => res.json())
      .then((data) => {
        setModules(data.map((m) => ({ ...m, theory: THEORY_NOTES[m.id] || [] })));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);
  const startThematicControl = (mod) => {
    const controlPool = mod.questions.slice(5); const shuffled = (controlPool.length > 0 ? controlPool : mod.questions).sort(() => Math.random() - 0.5);
    setActiveModule({
      id: mod.id + '-ctrl',
      baseId: mod.id,
      title: 'Тематический контроль: ' + mod.title,
      isThematicControl: true,
      theory: [],
      questions: shuffled
    });
  };

  const startExam = () => {
    const allQ = modules.flatMap((m) => m.questions);
    const shuffled = [...allQ].sort(() => Math.random() - 0.5).slice(0, 15);
    setActiveModule({ id: 'exam', title: 'Итоговый экзамен (15 вопросов)', isExam: true, questions: shuffled });
  };

  const startMistakesReview = () => {
    if (savedMistakes.length === 0) return;
    setActiveModule({ id: 'mistakes', title: 'Работа над ошибками', isMistakesMode: true, questions: savedMistakes });
  };

  const handleModuleComplete = (earnedXp, newMistakes = [], passed = true) => {
    const newXp = xp + earnedXp;
    setXp(newXp);
    localStorage.setItem('ot_xp', String(newXp));

    if (activeModule.isExam) {
      if (passed) {
        setExamPassed(true);
        localStorage.setItem('ot_exam', 'true');
      }
    } else if (activeModule.isThematicControl) {
      if (newMistakes.length === 0) {
        const updatedCtrl = Array.from(new Set([...passedControls, activeModule.baseId]));
        setPassedControls(updatedCtrl);
        localStorage.setItem('ot_controls', JSON.stringify(updatedCtrl));
      }
    } else if (activeModule.isMistakesMode) {
      setSavedMistakes(newMistakes);
      localStorage.setItem('ot_mistakes', JSON.stringify(newMistakes));
    } else {
      const updatedCompleted = Array.from(new Set([...completedIds, activeModule.id]));
      setCompletedIds(updatedCompleted);
      localStorage.setItem('ot_completed', JSON.stringify(updatedCompleted));
      const updatedErrors = { ...moduleErrors, [activeModule.id]: newMistakes.length };
      setModuleErrors(updatedErrors);
      localStorage.setItem('ot_mod_errors', JSON.stringify(updatedErrors));
    }

    if (!activeModule.isMistakesMode && newMistakes.length > 0) {
      const merged = [...savedMistakes];
      newMistakes.forEach((mq) => {
        if (!merged.some((x) => x.question === mq.question)) merged.push(mq);
      });
      setSavedMistakes(merged);
      localStorage.setItem('ot_mistakes', JSON.stringify(merged));
    }

    setActiveModule(null);
  };

  const downloadCertificate = async () => {
    try {
      const modeName = examPassed ? 'Полный курс + Итоговый экзамен РБ' : 'Базовый курс по охране труда РБ';
      const fullName = `${userName}${userGroup ? ' (' + userGroup + ')' : ''}`;
      const res = await fetch('/api/certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userName: fullName, xp, mode: modeName })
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

      React.useEffect(() => {
    const sync = () => { try { const s = JSON.parse(localStorage.getItem('ot_room')); if (s) setRoomState(s); } catch {} };
    window.addEventListener('ot_room_sync', sync);
    window.addEventListener('focus', sync);
    return () => { window.removeEventListener('ot_room_sync', sync); window.removeEventListener('focus', sync); };
  }, []);
  const handleStartAssigned = (task) => {
    if (!task) return;
    if (task.moduleId === 'exam') {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Итоговый экзамен'));
      if (btn) btn.click();
      return;
    }
    const mod = modules.find(m => m.id === task.moduleId);
    if (mod) {
      setRole('all');
      setTimeout(() => {
        const cards = Array.from(document.querySelectorAll('div')).filter(d => d.textContent.includes(mod.title));
        const targetCard = cards[cards.length - 1]?.closest('.bg-white');
        const btnLabel = task.mode === 'learn' ? 'Обучение' : 'Контроль';
        const btn = targetCard ? Array.from(targetCard.querySelectorAll('button')).find(b => b.textContent.includes(btnLabel) || b.textContent.includes('Начать')) : null;
        if (btn) btn.click();
      }, 100);
    }
  };
  const visibleModules = modules.filter((m) => { if (role === 'electro') return ['mod-1','mod-2','mod-3','mod-4','mod-5','mod-7','mod-8'].includes(m.id); if (role === 'auto') return ['mod-1','mod-2','mod-3','mod-4','mod-7','mod-8'].includes(m.id); if (role === 'food') return ['mod-1','mod-2','mod-4','mod-5','mod-6','mod-7','mod-8'].includes(m.id); if (role === 'trade') return ['mod-1','mod-2','mod-4','mod-5','mod-6','mod-8'].includes(m.id); return true; });

  const canGetCert = (visibleModules.length > 0 && visibleModules.every((m) => completedIds.includes(m.id))) || examPassed;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm sm:text-lg text-slate-900 leading-tight truncate">
                ОхранаТруд<span className="text-emerald-600">.by</span>
              </div>
              <div className="text-[10px] sm:text-xs text-slate-500 truncate">Законодательство РБ</div>
            </div>
          </div>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-2 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm shrink-0 transition-colors"
          >
            <User className="w-4 h-4 text-emerald-600" />
            <span>Профиль</span>
          </button>
        </div>
      </header>      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 space-y-6">
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 text-white shadow-lg flex items-center gap-5">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
            <ShieldCheck className="w-10 h-10 text-white" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold">Инструктаж без скуки!</h2>
            <p className="text-sm text-emerald-50">
              Короткие шпаргалки, тематический контроль, экзамен на время и PDF-сертификат.
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <Briefcase className="w-4 h-4 text-emerald-600" />
                  <span>Специальность (УО «МГТК»):</span>
          </div>
          <div className="flex flex-wrap flex-wrap gap-2">
            {[{ id: 'all', label: 'Все темы (8)' }, { id: 'electro', label: 'Электроснабжение' }, { id: 'auto', label: 'Автоэлектроника' }, { id: 'food', label: 'Общепит и пищевое пр-во' }, { id: 'trade', label: 'Торговля и маркетинг' }].map((r) => (
              <button
                key={r.id}
                onClick={() => { setRole(r.id); localStorage.setItem('ot_role', r.id); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${role === r.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            disabled={modules.length === 0}
            onClick={startExam}
            className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl shadow-sm flex items-center gap-3 text-left transition-colors"
          >
            <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-sm flex items-center gap-1.5">
                <span>Итоговый экзамен</span>
                {examPassed && <span className="text-[10px] bg-emerald-400 text-slate-900 px-1.5 py-0.5 rounded">СДАН</span>}
              </div>
              <p className="text-xs text-blue-100">15 вопросов • 10 минут • до 2 ошибок</p>
            </div>
          </button>

          

        <button onClick={() => setShowRoom(true)} className="w-full bg-slate-900 hover:bg-slate-800 text-white p-4 sm:p-5 rounded-2xl text-left transition-all flex items-center justify-between gap-3 shadow-sm"><div className="flex items-center gap-3.5"><div className="p-2.5 bg-white/15 rounded-xl text-xl shrink-0">🏫</div><div><div className="font-extrabold text-sm sm:text-base">{roomState ? `Класс #${roomState.code} (${roomState.groupName})` : "Учебный класс (Комната)"}</div><div className="text-xs text-slate-300 mt-0.5">{roomState ? `Участник: ${roomState.student.name} • 1 попытка` : "Вход для группы (30 чел.) и журнал преподавателя"}</div></div></div></button>
        <button onClick={() => setShowTheory(true)} className="w-full bg-emerald-700 hover:bg-emerald-800 text-white p-4 sm:p-5 rounded-2xl text-left transition-all flex items-center gap-3.5 shadow-sm"><div className="p-2.5 bg-white/15 rounded-xl text-xl shrink-0">📖</div><div className="min-w-0"><div className="font-extrabold text-sm sm:text-base">Учебник (Теория)</div><div className="text-xs text-emerald-100 mt-0.5">4 раздела • Подробные конспекты РБ</div></div></button>
        <button
            disabled={savedMistakes.length === 0}
            onClick={startMistakesReview}
            className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-left transition-colors ${
              savedMistakes.length > 0
                ? 'bg-rose-50 border-rose-200 hover:border-rose-400 text-rose-900'
                : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${savedMistakes.length > 0 ? 'bg-rose-200/70 text-rose-700' : 'bg-slate-200'}`}>
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-sm">Работа над ошибками</div>
              <p className="text-xs opacity-80">
                {savedMistakes.length > 0 ? `Вопросов к повторению: ${savedMistakes.length}` : 'Ошибок пока нет'}
              </p>
            </div>
          </button>
        </div>

        <div className="space-y-4">
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">
            Программа обучения ({visibleModules.length} тем)
          </h3>
          {loading ? (
            <div className="text-center py-10 text-slate-400">Загрузка модулей...</div>
          ) : (
            <div className="space-y-3">
              {visibleModules.map((mod, idx) => {
                const isCompleted = completedIds.includes(mod.id);
                const errCount = moduleErrors[mod.id] || 0;
                const hasErrors = isCompleted && errCount > 0;
                const isUnlocked = idx === 0 || completedIds.includes(visibleModules[idx - 1]?.id);
                return (
                  <div
                    key={mod.id}
                    className={`p-5 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 ${
                      hasErrors ? 'bg-amber-50/40 border-amber-400 shadow-sm' : isCompleted ? 'bg-white border-emerald-500 shadow-sm' : isUnlocked ? 'bg-white border-slate-200 hover:border-emerald-400 shadow-sm' : 'bg-slate-100 border-slate-200 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shrink-0 ${hasErrors ? 'bg-amber-100 text-amber-700' : isCompleted ? 'bg-emerald-100 text-emerald-700' : isUnlocked ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-500'}`}>
                        {hasErrors ? <AlertTriangle className="w-6 h-6" /> : isCompleted ? <CheckCircle className="w-6 h-6" /> : isUnlocked ? idx + 1 : <Lock className="w-5 h-5" />}
                      </div>
                      <div>
                        <div className="flex flex-wrap flex-wrap gap-2">
                          <h4 className="font-bold text-slate-900">{mod.title}</h4>
                          {hasErrors && (
                            <span className="text-[11px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                              Ошибок: {errCount}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{mod.description}</p>
                      </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 shrink-0">
                      <button
                        disabled={!isUnlocked}
                        onClick={() => setActiveModule({ ...mod, questions: mod.questions.slice(0, 5) })}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                          hasErrors ? 'bg-amber-500 text-white hover:bg-amber-600' : isCompleted ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : isUnlocked ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{hasErrors ? 'Исправить' : isCompleted ? 'Обучение' : 'Начать'}</span>
                      </button>
                      <button
                        disabled={!isUnlocked}
                        onClick={() => startThematicControl(mod)}
                        className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 border transition-colors ${
                          passedControls.includes(mod.id)
                            ? 'bg-blue-50 border-blue-300 text-blue-700'
                            : isUnlocked
                            ? 'bg-white border-slate-300 text-slate-700 hover:border-blue-500 hover:text-blue-600'
                            : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{passedControls.includes(mod.id) ? 'Зачёт сдан' : 'Контроль'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>        <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Сертификат о прохождении</h3>
              <p className="text-xs text-slate-500">
                {canGetCert
                  ? 'Поздравляем! Доступно скачивание официального PDF-сертификата на русском языке.'
                  : 'Пройдите все темы выбранного направления или сдайте итоговый экзамен.'}
              </p>
            </div>
            <Award className={`w-8 h-8 ${canGetCert ? 'text-emerald-600' : 'text-slate-300'}`} />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={userName}
              onChange={(e) => { setUserName(e.target.value); localStorage.setItem('ot_user', e.target.value); }}
              placeholder="Введите ФИО для сертификата"
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
            />
            

        <button onClick={() => setShowRoom(true)} className="w-full bg-slate-900 hover:bg-slate-800 text-white p-4 sm:p-5 rounded-2xl text-left transition-all flex items-center justify-between gap-3 shadow-sm"><div className="flex items-center gap-3.5"><div className="p-2.5 bg-white/15 rounded-xl text-xl shrink-0">🏫</div><div><div className="font-extrabold text-sm sm:text-base">{roomState ? `Класс #${roomState.code} (${roomState.groupName})` : "Учебный класс (Комната)"}</div><div className="text-xs text-slate-300 mt-0.5">{roomState ? `Участник: ${roomState.student.name} • 1 попытка` : "Вход для группы (30 чел.) и журнал преподавателя"}</div></div></div></button>
        <button onClick={() => setShowTheory(true)} className="w-full bg-emerald-700 hover:bg-emerald-800 text-white p-4 sm:p-5 rounded-2xl text-left transition-all flex items-center gap-3.5 shadow-sm"><div className="p-2.5 bg-white/15 rounded-xl text-xl shrink-0">📖</div><div className="min-w-0"><div className="font-extrabold text-sm sm:text-base">Учебник (Теория)</div><div className="text-xs text-emerald-100 mt-0.5">4 раздела • Подробные конспекты РБ</div></div></button>
        <button
              disabled={!canGetCert || !userName.trim()}
              onClick={downloadCertificate}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Скачать PDF-сертификат</span>
            </button>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-[11px] text-slate-400">
        Разработка: Ермаченко Михаил Вадимович, группа 2ЭЛ
      </footer>

      {showProfile && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-emerald-600 text-white flex items-center justify-between">
              <h3 className="font-extrabold text-lg">Личный кабинет учащегося</h3>
              {userName && (
                <button onClick={() => setShowProfile(false)} className="text-white/80 hover:text-white font-bold text-xl">✕</button>
              )}
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">ФИО учащегося *</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => { setUserName(e.target.value); localStorage.setItem('ot_user', e.target.value); }}
                  placeholder="Например: Петров Алексей Сергеевич"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Группа / должность</label>
                  <input
                    type="text"
                    value={userGroup}
                    onChange={(e) => { setUserGroup(e.target.value); localStorage.setItem('ot_group', e.target.value); }}
                    placeholder="Группа 2ЭЛ"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">Учреждение</label>
                  <input
                    type="text"
                    value={userOrg}
                    onChange={(e) => { setUserOrg(e.target.value); localStorage.setItem('ot_org', e.target.value); }}
                    placeholder="УО «МГПК»"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1 text-slate-600">
                <p><b>Пройдено тем:</b> {completedIds.length} из {modules.length}</p>
                <p><b>Тематических зачётов сдано:</b> {passedControls.length}</p>
                <p><b>Итоговый экзамен:</b> {examPassed ? 'Сдан ✓' : 'Не сдан'}</p>
              </div>
              <div className="flex flex-wrap justify-between items-center pt-2 gap-2">
                <button
                  onClick={() => {
                    if (window.confirm('Сбросить прогресс для нового учащегося?')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  className="text-xs text-rose-600 hover:underline font-semibold"
                >
                  Сменить учащегося
                </button>
                <button
                  disabled={!userName.trim()}
                  onClick={() => setShowProfile(false)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl text-sm"
                >
                  Сохранить и продолжить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeModule && (
        <QuizEngine
          moduleData={activeModule}
          onComplete={handleModuleComplete}
          onClose={() => setActiveModule(null)}
        />
      )}
    
{showRoom && <RoomModal onClose={() => setShowRoom(false)} roomState={roomState} setRoomState={setRoomState} onStartAssigned={handleStartAssigned} />}
      {showTheory && <TheoryModal onClose={() => setShowTheory(false)} />}
</div>
  );
}