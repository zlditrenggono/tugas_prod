# Soal 2
kode = input("Masukkan kode pegawai (format gddmmyyyyNN): ")

# validasi panjang kode dan format angka
if len(kode) != 11 or not kode.isdigit():
    print("❌ Kode harus terdiri dari 11 digit angka!")
else:
    golongan = kode[0]
    tgl = kode[1:2]
    bln = kode[2:4]
    thn = kode[4:8]
    no_urut = kode[8:]

    nama_bulan = {
        "01": "JANUARI",
        "02": "FEBRUARI",
        "03": "MARET",
        "04": "APRIL",
        "05": "MEI",
        "06": "JUNI",
        "07": "JULI",
        "08": "AGUSTUS",
        "09": "SEPTEMBER",
        "10": "OKTOBER",
        "11": "NOVEMBER",
        "12": "DESEMBER",
    }

    # ambil nama bulan sesuai kode
    bulan = nama_bulan.get(bln, "BULAN TIDAK VALID")

    print("\nHASIL DECODE BY ZALDI GANTENG SELEBEW:")
    print(f"Golongan Pegawai  : {golongan}")
    print(f"Tanggal Lahir     : {tgl} {bulan} {thn}")
    print(f"Nomor Urut Pegawai: {no_urut}")
