package com.musicarepublica.app;

import android.app.Application;
import android.webkit.WebView;

public class MusicaRepublicaApplication extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
    }
}