// Kabin anons sesi: tarayıcıda üretilen "din-dun" (önce tiz, sonra pes iki çan notası).
// Tarayıcılar sesi ancak kullanıcı sayfaya dokunduktan sonra çalar; bu yüzden ses bağlamı
// ilk tıklama ya da tuşta hazırlanır. İzin yoksa anons sessizce atlanır, sonradan gecikmeli çalmaz.
(function () {
  const SesBaglami = window.AudioContext || window.webkitAudioContext;
  let baglam = null;

  function hazirla() {
    if (!SesBaglami) return null;
    if (!baglam) baglam = new SesBaglami();
    if (baglam.state === 'suspended') baglam.resume();
    return baglam;
  }

  // Tek çan notası: temel ton + hafif üst harmonik, yumuşak giriş ve uzun sönüm
  function nota(b, frekans, baslangic, sure) {
    const kazanc = b.createGain();
    kazanc.gain.setValueAtTime(0.0001, baslangic);
    kazanc.gain.exponentialRampToValueAtTime(0.35, baslangic + 0.015);
    kazanc.gain.exponentialRampToValueAtTime(0.0001, baslangic + sure);
    kazanc.connect(b.destination);
    [[1, 1], [2, 0.25], [3, 0.08]].forEach(([kat, siddet]) => {
      const osc = b.createOscillator();
      const g = b.createGain();
      osc.type = 'sine';
      osc.frequency.value = frekans * kat;
      g.gain.value = siddet;
      osc.connect(g); g.connect(kazanc);
      osc.start(baslangic);
      osc.stop(baslangic + sure + 0.05);
    });
  }

  function cal(b) {
    const t = b.currentTime + 0.02;
    nota(b, 659.25, t, 1.1);        // din (Mi)
    nota(b, 523.25, t + 0.42, 1.3); // dun (Do)
  }

  window.dinDun = function () {
    const b = hazirla();
    if (!b) return;
    if (b.state === 'running') { cal(b); return; }
    // İzin hemen gelmezse anonsu atla; çok sonra açılınca yersiz çalmasın
    const istek = performance.now();
    b.resume().then(() => { if (performance.now() - istek < 300) cal(b); }).catch(() => {});
  };

  // İlk etkileşimde ses bağlamını aç ki uçuş bitince anons çalabilsin
  const ac = () => { hazirla(); window.removeEventListener('pointerdown', ac); window.removeEventListener('keydown', ac); };
  window.addEventListener('pointerdown', ac);
  window.addEventListener('keydown', ac);
})();
