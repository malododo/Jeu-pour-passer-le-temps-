package fr.lignehorizon.jeu;

import android.app.Activity;
import android.content.SharedPreferences;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONObject;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewAssetLoader;

/** Le jeu tourne dans une WebView plein écran, en paysage, à partir des fichiers embarqués.
 *  Mises à jour sans réinstaller : au lancement, l'appli regarde sur GitHub s'il existe une version plus récente
 *  du jeu, la télécharge en arrière-plan et l'utilise au lancement suivant (ou tout de suite avec « Relancer »). */
public class MainActivity extends Activity {
    private static final String MAJ_URL = "https://github.com/malododo/Jeu-pour-passer-le-temps-/releases/download/jeu-maj/";
    private static final String START = "https://appassets.androidplatform.net/assets/www/index.html?app=1";
    private WebView web;
    private volatile File majDir;      // dossier de la version téléchargée utilisée, ou null = version embarquée
    private volatile File pret;        // version téléchargée prête à être utilisée
    private int versionActive;

    private static String mime(String path, String fallback) {
        String p = path.toLowerCase();
        return p.endsWith(".js") || p.endsWith(".mjs") ? "text/javascript"
                : p.endsWith(".glb") ? "model/gltf-binary"
                : p.endsWith(".gltf") || p.endsWith(".json") ? "application/json"
                : p.endsWith(".html") ? "text/html"
                : p.endsWith(".css") ? "text/css"
                : p.endsWith(".png") ? "image/png"
                : p.endsWith(".jpg") || p.endsWith(".jpeg") ? "image/jpeg"
                : fallback != null ? fallback : "application/octet-stream";
    }

    private static String lire(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream b = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
        in.close();
        return b.toString("UTF-8");
    }

    private int versionEmbarquee() {
        try { return new JSONObject(lire(getAssets().open("www/version.json"))).getInt("v"); }
        catch (Exception e) { return 0; }
    }

    private static void effacer(File f) {
        if (f == null || !f.exists()) return;
        File[] l = f.listFiles();
        if (l != null) for (File c : l) effacer(c);
        f.delete();
    }

