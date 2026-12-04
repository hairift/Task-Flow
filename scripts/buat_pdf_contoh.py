"""Membuat PDF satu halaman sederhana untuk contoh materi di seeder.

Ditulis tanpa pustaka luar supaya berkas tetap kecil dan bisa disematkan
lewat `include_str!` di Rust.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / "database" / "seeders" / "files" / "panduan-oop.pdf"

TITLE = "Pemrograman Berorientasi Objek"
SUBTITLE = "Ringkasan Pilar OOP - Pertemuan 9"
LINES = [
    ("F1", 13, "1. Enkapsulasi"),
    ("F2", 11, "Menyembunyikan keadaan internal objek dan hanya membuka perilaku yang perlu."),
    ("F2", 11, "Gunakan field privat dan method publik sebagai pintu masuk yang terkontrol."),
    ("F1", 13, "2. Pewarisan"),
    ("F2", 11, "Kelas turunan mewarisi perilaku induk dan menambah perilaku khusus."),
    ("F2", 11, "Kedalaman hierarki dijaga tetap dangkal agar mudah dirawat."),
    ("F1", 13, "3. Polimorfisme"),
    ("F2", 11, "Satu antarmuka, banyak bentuk implementasi. Pemanggilan ditentukan saat runtime."),
    ("F2", 11, "Contoh: method bayar() pada Tunai, Kartu, dan DompetDigital."),
    ("F1", 13, "4. Abstraksi"),
    ("F2", 11, "Fokus pada kontrak perilaku, bukan rincian teknis di baliknya."),
    ("F2", 11, "Antarmuka dan kelas abstrak membantu memisahkan lapisan aplikasi."),
]


def escape(text: str) -> str:
    return text.replace("\\", r"\\").replace("(", r"\(").replace(")", r"\)")


def build() -> bytes:
    ops = ["0.06 0.07 0.15 rg", "BT", "/F1 22 Tf", "60 760 Td", f"({escape(TITLE)}) Tj", "ET"]
    ops += ["0.45 0.47 0.55 rg", "BT", "/F2 11 Tf", "60 738 Td", f"({escape(SUBTITLE)}) Tj", "ET"]
    ops += ["0.04 0.39 0.96 RG", "2 w", "60 726 m", "535 726 l", "S"]

    y = 692
    for font, size, text in LINES:
        ops += [
            "0.06 0.07 0.15 rg" if font == "F1" else "0.25 0.27 0.34 rg",
            "BT",
            f"/{font} {size} Tf",
            f"60 {y} Td",
            f"({escape(text)}) Tj",
            "ET",
        ]
        y -= 26 if font == "F1" else 18

    ops += [
        "0.55 0.57 0.64 rg",
        "BT",
        "/F2 9 Tf",
        "60 70 Td",
        "(TaskFlow - materi contoh untuk pratinjau berkas) Tj",
        "ET",
    ]

    stream = "\n".join(ops).encode("latin-1")

    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        b"/Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    ]

    out = bytearray(b"%PDF-1.4\n")
    offsets = []

    for index, body in enumerate(objects, start=1):
        offsets.append(len(out))
        out += f"{index} 0 obj\n".encode() + body + b"\nendobj\n"

    xref = len(out)
    out += f"xref\n0 {len(objects) + 1}\n".encode()
    out += b"0000000000 65535 f \n"
    for offset in offsets:
        out += f"{offset:010d} 00000 n \n".encode()
    out += (
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    )

    return bytes(out)


def main() -> int:
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    data = build()
    TARGET.write_bytes(data)
    print(f"{TARGET} ({len(data)} byte)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
