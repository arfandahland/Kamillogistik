import { ROLE_LABEL } from "@kamil/core";

/** Jabatan karyawan bisa berisi kode peran (mis. HUB_MANAGER); tampilkan nama jabatannya. Teks bebas dibiarkan. */
export const namaJabatan = (j?: string | null) => (j ? ((ROLE_LABEL as Record<string, string>)[j] ?? j) : "");
