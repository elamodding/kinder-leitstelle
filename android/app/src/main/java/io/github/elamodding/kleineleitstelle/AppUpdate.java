package io.github.elamodding.kleineleitstelle;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;

/** Erneuert die App selbst. Android nimmt nur eine APK mit demselben Schlüssel an. */
public final class AppUpdate extends BroadcastReceiver {
    private static final String TAG = "Leitstelle", VON_HAND = "vonHand";

    /** Lädt die neue APK und prüft sie. Liegt sie schon da, passiert nichts. */
    static File lade(Context c, Inhalt.Huelle h) throws IOException {
        File f = new File(c.getCacheDir(), "app-" + h.version + "-" + h.sha.substring(0, 12) + ".apk");
        File[] alte = c.getCacheDir().listFiles((d, n) -> n.startsWith("app-") && !n.equals(f.getName()));
        if (alte != null) for (File a : alte) a.delete();
        if (f.length() != h.groesse) Inhalt.ladeDatei(h.url, h.sha, h.groesse, f);
        return f;
    }

    /**
     * Gibt die APK an Android weiter. Ab Android 12 geht das meist ohne Nachfrage. Fragt Android doch, erscheint die
     * Nachfrage nur, wenn ein Elternteil den Knopf gedrückt hat, nie mitten im Spiel.
     */
    static void installiere(Context c, File apk, boolean vonHand) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo alt : pi.getMySessions()) try { pi.abandonSession(alt.getSessionId()); } catch (SecurityException e) { Log.w(TAG, e); }
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        p.setAppPackageName(c.getPackageName());
        p.setSize(apk.length());
        if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p);
        try (PackageInstaller.Session s = pi.openSession(id)) {
            try (InputStream in = new FileInputStream(apk); OutputStream out = s.openWrite("app", 0, apk.length())) {
                byte[] b = new byte[65536]; int k;
                while ((k = in.read(b)) > 0) out.write(b, 0, k);
                s.fsync(out);
            }
            Intent i = new Intent(c, AppUpdate.class).putExtra(VON_HAND, vonHand);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            s.commit(PendingIntent.getBroadcast(c, id, i, flags).getIntentSender());
        }
    }

    @Override @SuppressWarnings("deprecation")
    public void onReceive(Context c, Intent i) {
        int st = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        if (st == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            if (!i.getBooleanExtra(VON_HAND, false)) return;
            Intent frage = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (frage != null) c.startActivity(frage.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
        } else if (st != PackageInstaller.STATUS_SUCCESS) Log.w(TAG, "App-Update: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
    }
}
