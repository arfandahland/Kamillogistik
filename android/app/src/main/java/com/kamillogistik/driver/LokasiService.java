package com.kamillogistik.driver;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.SystemClock;
import android.webkit.CookieManager;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Mengirim posisi ke server: tiap 60 detik selama ada tugas, diperiksa tiap 5 menit bila tidak ada.
 * Server yang memutuskan posisi disimpan atau tidak. Berhenti sendiri bila akun bukan Driver.
 */
public class LokasiService extends Service implements LocationListener {
    private static final String SALURAN = "lokasi";
    private static final long SERING = 60_000L, JARANG = 300_000L;
    private final ExecutorService antre = Executors.newSingleThreadExecutor();
    private LocationManager lm;
    private long jeda = 0, terakhir = 0;

    static void mulai(Context c) {
        try { c.startForegroundService(new Intent(c, LokasiService.class)); }
        catch (Exception e) { /* sistem menolak saat di latar belakang; dicoba lagi ketika aplikasi dibuka */ }
    }

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(SALURAN, "Lokasi", NotificationManager.IMPORTANCE_LOW));
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, pemberitahuan("Menunggu tugas"), ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            else startForeground(1, pemberitahuan("Menunggu tugas"));
        } catch (Exception e) {
            stopSelf();
            return START_NOT_STICKY;
        }
        if (lm == null) {
            lm = getSystemService(LocationManager.class);
            pantau(SERING);
        }
        return START_STICKY;
    }

    private Notification pemberitahuan(String teks) {
        PendingIntent buka = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(this, SALURAN)
                .setSmallIcon(android.R.drawable.ic_menu_mylocation)
                .setContentTitle("Kamil Driver")
                .setContentText(teks)
                .setContentIntent(buka)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .build();
    }

    private void pantau(long baru) {
        if (baru == jeda) return;
        jeda = baru;
        try {
            lm.removeUpdates(this);
            for (String p : new String[]{LocationManager.GPS_PROVIDER, LocationManager.NETWORK_PROVIDER})
                if (lm.getAllProviders().contains(p)) lm.requestLocationUpdates(p, baru, 0f, this);
        } catch (SecurityException e) {
            stopSelf();
        }
    }

    @Override
    public void onLocationChanged(Location l) {
        long kini = SystemClock.elapsedRealtime();
        if (terakhir != 0 && kini - terakhir < jeda - 5_000L) return; // GPS dan jaringan tidak dikirim dobel
        terakhir = kini;
        antre.execute(() -> kirim(l.getLatitude(), l.getLongitude(), l.getAccuracy()));
    }

    @Override public void onProviderEnabled(String p) { }
    @Override public void onProviderDisabled(String p) { }
    @Override public void onStatusChanged(String p, int s, Bundle b) { }

    private void kirim(double lat, double lng, float akurasi) {
        PowerManager.WakeLock kunci = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kamil:lokasi");
        kunci.acquire(30_000L);
        HttpURLConnection h = null;
        try {
            CookieManager cm = CookieManager.getInstance();
            String kuki = cm.getCookie(MainActivity.SITUS);
            if (kuki == null) return;
            h = (HttpURLConnection) new URL(MainActivity.SITUS + "/api/lokasi").openConnection();
            h.setRequestMethod("POST");
            h.setConnectTimeout(15_000);
            h.setReadTimeout(15_000);
            h.setInstanceFollowRedirects(false);
            h.setRequestProperty("content-type", "application/json");
            h.setRequestProperty("x-kamil-app", "driver");
            h.setRequestProperty("cookie", kuki);
            h.setDoOutput(true);
            String badan = String.format(Locale.US, "{\"lat\":%.6f,\"lng\":%.6f,\"akurasi\":%.0f}", lat, lng, akurasi);
            try (OutputStream o = h.getOutputStream()) { o.write(badan.getBytes(StandardCharsets.UTF_8)); }
            int kode = h.getResponseCode();
            // Sesi yang diperbarui server disimpan lagi supaya tampilan web tetap masuk.
            for (Map.Entry<String, List<String>> e : h.getHeaderFields().entrySet())
                if (e.getKey() != null && e.getKey().equalsIgnoreCase("set-cookie"))
                    for (String v : e.getValue()) cm.setCookie(MainActivity.SITUS, v);
            cm.flush();
            if (kode == 403) { stopSelf(); return; }
            boolean aktif = false;
            if (kode == 200) {
                try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), StandardCharsets.UTF_8))) {
                    String baris = r.readLine();
                    aktif = baris != null && baris.contains("\"aktif\":true");
                }
            }
            final String teks = kode == 401 ? "Belum masuk. Buka aplikasi untuk masuk." : aktif ? "Lokasi sedang dibagikan" : "Menunggu tugas";
            final long baru = aktif ? SERING : JARANG;
            getMainExecutor().execute(() -> {
                getSystemService(NotificationManager.class).notify(1, pemberitahuan(teks));
                pantau(baru);
            });
        } catch (Exception e) {
            /* tanpa sinyal: titik berikutnya dikirim lagi */
        } finally {
            if (h != null) h.disconnect();
            if (kunci.isHeld()) kunci.release();
        }
    }

    @Override
    public void onDestroy() {
        if (lm != null) lm.removeUpdates(this);
        antre.shutdown();
        super.onDestroy();
    }
}
