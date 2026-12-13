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
  doc.fontSize(13).fillColor('#059669').text(`Результат: ${xp} XP`, { align: 'center' });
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