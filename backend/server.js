const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');

const app = express();
const PORT = process.env.PORT || 3001;
app.use(cors());
app.use(express.json());

app.get('/api/modules', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'questions.json');
  res.json(JSON.parse(fs.readFileSync(filePath, 'utf-8')));
});

app.get('/api/theory', (req, res) => { const d = path.join(__dirname, 'data', 'theory'); res.json(fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf-8'))) : []); });
const roomsFile = path.join(__dirname, 'data', 'rooms.json');
const loadRooms = () => fs.existsSync(roomsFile) ? JSON.parse(fs.readFileSync(roomsFile, 'utf-8')) : {};
const saveRooms = (d) => fs.writeFileSync(roomsFile, JSON.stringify(d, null, 2), 'utf-8');

app.post('/api/rooms/create', (req, res) => {
  const { groupName = '2ЭЛ', pin = '1234' } = req.body;
  const rooms = loadRooms();
  const code = String(Math.floor(1000 + Math.random() * 9000));
  rooms[code] = { code, groupName, pin, maxStudents: 30, assignedTest: null, students: {} };
  saveRooms(rooms);
  res.json(rooms[code]);
});

app.post('/api/rooms/assign', (req, res) => {
  const { code, pin, moduleId, mode, title } = req.body;
  const rooms = loadRooms();
  const room = rooms[String(code).trim()];
  if (!room || room.pin !== String(pin).trim()) return res.status(403).json({ error: 'Ошибка доступа' });
  room.assignedTest = moduleId ? { moduleId, mode, title } : null;
  saveRooms(rooms);
  res.json(room);
});

app.post('/api/rooms/join', (req, res) => {
  const { code, studentName } = req.body;
  const rooms = loadRooms();
  const room = rooms[String(code).trim()];
  if (!room) return res.status(404).json({ error: 'Комната не найдена' });
  const name = String(studentName || '').trim();
  if (!name) return res.status(400).json({ error: 'Введите ФИО' });
  if (!room.students[name]) {
    if (Object.keys(room.students).length >= 30) return res.status(403).json({ error: 'В комнате уже 30 человек' });
    room.students[name] = { name, attempts: {} };
    saveRooms(rooms);
  }
  res.json({ code: room.code, groupName: room.groupName, assignedTest: room.assignedTest, student: room.students[name] });
});

app.post('/api/rooms/start', (req, res) => {
  const { code, studentName, testKey, title, modeLabel } = req.body;
  const rooms = loadRooms();
  const room = rooms[String(code)];
  if (!room || !room.students[studentName]) return res.status(404).json({ error: 'Нет доступа' });
  const prev = room.students[studentName].attempts[testKey];
  if (prev && prev.lockable) return res.status(403).json({ error: 'Попытка уже использована', attempt: prev });
  room.students[studentName].attempts[testKey] = { title, modeLabel, lockable: true, grade: 2, score: 0, total: 5, mistakes: ['Тест прерван / перезагружена страница'], tabLeaves: 0, time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) };
  saveRooms(rooms);
  res.json({ student: room.students[studentName] });
});
app.post('/api/rooms/submit', (req, res) => {
  const { code, studentName, testKey, title, modeLabel, lockable, grade, score, total, mistakes = [], tabLeaves = 0 } = req.body;
  const rooms = loadRooms();
  const room = rooms[String(code)];
  if (!room || !room.students[studentName]) return res.status(404).json({ error: 'Нет доступа' });
  
  room.students[studentName].attempts[testKey] = { title, modeLabel, lockable, grade, score, total, mistakes, tabLeaves, time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) };
  saveRooms(rooms);
  res.json({ student: room.students[studentName], assignedTest: room.assignedTest });
});
app.post('/api/rooms/admin', (req, res) => {
  const { code, pin, groupName } = req.body;
  const rooms = loadRooms();
  const c = String(code || '').trim();
  if (!rooms[c] && c && pin && groupName) {
    rooms[c] = { code: c, groupName, pin: String(pin).trim(), maxStudents: 30, assignedTest: null, students: {} };
    saveRooms(rooms);
  }
  const room = rooms[c];
  if (!room || room.pin !== String(pin).trim()) return res.status(403).json({ error: 'Неверный код или PIN' });
  res.json(room);
});

app.post('/api/rooms/reset', (req, res) => {
  const { code, pin, studentName, testKey } = req.body;
  const rooms = loadRooms();
  const room = rooms[String(code)];
  if (!room || room.pin !== String(pin)) return res.status(403).json({ error: 'Ошибка доступа' });
  if (room.students[studentName]) delete room.students[studentName].attempts[testKey];
  saveRooms(rooms);
  res.json(room);
});
app.post('/api/progress', (req, res) => res.json({ status: 'ok' }));

app.post('/api/certificate', (req, res) => {
  const { userName = 'Слушатель курса', xp = 0, mode = 'Базовый курс (8 тем)' } = req.body;
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
  const fontPath = path.join(__dirname, 'fonts', 'DejaVuSans.ttf');
  const certId = 'BY-' + Date.now().toString().slice(-6);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=certificate.pdf');
  doc.pipe(res);

  if (fs.existsSync(fontPath)) {
    doc.font(fontPath);
  }

  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(3).stroke('#059669');
  doc.rect(30, 30, doc.page.width - 60, doc.page.height - 60).lineWidth(1).stroke('#10b981');

  doc.moveDown(1);
  doc.fontSize(28).fillColor('#065f46').text('СЕРТИФИКАТ О ПРОХОЖДЕНИИ ОБУЧЕНИЯ', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(14).fillColor('#334155').text('ОхранаТруд.by — Проверка знаний по охране труда Республики Беларусь', { align: 'center' });
  doc.moveDown(1.5);
  doc.fontSize(13).fillColor('#64748b').text('Настоящим подтверждается, что', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(26).fillColor('#0f172a').text(userName, { align: 'center' });
  doc.moveDown(1);
  doc.fontSize(14).fillColor('#334155').text(`успешно освоил(а) программу: «${mode}»`, { align: 'center' });
  doc.moveDown(0.4);
  doc.fontSize(13).fillColor('#059669').text(`Итоговая отметка: ${grade} из 10 баллов`, { align: 'center' });
  doc.moveDown(2);
  doc.fontSize(11).fillColor('#64748b').text(`Регистрационный № ${certId}   |   Дата выдачи: ${new Date().toLocaleDateString('ru-RU')}`, { align: 'center' });

  doc.end();
});

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

app.listen(PORT, () => console.log(`Port ${PORT}`));