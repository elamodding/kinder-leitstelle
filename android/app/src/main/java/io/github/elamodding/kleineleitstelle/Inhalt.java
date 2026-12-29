package io.github.elamodding.kleineleitstelle;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.PublicKey;
import java.security.Signature;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Properties;
import java.util.Set;
import java.util.TreeMap;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Verwaltet die Spieldateien: den mitgelieferten Stand und nachgeladene neuere Stände.
 *
 * Ein Stand ist die Datei inhalt.txt: Zeile 1 ist die Unterschrift, der Rest eine Liste aller Dateien mit Prüfsumme.
 * Geladene Dateien liegen unter ihrer Prüfsumme in "teile". Darum lädt ein Update nur, was sich geändert hat,
 * macht nach einem Abbruch dort weiter und überschreibt nie etwas, das gerade benutzt wird.
 * Die Klasse benutzt keine Android-Funktionen, damit sie ohne Gerät getestet werden kann.
 */
final class Inhalt {
    interface Quelle { InputStream oeffne(String pfad) throws IOException; }

    /** App-Update, das der Stand ankündigt. */
    static final class Huelle {
        final int version; final String url, sha; final long groesse;
        Huelle(int version, String url, String sha, long groesse) { this.version = version; this.url = url; this.sha = sha; this.groesse = groesse; }
    }

    static final class Datei {
        final String sha; final long groesse;
        Datei(String sha, long groesse) { this.sha = sha; this.groesse = groesse; }
    }

    static final class Stand {
        final long version; final int minHuelle; final Map<String, Datei> dateien; final Huelle huelle; final byte[] roh;
        Stand(long version, int minHuelle, Map<String, Datei> dateien, Huelle huelle, byte[] roh) {
            this.version = version; this.minHuelle = minHuelle; this.dateien = dateien; this.huelle = huelle; this.roh = roh;
        }
    }

    enum Ergebnis { AKTUELL, GELADEN, APP_ZU_ALT }

    static final String LISTE = "inhalt.txt";
    private static final int MAX_LISTE = 2_000_000, MAX_VERSUCHE = 2;
    private static final long MAX_DATEI = 50_000_000L;

    private final File ordner, teile;
    private final Quelle mitgeliefert;
    private final PublicKey schluessel;
    private final int huelle;
    private final Stand basis;
    private final Set<String> basisTeile = new HashSet<>();
    private volatile Stand aktiv;
    volatile Huelle neueHuelle;

    /** nurLaden: für den Hintergrund. Holt Neues, wechselt aber nie den Stand und zählt keinen Startversuch. */
    Inhalt(File ordner, Quelle mitgeliefert, PublicKey schluessel, int huelle, boolean nurLaden) throws IOException {
        this.ordner = ordner; this.teile = new File(ordner, "teile"); this.mitgeliefert = mitgeliefert;
        this.schluessel = schluessel; this.huelle = huelle;
        if (!teile.isDirectory() && !teile.mkdirs()) throw new IOException("Ordner fehlt: " + teile);
        try (InputStream in = mitgeliefert.oeffne(LISTE)) { basis = lies(alles(in, MAX_LISTE)); }
        for (Datei d : basis.dateien.values()) basisTeile.add(d.sha);
        Stand da = nurLaden ? gespeichert("stand.txt") : null;
        aktiv = !nurLaden ? waehle() : da != null ? da : basis;
    }

    long version() { return aktiv.version; }
    boolean wartetNeues() { return new File(ordner, "neu.txt").exists(); }

    /** Sucht beim Start den besten Stand aus. Wer zweimal nicht fertig startet, wird aussortiert. */
    private Stand waehle() {
        Stand stand = gespeichert("stand.txt"), neu = gespeichert("neu.txt");
        if (neu != null && neu.version > (stand == null ? 0 : stand.version) && neu.version > gesperrt()) {
            weg("vorher.txt");
            if (stand != null) datei("stand.txt").renameTo(datei("vorher.txt"));
            if (datei("neu.txt").renameTo(datei("stand.txt"))) { stand = neu; merke("versuche", 0); merke("gut", 0); }
        } else weg("neu.txt");
        if (stand == null) return basis;
        if (zahl("gut") != stand.version) {
            long versuche = zahl("versuche") + 1;
            merke("versuche", versuche);
            if (versuche > MAX_VERSUCHE) return zurueck(stand);
        }
        return stand;
    }

    /** Das Spiel hat gemeldet, dass es läuft. */
    synchronized void bestaetigt() {
        if (aktiv != basis && zahl("gut") != aktiv.version) merke("gut", aktiv.version);
    }

    /** Der laufende Stand startet nicht: den vorigen nehmen. Falsch, wenn es keinen anderen gibt. */
    synchronized boolean zurueck() {
        if (aktiv == basis || zahl("gut") == aktiv.version) return false;
        aktiv = zurueck(aktiv);
        return true;
    }

