package org.longzihu.afterlight;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.zip.GZIPInputStream;
import java.util.Collections;
public final class Afterlight extends Activity {
 private WebView view;
 private static final String entry="https://longzihu.local/index.html";
 private InputStream checkedGame() throws IOException {
  // The expected digest is inserted by the release builder before compilation.
  // Verify the compressed asset in a bounded buffer, not a second WebView-sized copy.
  try(InputStream in=getAssets().open("campus.dat")){
   MessageDigest digest=MessageDigest.getInstance("SHA-256");
   byte[] buffer=new byte[32768];
   for(int n;(n=in.read(buffer))>0;)digest.update(buffer,0,n);
   StringBuilder hex=new StringBuilder();
   for(byte b:digest.digest())hex.append(Integer.toHexString(256+(b&255)).substring(1));
   if(!hex.toString().equals("__ASSET_DIGEST__"))throw new IOException();
  }catch(NoSuchAlgorithmException ex){throw new IOException(ex);}
  return new GZIPInputStream(getAssets().open("campus.dat"),32768);
 }
 private void immersive(){
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
 }
 @Override public void onCreate(Bundle saved){
  super.onCreate(saved);
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  immersive();
  WebView.setWebContentsDebuggingEnabled(false);
  view=new WebView(this);
  view.setBackgroundColor(0xff142327);
  view.setOverScrollMode(View.OVER_SCROLL_NEVER);
  setContentView(view);
  WebSettings cfg=view.getSettings();
  cfg.setJavaScriptEnabled(true);
  cfg.setDomStorageEnabled(true);
  cfg.setAllowFileAccess(false);
  cfg.setAllowContentAccess(false);
  cfg.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  view.setWebChromeClient(new WebChromeClient());
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return !entry.equals(r.getUrl().toString());}
   @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
    if(entry.equals(r.getUrl().toString())){
     try{return new WebResourceResponse("text/html","UTF-8",checkedGame());}
     catch(IOException e){
      return new WebResourceResponse("text/plain","UTF-8",500,"Entry unavailable",Collections.emptyMap(),
       new java.io.ByteArrayInputStream("离线资源校验失败，请重新安装完整安装包。".getBytes(java.nio.charset.StandardCharsets.UTF_8)));
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Offline",Collections.emptyMap(),null);
   }
  });
  view.loadUrl(entry);
 }
 @Override public void onBackPressed(){
  view.evaluateJavascript("window.onGameBack ? window.onGameBack() : false", new ValueCallback<String>(){
   @Override public void onReceiveValue(String value){if(!"true".equals(value))finish();}
  });
 }
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
 @Override protected void onPause(){view.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))",null);view.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();view.onResume();immersive();}
 @Override protected void onDestroy(){view.destroy();super.onDestroy();}
}
