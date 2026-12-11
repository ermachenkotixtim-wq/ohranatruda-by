import React, { useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight, BookOpen } from 'lucide-react';

export default function QuizEngine({ moduleData, onComplete, onClose }) {
  const questions = moduleData.questions || [];
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedMulti, setSelectedMulti] = useState([]);
  const [orderList, setOrderList] = useState(
    questions[0]?.type === 'order' ? [...questions[0].items].sort(() => Math.random() - 0.5) : []
  );
  const [isChecked, setIsChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [score, setScore] = useState(0);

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
      onComplete(score);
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
    if (currentQ.type === 'single' || currentQ.type === 'case') {
      correct = selectedOption === currentQ.correctIndex;
    } else if (currentQ.type === 'multiple') {
      const sortedSel = [...selectedMulti].sort().join(',');
      const sortedCorr = [...currentQ.correctIndices].sort().join(',');
      correct = sortedSel === sortedCorr;
    } else if (currentQ.type === 'order') {
      correct = orderList.join('|') === currentQ.items.join('|');
    }
    setIsCorrect(correct);
    setIsChecked(true);
    if (correct) setScore((s) => s + 10);
  };

  if (!currentQ) return null;

  const progressPercent = ((currentIdx + (isChecked ? 1 : 0)) / questions.length) * 100;
  const canCheck =
    (currentQ.type === 'single' || currentQ.type === 'case') ? selectedOption !== null :
    currentQ.type === 'multiple' ? selectedMulti.length > 0 : true;
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-4 border-b border-slate-100 flex items-center gap-4">
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 font-bold text-xl px-2">✕</button>
          <div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="text-sm font-semibold text-slate-500">{currentIdx + 1} / {questions.length}</span>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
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
                let style = 'border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/40';
                if (isChecked) {
                  if (idx === currentQ.correctIndex) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (isSelected) style = 'border-rose-500 bg-rose-50 text-rose-900';
                } else if (isSelected) {
                  style = 'border-emerald-500 bg-emerald-50/70 ring-2 ring-emerald-500/20';
                }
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
                } else if (isSelected) {
                  style = 'border-emerald-500 bg-emerald-50/70';
                }
                return (
                  <button key={idx} disabled={isChecked} onClick={() => toggleMulti(idx)} className={`w-full text-left p-4 rounded-xl border-2 transition-all font-medium flex items-center gap-3 ${style}`}>
                    <span className={`w-5 h-5 rounded flex items-center justify-center border ${isSelected ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300'}`}>
                      {isSelected && '✓'}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQ.type === 'order' && (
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
                <p className="font-bold">{isCorrect ? 'Верно! +10 XP' : 'Ошибка!'}</p>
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
              <span>{currentIdx + 1 < questions.length ? 'Далее' : 'Завершить тему'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
