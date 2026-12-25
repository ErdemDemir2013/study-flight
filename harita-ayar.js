// Uçuş seçim ekranı ile uçuş ekranının ortak harita ayarları.
// Cesium ion > Access Tokens sayfasından aldığın token'ı tırnakların arasına yapıştır.
const ION_ANAHTARI = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJub25jZSI6IjlHSTFxNThzNk1oaEJNd00iLCJqdGkiOiJlMTZlMjE0YS1iZWRiLTQ1NDMtOGU3YS1iYjY0Y2VhOGU3ZDYiLCJpZCI6NTcyNDA3LCJzdWIiOiJFcmRlbURlbWlyMjAxMyIsImlzcyI6Imh0dHBzOi8vYXBpLmNlc2l1bS5jb20iLCJhdWQiOiJVbnRpdGxlZCIsImlhdCI6MTc5Nzg0NzExMX0.jQAz7U8MQKpVAImKlpFZcT1W9jqkNg3UqjQQO_AKIKQ';
const HARITA_VARLIK_ID = 3830184; // Google Maps 2D Roadmap

// Yol haritasını koyu gösterir. Google haritası ion'dan yalnızca açık renkli gelir; bu yüzden ekran kartında
// çevrilir: eksi kontrast açık ile koyuyu değiştirir, renkler griye iner, alttaki lacivert zemin de hafifçe görünür.
const HARITA_ZEMINI = '#10307F';
function haritaKoyuYap(katman, koyu) {
  katman.contrast = koyu ? -0.9 : 1;
  katman.saturation = koyu ? 0 : 1;
  katman.alpha = koyu ? 0.75 : 1;
}
