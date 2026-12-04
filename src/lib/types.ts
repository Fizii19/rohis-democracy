export type ElectionSettings = {
  is_voting_open: boolean;
  show_live_count: boolean;
  election_title: string;
};

export type Candidate = {
  id: string;
  nomor_urut: number;
  nama_kandidat: string;
  kelas: string;
  foto_url: string | null;
  anggota_2_nama: string;
  anggota_2_kelas: string;
  anggota_2_foto_url: string | null;
  anggota_3_nama: string;
  anggota_3_kelas: string;
  anggota_3_foto_url: string | null;
  visi: string;
  misi: string;
};

export type VoterRow = {
  id: string;
  nis: string;
  nama: string;
  kelas: string;
  has_voted: boolean;
  voted_at: string | null;
};

export type CandidateWithVotes = Candidate & {
  total_votes: number;
};
