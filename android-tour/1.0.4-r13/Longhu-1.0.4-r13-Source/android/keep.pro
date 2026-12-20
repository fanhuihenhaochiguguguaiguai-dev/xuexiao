-keep public class org.longzihu.afterlight.Afterlight extends android.app.Activity {
    public <init>();
}
-keepclassmembers class * extends android.webkit.WebViewClient {
    public android.webkit.WebResourceResponse shouldInterceptRequest(android.webkit.WebView,android.webkit.WebResourceRequest);
    public boolean shouldOverrideUrlLoading(android.webkit.WebView,android.webkit.WebResourceRequest);
}
-keepattributes InnerClasses,EnclosingMethod
