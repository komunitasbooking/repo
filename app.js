// app.js
// ====================================================================
const GAS_API_URL = "https://script.google.com/macros/s/AKfycbyRVIJrx6z3nvRHFSd2V8KL_v_8g8FIZQS6yS7CGDuPQNEXmxE0KweAMkijpda8ydlbQQ/exec";

const VAPID_KEY = "BPu-CkKjzdXNPh8N-287d2gGxC2dj27HWHdcGvhtDEJ-IMTJGkAlWeJZdsbp8e2QywGAAaR1MUz4owfIwKUnwTQ";

const firebaseConfig = {
  apiKey: "AIzaSyCtxdF_hpk9LgSHzbcjSeCBfGMBesdEXhg",
  authDomain: "bookingalarm-10146.firebaseapp.com",
  projectId: "bookingalarm-10146",
  storageBucket: "bookingalarm-10146.firebasestorage.app",
  messagingSenderId: "507173877394",
  appId: "1:507173877394:web:1620ec6696f1538803584b"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

const suaraAktif = JSON.parse(localStorage.getItem("suaraAktif") || "{}");
const notifAktif = JSON.parse(localStorage.getItem("notifAktif") || "{}"); // tambahkan ini
let dataBookingTerakhir = [];
const alarmSudahBunyi = {};

// =================== Dinamis: Ornamen ===================
function buatOrnamenSudut(gaya, icon) {
  if (!gaya || !icon) return "";
  const kelas = "ornamen-" + gaya;
  const posisi = [
    { top: "-8px", left: "-8px", delay: "0s" },
    { top: "-8px", right: "-8px", delay: "0.3s" },
    { bottom: "-8px", left: "-8px", delay: "0.6s" },
    { bottom: "-8px", right: "-8px", delay: "0.9s" }
  ];
  return posisi.map(p => {
    const posisiCSS = Object.entries(p)
      .filter(([k]) => k !== "delay")
      .map(([k, v]) => `${k}:${v}`)
      .join(";");
    return `<span class="pet-ornamen ${kelas}" style="${posisiCSS}; animation-delay:${p.delay};">${icon}</span>`;
  }).join("");
}

// =================== Suntik CSS sekali ===================
(function suntikStyleKostum() {
  if (document.getElementById('styleBookingAktif')) return;

  const style = document.createElement('style');
  style.id = 'styleBookingAktif';
  style.textContent = `
    @keyframes windBorder {
      0%   { border-color: var(--warna-kostum); transform: translateX(0) rotate(0deg); filter: brightness(1); }
      25%  { transform: translateX(1px) rotate(0.3deg); filter: brightness(1.3); }
      50%  { transform: translateX(-1px) rotate(-0.3deg); filter: brightness(1); }
      75%  { transform: translateX(1px) rotate(0.2deg); filter: brightness(1.3); }
      100% { border-color: var(--warna-kostum); transform: translateX(0) rotate(0deg); filter: brightness(1); }
    }
    .pet-border-elang { animation: windBorder 2.2s ease-in-out infinite; }

    @keyframes lightningBorder {
      0%, 100% { border-color: var(--warna-kostum); box-shadow: 0 0 4px var(--warna-kostum); }
      3%       { border-color: #ffffff; box-shadow: 0 0 20px var(--warna-kostum); }
      6%       { border-color: var(--warna-kostum); box-shadow: 0 0 4px var(--warna-kostum); }
      45%      { border-color: #ffffff; box-shadow: 0 0 18px var(--warna-kostum); }
      48%      { border-color: var(--warna-kostum); box-shadow: 0 0 4px var(--warna-kostum); }
    }
    .pet-border-singa { animation: lightningBorder 2.4s linear infinite; }

    @keyframes fireBorder {
      0%   { border-color: var(--warna-kostum); box-shadow: 0 0 6px var(--warna-kostum); }
      33%  { box-shadow: 0 0 14px var(--warna-kostum); }
      66%  { box-shadow: 0 0 10px var(--warna-kostum); }
      100% { border-color: var(--warna-kostum); box-shadow: 0 0 6px var(--warna-kostum); }
    }
    .pet-border-naga { animation: fireBorder 1.1s ease-in-out infinite; }

    .card-booking-aktif {
      border-width: 2px;
      border-style: solid;
      position: relative;
      overflow: visible;
    }

    .pet-ornamen {
      position: absolute;
      font-size: 14px;
      pointer-events: none;
      z-index: 2;
    }

    @keyframes daunGoyang {
      0%   { transform: rotate(-15deg) translateY(0); opacity: 0.85; }
      50%  { transform: rotate(15deg) translateY(-2px); opacity: 1; }
      100% { transform: rotate(-15deg) translateY(0); opacity: 0.85; }
    }
    .ornamen-elang { animation: daunGoyang 1.8s ease-in-out infinite; }

    @keyframes kilatMuncul {
      0%, 90%, 100% { opacity: 0; transform: scale(0.7); }
      3%, 6%        { opacity: 1; transform: scale(1.15); }
      45%, 48%      { opacity: 1; transform: scale(1.1); }
    }
    .ornamen-singa { animation: kilatMuncul 2.4s linear infinite; }

    @keyframes apiMenyala {
      0%   { transform: translateY(0) scale(0.9); opacity: 0.8; }
      50%  { transform: translateY(-3px) scale(1.15); opacity: 1; }
      100% { transform: translateY(0) scale(0.9); opacity: 0.8; }
    }
    .ornamen-naga { animation: apiMenyala 1.1s ease-in-out infinite; }

    /* 🆕 Fallback animasi untuk edisi khusus (labu, dll) */
    @keyframes goyangOrnament {
      0%, 100% { transform: rotate(-10deg) translateY(0); opacity: 0.9; }
      50% { transform: rotate(10deg) translateY(-2px); opacity: 1; }
    }
    [class^="ornamen-"] { animation: goyangOrnament 2s ease-in-out infinite; }
  `;
  document.head.appendChild(style);
})();

async function aturPush(nama, aktif) {
  if (await Notification.requestPermission() !== "granted") throw new Error("Izin notifikasi ditolak");
  await navigator.serviceWorker.register("firebase-messaging-sw.js");
  const reg = await navigator.serviceWorker.ready;
  const token = await messaging.getToken({ vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });

  const res = await fetch(GAS_API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: aktif ? "daftarPush" : "hapusFcmToken", args: [nama, token] })
  });
  const hasil = await res.json();
  if (hasil.__error) throw new Error(hasil.__error);
}