    private Stand zurueck(Stand kaputt) {
        merke("gesperrt", Math.max(gesperrt(), kaputt.version));
        weg("stand.txt");
        Stand vorher = gespeichert("vorher.txt");
        if (vorher != null && datei("vorher.txt").renameTo(datei("stand.txt"))) { merke("gut", vorher.version); return vorher; }
        return basis;
    }

    /** Öffnet eine Spieldatei des laufenden Stands, null wenn es sie nicht gibt. */
    InputStream oeffne(String pfad) throws IOException {
        Datei d = aktiv.dateien.get(pfad);
        if (d == null) return null;
        File f = new File(teile, d.sha);
        if (f.isFile()) return new FileInputStream(f);
        for (Map.Entry<String, Datei> e : basis.dateien.entrySet()) if (e.getValue().sha.equals(d.sha)) return mitgeliefert.oeffne(e.getKey());
        return null;
    }

    /** Fragt den Server und lädt fehlende Dateien. Der neue Stand gilt erst, wenn alles da und geprüft ist. */
    synchronized Ergebnis aktualisiere(String server) throws IOException {
        Stand neu = lies(lade(server + LISTE, MAX_LISTE));
        neueHuelle = neu.huelle != null && neu.huelle.version > huelle ? neu.huelle : null;
        Stand wartet = gespeichert("neu.txt");
        if (neu.version <= Math.max(aktiv.version, Math.max(gesperrt(), wartet == null ? 0 : wartet.version))) return Ergebnis.AKTUELL;
        if (neu.minHuelle > huelle) return Ergebnis.APP_ZU_ALT;
        long fehlt = 0;
        for (Datei d : neu.dateien.values()) if (!vorhanden(d)) fehlt += d.groesse;
        if (fehlt * 2 + 5_000_000L > ordner.getUsableSpace()) throw new IOException("Zu wenig Speicherplatz");
        for (Map.Entry<String, Datei> e : neu.dateien.entrySet())
            if (!vorhanden(e.getValue())) ladeDatei(server + e.getKey(), e.getValue().sha, e.getValue().groesse, new File(teile, e.getValue().sha));
        schreibe("neu.txt", neu.roh);
        raeumeAuf(neu);
        return Ergebnis.GELADEN;
    }

    private boolean vorhanden(Datei d) { return basisTeile.contains(d.sha) || new File(teile, d.sha).length() == d.groesse && d.groesse > 0; }

    private void raeumeAuf(Stand neu) {
        Set<String> braucht = new HashSet<>();
        for (Stand s : new Stand[]{neu, aktiv, gespeichert("stand.txt"), gespeichert("vorher.txt")})
            if (s != null) for (Datei d : s.dateien.values()) braucht.add(d.sha);
        File[] alle = teile.listFiles();
        if (alle != null) for (File f : alle) if (!braucht.contains(f.getName())) f.delete();
    }

