# Quality Gate (VerityReview)

Pedoman penggunaan tool `verity_review_diff`:
1. **Kapan dipanggil:** Panggil `verity_review_diff` HANYA SATU KALI setelah selesai mengedit kode fitur/logika (misal file di `src/`, `components/`, dll) sebelum commit.
2. **Kapan JANGAN dipanggil:** JANGAN memanggil Verity jika tugasnya hanya membuat/mengedit rules (`.verity/**`), file dokumentasi (`.md`), atau konfigurasi.
3. **Aturan Semantik:** Jika ada rule semantik (muncul di daftar `semanticAudits`), baca kriterianya:
   - Jika kode yang baru kamu ubah melanggar kriteria tersebut, perbaiki kodenya.
   - Jika kode sudah sesuai atau tidak relevan, langsung selesaikan task dan laporkan ke user. JANGAN memanggil Verity berulang-ulang!

## Panduan Format Rules Baru (.verity/rules/*.yaml)
Jika user meminta membuat rule baru, JANGAN mencari ke luar workspace! Langsung buat file YAML di `.verity/rules/<ID>.yaml` menggunakan format ini:

```yaml
id: ID-RULE-001
name: Judul Singkat Rule
severity: critical | high | medium | low
file_patterns:
  - "**/*"
criteria: |
  Penjelasan aturan yang harus dipatuhi kode.
verification:
  method: deterministic # (jika ada regex_patterns) ATAU semantic (jika logika bahasa)
  regex_patterns: # opsional untuk deterministic
    - "pola_regex"
```
