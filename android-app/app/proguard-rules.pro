# Keep JavaScript bridge classes if one is added in a future release.
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# WebView relies on its own Chromium implementation; no project-specific
# reflection rules are currently required.