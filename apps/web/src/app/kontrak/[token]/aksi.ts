"use server";
import type { IsiKontrak } from "@kamil/core";
import { rpcKontrak } from "./db";

export async function simpan(token: string, versi: number, konten: IsiKontrak) {
  return (await rpcKontrak("public_kontrak_simpan", { p_token: token, p_versi: versi, p_konten: konten })).error;
}
export async function tandaTangan(token: string, versi: number, peran: string, nama: string, nik: string, gambar: string) {
  return (await rpcKontrak("public_kontrak_ttd", { p_token: token, p_versi: versi, p_peran: peran, p_nama: nama, p_nik: nik, p_gambar: gambar })).error;
}
export async function batalTtd(token: string, peran: string) {
  return (await rpcKontrak("public_kontrak_batal_ttd", { p_token: token, p_peran: peran })).error;
}
