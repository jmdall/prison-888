package games.prison888.detours;
import android.app.Activity;
import android.os.Bundle;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;

public final class Game extends Activity {
 private WebView game;
 private static final String PAGE="file:///android_asset/index.html";
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  game=new WebView(this);
  game.setBackgroundColor(0xff100e25);
  FrameLayout root=new FrameLayout(this);
  root.setBackgroundColor(0xff100e25);
  root.addView(game);
  setContentView(root);
  root.setOnApplyWindowInsetsListener((v,s)->{
   v.setPadding(s.getSystemWindowInsetLeft(),s.getSystemWindowInsetTop(),s.getSystemWindowInsetRight(),s.getSystemWindowInsetBottom());
   return s.consumeSystemWindowInsets();
  });
  WebSettings prefs=game.getSettings();
  prefs.setJavaScriptEnabled(true);
  prefs.setDomStorageEnabled(true);
  prefs.setAllowFileAccess(false);
  prefs.setAllowContentAccess(false);
  prefs.setBlockNetworkLoads(true);
  game.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
  });
  game.loadUrl(PAGE);
 }
 @Override public void onBackPressed(){game.evaluateJavascript("window.backGame && window.backGame()",result->{if(!"true".equals(result))moveTaskToBack(true);});}
 @Override public void onPause(){game.evaluateJavascript("window.pauseGame && window.pauseGame()",null);game.onPause();super.onPause();}
 @Override public void onResume(){super.onResume();game.onResume();}
 @Override public void onDestroy(){game.destroy();super.onDestroy();}
}