// =================== Ambil & tampilkan data ===================
async function muatBookingData() {
  try {
    const nocache = Date.now();
    const res = await fetch(`${GAS_API_URL}?action=getAllBookingDenganKostum&nocache=${nocache}`);
    const data = await res.json();

    dataBookingTerakhir = [];
    Object.keys(alarmSudahBunyi).forEach(nama => {
      clearInterval(alarmSudahBunyi[nama]);
      delete alarmSudahBunyi[nama];
    });

    const dataNormalisasi = data.map(row => ({
      ...row,
      jam: row.jam || row["jam mulai"] || row["jam booking"]
    }));

    showBookingList(dataNormalisasi);
  } catch (err) {
    console.error("Gagal memuat data booking:", err);
  }
}

function toggleSuara(nama, tombol) {
  if (suaraAktif[nama]) {
    delete suaraAktif[nama];
    tombol.innerHTML = "🔇";
    tombol.title = "Aktifkan suara";
  } else {
    const suara = new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg");
    suara.play().then(() => suara.pause()).catch(() => {});
    suaraAktif[nama] = true;
    tombol.innerHTML = "🔔";
    tombol.title = "Suara aktif";
  }
  localStorage.setItem("suaraAktif", JSON.stringify(suaraAktif));
}

async function toggleNotif(nama, tombol) {
  const aktif = !notifAktif[nama];
  tombol.disabled = true;
  tombol.textContent = "⏳";
  try {
    await aturPush(nama, aktif);
    if (aktif) notifAktif[nama] = true; else delete notifAktif[nama];
    localStorage.setItem("notifAktif", JSON.stringify(notifAktif));
  } catch (err) {
    alert("Notifikasi gagal: " + err.message);
  }
  tombol.disabled = false;
  tombol.textContent = notifAktif[nama] ? "📲" : "📴";
}

