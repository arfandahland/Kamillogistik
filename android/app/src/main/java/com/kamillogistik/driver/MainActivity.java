package com.kamillogistik.driver;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.PowerManager;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.provider.Settings;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import android.webkit.CookieManager;
import android.webkit.GeolocationPermissions;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/** Menampilkan aplikasi petugas Kamil dan menyalakan pengiriman lokasi otomatis. */
public class MainActivity extends Activity {
    static final String SITUS = "https://kamillogistik.com";
    private static final int IZIN = 1, BERKAS = 2;
    private WebView web;
    private ValueCallback<Uri[]> pilihBerkas;
    private Uri fotoKamera;
    private boolean sudahTanya, sedangCetak;

    @Override
    protected void onCreate(Bundle keadaan) {
        super.onCreate(keadaan);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setGeolocationEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " KamilDriver/1.0");
        CookieManager.getInstance().setAcceptCookie(true);
        web.addJavascriptInterface(new Jembatan(), "KamilAndroid");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if ("https".equals(u.getScheme()) && dariSitus(u)) return false;
                // Telepon, WhatsApp, peta, dan situs lain dibuka di luar aplikasi.
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* tidak ada aplikasinya */ }
                return true;
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                CookieManager.getInstance().flush();
                // Peramban di dalam aplikasi tidak punya dialog cetak sendiri.
                v.evaluateJavascript("window.print=function(){KamilAndroid.cetak()}", null);
                periksaHalaman(url);
            }

            // Pindah halaman sesudah login terjadi tanpa memuat ulang, jadi onPageFinished tidak terpanggil.
            @Override
            public void doUpdateVisitedHistory(WebView v, String url, boolean muatUlang) {
                periksaHalaman(url);
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (!r.isForMainFrame()) return;
                v.loadDataWithBaseURL(SITUS, "<meta name=viewport content='width=device-width'><body style='font-family:sans-serif;padding:32px;text-align:center'>"
                        + "<h2>Tidak ada sambungan</h2><p>Periksa internet lalu coba lagi.</p><p><a href='" + SITUS + "/app'>Coba lagi</a></p>", "text/html", "utf-8", null);
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest r) {
                boolean kamera = checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED;
                if (dariSitus(r.getOrigin()) && kamera) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else {
                    r.deny();
                    if (!kamera) requestPermissions(new String[]{Manifest.permission.CAMERA}, IZIN);
                }
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String asal, GeolocationPermissions.Callback cb) {
                cb.invoke(asal, dariSitus(Uri.parse(asal)) && punyaLokasi(), false);
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (pilihBerkas != null) pilihBerkas.onReceiveValue(null);
                pilihBerkas = cb;
                fotoKamera = null;
                Intent pilih = p.createIntent();
                Intent buka = Intent.createChooser(pilih, "Pilih foto");
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED && Build.VERSION.SDK_INT >= 29) {
                    ContentValues nilai = new ContentValues();
                    nilai.put(MediaStore.Images.Media.DISPLAY_NAME, "kamil-" + System.currentTimeMillis() + ".jpg");
                    nilai.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
                    fotoKamera = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, nilai);
                    Intent jepret = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, fotoKamera);
                    jepret.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                    if (p.isCaptureEnabled()) buka = jepret;
                    else buka.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{jepret});
                }
                try { startActivityForResult(buka, BERKAS); }
                catch (Exception e) { pilihBerkas = null; cb.onReceiveValue(null); }
                return true;
            }
        });

        if (keadaan == null) web.loadUrl(SITUS + "/app");
        else web.restoreState(keadaan);
    }

    /** Dipanggil oleh halaman: simpan berkas hasil "Unduh" dan cetak. Hanya situs Kamil yang dimuat di sini. */
    private class Jembatan {
        @JavascriptInterface
        public void simpan(String nama, String jenis, String base64) {
            try {
                byte[] isi = Base64.decode(base64, Base64.DEFAULT);
                String aman = nama.replaceAll("[^A-Za-z0-9._ -]", "-");
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues nilai = new ContentValues();
                    nilai.put(MediaStore.Downloads.DISPLAY_NAME, aman);
                    nilai.put(MediaStore.Downloads.MIME_TYPE, jenis);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, nilai);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(isi); }
                    kabari("Tersimpan di folder Unduhan: " + aman);
                } else {
                    try (OutputStream o = new FileOutputStream(new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), aman))) { o.write(isi); }
                    kabari("Tersimpan: " + aman);
                }
            } catch (Exception e) {
                kabari("Gagal menyimpan berkas.");
            }
        }

        @JavascriptInterface
        public void cetak() {
            runOnUiThread(() -> {
                sedangCetak = true;
                getSystemService(PrintManager.class).print("Kamil Logistik", web.createPrintDocumentAdapter("Kamil Logistik"), null);
            });
        }
    }

    private void kabari(String teks) {
        runOnUiThread(() -> Toast.makeText(this, teks, Toast.LENGTH_LONG).show());
    }

    @Override
    public void onWindowFocusChanged(boolean fokus) {
        super.onWindowFocusChanged(fokus);
        if (fokus && sedangCetak) {
            sedangCetak = false;
            web.evaluateJavascript("window.dispatchEvent(new Event('afterprint'))", null);
        }
    }

    private void periksaHalaman(String url) {
        Uri u = Uri.parse(url);
        String jalur = u.getPath();
        if (dariSitus(u) && jalur != null && (jalur.equals("/app") || jalur.startsWith("/app/"))) siapkanLokasi();
    }

    private static boolean dariSitus(Uri u) {
        String h = u.getHost();
        return h != null && (h.equals("kamillogistik.com") || h.equals("www.kamillogistik.com"));
    }

    private boolean punyaLokasi() {
        // "Perkiraan" tetap diterima; lebih baik posisi kasar daripada tidak ada.
        return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    }

    private void siapkanLokasi() {
        if (punyaLokasi()) { LokasiService.mulai(this); mintaBebasBaterai(); return; }
        if (sudahTanya) return;
        sudahTanya = true;
        new AlertDialog.Builder(this)
                .setTitle("Lokasi Anda dibagikan ke kantor")
                .setMessage("Selama ada tugas jemput atau antar, posisi Anda dikirim otomatis ke kantor, juga saat layar mati. Pilih Izinkan pada pertanyaan berikutnya.")
                .setCancelable(false)
                .setPositiveButton("Lanjut", (d, w) -> {
                    String[] izin = Build.VERSION.SDK_INT >= 33
                            ? new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.CAMERA, Manifest.permission.POST_NOTIFICATIONS}
                            : new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION, Manifest.permission.CAMERA};
                    requestPermissions(izin, IZIN);
                })
                .show();
    }

    /** Tanpa ini sebagian HP mematikan layanan setelah layar lama mati. Ditanyakan sekali saja. */
    private void mintaBebasBaterai() {
        PowerManager pm = getSystemService(PowerManager.class);
        if (pm.isIgnoringBatteryOptimizations(getPackageName())) return;
        if (getPreferences(MODE_PRIVATE).getBoolean("baterai", false)) return;
        getPreferences(MODE_PRIVATE).edit().putBoolean("baterai", true).apply();
        try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); }
        catch (Exception e) { /* sebagian HP tidak menyediakannya */ }
    }

    @Override
    public void onRequestPermissionsResult(int kode, String[] izin, int[] hasil) {
        if (kode != IZIN) return;
        if (punyaLokasi()) { LokasiService.mulai(this); mintaBebasBaterai(); }
        else kabari("Lokasi belum diizinkan. Buka Pengaturan HP, Aplikasi, Kamil Driver, Izin, lalu izinkan Lokasi.");
    }

    @Override
    protected void onActivityResult(int kode, int hasil, Intent data) {
        if (kode != BERKAS || pilihBerkas == null) return;
        Uri[] pilihan = null;
        if (hasil == RESULT_OK) {
            pilihan = WebChromeClient.FileChooserParams.parseResult(hasil, data);
            if (pilihan == null && fotoKamera != null) pilihan = new Uri[]{fotoKamera};
        } else if (fotoKamera != null) {
            getContentResolver().delete(fotoKamera, null, null);
        }
        pilihBerkas.onReceiveValue(pilihan);
        pilihBerkas = null;
    }

    @Override
    protected void onSaveInstanceState(Bundle keadaan) {
        super.onSaveInstanceState(keadaan);
        web.saveState(keadaan);
    }

    @Override
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }
}
