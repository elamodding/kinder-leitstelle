package io.github.elamodding.kleineleitstelle;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Base64;
import android.util.Log;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONException;
import org.json.JSONObject;

/** Zeigt das Spiel im Vollbild und holt im Hintergrund neue Inhalte. */
public final class Hauptseite extends Activity {
    private static final String TAG = "Leitstelle";
    /** Von Google für App-Inhalte reservierte Adresse. Sie darf sich nie ändern: Daran hängt der Spielstand. */
    private static final String HOST = "appassets.androidplatform.net", SEITE = "https://" + HOST + "/index.html";
    private static final long SUCHPAUSE = 6 * 3600_000L, WEG_GENUG = 5 * 60_000L, STARTZEIT = 15_000L;
    private static final int MIN_WEBVIEW = 59;   /* ältere kennen die nötigen CSS-Regeln nicht, getestet ab Chrome 59 */

    /** Ein Arbeiter für alle Fenster, damit nie zwei Updates gleichzeitig laufen. */
    static final ExecutorService arbeiter = Executors.newSingleThreadExecutor();

    /** Solange jemand spielt, darf sich die App nicht erneuern */
    static volatile boolean sichtbar;

    private final Handler uhr = new Handler(Looper.getMainLooper());
    private SharedPreferences merker;
    private FrameLayout rahmen;
    private WebView web;
    private Inhalt inhalt;
    private long letzteSuche = -SUCHPAUSE, letztesZurueck, wegSeit;
    private volatile String status = "";
    private volatile File appNeu;
    private final Runnable startWaechter = () -> { if (inhalt.zurueck()) { Log.w(TAG, "Neuer Inhalt startet nicht, nehme den vorigen"); baueSeite(); } };

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        merker = getSharedPreferences("huelle", MODE_PRIVATE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        rahmen = new FrameLayout(this);
        rahmen.setBackgroundColor(Color.rgb(0x9a, 0xd8, 0xf5));
        /* Das Spiel bleibt neben der Kameraaussparung, damit kein Knopf darunter liegt */
        if (Build.VERSION.SDK_INT >= 28) rahmen.setOnApplyWindowInsetsListener((v, in) -> {
            DisplayCutout c = in.getDisplayCutout();
            if (c == null) v.setPadding(0, 0, 0, 0);
            else v.setPadding(c.getSafeInsetLeft(), c.getSafeInsetTop(), c.getSafeInsetRight(), c.getSafeInsetBottom());
            return in;
        });
        setContentView(rahmen);
        vollbild();
        try {
            inhalt = oeffneInhalt(this, false);
        } catch (Exception e) { Log.e(TAG, "Inhalt fehlt", e); hinweis("Das Spiel ist beschädigt. Bitte installiere die App neu."); return; }
        baueSeite();
        Hintergrund.plane(this);
    }

    static Inhalt oeffneInhalt(Context c, boolean nurLaden) throws IOException, GeneralSecurityException {
        PublicKey k = KeyFactory.getInstance("EC").generatePublic(new X509EncodedKeySpec(Base64.decode(BuildConfig.INHALT_SCHLUESSEL, Base64.DEFAULT)));
        android.content.res.AssetManager a = c.getApplicationContext().getAssets();
        return new Inhalt(new File(c.getFilesDir(), "inhalt"), p -> a.open("spiel/" + p), k, BuildConfig.VERSION_CODE, nurLaden);
    }

