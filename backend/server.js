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

app.post('/api/progress', (req, res) => res.json({ status: 'ok' }));

app.post('/api/certificate', (req, res) => {
  const { userName = 'Слушатель курса', xp = 0 } = req.body;
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=certificate.pdf');
  doc.pipe(res);
  doc.rect(20, 20, doc.page.width - 40, doc.page.height - 40).lineWidth(3).stroke('#059669');
  doc.fontSize(32).fillColor('#065f46').text('CERTIFICATE / СЕРТИФИКАТ', { align: 'center' });
  doc.moveDown(1);
  doc.fontSize(16).fillColor('#334155').text('ОхранаТруд.by — Курс по охране труда РБ', { align: 'center' });
  doc.moveDown(1.5);
  doc.fontSize(24).fillColor('#0f172a').text(userName, { align: 'center' });
  doc.moveDown(1);
  doc.fontSize(14).fillColor('#475569').text(`Успешно завершил(а) курс обучения. Баллы: ${xp} XP`, { align: 'center' });
  doc.end();
});

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get('*', (req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

app.listen(PORT, () => console.log(`Port ${PORT}`));
