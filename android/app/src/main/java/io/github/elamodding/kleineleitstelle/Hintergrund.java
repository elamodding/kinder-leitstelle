package io.github.elamodding.kleineleitstelle;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;
import android.os.Build;
import android.util.Log;
import java.io.File;

/** Holt etwa zweimal am Tag Neues, auch wenn niemand spielt. */
public final class Hintergrund extends JobService {
    private static final String TAG = "Leitstelle";
    private static final int NR = 1;
    private static final long ABSTAND = 12 * 3600_000L;

    /** Meldet die Suche bei Android an. Steht sie schon richtig da, passiert nichts, sonst finge das Warten von vorn an. */
    static void plane(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(JOB_SCHEDULER_SERVICE);
        JobInfo j = new JobInfo.Builder(NR, new ComponentName(c, Hintergrund.class)).setPeriodic(ABSTAND).setPersisted(true)
            .setRequiredNetworkType(Hauptseite.nurWlan(c) ? JobInfo.NETWORK_TYPE_UNMETERED : JobInfo.NETWORK_TYPE_ANY).build();
        try {
            for (JobInfo da : js.getAllPendingJobs()) if (da.getId() == NR && da.getNetworkType() == j.getNetworkType()) return;
            js.schedule(j);
        } catch (RuntimeException e) { Log.w(TAG, "Suche im Hintergrund geht nicht", e); }
    }

    @Override public boolean onStartJob(JobParameters p) {
        Context c = getApplicationContext();
        Hauptseite.arbeiter.execute(() -> {
            boolean nochmal = false;
            try {
                Inhalt i = Hauptseite.oeffneInhalt(c, true);
                i.aktualisiere(BuildConfig.SERVER);
                Inhalt.Huelle h = i.neueHuelle;
                if (h != null) {
                    File apk = AppUpdate.lade(c, h);
                    /* Ohne Nachfrage geht das erst ab Android 12. Ältere Geräte zeigen den Knopf im Elternbereich */
                    if (Build.VERSION.SDK_INT >= 31 && !Hauptseite.sichtbar && c.getPackageManager().canRequestPackageInstalls()) AppUpdate.installiere(c, apk, false);
                }
            } catch (Exception e) { Log.w(TAG, "Update im Hintergrund ging nicht", e); nochmal = true; }
            jobFinished(p, nochmal);
        });
        return true;
    }

    @Override public boolean onStopJob(JobParameters p) { return true; }
}
