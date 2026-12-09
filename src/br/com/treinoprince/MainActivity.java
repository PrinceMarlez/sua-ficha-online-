package br.com.treinoprince;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Mostra a ficha (assets/index.html) e faz o que a página sozinha não consegue no WebView. */
public class MainActivity extends Activity {
    private static final String START = "file:///android_asset/index.html";
    private static final int SAVE_BACKUP = 1;
    private static final int OPEN_FILE = 2;

    private WebView web;
    private ValueCallback<Uri[]> filePicker;
    private WebView printView; // precisa continuar vivo enquanto a impressão usa a página

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // Só a ficha pode abrir aqui dentro.
                return !request.getUrl().toString().startsWith(START);
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (filePicker != null) filePicker.onReceiveValue(null);
                filePicker = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(chooserType(params.getAcceptTypes()));
                try {
                    startActivityForResult(intent, OPEN_FILE);
                } catch (ActivityNotFoundException e) {
                    filePicker = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "Android");

        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            // No Android 15 o app ocupa a tela toda: afasta a ficha das barras e do teclado.
            root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                            | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                    view.setPadding(i.left, i.top, i.right, i.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }
        setContentView(root);
        web.loadUrl(START);
    }

    /** Mostra só imagens ou só PDF quando o campo pede; o backup (JSON) aceita qualquer arquivo. */
    private static String chooserType(String[] accepted) {
        for (String type : accepted) {
            if (type.startsWith("image/")) return "image/*";
            if (type.equals("application/pdf")) return "application/pdf";
        }
        return "*/*";
    }

    private File pendingBackup() {
        return new File(getCacheDir(), "backup.json");
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == OPEN_FILE) {
            if (filePicker != null) {
                filePicker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
                filePicker = null;
            }
        } else if (request == SAVE_BACKUP && result == RESULT_OK
                && data != null && data.getData() != null) {
            boolean ok = false;
            try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (out != null) {
                    Files.copy(pendingBackup().toPath(), out);
                    ok = true;
                }
            } catch (IOException | SecurityException e) {
                android.util.Log.e("Treino", "Falha ao salvar o backup", e);
            }
            reportBackup(ok);
        }
    }

    private void reportBackup(boolean ok) {
        web.evaluateJavascript("window.backupSalvo&&window.backupSalvo(" + ok + ")", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.retomar&&window.retomar()", null);
    }

    /** A página decide primeiro (fechar janela, voltar de tela ou aba); se não usar, fecha o app. */
    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.voltar?window.voltar():false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) MainActivity.super.onBackPressed();
            }
        });
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /** Desenha a ficha num WebView fora da tela e manda para a impressão em A4 deitado. */
    private void print(String html, final String name) {
        printView = new WebView(this);
        printView.setWebViewClient(new WebViewClient() {
            private boolean sent;

            @Override
            public void onPageFinished(WebView view, String url) {
                if (sent) return;
                sent = true;
                PrintManager manager = (PrintManager) MainActivity.this.getSystemService(PRINT_SERVICE);
                PrintAttributes attributes = new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape())
                        .build();
                manager.print(name, view.createPrintDocumentAdapter(name), attributes);
            }
        });
        // Base nos assets para a ficha impressa achar as fontes embutidas.
        printView.loadDataWithBaseURL("file:///android_asset/", html, "text/html", "utf-8", null);
    }

    /** Disponível na página como window.Android. Chamado fora da thread da interface. */
    private class Bridge {
        @JavascriptInterface
        public void saveBackup(final String name, String content) {
            boolean written = false;
            try (FileOutputStream out = new FileOutputStream(pendingBackup())) {
                out.write(content.getBytes(StandardCharsets.UTF_8));
                written = true;
            } catch (IOException e) {
                android.util.Log.e("Treino", "Falha ao preparar o backup", e);
            }
            final boolean ready = written;
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (!ready) {
                        reportBackup(false);
                        return;
                    }
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                            .addCategory(Intent.CATEGORY_OPENABLE)
                            .setType("application/json")
                            .putExtra(Intent.EXTRA_TITLE, name);
                    try {
                        startActivityForResult(intent, SAVE_BACKUP);
                    } catch (ActivityNotFoundException e) {
                        reportBackup(false);
                    }
                }
            });
        }

        @JavascriptInterface
        public void copy(String text) {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
            clipboard.setPrimaryClip(ClipData.newPlainText("Sua Ficha Digital", text));
        }

        /** Abre a tela de impressão do Android, onde dá para escolher "Salvar como PDF". */
        @JavascriptInterface
        public void printSheet(final String html, final String name) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    print(html, name);
                }
            });
        }

        @JavascriptInterface
        public void screenOn(final boolean on) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                    else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                }
            });
        }
    }
}
