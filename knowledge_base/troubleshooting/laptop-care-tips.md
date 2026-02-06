# Tips Perawatan Laptop Agar Awet dan Tahan Lama

## 1. Perawatan Hardware

### Battery Care (Agar Tidak Cepat Kembung)

**DO:**
- ✅ **Charge di 20-80%** (jangan sampai 0% atau 100% terus-menerus)
- ✅ **Cabut charger** saat battery 80% jika sedang WFH/kuliah online seharian
- ✅ **Kalibrasi battery** 1 bulan sekali (discharge 0% → charge 100%)
- ✅ **Gunakan charger original** atau charger certified dengan wattage yang sama

**DON'T:**
- ❌ **Jangan colok charger 24/7** (battery akan degraded cepat)
- ❌ **Jangan gaming sambil charging** di charger low wattage (battery jadi power bank, cepat rusak)
- ❌ **Jangan simpan laptop dalam keadaan 0%** untuk waktu lama (battery bisa mati total)

**Tips Pemula:**
Jika laptop dipakai sebagai "desktop replacement" (selalu plugged in), **cabut battery fisik** jika memungkinkan. Ini akan **significantly** memperpanjang umur battery.

**Windows 11 Feature:**
Aktifkan **Battery Limit** di BIOS atau gunakan app dari manufacturer (contoh: ASUS Battery Health Charging, Lenovo Vantage) untuk limit charge ke 80%.

---

### Cooling System (Mencegah Overheat)

**Tanda-tanda Laptop Overheating:**
- 🔥 Keyboard area terasa sangat panas
- 🔥 Fan berputar kencang terus-menerus
- 🔥 FPS drop saat gaming
- 🔥 Laptop tiba-tiba shutdown (thermal protection)

**Solusi:**

1. **Bersihkan Fan setiap 6 bulan**
   - Dust buildup menghambat airflow
   - Tools: Compressed air / blower
   - Jika takut bongkar sendiri, bawa ke service center (biaya ~Rp 100.000)

2. **Gunakan Laptop di Permukaan Datar**
   - ❌ **JANGAN** taruh di kasur/bantal (exhaust tertutup)
   - ✅ **Gunakan** meja atau laptop stand

3. **Cooling Pad** (Optional)
   - Harga: Rp 150.000 - 500.000
   - Menurunkan suhu 5-10°C
   - **Wajib** untuk laptop gaming

4. **Repaste Thermal Compound** (Setiap 1-2 tahun)
   - Thermal paste lama mengering, heat transfer jadi buruk
   - Cost: Rp 200.000 - 500.000 (service center)
   - DIY: Bisa sendiri jika berani (thermal paste ~Rp 50.000)

**Software Solution:**
- Gunakan **ThrottleStop** atau **Ryzen Controller** untuk **undervolt** CPU (menurunkan voltage tanpa mengurangi performa)
- Hasil: Suhu turun 10-15°C, battery life naik 15-20%

---

### Keyboard & Trackpad Care

**DO:**
- ✅ **Bersihkan keyboard** dengan soft brush atau compressed air
- ✅ **Gunakan keyboard cover** jika sering makan/minum di depan laptop
- ✅ **Cuci tangan** sebelum pakai laptop (minyak tangan bikin keycap licin)

**DON'T:**
- ❌ **Jangan minum di atas laptop** (tumpah = keyboard/motherboard rusak total)
- ❌ **Jangan tekan keyboard terlalu keras** (scissor switch bisa patah)

**Jika Tumpah Air/Kopi:**
1. Langsung **matikan laptop** dan cabut charger
2. **Balik laptop** agar air keluar, jangan dinyalakan selama 24-48 jam
3. Bawa ke service center untuk dibersihkan (JANGAN dinyalakan dulu!)

---

### Screen/Layar

**DO:**
- ✅ **Bersihkan layar** dengan microfiber cloth lembab (air saja, no chemicals)
- ✅ **Tutup laptop perlahan** (jangan dibanting)
- ✅ **Gunakan screen protector** jika sering bawa di tas

**DON'T:**
- ❌ **Jangan tekan layar** dengan jari (OLED/LCD gampang rusak)
- ❌ **Jangan pakai tisu/handuk kasar** (bisa baret)
- ❌ **Jangan semprot cleaner langsung ke layar** (cairan masuk ke bezel)

**Burn-In Prevention (untuk OLED):**
- Gunakan dark mode
- Auto-hide taskbar
- Screen timeout 5 menit

---

## 2. Perawatan Software

### SSD Health (Agar Tidak Corrupt)

**DO:**
- ✅ **Enable TRIM** (Windows 11 default sudah on)
  - Check: `fsutil behavior query DisableDeleteNotify` (hasil 0 = TRIM aktif)