async function aktifkanNotifTransfer() {
  const nama = (prompt("Nama kamu (sesuai data saldo):") || "").trim();
  if (!nama) return;
  try {
    await aturPush(nama, true);
    notifAktif[nama] = true;
    localStorage.setItem("notifAktif", JSON.stringify(notifAktif));
    muatBookingData();
    alert("✅ Terdaftar: " + nama);
  } catch (err) {
    alert("Notifikasi gagal: " + err.message);
  }
}

function checkAlarmTiapDetik() {
  const now = new Date();

  dataBookingTerakhir.forEach(row => {
    if (!row.tanggal || !row.jam || !row.durasi || !row.nama) return;
    if (!suaraAktif[row.nama]) return;

    const [jam, menit] = String(row.jam).split(":").map(Number);
    const [tahun, bulan, tanggal] = String(row.tanggal).split("-").map(Number);
    const durasi = parseInt(row.durasi);
    if ([jam, menit, tahun, bulan, tanggal, durasi].some(isNaN)) return;

    const startTime = new Date(tahun, bulan - 1, tanggal, jam, menit);
    const endTime = new Date(startTime.getTime() + durasi * 60000);
    const sisaMenit = (endTime.getTime() - now.getTime()) / 60000;

    if (sisaMenit <= 2 && sisaMenit > 0 && !alarmSudahBunyi[row.nama]) {
      let jumlahBunyi = 0;
      alarmSudahBunyi[row.nama] = setInterval(() => {
        const suara = new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg");
        suara.play().catch(() => {});
        jumlahBunyi++;
        if (jumlahBunyi >= 1) {
          clearInterval(alarmSudahBunyi[row.nama]);
          delete alarmSudahBunyi[row.nama];
        }
      }, 4000);
    }
  });
}
setInterval(checkAlarmTiapDetik, 1000);

messaging.onMessage(async (payload) => {
  const d = payload.data || {};
  const reg = await navigator.serviceWorker.getRegistration("firebase-messaging-sw.js");
  if (reg) reg.showNotification(d.title || "Notifikasi", { body: d.body || "", tag: d.tag });
});