    private void dire(String js) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript("try{" + js + "}catch(e){}", null); });
    }

    /** Compte les octets reçus et prévient la page : la barre de mise à jour avance pour de vrai. */
    private final class Suivi extends java.io.FilterInputStream {
        private final long total;
        private long lu = 0;
        private int dernier = -1;
        Suivi(InputStream in, long total) { super(in); this.total = total; }
        private void note(long n) {
            if (n <= 0 || total <= 0) return;
            lu += n;
            int p = (int) Math.min(100, lu * 100 / total);
            if (p != dernier) { dernier = p; dire("window.majAvance&&majAvance(" + p + ")"); }
        }
        @Override public int read() throws java.io.IOException { int c = super.read(); if (c >= 0) note(1); return c; }
        @Override public int read(byte[] b, int o, int l) throws java.io.IOException { int n = super.read(b, o, l); note(n); return n; }
    }

    private InputStream ouvrir(String url) throws java.io.IOException { return ouvrir(url, false); }

    private InputStream ouvrir(String url, boolean suivi) throws java.io.IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(30000);
        c.setInstanceFollowRedirects(true);
        c.setRequestProperty("User-Agent", "GrandDepart-appli");
        if (c.getResponseCode() != 200) throw new java.io.IOException("HTTP " + c.getResponseCode());
        return suivi ? new Suivi(c.getInputStream(), c.getContentLengthLong()) : c.getInputStream();
    }

    /** Vérifie, télécharge et décompresse la dernière version du jeu (fil d'arrière-plan). */
    private void verifierMaj() {
        new Thread(() -> {
            try {
                JSONObject j = new JSONObject(lire(ouvrir(MAJ_URL + "version.json?t=" + System.currentTimeMillis())));
                int v = j.getInt("v");
                long apk = getPackageManager().getPackageInfo(getPackageName(), 0).versionCode;
                if (v <= versionActive || apk < j.optInt("minApk", 0)) return;
                File racine = new File(getFilesDir(), "maj"), tmp = new File(racine, "tmp");
                effacer(tmp);
                tmp.mkdirs();
                String base = tmp.getCanonicalPath() + File.separator;
                try (ZipInputStream z = new ZipInputStream(ouvrir(MAJ_URL + "jeu.zip?t=" + System.currentTimeMillis(), true))) {
                    ZipEntry e;
                    byte[] buf = new byte[65536];
                    while ((e = z.getNextEntry()) != null) {
                        File f = new File(tmp, e.getName());
                        if (!f.getCanonicalPath().startsWith(base)) throw new java.io.IOException("chemin interdit");
                        if (e.isDirectory()) { f.mkdirs(); continue; }
                        f.getParentFile().mkdirs();
                        try (FileOutputStream o = new FileOutputStream(f)) {
                            int n;
                            while ((n = z.read(buf)) > 0) o.write(buf, 0, n);
                        }
                    }
                }
                if (!new File(tmp, "index.html").isFile()) { effacer(tmp); dire("window.majFin&&majFin()"); return; }
                File dst = new File(racine, String.valueOf(v));
                effacer(dst);
                if (!tmp.renameTo(dst)) { dire("window.majFin&&majFin()"); return; }
                getSharedPreferences("maj", MODE_PRIVATE).edit().putInt("v", v).apply();
                File[] l = racine.listFiles();
                if (l != null) for (File c : l) if (!c.equals(dst) && !c.equals(majDir)) effacer(c);
                pret = dst;
                final int nv = v;
                runOnUiThread(() -> web.evaluateJavascript("try{window.majPrete&&majPrete(" + nv + ")}catch(e){}", null));
            } catch (Exception ignored) {
                dire("window.majFin&&majFin()");
                // pas de réseau ou GitHub indisponible : on garde la version actuelle
            }
        }).start();
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            w.getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        /* demande la cadence d'écran la plus rapide, à la même définition (120 images par seconde sur les écrans qui le permettent) */
        if (Build.VERSION.SDK_INT >= 23) {
            android.view.Display.Mode m = getWindowManager().getDefaultDisplay().getMode(), mieux = m;
            for (android.view.Display.Mode q : getWindowManager().getDefaultDisplay().getSupportedModes())
                if (q.getPhysicalWidth() == m.getPhysicalWidth() && q.getPhysicalHeight() == m.getPhysicalHeight() && q.getRefreshRate() > mieux.getRefreshRate()) mieux = q;
            WindowManager.LayoutParams lp = w.getAttributes();
            lp.preferredDisplayModeId = mieux.getModeId();
            w.setAttributes(lp);
        }
        int emb = versionEmbarquee();
        SharedPreferences sp = getSharedPreferences("maj", MODE_PRIVATE);
        int vt = sp.getInt("v", 0);
        File d = new File(getFilesDir(), "maj/" + vt);
        if (vt > emb && new File(d, "index.html").isFile()) { majDir = d; versionActive = vt; }
        else { majDir = null; versionActive = emb; }
        final WebViewAssetLoader.AssetsPathHandler assets = new WebViewAssetLoader.AssetsPathHandler(this);
        // types MIME explicites : les modules JavaScript (three.js) et les modèles 3D en ont besoin
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", path -> {
                    File md = majDir;
                    if (md != null && path.startsWith("www/")) {
                        try {
                            File f = new File(md, path.substring(4));
                            if (f.getCanonicalPath().startsWith(md.getCanonicalPath()) && f.isFile())
                                return new WebResourceResponse(mime(path, null), "utf-8", new FileInputStream(f));
                        } catch (Exception ignored) { }
                    }
                    WebResourceResponse r = assets.handle(path);
                    if (r == null) return null;
                    return new WebResourceResponse(mime(path, r.getMimeType()), "utf-8", r.getData());
                })
                .build();
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                return loader.shouldInterceptRequest(req.getUrl());
            }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public int version() { return versionActive; }
            @JavascriptInterface public void relancer() {
                runOnUiThread(() -> {
                    if (pret != null) { majDir = pret; versionActive = Integer.parseInt(pret.getName()); pret = null; }
                    web.clearCache(false);
                    web.loadUrl(START);
                });
            }
        }, "Appli");
        setContentView(web);
        hideBars();
        if (state != null) web.restoreState(state);
        else web.loadUrl(START);
        verifierMaj();
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onPause() {
        // sauvegarde de la partie quand l'appli passe en arrière-plan
        web.evaluateJavascript("try{save&&save()}catch(e){}", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        hideBars();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(function(){var p=document.getElementById('panel');if(window.closePanel&&document.body.classList.contains('pan')){closePanel();return 1}return 0})()",
                v -> { if (!"1".equals(v)) moveTaskToBack(true); });
    }
}
