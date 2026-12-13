import React, { useState, useEffect } from 'react';
import { Users, X, Shield, LogOut, RotateCcw, Lock, Send, Play } from 'lucide-react';

export default function RoomModal({ onClose, roomState, setRoomState, onStartAssigned }) {
  const [tab, setTab] = useState('student');
  const [code, setCode] = useState(roomState?.code || '');
  const [name, setName] = useState(roomState?.student?.name || localStorage.getItem('ot_user_name') || '');
  const [group, setGroup] = useState('2ЭЛ');
  const [pin, setPin] = useState('');
  const [adminRoom, setAdminRoom] = useState(() => { try { return JSON.parse(localStorage.getItem('ot_admin')); } catch { return null; } });
  const [modules, setModules] = useState([]);
  const [selMod, setSelMod] = useState('mod-3');
  const [selMode, setSelMode] = useState('control');
  const [err, setErr] = useState('');

  useEffect(() => {
    fetch('/api/modules').then(r => r.json()).then(setModules).catch(() => {});
    if (roomState?.code && roomState?.student?.name) refreshStudent(roomState.code, roomState.student.name);
  }, []);

    useEffect(() => {
    if (!adminRoom?.code || !adminRoom?.pin) return;
    const t = setInterval(() => { openAdmin(adminRoom.code, adminRoom.pin); }, 5000);
    return () => clearInterval(t);
  }, [adminRoom?.code]);
  const refreshStudent = async (c, n) => {
    const r = await fetch('/api/rooms/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c, studentName: n }) });
    if (r.ok) { const d = await r.json(); localStorage.setItem('ot_room', JSON.stringify(d)); setRoomState(d); }
  };

  const joinRoom = async () => {
    setErr('');
    const r = await fetch('/api/rooms/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, studentName: name }) });
    const d = await r.json();
    if (!r.ok) return setErr(d.error);
    localStorage.setItem('ot_room', JSON.stringify(d)); setRoomState(d);
  };

  const createRoom = async () => {
    setErr('');
    const r = await fetch('/api/rooms/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ groupName: group, pin: pin || '1234' }) });
    const d = await r.json(); setCode(d.code); setPin(d.pin); openAdmin(d.code, d.pin);
  };

  const openAdmin = async (c = code, p = pin) => {
    setErr('');
    const r = await fetch('/api/rooms/admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c, pin: p, groupName: adminRoom?.groupName }) });
    const d = await r.json();
    if (!r.ok) return setErr(d.error);
    setAdminRoom(d); localStorage.setItem('ot_admin', JSON.stringify(d));
  };

  const assignTest = async () => {
    const modObj = modules.find(m => m.id === selMod);
    const title = selMod === 'exam' ? 'Итоговый экзамен (15 вопросов)' : `${modObj?.title || selMod} (${selMode === 'learn' ? 'Обучение' : 'Контроль'})`;
    const r = await fetch('/api/rooms/assign', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: adminRoom.code, pin: adminRoom.pin, moduleId: selMod, mode: selMode, title }) });
    if (r.ok) { const upd = await r.json(); setAdminRoom(upd); localStorage.setItem('ot_admin', JSON.stringify(upd)); }
  };

  const resetAttempt = async (studentName, testKey) => {
    const r = await fetch('/api/rooms/reset', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: adminRoom.code, pin: adminRoom.pin, studentName, testKey }) });
    if (r.ok) { const upd = await r.json(); setAdminRoom(upd); localStorage.setItem('ot_admin', JSON.stringify(upd)); }
  };
  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-extrabold text-base"><Users className="w-5 h-5 text-emerald-400" /><span>Учебный класс (до 30 чел.)</span></div>
          <button onClick={onClose} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20"><X className="w-5 h-5" /></button>
        </div>
        <div className="flex border-b border-slate-200 bg-slate-50 p-2 gap-2">
          <button onClick={() => setTab('student')} className={`flex-1 py-2 rounded-xl text-xs font-extrabold ${tab === 'student' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border'}`}>Я учащийся</button>
          <button onClick={() => setTab('teacher')} className={`flex-1 py-2 rounded-xl text-xs font-extrabold ${tab === 'teacher' ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 border'}`}>Преподаватель (Админ)</button>
        </div>
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {err && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold border border-rose-200">{err}</div>}
          {tab === 'student' && (roomState ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2">
                <div><div className="text-xs font-bold text-emerald-700">Комната #{roomState.code} • Группа {roomState.groupName}</div><div className="font-extrabold text-slate-900 text-base">{roomState.student.name}</div></div>
                <div className="flex gap-1.5">
                  <button onClick={() => refreshStudent(roomState.code, roomState.student.name)} className="p-2 rounded-xl bg-white border text-slate-600"><RotateCcw className="w-4 h-4" /></button>
                  <button onClick={() => { localStorage.removeItem('ot_room'); setRoomState(null); }} className="px-3 py-1.5 rounded-xl bg-white text-rose-600 border border-rose-200 text-xs font-bold flex items-center gap-1"><LogOut className="w-3.5 h-3.5" />Выйти</button>
                </div>
              </div>
              {roomState.assignedTest && (
                <div className="p-4 rounded-2xl bg-blue-600 text-white space-y-3 shadow-md">
                  <div className="text-[11px] font-extrabold uppercase text-blue-200">📌 Задание от преподавателя</div>
                  <div className="font-extrabold text-sm">{roomState.assignedTest.title}</div>
                  <button onClick={() => { onClose(); onStartAssigned?.(roomState.assignedTest); }} className="w-full py-2.5 rounded-xl bg-white text-blue-700 font-extrabold text-xs flex items-center justify-center gap-2"><Play className="w-4 h-4 fill-current" />Пройти назначенный тест</button>
                </div>
              )}
              <div className="text-xs font-extrabold text-slate-500 uppercase">Все ваши пройденные тесты:</div>
              {Object.keys(roomState.student.attempts || {}).length === 0 ? <div className="text-xs text-slate-400">Пока нет пройденных тестов.</div> : (
                <div className="space-y-2">{Object.entries(roomState.student.attempts).map(([k, a]) => (
                  <div key={k} className="p-3 rounded-xl bg-slate-50 border flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1.5">{a.lockable && <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />}{a.title} ({a.modeLabel || 'Контроль'})</span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-extrabold shrink-0">{a.grade} / 10</span>
                  </div>
                ))}</div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <input value={code} onChange={e => setCode(e.target.value)} placeholder="Код комнаты (например, 4821)" className="w-full p-3 rounded-xl border text-sm font-bold" />
              <input value={name} onChange={e => setName(e.target.value)} placeholder="Ваше ФИО (например, Иванов Иван)" className="w-full p-3 rounded-xl border text-sm" />
              <button onClick={joinRoom} className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm">Войти в класс</button>
            </div>
          ))}
          {tab === 'teacher' && (adminRoom ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
                <div><div className="text-xs text-slate-400">Группа: {adminRoom.groupName} • Участников: {Object.keys(adminRoom.students).length} / 30</div><div className="text-lg font-black text-emerald-400">Код: {adminRoom.code} <span className="text-xs text-slate-300 font-normal">(PIN: {adminRoom.pin})</span></div></div>
                <div className="flex gap-1.5"><button onClick={() => openAdmin(adminRoom.code, adminRoom.pin)} className="px-3 py-1.5 rounded-xl bg-white/15 text-xs font-bold flex items-center gap-1"><RotateCcw className="w-3.5 h-3.5" />Обновить</button><button onClick={() => { localStorage.removeItem("ot_admin"); setAdminRoom(null); setErr(""); }} className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold">Выйти</button></div>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-2.5">
                <div className="text-xs font-extrabold text-blue-900 flex items-center gap-1.5"><Send className="w-3.5 h-3.5" />Назначить тест всей группе:</div>
                <select value={selMod} onChange={e => setSelMod(e.target.value)} className="w-full p-2.5 rounded-xl border bg-white text-xs font-bold">
                  {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                  <option value="exam">Итоговый экзамен (15 вопросов)</option>
                </select>
                {selMod !== 'exam' && (
                  <div className="flex gap-2">
                    <button onClick={() => setSelMode('control')} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${selMode === 'control' ? 'bg-blue-600 text-white' : 'bg-white'}`}>Контроль (1 попытка)</button>
                    <button onClick={() => setSelMode('learn')} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${selMode === 'learn' ? 'bg-blue-600 text-white' : 'bg-white'}`}>Обучение</button>
                  </div>
                )}
                <button onClick={assignTest} className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs">Выдать тест группе</button>
                {adminRoom.assignedTest && <div className="text-[11px] font-bold text-blue-800">Сейчас назначено: {adminRoom.assignedTest.title}</div>}
              </div>
              <div className="text-xs font-extrabold uppercase text-slate-500">Журнал всех оценок группы:</div>
              <div className="space-y-2">{Object.values(adminRoom.students).map(st => (
                <div key={st.name} className="p-3.5 rounded-2xl bg-slate-50 border space-y-2">
                  <div className="font-extrabold text-sm text-slate-800">{st.name}</div>
                  {Object.keys(st.attempts).length === 0 ? <div className="text-xs text-slate-400">Ещё не прошёл ни одного теста</div> : Object.entries(st.attempts).map(([k, a]) => (
                    <div key={k} className="text-xs bg-white p-2.5 rounded-xl border space-y-1.5"><div className="flex items-center justify-between gap-2">
                      <div><span className="font-bold">{a.title}</span> <span className="text-slate-500">[{a.modeLabel || 'Контроль'} • {a.score}/{a.total} • {a.time}]</span></div>
                      <div className="flex items-center gap-2 shrink-0">{a.tabLeaves > 0 && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">⚠️ Вкладок: {a.tabLeaves}</span>}<span className="px-2 py-0.5 rounded bg-emerald-100 font-black text-emerald-800">{a.grade}/10</span>{a.lockable && <button onClick={() => resetAttempt(st.name, k)} className="text-[11px] text-rose-600 underline">Сброс</button>}</div></div>{a.mistakes?.length > 0 && <div className="pt-1.5 border-t border-slate-100 text-[11px] text-rose-700"><div className="font-bold">Ошибки ({a.mistakes.length}):</div><ul className="list-disc pl-4 space-y-0.5 text-slate-600">{a.mistakes.map((m, idx) => <li key={idx}>{m}</li>)}</ul></div>}</div>))}
                </div>
              ))}</div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border space-y-2">
                <div className="font-extrabold text-xs uppercase text-slate-500 flex items-center gap-1"><Shield className="w-4 h-4 text-emerald-600" />Создать комнату (30 мест)</div>
                <div className="flex gap-2"><input value={group} onChange={e => setGroup(e.target.value)} placeholder="Группа (2ЭЛ)" className="w-1/2 p-2.5 rounded-xl border text-xs font-bold" /><input value={pin} onChange={e => setPin(e.target.value)} placeholder="PIN админа (1234)" className="w-1/2 p-2.5 rounded-xl border text-xs font-bold" /></div>
                <button onClick={createRoom} className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-extrabold text-xs">Создать комнату</button>
              </div>
              <div className="p-4 rounded-2xl border space-y-2">
                <div className="font-extrabold text-xs uppercase text-slate-500">Войти в журнал</div>
                <div className="flex gap-2"><input value={code} onChange={e => setCode(e.target.value)} placeholder="Код комнаты" className="w-1/2 p-2.5 rounded-xl border text-xs" /><input value={pin} onChange={e => setPin(e.target.value)} placeholder="PIN админа" className="w-1/2 p-2.5 rounded-xl border text-xs" /></div>
                <button onClick={() => openAdmin()} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-xs">Открыть журнал оценок</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}