function showBookingList(data) {
  const tbody = document.getElementById("bookingList");
  if (!tbody) return;
  tbody.innerHTML = "";

  const namaAktif = new Set((data || []).map(r => r.nama));
  Object.keys(alarmSudahBunyi).forEach(nama => {
    if (!namaAktif.has(nama)) {
      clearInterval(alarmSudahBunyi[nama]);
      delete alarmSudahBunyi[nama];
    }
  });

  const GAYA_ANIMASI_CLASS = {
    elang: "pet-border-elang",
    singa: "pet-border-singa",
    naga: "pet-border-naga"
  };

  if (typeof suaraAktif === 'undefined') {
    window.suaraAktif = {};
  }

  const now = new Date();

  const namaJenis = { HP: "REGULER", PS2: "VIP", PS3: "VVIP", PS4: "ULTRA VIP" };
  const warnaJenis = { HP: "#bdc3c7", PS2: "#3498db", PS3: "#9b59b6", PS4: "#f1c40f" };

  const dataAktif = data
    .map(row => {
      if (!row.tanggal || !row.jam || !row.durasi) return null;
      const [jam, menit] = row.jam.split(":").map(Number);
      const [tahun, bulan, tanggal] = row.tanggal.split("-").map(Number);
      const durasiMenit = parseInt(row.durasi);
      if ([jam, menit, tahun, bulan, tanggal, durasiMenit].some(isNaN)) return null;
      const startTime = new Date(tahun, bulan - 1, tanggal, jam, menit);
      const endTime = new Date(startTime.getTime() + durasiMenit * 60000);
      const isPlaying = now >= startTime && now <= endTime;
      return { ...row, startTime, endTime, isPlaying };
    })
    .filter(row => row && row.endTime > now)
    .sort((a, b) => a.startTime - b.startTime);

  dataBookingTerakhir = dataAktif;

  if (dataAktif.length === 0) {
    tbody.innerHTML = `
      <div style="text-align: center; padding: 20px; color: #aaa; font-size: 13px; border: 1px dashed #444; border-radius: 6px;">
        Tidak ada booking aktif
      </div>
    `;
  } else {
    dataAktif.forEach(row => {
      const endStr = row.endTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const statusBadge = row.isPlaying ? "🔥 SEDANG MAIN" : "⏳ MENUNGGU";

      const warnaBorder = row.borderWarna || "#dddddd";
      const borderCSS = `1px solid ${warnaBorder}`;

      const bgCard = row.isPlaying
        ? `background: rgba(46, 204, 113, 0.12); border: ${borderCSS};`
        : `background: #2c2c3e; border: ${borderCSS};`;

      const card = document.createElement("div");

      const kelasAnimasi = row.isPlaying ? (GAYA_ANIMASI_CLASS[row.petGaya] || "") : "";
      card.className = row.isPlaying ? `card-booking-aktif ${kelasAnimasi}`.trim() : "";

      card.style.cssText = `
        display: flex; flex-direction: column; gap: 6px;
        ${bgCard}
        padding: 10px; border-radius: 8px; width: 100%; box-sizing: border-box;
      `;

      card.style.setProperty('--warna-kostum', warnaBorder);
      const ornamenSudut = row.isPlaying ? buatOrnamenSudut(row.petGaya, row.petIcon) : "";
      const borderBadge = row.borderIcon
        ? `<span style="font-size:14px;" title="Border aktif">${row.borderIcon}</span>`
        : "";

      card.innerHTML = `
       ${ornamenSudut}
         <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
        <div style="font-weight:bold; color:#fff; font-size:13px; word-break:break-word; max-width:55%; display:flex; align-items:center; gap:6px;">
          <span>${row.nama}</span>${borderBadge}
        </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <button class="btnNotif" title="Notifikasi HP" style="background:none; border:none; cursor:pointer; font-size:20px;">
              ${notifAktif[row.nama] ? "📲" : "📴"}
            </button>
            <button class="btnSuara" data-nama="${row.nama}" title="${suaraAktif[row.nama] ? 'Suara aktif' : 'Aktifkan suara'}" style="background:none; border:none; cursor:pointer; font-size:20px;">
              ${suaraAktif[row.nama] ? "🔔" : "🔇"}
            </button>
            <div style="font-size:10px; font-weight:bold; color:${row.isPlaying ? '#2ecc71' : '#f1c40f'}; background:rgba(0,0,0,0.3); padding:3px 6px; border-radius:4px; letter-spacing:.5px;">
              ${statusBadge}
            </div>
          </div>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 11px; color: #bbb; border-top: 1px solid rgba(250,250,250,0.06); padding-top: 6px;">
          <div>Tier: <span style="font-weight:bold; color:${warnaJenis[row.jenis] || '#fff'}">${namaJenis[row.jenis] || row.jenis}</span></div>
          <div style="color: #666;">•</div>
          <div>📅 ${row.tanggal}</div>
          <div style="color: #666;">•</div>
          <div>🕒 ${row.jam} (${row.durasi}m)</div>
          <div style="color: #666;">•</div>
          <div>🏁 Selesai: <span style="color:#00ffcc; font-weight:bold;">${endStr}</span></div>
        </div>
      `;

      tbody.appendChild(card);
      card.querySelector(".btnNotif").onclick = function () {
        toggleNotif(row.nama, this);
      };
      card.querySelector(".btnSuara").onclick = function () {
        toggleSuara(row.nama, this);
      };
    });
  }
}

// Muat data pertama kali, lalu refresh tiap 30 detik
muatBookingData();
setInterval(muatBookingData, 30000);

async function matikanNotif() {
  const nama = (prompt("Nama yang notifikasinya dimatikan di HP ini:") || "").trim();
  if (!nama) return;
  try {
    await aturPush(nama, false);
    Object.keys(notifAktif)
      .filter(n => n.toLowerCase() === nama.toLowerCase())
      .forEach(n => delete notifAktif[n]);
    localStorage.setItem("notifAktif", JSON.stringify(notifAktif));
    muatBookingData();
    alert("Notifikasi " + nama + " dimatikan di HP ini");
  } catch (err) {
    alert("Gagal: " + err.message);
  }
}