    /** Lädt eine Datei und legt sie nur ab, wenn Größe und Prüfsumme stimmen. */
    static void ladeDatei(String url, String sha, long groesse, File ziel) throws IOException {
        File halb = new File(ziel.getPath() + ".halb");
        HttpURLConnection c = verbinde(url);
        try {
            MessageDigest md = sha256(); long n = 0;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(halb)) {
                byte[] b = new byte[32768]; int k;
                while ((k = in.read(b)) > 0) {
                    if ((n += k) > groesse) throw new IOException("Datei zu groß: " + url);
                    md.update(b, 0, k); out.write(b, 0, k);
                }
                out.getFD().sync();
            }
            if (n != groesse || !hex(md.digest()).equals(sha)) throw new IOException("Prüfsumme falsch: " + url);
            if (!halb.renameTo(ziel)) throw new IOException("Ablegen ging nicht: " + ziel);
        } finally { c.disconnect(); halb.delete(); }
    }

    private static byte[] lade(String url, int max) throws IOException {
        HttpURLConnection c = verbinde(url);
        try (InputStream in = c.getInputStream()) { return alles(in, max); } finally { c.disconnect(); }
    }

    private static HttpURLConnection verbinde(String url) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(15000); c.setReadTimeout(20000); c.setUseCaches(false);
        if (c.getResponseCode() != 200) { int code = c.getResponseCode(); c.disconnect(); throw new IOException("Server antwortet " + code); }
        return c;
    }

    /** Prüft die Unterschrift und liest die Liste. */
    private Stand lies(byte[] roh) throws IOException {
        try {
            int nl = 0; while (nl < roh.length && roh[nl] != '\n') nl++;
            if (nl >= roh.length) throw new IOException("Liste unvollständig");
            Signature s = Signature.getInstance("SHA256withECDSA");
            s.initVerify(schluessel); s.update(roh, nl + 1, roh.length - nl - 1);
            if (!s.verify(base64(new String(roh, 0, nl, StandardCharsets.US_ASCII).trim()))) throw new IOException("Unterschrift falsch");
            JSONObject j = new JSONObject(new String(roh, nl + 1, roh.length - nl - 1, StandardCharsets.UTF_8)), dj = j.getJSONObject("dateien");
            Map<String, Datei> dateien = new TreeMap<>();
            for (Iterator<String> it = dj.keys(); it.hasNext(); ) {
                String p = it.next(); JSONObject d = dj.getJSONObject(p); String sha = d.getString("sha256"); long g = d.getLong("groesse");
                if (!p.matches("[A-Za-z0-9_-][A-Za-z0-9_./-]*") || p.contains("..") || !sha.matches("[0-9a-f]{64}") || g < 1 || g > MAX_DATEI) throw new IOException("Eintrag ungültig: " + p);
                dateien.put(p, new Datei(sha, g));
            }
            if (!dateien.containsKey("index.html")) throw new IOException("index.html fehlt");
            JSONObject h = j.optJSONObject("huelle"); Huelle hu = null;
            if (h != null) {
                hu = new Huelle(h.getInt("version"), h.getString("url"), h.getString("sha256"), h.getLong("groesse"));
                if (!hu.url.startsWith("https://") || !hu.sha.matches("[0-9a-f]{64}") || hu.groesse > 200_000_000L) throw new IOException("App-Eintrag ungültig");
            }
            return new Stand(j.getLong("version"), j.optInt("minHuelle", 1), Collections.unmodifiableMap(dateien), hu, roh);
        } catch (GeneralSecurityException | JSONException | IllegalArgumentException e) { throw new IOException("Liste ungültig", e); }
    }

    /** Gespeicherter Stand, null wenn er fehlt, beschädigt, unvollständig oder nicht neuer als der mitgelieferte ist. */
    private Stand gespeichert(String name) {
        File f = datei(name);
        if (!f.isFile()) return null;
        try (InputStream in = new FileInputStream(f)) {
            Stand s = lies(alles(in, MAX_LISTE));
            if (s.version <= basis.version || s.minHuelle > huelle) return null;
            for (Datei d : s.dateien.values()) if (!vorhanden(d)) return null;
            return s;
        } catch (IOException e) { return null; }
    }

    private File datei(String name) { return new File(ordner, name); }
    private void weg(String name) { datei(name).delete(); }
    private long gesperrt() { return zahl("gesperrt"); }

    private void schreibe(String name, byte[] b) throws IOException {
        File halb = datei(name + ".halb");
        try (FileOutputStream out = new FileOutputStream(halb)) { out.write(b); out.getFD().sync(); }
        if (!halb.renameTo(datei(name))) throw new IOException("Schreiben ging nicht: " + name);
    }

    private Properties merkzettel() {
        Properties p = new Properties();
        try (InputStream in = new FileInputStream(datei("merkzettel"))) { p.load(in); } catch (IOException | IllegalArgumentException e) { p.clear(); }
        return p;
    }
    private long zahl(String k) { try { return Long.parseLong(merkzettel().getProperty(k, "0")); } catch (NumberFormatException e) { return 0; } }
    private void merke(String k, long v) {
        Properties p = merkzettel(); p.setProperty(k, Long.toString(v));
        try { ByteArrayOutputStream b = new ByteArrayOutputStream(); p.store(b, null); schreibe("merkzettel", b.toByteArray()); } catch (IOException e) { /* dann eben beim nächsten Mal */ }
    }

    private static byte[] alles(InputStream in, int max) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int k;
        while ((k = in.read(b)) > 0) { out.write(b, 0, k); if (out.size() > max) throw new IOException("Zu groß"); }
        return out.toByteArray();
    }
    private static MessageDigest sha256() { try { return MessageDigest.getInstance("SHA-256"); } catch (GeneralSecurityException e) { throw new IllegalStateException(e); } }
    private static String hex(byte[] b) { StringBuilder s = new StringBuilder(); for (byte x : b) s.append(String.format("%02x", x)); return s.toString(); }

    /** java.util.Base64 gibt es erst ab Android 8. */
    static byte[] base64(String t) throws IOException {
        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        int puffer = 0, bits = 0;
        for (char c : t.toCharArray()) {
            if (c == '=') break;
            int w = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".indexOf(c);
            if (w < 0) throw new IOException("Unterschrift unlesbar");
            puffer = (puffer << 6 | w) & 0xffffff; bits += 6;
            if (bits >= 8) { bits -= 8; out.write(puffer >> bits); }
        }
        return out.toByteArray();
    }
}