    private void hinweis(String text) {
        TextView t = new TextView(this);
        t.setText(text); t.setTextSize(22); t.setTextColor(Color.rgb(0x2a, 0x2a, 0x3a)); t.setPadding(60, 60, 60, 60); t.setGravity(android.view.Gravity.CENTER);
        rahmen.removeAllViews(); rahmen.addView(t);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    private void baueSeite() {
        uhr.removeCallbacks(startWaechter);
        schliesseSeite();
        try { web = new WebView(this); }
        catch (RuntimeException e) { Log.e(TAG, "Kein WebView", e); web = null; hinweis("Auf diesem Gerät fehlt „Android System WebView“. Bitte mach ein System-Update oder installiere es im App-Store."); return; }
        WebSettings s = web.getSettings();
        Matcher m = Pattern.compile("Chrome/(\\d+)").matcher(s.getUserAgentString());
        if (m.find() && Integer.parseInt(m.group(1)) < MIN_WEBVIEW) { schliesseSeite(); hinweis("Das System dieses Geräts ist noch zu alt für das Spiel (WebView " + m.group(1) + ", nötig ist " + MIN_WEBVIEW + ").\nBitte mach ein System-Update in den Einstellungen und versuche es noch einmal."); return; }
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setBackgroundColor(Color.rgb(0x9a, 0xd8, 0xf5));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        web.setHapticFeedbackEnabled(false);
        web.addJavascriptInterface(new Bruecke(), "KLApp");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return liefere(r); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (v == web) uhr.post(Hauptseite.this::baueSeite); return true; }
        });
        rahmen.removeAllViews();
        rahmen.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(SEITE);
        uhr.postDelayed(startWaechter, STARTZEIT);
    }

    private void schliesseSeite() {
        if (web == null) return;
        rahmen.removeView(web); web.destroy(); web = null;
    }

    /** Alle Anfragen beantwortet die App selbst. Das Spiel kommt nie ins Internet. */
    private WebResourceResponse liefere(WebResourceRequest r) {
        String p = r.getUrl().getPath(); InputStream in = null;
        if (HOST.equals(r.getUrl().getHost()) && p != null && p.length() > 1)
            try { in = inhalt.oeffne(p.substring(1)); } catch (IOException e) { Log.w(TAG, "Datei fehlt: " + p, e); }
        if (in == null) return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        String art = p.endsWith(".html") ? "text/html" : p.endsWith(".json") ? "application/json" : p.endsWith(".mp3") ? "audio/mpeg" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".svg") ? "image/svg+xml" : p.endsWith(".png") ? "image/png" : p.endsWith(".webp") ? "image/webp" : "application/octet-stream";
        return new WebResourceResponse(art, art.startsWith("audio") || art.startsWith("image/p") || art.startsWith("image/w") ? null : "utf-8", 200, "OK", Collections.singletonMap("Cache-Control", "no-store"), in);
    }

    /** Sucht nach Neuem, von selbst höchstens alle sechs Stunden. */
    private void suche(boolean vonHand) {
        if (inhalt == null || !vonHand && SystemClock.elapsedRealtime() - letzteSuche < SUCHPAUSE) return;
        ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        if (!online(cm)) { melde("Kein Internet"); return; }
        if (nurWlan() && cm.isActiveNetworkMetered()) { melde("Wartet auf WLAN"); return; }
        letzteSuche = SystemClock.elapsedRealtime();
        melde("Sucht …");
        arbeiter.execute(() -> {
            try {
                Inhalt.Ergebnis e = inhalt.aktualisiere(BuildConfig.SERVER);
                Inhalt.Huelle h = inhalt.neueHuelle;
                if (h != null) appNeu = AppUpdate.lade(getApplicationContext(), h);
                melde(h != null ? "Neue App-Version ist geladen" : e == Inhalt.Ergebnis.GELADEN || inhalt.wartetNeues() ? "Neues ist geladen und beim nächsten Start da" : "Alles ist aktuell");
            } catch (IOException e) {
                Log.w(TAG, "Update ging nicht", e);
                uhr.post(() -> letzteSuche = SystemClock.elapsedRealtime() - SUCHPAUSE + 600_000L);   /* in zehn Minuten wieder */
                melde("Hat nicht geklappt, die App versucht es später wieder");
            }
        });
    }

    @SuppressWarnings("deprecation")
    private static boolean online(ConnectivityManager cm) {
        if (Build.VERSION.SDK_INT >= 23) return cm.getActiveNetwork() != null;
        android.net.NetworkInfo n = cm.getActiveNetworkInfo(); return n != null && n.isConnected();
    }

    private boolean nurWlan() { return nurWlan(this); }
    static boolean nurWlan(Context c) { return c.getSharedPreferences("huelle", MODE_PRIVATE).getBoolean("nurWlan", true); }

    private void melde(String t) { status = t; uhr.post(() -> { if (web != null) web.evaluateJavascript("window.KL_APP&&KL_APP()", null); }); }

    /** Diese Funktionen kann das Spiel aufrufen. */
    private final class Bruecke {
        @JavascriptInterface public void bereit() { inhalt.bestaetigt(); uhr.post(() -> uhr.removeCallbacks(startWaechter)); }
        @JavascriptInterface public String info() {
            try { return new JSONObject().put("app", BuildConfig.VERSION_NAME).put("inhalt", inhalt.version()).put("nurWlan", nurWlan()).put("status", status).put("appNeu", appNeu != null).toString(); }
            catch (JSONException e) { return "{}"; }
        }
        @JavascriptInterface public void setzeNurWlan(boolean an) { merker.edit().putBoolean("nurWlan", an).apply(); Hintergrund.plane(Hauptseite.this); }
        @JavascriptInterface public void suche() { uhr.post(() -> Hauptseite.this.suche(true)); }
        @JavascriptInterface public void installiere() { starteAppUpdate(true); }
    }

    private void starteAppUpdate(boolean vonHand) {
        File f = appNeu;
        if (f != null) arbeiter.execute(() -> { try { AppUpdate.installiere(getApplicationContext(), f, vonHand); } catch (IOException | RuntimeException e) { Log.w(TAG, "App-Update ging nicht", e); } });
    }

    @Override protected void onStart() {
        super.onStart();
        sichtbar = true;
        /* War die App eine Weile weg, übernimmt sie Neues sofort, auch wenn sie nie ganz geschlossen wurde */
        if (inhalt != null && wegSeit > 0 && SystemClock.elapsedRealtime() - wegSeit >= WEG_GENUG && inhalt.wartetNeues()) { wegSeit = 0; recreate(); return; }
        if (web != null) web.onResume();
        suche(false);
    }

    @Override protected void onStop() {
        super.onStop();
        sichtbar = false; wegSeit = SystemClock.elapsedRealtime();
        if (web != null) web.onPause();
        /* Ab Android 12 erneuert sich die App still, sobald niemand mehr spielt */
        if (Build.VERSION.SDK_INT >= 31 && !isChangingConfigurations() && getPackageManager().canRequestPackageInstalls()) starteAppUpdate(false);
    }

    @Override protected void onDestroy() { uhr.removeCallbacksAndMessages(null); schliesseSeite(); super.onDestroy(); }

    @Override public void onWindowFocusChanged(boolean da) { super.onWindowFocusChanged(da); if (da) vollbild(); }

    /** Einmal Zurück passiert Kindern leicht. Erst zweimal schnell hintereinander schließt das Spiel. */
    @Override @SuppressWarnings("deprecation") @SuppressLint({"MissingSuperCall", "GestureBackNavigation"})
    public void onBackPressed() {
        long t = SystemClock.elapsedRealtime();
        if (t - letztesZurueck < 1500) finish(); else letztesZurueck = t;
    }

    @SuppressWarnings("deprecation")
    private void vollbild() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); c.hide(WindowInsets.Type.systemBars()); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
}
