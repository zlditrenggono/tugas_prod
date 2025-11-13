# Soal 3 - Tambah 1 Detik
def tambah_satu_detik(waktu):
    try:
        h, m, s = map(int, waktu.split(":"))
        if not (0 <= h < 24 and 0 <= m < 60 and 0 <= s < 60):
            print("❌ Format waktu tidak valid (jam 0–23, menit 0–59, detik 0–59).")
            return None

        s += 1
        if s == 60:
            s = 0
            m += 1
            if m == 60:
                m = 0
                h += 1
                if h == 24:
                    h = 0

        return f"{h:02d}:{m:02d}:{s:02d}"

    except ValueError:
        print("❌ Format input salah! Gunakan format hh:mm:ss (contoh: 23:59:59)")
        return None


# --- Program utama ---
waktu = input("Masukkan waktu (format hh:mm:ss): ")
hasil = tambah_satu_detik(waktu)

if hasil:
    print(f"Setelah ditambah 1 detik: {hasil}")
