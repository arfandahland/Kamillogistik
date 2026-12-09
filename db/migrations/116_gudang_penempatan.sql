-- 116: Fondasi gudang per cabang dan status penempatan resi (Makassar punya Gudang 1 dan Gudang 2).
--  Hanya menambah; tidak mengubah tabel/peran yang berjalan. Tanpa logika bisnis (RPC menyusul).
--  Akses lewat fungsi SECURITY DEFINER, seperti tabel lain: tabel tertutup dari anon/authenticated.
CREATE TABLE IF NOT EXISTS public.warehouses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid NOT NULL REFERENCES public.branches_partners(id),
  name text NOT NULL CHECK (length(name) BETWEEN 2 AND 60),
  sort_order int NOT NULL DEFAULT 1,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (branch_id, name)
);
CREATE INDEX IF NOT EXISTS warehouses_branch_idx ON public.warehouses(branch_id);
ALTER TABLE public.warehouses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.warehouses FROM PUBLIC, anon, authenticated;

ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS warehouse_id uuid REFERENCES public.warehouses(id);
ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS placement_status text NOT NULL DEFAULT 'PENDING_PENEMPATAN'
  CHECK (placement_status IN ('PENDING_PENEMPATAN','DITEMPATKAN','SIAP_KIRIM'));
CREATE INDEX IF NOT EXISTS shipments_warehouse_idx ON public.shipments(warehouse_id) WHERE warehouse_id IS NOT NULL;

-- Seed gudang: Jakarta 1 gudang, Makassar 2 gudang (hanya bila cabangnya ada).
INSERT INTO public.warehouses (branch_id, name, sort_order)
SELECT b.id, v.nama, v.urut FROM public.branches_partners b
JOIN (VALUES ('JKT','Gudang Utama Jakarta',1),('MKS','Gudang 1',1),('MKS','Gudang 2',2)) AS v(kode,nama,urut)
  ON b.code = v.kode
ON CONFLICT (branch_id, name) DO NOTHING;
