-- 1. Tabel Pengaturan Global (Buka/Tutup Pemilihan)
CREATE TABLE settings (
  id INT PRIMARY KEY DEFAULT 1,
  is_voting_open BOOLEAN NOT NULL DEFAULT FALSE,
  show_live_count BOOLEAN NOT NULL DEFAULT FALSE,
  election_title TEXT NOT NULL DEFAULT 'Pemilihan Ketua IRMA'
);

INSERT INTO settings (id, is_voting_open, show_live_count, election_title)
VALUES (1, FALSE, FALSE, 'Pemilihan Ketua IRMA Periode 2026/2027');

-- 2. Tabel Daftar Pemilih Tetap (DPT)
CREATE TABLE voters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nis TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  kelas TEXT NOT NULL,
  has_voted BOOLEAN NOT NULL DEFAULT FALSE,
  voted_at TIMESTAMPTZ
);

-- 3. Tabel Kandidat Ketua IRMA (sistem paket/tim: 1 nomor = 1 tim berisi 3 orang)
CREATE TABLE candidates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nomor_urut INT UNIQUE NOT NULL,
  nama_kandidat TEXT NOT NULL,
  kelas TEXT NOT NULL,
  foto_url TEXT,
  anggota_2_nama TEXT NOT NULL,
  anggota_2_kelas TEXT NOT NULL,
  anggota_2_foto_url TEXT,
  anggota_3_nama TEXT NOT NULL,
  anggota_3_kelas TEXT NOT NULL,
  anggota_3_foto_url TEXT,
  visi TEXT NOT NULL,
  misi TEXT NOT NULL
);

-- 4. Tabel Suara Masuk (Anonim - Tanpa kolom NIS/voter_id)
CREATE TABLE votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Fungsi RPC Transaksi Anti-Double-Vote
CREATE OR REPLACE FUNCTION submit_vote(p_voter_id UUID, p_candidate_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_is_open BOOLEAN;
  v_has_voted BOOLEAN;
BEGIN
  -- Cek apakah bilik suara sedang dibuka
  SELECT is_voting_open INTO v_is_open FROM settings WHERE id = 1;
  IF NOT v_is_open THEN
    RETURN jsonb_build_object('success', false, 'message', 'Sesi pemilihan sedang ditutup.');
  END IF;

  -- Kunci baris pemilih (FOR UPDATE) mencegah race condition klik ganda
  SELECT has_voted INTO v_has_voted FROM voters WHERE id = p_voter_id FOR UPDATE;
  
  IF v_has_voted IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Data pemilih tidak ditemukan.');
  END IF;

  IF v_has_voted THEN
    RETURN jsonb_build_object('success', false, 'message', 'NIS ini sudah menggunakan hak suaranya.');
  END IF;

  -- Tandai sudah memilih & masukkan suara anonim
  UPDATE voters SET has_voted = TRUE, voted_at = NOW() WHERE id = p_voter_id;
  INSERT INTO votes (candidate_id) VALUES (p_candidate_id);

  RETURN jsonb_build_object('success', true, 'message', 'Suara berhasil direkam.');
END;
$$;
-- 6. Hak akses untuk Service Role (wajib agar server-side client bisa baca/tulis)
-- RLS tidak diaktifkan pada tabel-tabel di atas. Service role pun tetap butuh
-- GRANT pada level tabel, jika tidak akan muncul "permission denied for table".
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON FUNCTION submit_vote(UUID, UUID) TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO service_role;
