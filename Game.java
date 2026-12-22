package games.prison888.detours;
import android.app.Activity;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.ClipData;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import android.content.Intent;
import android.net.Uri;
import android.webkit.JavascriptInterface;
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
 private Premium premium;
 void updatePremium(){game.evaluateJavascript("window.updatePremium && window.updatePremium()",null);}
 private static final String PAGE="file:///android_asset/index.html";

 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  dailyTap=state==null&&Reminders.DAILY.equals(getIntent().getAction());
  game=new WebView(this);
  game.setBackgroundColor(0xff0d0a20);
  root=new FrameLayout(this);
  root.setBackgroundColor(0xff0d0a20);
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
  game.addJavascriptInterface(new ShareActions(), "Prison");
  premium=new Premium(this);game.addJavascriptInterface(premium,"PlayStore");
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

 // Only grant read access to an individual, generated PNG.
 public static final class CardProvider extends ContentProvider {
  @Override public boolean onCreate(){return true;}
  private File image(Uri uri) {
   String name=uri.getLastPathSegment();
   if(name==null || !name.matches("score-[0-9a-f-]{36}[.]png"))throw new IllegalArgumentException();
   return new File(getContext().getCacheDir(),name);
  }
  @Override public String getType(Uri uri){return "image/png";}
  @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
   if(!"r".equals(mode))throw new FileNotFoundException();
   return ParcelFileDescriptor.open(image(uri),ParcelFileDescriptor.MODE_READ_ONLY);
  }
  @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String order){
   File file=image(uri);
   MatrixCursor result=new MatrixCursor(projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection);
   MatrixCursor.RowBuilder row=result.newRow();
   for(String key:result.getColumnNames()){
    if(OpenableColumns.SIZE.equals(key))row.add(file.length());
    else if(OpenableColumns.DISPLAY_NAME.equals(key))row.add("Prison888.png");
    else row.add(null);
   }
   return result;
  }
  @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
  @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
  @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
 }

 private volatile boolean dailyTap;
 @Override protected void onNewIntent(Intent intent){
  super.onNewIntent(intent);
  if(Reminders.DAILY.equals(intent.getAction())){
   dailyTap=true;
   game.evaluateJavascript("window.openDailyReminder && window.openDailyReminder()",null);
  }
 }
 @Override protected void onResume(){
  super.onResume();
  premium.refresh(false);
  Reminders.visit(this,true);
  game.evaluateJavascript("window.refreshReminder && window.refreshReminder()",null);
 }
 private void enableDaily(boolean enabled){
  Reminders.prefs(this).edit().putBoolean("enabled",enabled).apply();
  Reminders.schedule(this);
  game.evaluateJavascript("window.refreshReminder && window.refreshReminder()",null);
 }
 @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
  super.onRequestPermissionsResult(code,permissions,results);
  if(code==888)enableDaily(results.length>0&&results[0]==0&&Reminders.allowed(this));
 }
 public final class ShareActions {
  @JavascriptInterface public synchronized boolean takeDailyTap(){boolean tap=dailyTap;dailyTap=false;return tap;}
  @JavascriptInterface public boolean reminderEnabled(){
   return Reminders.prefs(Game.this).getBoolean("enabled",false)&&Reminders.allowed(Game.this);
  }
  @JavascriptInterface public void setReminder(boolean enabled){
   runOnUiThread(()->{
    if(!enabled){enableDaily(false);return;}
    if(Build.VERSION.SDK_INT>=33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=0){
     requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},888);return;
    }
    if(!Reminders.allowed(Game.this)){
     Intent settings=new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
       .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName());
     try{startActivity(settings);}catch(android.content.ActivityNotFoundException ignored){}
    }else enableDaily(true);
   });
  }
  @JavascriptInterface public void syncDaily(int minutes,String done,String title,String first,String second){
   if(minutes<0||minutes>=1440)return;
   long date=-1;
   try{date=java.time.LocalDate.parse(done).toEpochDay();}catch(java.time.DateTimeException ignored){}
   Reminders.prefs(Game.this).edit().putLong("done",date).putInt("minute",minutes)
     .putString("title",title).putString("a",first).putString("b",second).apply();
   runOnUiThread(()->Reminders.schedule(Game.this));
  }

  @JavascriptInterface public void card(String text,String encoded){
   if(text==null||text.length()>512||!text.startsWith("Prison 888 · ")||encoded==null||encoded.length()>2000000)return;
   File[] old=getCacheDir().listFiles();
   if(old!=null)for(File f:old)if(f.getName().startsWith("score-")&&f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
   File file=new File(getCacheDir(),"score-"+java.util.UUID.randomUUID()+".png");
   try(FileOutputStream stream=new FileOutputStream(file)){
    stream.write(Base64.decode(encoded,Base64.DEFAULT));
   }catch(IOException|IllegalArgumentException e){share(text);return;}
   Uri uri=Uri.parse("content://"+getPackageName()+".cards/"+file.getName());
   Intent send=new Intent(Intent.ACTION_SEND).setType("image/png")
     .putExtra(Intent.EXTRA_TEXT,text).putExtra(Intent.EXTRA_STREAM,uri)
     .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   send.setClipData(ClipData.newRawUri("Prison 888",uri));
   runOnUiThread(()->startActivity(Intent.createChooser(send,null)));
  }
  @JavascriptInterface public void share(String text) {
   if (text == null || text.length() > 512 || !text.startsWith("Prison 888 · ")) return;
   Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
   runOnUiThread(() -> startActivity(Intent.createChooser(send, null)));
  }
  @JavascriptInterface public void review() {
   runOnUiThread(() -> {
    Intent play = new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + getPackageName()));
    try { startActivity(play); } catch (android.content.ActivityNotFoundException ignored) {}
   });
  }
 }

 private void handleBack(){
  game.evaluateJavascript("window.backGame && window.backGame()",result->{if(!"true".equals(result))moveTaskToBack(true);});
 }

 @SuppressWarnings("deprecation")
 @Override public void onBackPressed(){handleBack();}

 @Override public void onStart(){super.onStart();game.onResume();}
 @Override public void onPause(){game.evaluateJavascript("window.pauseGame && window.pauseGame()",null);super.onPause();}
 @Override public void onStop(){Reminders.visit(this,false);game.onPause();super.onStop();}
 @Override public void onDestroy(){premium.close();root.removeView(game);game.destroy();super.onDestroy();}
}
