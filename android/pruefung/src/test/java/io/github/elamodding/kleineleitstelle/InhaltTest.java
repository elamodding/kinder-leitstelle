package io.github.elamodding.kleineleitstelle;

import static org.junit.Assert.*;
import com.sun.net.httpserver.HttpServer;
import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.security.*;
import java.util.*;
import org.json.JSONObject;
import org.junit.*;
import org.junit.rules.TemporaryFolder;

/** Spielt Updates gegen einen echten kleinen Server durch. */
public class InhaltTest {
    @Rule public TemporaryFolder tmp = new TemporaryFolder();
    private KeyPair k;
    private HttpServer srv;
    private String url;
    private final Map<String, byte[]> server = new HashMap<>(), app = new HashMap<>();
    private final List<String> anfragen = Collections.synchronizedList(new ArrayList<>());

    @Before public void auf() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC"); g.initialize(256); k = g.generateKeyPair();
        app.putAll(stand(10, 1, null, k, "index.html", "alt", "voice/001.mp3", "ton"));
        srv = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        srv.createContext("/", x -> {
            String p = x.getRequestURI().getPath().substring(1); anfragen.add(p); byte[] b = server.get(p);
            if (b == null) x.sendResponseHeaders(404, -1); else { x.sendResponseHeaders(200, b.length); x.getResponseBody().write(b); }
            x.close();
        });
        srv.start(); url = "http://127.0.0.1:" + srv.getAddress().getPort() + "/";
    }
    @After public void zu() { srv.stop(0); }

    private static Map<String, byte[]> stand(long version, int min, JSONObject huelle, KeyPair k, String... d) throws Exception {
        Map<String, byte[]> m = new HashMap<>(); JSONObject dj = new JSONObject();
        for (int i = 0; i < d.length; i += 2) {
            byte[] b = d[i + 1].getBytes(StandardCharsets.UTF_8); m.put(d[i], b);
            dj.put(d[i], new JSONObject().put("sha256", HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(b))).put("groesse", b.length));
        }
        byte[] t = new JSONObject().put("version", version).put("minHuelle", min).put("dateien", dj).put("huelle", huelle).toString().getBytes(StandardCharsets.UTF_8);
        Signature s = Signature.getInstance("SHA256withECDSA"); s.initSign(k.getPrivate()); s.update(t);
        ByteArrayOutputStream o = new ByteArrayOutputStream(); o.write(Base64.getEncoder().encode(s.sign())); o.write('\n'); o.write(t);
        m.put("inhalt.txt", o.toByteArray()); return m;
    }
    private void serverHat(Map<String, byte[]> m) { server.clear(); server.putAll(m); }
    private Inhalt start() throws IOException { return auf(false); }
    private Inhalt auf(boolean nurLaden) throws IOException { return new Inhalt(tmp.getRoot(), p -> { byte[] b = app.get(p); if (b == null) throw new FileNotFoundException(p); return new ByteArrayInputStream(b); }, k.getPublic(), 1, nurLaden); }
    private static String lies(Inhalt i, String p) throws IOException { try (InputStream in = i.oeffne(p)) { return in == null ? null : new String(in.readAllBytes(), StandardCharsets.UTF_8); } }
    private void neu(long v, String text) throws Exception { serverHat(stand(v, 1, null, k, "index.html", text, "voice/001.mp3", "ton")); }
    private void scheitert(Inhalt i) { try { i.aktualisiere(url); fail("hätte scheitern müssen"); } catch (IOException e) { /* gut */ } }

    @Test public void neuesKommtErstBeimNaechstenStartUndLaedtNurGeaendertes() throws Exception {
        Inhalt i = start(); neu(11, "neu");
        assertEquals(Inhalt.Ergebnis.GELADEN, i.aktualisiere(url));
        assertEquals(Arrays.asList("inhalt.txt", "index.html"), anfragen);
        assertEquals("alt", lies(i, "index.html"));
        assertEquals(Inhalt.Ergebnis.AKTUELL, i.aktualisiere(url));
        Inhalt n = start();
        assertEquals("neu", lies(n, "index.html")); assertEquals("ton", lies(n, "voice/001.mp3")); assertNull(lies(n, "geheim.txt"));
        n.bestaetigt(); for (int z = 0; z < 5; z++) assertEquals(11, start().version());
    }
    @Test public void hintergrundLaedtOhneZuWechselnUndOhneZuZaehlen() throws Exception {
        Inhalt spiel = start(); neu(11, "neu");
        assertEquals(Inhalt.Ergebnis.GELADEN, auf(true).aktualisiere(url));
        assertTrue(spiel.wartetNeues()); assertEquals("alt", lies(spiel, "index.html"));
        for (int z = 0; z < 5; z++) assertEquals(Inhalt.Ergebnis.AKTUELL, auf(true).aktualisiere(url));
        Inhalt n = start(); assertEquals("neu", lies(n, "index.html")); n.bestaetigt();
        neu(12, "neuer"); assertEquals(Inhalt.Ergebnis.GELADEN, auf(true).aktualisiere(url));
        assertEquals("neu", lies(n, "index.html")); assertEquals("ton", lies(n, "voice/001.mp3"));
        assertEquals("neuer", lies(start(), "index.html"));
    }
    @Test public void hintergrundHoltGesperrtesNichtNochmal() throws Exception {
        neu(11, "kaputt"); auf(true).aktualisiere(url); Inhalt n = start(); assertTrue(n.zurueck());
        assertEquals(Inhalt.Ergebnis.AKTUELL, auf(true).aktualisiere(url)); assertEquals("alt", lies(start(), "index.html"));
    }
    @Test public void ohneServerLaeuftDasAlte() throws Exception {
        Inhalt i = start(); scheitert(i); srv.stop(0); scheitert(i); assertEquals("alt", lies(start(), "index.html"));
    }
    @Test public void fremdeUnterschriftWirdAbgelehnt() throws Exception {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC"); g.initialize(256);
        serverHat(stand(11, 1, null, g.generateKeyPair(), "index.html", "böse")); scheitert(start()); assertEquals(10, start().version());
        neu(12, "x"); byte[] l = server.get("inhalt.txt"); l[l.length - 3] ^= 1; scheitert(start()); assertEquals(10, start().version());
    }
    @Test public void vertauschteDateiWirdAbgelehnt() throws Exception {
        neu(11, "neu"); server.put("index.html", "bös".getBytes(StandardCharsets.ISO_8859_1)); scheitert(start());
        server.put("index.html", "viel zu lang".getBytes()); scheitert(start()); assertEquals("alt", lies(start(), "index.html"));
    }
    @Test public void nachAbbruchGehtEsWeiter() throws Exception {
        serverHat(stand(11, 1, null, k, "index.html", "neu", "voice/001.mp3", "ton", "voice/002.mp3", "zwei"));
        byte[] zwei = server.remove("voice/002.mp3"); scheitert(start()); assertEquals(10, start().version());
        server.put("voice/002.mp3", zwei); anfragen.clear(); assertEquals(Inhalt.Ergebnis.GELADEN, start().aktualisiere(url));
        assertEquals(Arrays.asList("inhalt.txt", "voice/002.mp3"), anfragen); assertEquals("zwei", lies(start(), "voice/002.mp3"));
    }
    @Test public void kaputterStandFaelltAufDenVorigenZurueck() throws Exception {
        neu(11, "gut"); start().aktualisiere(url); Inhalt i = start(); i.bestaetigt();
        neu(12, "kaputt"); i.aktualisiere(url);
        assertEquals(12, start().version()); assertEquals(12, start().version());
        Inhalt r = start(); assertEquals("gut", lies(r, "index.html"));
        assertEquals("kaputter Stand kommt nicht wieder", Inhalt.Ergebnis.AKTUELL, r.aktualisiere(url)); assertEquals(11, start().version());
        neu(13, "repariert"); r.aktualisiere(url); assertEquals("repariert", lies(start(), "index.html"));
    }
    @Test public void waechterNimmtSofortDenVorigen() throws Exception {
        neu(11, "kaputt"); start().aktualisiere(url); Inhalt i = start();
        assertTrue(i.zurueck()); assertEquals("alt", lies(i, "index.html")); assertFalse(i.zurueck()); assertEquals(10, start().version());
    }
    @Test public void geloeschteDateiFaelltAuf() throws Exception {
        neu(11, "neu"); start().aktualisiere(url); start().bestaetigt();
        for (File f : new File(tmp.getRoot(), "teile").listFiles()) f.delete();
        assertEquals("alt", lies(start(), "index.html"));
    }
    @Test public void aeltererStandWirdNieGenommen() throws Exception { neu(9, "uralt"); assertEquals(Inhalt.Ergebnis.AKTUELL, start().aktualisiere(url)); assertEquals(10, start().version()); }
    @Test public void neuereAppBringtNeuerenInhaltMit() throws Exception {
        neu(11, "geladen"); start().aktualisiere(url); start().bestaetigt();
        app.clear(); app.putAll(stand(20, 1, null, k, "index.html", "mitgeliefert")); assertEquals("mitgeliefert", lies(start(), "index.html"));
    }
    @Test public void neueAppVersionWirdGemeldet() throws Exception {
        JSONObject h = new JSONObject().put("version", 2).put("url", "https://x.example/a.apk").put("sha256", "0".repeat(64)).put("groesse", 5);
        serverHat(stand(11, 2, h, k, "index.html", "neu")); Inhalt i = start();
        assertEquals(Inhalt.Ergebnis.APP_ZU_ALT, i.aktualisiere(url)); assertEquals(2, i.neueHuelle.version); assertEquals(10, start().version());
    }
    @Test public void alteTeileWerdenAufgeraeumt() throws Exception {
        for (int v = 11; v < 16; v++) { neu(v, "stand" + v); start().aktualisiere(url); start().bestaetigt(); }
        assertTrue(new File(tmp.getRoot(), "teile").list().length <= 3); assertEquals("stand15", lies(start(), "index.html"));
    }
    @Test public void pfadeNachDraussenSindVerboten() throws Exception { serverHat(stand(11, 1, null, k, "index.html", "a", "voice/../../x", "b")); scheitert(start()); }
    @Test public void kaputterMerkzettelStoertNicht() throws Exception { Files.writeString(new File(tmp.getRoot(), "merkzettel").toPath(), "\\u12"); assertEquals(10, start().version()); }
}
