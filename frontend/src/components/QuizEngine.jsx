import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, ArrowRight, BookOpen, RotateCcw, Award, Clock, FileText, Play } from 'lucide-react';

export default function QuizEngine({ moduleData, onComplete, onClose }) {
  const questions = moduleData.questions || [];
  const isExam = Boolean(moduleData.isExam);
  const hasTheory = Boolean(moduleData.theory && moduleData.theory.length > 0 && !isExam);

  const [showTheory, setShowTheory] = useState(hasTheory);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedMulti, setSelectedMulti] = useState([]);
  const [orderList, setOrderList] = useState(
    questions[0]?.type === 'order' ? [...questions[0].items].sort(() => Math.random() - 0.5) : []
  );
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState([]);
  const [showReview, setShowReview] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(isExam ? 600 : null);

  useEffect(() => {
    if (!isExam || showReview || showTheory) return;
    if (secondsLeft <= 0) {
      setShowReview(true);
      return;
    }
    const timer = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(timer);
  }, [isExam, secondsLeft, showReview, showTheory]);

    const _room = (() => { try { return JSON.parse(localStorage.getItem('ot_room')); } catch { return null; } })();
  const _isCtrl = !hasTheory;
  const _mLbl = isExam ? 'Экзамен' : (hasTheory ? 'Обучение' : 'Контроль');
  const _tKey = `${moduleData?.id || 'exam'}_${_isCtrl ? 'control' : 'learn'}`;
  const _locked = _room && _isCtrl && _room?.student?.attempts?.[_tKey]?.lockable;

  const _leavesRef = React.useRef(0);
  const _startedRef = React.useRef(false);
  const _sentRef = React.useRef(false);

  useEffect(() => {
    if (!_room?.code || !_isCtrl || _locked || _startedRef.current) return;
    _startedRef.current = true;
    fetch('/api/rooms/start', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: _room.code, studentName: _room.student.name, testKey: _tKey, title: moduleData?.title || 'Итоговый экзамен', modeLabel: _mLbl })
    }).then(r => r.json()).then(d => {
      if (d.student) { localStorage.setItem('ot_room', JSON.stringify({ ..._room, student: d.student })); window.dispatchEvent(new Event('ot_room_sync')); }
    }).catch(() => {});
    const onVis = () => { if (document.hidden) _leavesRef.current += 1; };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    if (!showReview || _sentRef.current || !_room?.code || !_room?.student?.name) return;
    _sentRef.current = true;
    const tot = questions.length || 1;
    const pct = (score / tot) * 100;
    const gr = pct >= 95 ? 10 : pct >= 85 ? 9 : pct >= 75 ? 8 : pct >= 65 ? 7 : pct >= 55 ? 6 : pct >= 45 ? 5 : pct >= 35 ? 4 : pct >= 25 ? 3 : pct >= 15 ? 2 : 1;
    const mistakes = (history || []).filter(h => !h.isCorrect).map(h => h.question || h.q || 'Ошибка в вопросе');
    fetch('/api/rooms/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: _room.code, studentName: _room.student.name, testKey: _tKey, title: moduleData?.title || 'Итоговый экзамен', modeLabel: _mLbl, lockable: _isCtrl, grade: gr, score, total: tot, mistakes, tabLeaves: _leavesRef.current })
    }).then(r => r.json()).then(d => {
      if (d.student) { localStorage.setItem('ot_room', JSON.stringify({ ..._room, assignedTest: d.assignedTest, student: d.student })); window.dispatchEvent(new Event('ot_room_sync')); }
    }).catch(() => {});
  }, [showReview]);

  if (_locked && !showReview) {
    return (
      <div className="max-w-lg mx-auto my-8 p-6 bg-white rounded-3xl border-2 border-amber-300 text-center space-y-4 shadow-lg">
        <div className="text-4xl">🔒</div>
        <h3 className="text-xl font-extrabold text-slate-900">Повторная сдача закрыта</h3>
        <p className="text-sm text-slate-600">Вы уже сдали этот тест в комнате <b>#{_room.code}</b>. Отметка в журнале: <b className="text-emerald-700 text-base">{_locked.grade} / 10</b>.</p>
        <button onClick={onClose} className="w-full py-3 rounded-xl bg-slate-900 text-white font-bold text-sm">Вернуться назад</button>
      </div>
    );
  }
  const currentQ = questions[currentIdx];

  const handleNextQuestion = (nextIdx) => {
    setSelectedOption(null);
    setSelectedMulti([]);
    setIsChecked(false);
    setIsCorrect(false);
    if (nextIdx < questions.length) {
      const nextQ = questions[nextIdx];
      if (nextQ.type === 'order') {
        setOrderList([...nextQ.items].sort(() => Math.random() - 0.5));
      }
      setCurrentIdx(nextIdx);
    } else {
      setShowReview(true);
    }
  };

  const toggleMulti = (idx) => {
    if (isChecked) return;
    setSelectedMulti((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx]
    );
  };

  const moveOrderItem = (index, direction) => {
    if (isChecked) return;
    const newList = [...orderList];
    const target = index + direction;
    if (target < 0 || target >= newList.length) return;
    [newList[index], newList[target]] = [newList[target], newList[index]];
    setOrderList(newList);
  };

  const checkAnswer = () => {
    let correct = false;
    let userAnswerText = '';
    let correctAnswerText = '';

    if (currentQ.type === 'single' || currentQ.type === 'case') {
      correct = selectedOption === currentQ.correctIndex;
      userAnswerText = currentQ.options[selectedOption] || 'Не выбрано';
      correctAnswerText = currentQ.options[currentQ.correctIndex];
    } else if (currentQ.type === 'multiple') {
      const sortedSel = [...selectedMulti].sort().join(',');
      const sortedCorr = [...currentQ.correctIndices].sort().join(',');
      correct = sortedSel === sortedCorr;
      userAnswerText = selectedMulti.map((i) => currentQ.options[i]).join('; ') || 'Не выбрано';
      correctAnswerText = currentQ.correctIndices.map((i) => currentQ.options[i]).join('; ');
    } else if (currentQ.type === 'order') {
      correct = orderList.join('|') === currentQ.items.join('|');
      userAnswerText = orderList.join(' → ');
      correctAnswerText = currentQ.items.join(' → ');
    }

    setIsCorrect(correct);
    setIsChecked(true);
    if (correct) setScore((s) => s + 10);

    setHistory((prev) => [
      ...prev,
      { question: currentQ, isCorrect: correct, userAnswerText, correctAnswerText }
    ]);
  };

  if (!currentQ && !showReview) return null;

  if (showTheory) {
    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-emerald-50">
            <div className="flex items-center gap-2.5">
              <FileText className="w-6 h-6 text-emerald-700" />
              <h3 className="text-lg font-extrabold text-slate-900">Шпаргалка перед тестом</h3>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2">✕</button>
          </div>
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            <h4 className="font-bold text-base text-slate-800">{moduleData.title}</h4>
            <p className="text-xs text-slate-500">Изучите ключевые нормы законодательства РБ перед прохождением вопросов:</p>
            <ul className="space-y-3">
              {moduleData.theory.map((point, i) => (
                <li key={i} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-700 flex gap-3">
                  <span className="font-bold text-emerald-600">{i + 1}.</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
            <button
              onClick={() => setShowTheory(false)}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Перейти к вопросам</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (showReview) {
    const mistakes = history.filter((item) => !item.isCorrect);
    const examPassed = isExam ? mistakes.length <= 2 && history.length === questions.length : true;
    const mistakeQuestions = mistakes.map((m) => m.question);

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2.5">
              <Award className="w-6 h-6 text-emerald-600" />
              <h3 className="text-lg font-extrabold text-slate-900">
                {isExam ? (examPassed ? 'Экзамен сдан!' : 'Экзамен не сдан') : 'Итоги и разбор ошибок'}
              </h3>
            </div>
            
          </div>          <div className="p-6 overflow-y-auto flex-1 space-y-5">
            {isExam && (
              <div className={`p-4 rounded-xl text-sm font-medium ${examPassed ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
                {examPassed
                  ? `Поздравляем! Ошибок: ${mistakes.length} (допускается не более 2). Итоговый сертификат открыт!`
                  : `Ошибок: ${mistakes.length} (максимум 2) или истекло время. Повторите темы и сдайте экзамен снова.`}
              </div>
            )}
            {mistakes.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="text-lg font-bold text-slate-800">Безупречно! Ни одной ошибки!</p>
                <p className="text-sm text-slate-500">Вы ответили правильно на все вопросы.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-rose-700 bg-rose-50 px-4 py-2.5 rounded-xl">
                  Допущено ошибок: {mistakes.length} из {questions.length}. Разберите их ниже:
                </p>
                {mistakes.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border-2 border-rose-200 bg-rose-50/30 space-y-2">
                    <p className="font-bold text-slate-900 text-sm">{item.question.question}</p>
                    <p className="text-xs text-rose-700 bg-rose-100/70 p-2 rounded-lg"><b>Ваш ответ:</b> {item.userAnswerText}</p>
                    <p className="text-xs text-emerald-800 bg-emerald-100/70 p-2 rounded-lg"><b>Правильно:</b> {item.correctAnswerText}</p>
                    <p className="text-xs text-slate-600">{item.question.explanation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>          <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between gap-3">
            <button onClick={() => { setCurrentIdx(0); setScore(0); setHistory([]); setShowReview(false); setSelectedOption(null); setSelectedMulti([]); setIsChecked(false); if (isExam) setSecondsLeft(600); }} className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-sm flex items-center gap-1.5">
              <RotateCcw className="w-4 h-4" />
              <span>Пройти заново</span>
            </button>
            <button onClick={() => onComplete(score, mistakeQuestions, examPassed)} className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm">
              Завершить и забрать XP
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progressPercent = ((currentIdx + (isChecked ? 1 : 0)) / questions.length) * 100;
  const canCheck = (currentQ.type === 'single' || currentQ.type === 'case') ? selectedOption !== null : currentQ.type === 'multiple' ? selectedMulti.length > 0 : true;
  const mins = secondsLeft !== null ? String(Math.floor(secondsLeft / 60)).padStart(2, '0') : '';
  const secs = secondsLeft !== null ? String(secondsLeft % 60).padStart(2, '0') : '';

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-slate-100 flex items-center gap-4">
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2">✕</button>
          <div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
          {isExam && <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">{mins}:{secs}</span>}
          <span className="text-sm font-semibold text-slate-500">{currentIdx + 1} / {questions.length}</span>
        </div>        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {currentQ.lawRef && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
              <BookOpen className="w-3.5 h-3.5" />
              {currentQ.lawRef}
            </div>
          )}
          <h3 className="text-xl font-bold text-slate-800 leading-snug">{currentQ.question}</h3>

          {(currentQ.type === 'single' || currentQ.type === 'case') && (
            <div className="space-y-3">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                let style = 'border-slate-200 hover:border-emerald-400';
                if (isChecked) {
                  if (idx === currentQ.correctIndex) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-900';
                } else if (isSelected) style = 'border-emerald-500 bg-emerald-50/70';
                return (
                  <button key={idx} disabled={isChecked} onClick={() => setSelectedOption(idx)} className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium ${style}`}>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.type === 'multiple' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 font-medium">Выберите все правильные варианты:</p>
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedMulti.includes(idx);
                let style = 'border-slate-200 hover:border-emerald-400';
                if (isChecked) {
                  if (currentQ.correctIndices.includes(idx)) style = 'border-emerald-500 bg-emerald-50';
                  else if (isSelected) style = 'border-rose-500 bg-rose-50';
                } else if (isSelected) style = 'border-emerald-500 bg-emerald-50/70';
                return (
                  <button key={idx} disabled={isChecked} onClick={() => toggleMulti(idx)} className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium flex items-center gap-3 ${style}`}>
                    <span className={`w-5 h-5 rounded flex items-center justify-center border ${isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'}`}>{isSelected && '✓'}</span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}          {currentQ.type === 'order' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-500 font-medium">Расставьте шаги в правильном порядке:</p>
              {orderList.map((item, idx) => (
                <div key={item} className="p-3.5 rounded-xl border-2 border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <span className="font-bold text-emerald-600 w-6">{idx + 1}.</span>
                  <span className="flex-1 text-sm font-medium text-slate-800">{item}</span>
                  {!isChecked && (
                    <div className="flex gap-1">
                      <button onClick={() => moveOrderItem(idx, -1)} disabled={idx === 0} className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold disabled:opacity-30">↑</button>
                      <button onClick={() => moveOrderItem(idx, 1)} disabled={idx === orderList.length - 1} className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs font-bold disabled:opacity-30">↓</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isChecked && (
            <div className={`p-4 rounded-xl flex gap-3 ${isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}>
              {isCorrect ? <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" /> : <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />}
              <div className="text-sm space-y-1">
                <p className="font-bold">{isCorrect ? 'Верно!' : 'Ошибка!'}</p>
                <p>{currentQ.explanation}</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
          {!isChecked ? (
            <button disabled={!canCheck} onClick={checkAnswer} className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold rounded-xl transition-colors">
              Проверить ответ
            </button>
          ) : (
            <button onClick={() => handleNextQuestion(currentIdx + 1)} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-2 transition-colors">
              <span>{currentIdx + 1 < questions.length ? 'Далее' : 'Итоги и разбор ошибок'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}