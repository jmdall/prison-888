package games.prison888.detours;
import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

public final class Game extends Activity {
 private FrameLayout root;
 private WebView game;
 private static final String PAGE="file:///android_asset/index.html";

 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  game=new WebView(this);
  game.setBackgroundColor(0xff100e25);
  root=new FrameLayout(this);
  root.setBackgroundColor(0xff100e25);
  root.addView(game);
  setContentView(root);
  root.setOnApplyWindowInsetsListener(this::applyInsets);
  WebSettings prefs=game.getSettings();
  prefs.setJavaScriptEnabled(true);
  prefs.setDomStorageEnabled(true);
  prefs.setAllowFileAccess(false);
  prefs.setAllowContentAccess(false);
  prefs.setBlockNetworkLoads(true);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
  });
  if(Build.VERSION.SDK_INT>=33){
   getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::handleBack);
  }
  game.loadUrl(PAGE);
 }

 @SuppressWarnings("deprecation")
 private WindowInsets applyInsets(View v,WindowInsets s){
  if(Build.VERSION.SDK_INT>=30){
   Insets i=s.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
   v.setPadding(i.left,i.top,i.right,i.bottom);
   return WindowInsets.CONSUMED;
  }
  v.setPadding(s.getSystemWindowInsetLeft(),s.getSystemWindowInsetTop(),s.getSystemWindowInsetRight(),s.getSystemWindowInsetBottom());
  return s.consumeSystemWindowInsets();
 }

 private void handleBack(){
  game.evaluateJavascript("window.backGame && window.backGame()",result->{if(!"true".equals(result))moveTaskToBack(true);});
 }

 @SuppressWarnings("deprecation")
 @Override public void onBackPressed(){handleBack();}

 @Override public void onStart(){super.onStart();game.onResume();}
 @Override public void onPause(){game.evaluateJavascript("window.pauseGame && window.pauseGame()",null);super.onPause();}
 @Override public void onStop(){game.onPause();super.onStop();}
 @Override public void onDestroy(){root.removeView(game);game.destroy();super.onDestroy();}
}