- ✅ **Leave 10-20% free space** di drive C: (SSD butuh space untuk wear leveling)
- ✅ **Update firmware SSD** secara berkala (dari website manufacturer)

**DON'T:**
- ❌ **Jangan defrag SSD** (menurunkan umur)
- ❌ **Jangan full 100%** storage (SSD jadi lambat)

**Monitoring:**
- Gunakan **CrystalDiskInfo** (gratis) untuk cek SSD health
- Jika health < 80%, **backup data** dan siap-siap ganti SSD

---

### Virus & Malware Protection

**Free Solutions:**
- ✅ **Windows Defender** (built-in, sudah cukup bagus)
- ✅ **Malwarebytes** (scan manual 1 bulan sekali)

**Habits:**
- ❌ **Jangan download dari situs abal-abal**
- ❌ **Jangan klik link suspicious** di email/DM
- ✅ **Aktifkan Windows Update auto**

---

### Disk Cleanup

**Rutin 1 bulan sekali:**
1. Disk Cleanup (built-in Windows)
2. Hapus temp files: `%temp%`
3. Uninstall apps yang tidak dipakai
4. Empty Recycle Bin

**Tools:**
- **CCleaner** (gratis) untuk deep clean
- **WinDirStat** untuk cari folder/file besar yang memakan space

---

### Windows Update

**Pro Tip:**
- **Jangan skip Windows Update** (patch security penting)
- Update Windows di malam hari (biarkan overnight)
- **Pause updates** jika sedang deadline (Settings → Windows Update → Pause for 1 week)

---

## 3. Kebiasaan yang Memperpanjang Umur Laptop

### Saat Traveling/Bawa Laptop

1. ✅ **Gunakan laptop sleeve** atau tas laptop yang ada padding
2. ✅ **Letakkan di bagian tas yang empuk** (dekat punggung, bukan dekat resleting luar)
3. ✅ **Shutdown laptop** sebelum masukkan tas (jangan sleep mode, laptop bisa overheat di tas)
4. ❌ **Jangan taruh barang berat** di atas tas laptop (layar bisa pecah)

### Saat Tidak Dipakai (>1 minggu)

1. ✅ **Shutdown** (bukan sleep/hibernate)
2. ✅ **Charge battery ke 50-60%** sebelum disimpan
3. ✅ **Taruh di tempat sejuk dan kering** (hindari lembab)
4. ✅ **Nyalakan 1x setiap 2 minggu** (untuk kalibrasi battery)

### Saat Gaming/Rendering Berat

1. ✅ **Gunakan cooling pad**
2. ✅ **Charger terhubung** (jangan gaming pakai battery saja)
3. ✅ **Close background apps** (Discord, Chrome, Spotify) untuk reduce CPU load
4. ✅ **Monitor suhu** (gunakan HWMonitor atau MSI Afterburner)
   - CPU: < 90°C normal, > 95°C dangerous
   - GPU: < 85°C normal, > 90°C dangerous

---

## 4. Kapan Harus Ke Service Center?

### Tanda-Tanda Harus Service:

1. **Battery kembung** (casing laptop terangkat)
   - **BAHAYA!** Bisa meledak. Stop pakai laptop immediately.
   
2. **Blue Screen of Death (BSOD) frequent**
   - RAM rusak / Driver issue / Malware
   
3. **Fan berisik abnormal** (bunyi grinding/clicking)
   - Bearing fan rusak, butuh ganti
   
4. **Keyboard keys tidak berfungsi** (multiple keys)
   - Ribbon cable issue / Keyboard matrix rusak
   
5. **Laptop tidak mau charging**
   - Charging port rusak / Battery mati / Motherboard issue

**Average Cost Service:**
- Cleaning fan: Rp 100.000 - 200.000
- Ganti thermal paste: Rp 150.000 - 300.000
- Ganti battery: Rp 500.000 - 2.000.000 (tergantung model)
- Ganti keyboard: Rp 300.000 - 1.500.000

---

## Kesimpulan: Laptop Awet 5+ Tahun

**Prioritas Perawatan:**
1. ⭐⭐⭐⭐⭐ **Battery care** (jangan full charge 24/7)
2. ⭐⭐⭐⭐⭐ **Cooling** (bersihkan fan, gunakan laptop stand)
3. ⭐⭐⭐⭐ **Physical care** (jangan banting, jangan tumpahi air)
4. ⭐⭐⭐ **Software maintenance** (Windows Update, disk cleanup)
5. ⭐⭐ **Cosmetic** (keyboard cover, skin)

**Jika semua tips ini diikuti, laptop bisa awet hingga 5-7 tahun.**

Laptop yang well-maintained bahkan bisa **dijual dengan harga bagus** saat upgrade. Battery health 80%+ dan body mulus bisa jual 50-60% dari harga baru setelah 3 tahun pakai.
