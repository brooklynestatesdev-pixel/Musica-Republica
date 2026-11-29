package com.musicarepublica.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.GeolocationPermissions;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.URLUtil;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.activity.result.ActivityResult;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.splashscreen.SplashScreen;
import androidx.webkit.WebSettingsCompat;
import androidx.webkit.WebViewFeature;

import com.musicarepublica.app.databinding.ActivityMainBinding;

import java.io.File;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends AppCompatActivity {
    private static final String STATE_URL = "current_url";
    private static final String TRUSTED_HOST = "musica-republica.replit.app";
    private static final int MEDIA_PERMISSION_REQUEST = 401;

    private ActivityMainBinding binding;
    private ValueCallback<Uri[]> filePathCallback;
    private Uri cameraOutputUri;
    private PermissionRequest pendingWebPermissionRequest;
    private View customVideoView;
    private WebChromeClient.CustomViewCallback customVideoCallback;
    private int originalSystemUiVisibility;

    private final ActivityResultLauncher<Intent> fileChooserLauncher =
            registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), this::handleFileChooserResult);

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        super.onCreate(savedInstanceState);

        binding = ActivityMainBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        configureWebView();
        configureActions();

        if (savedInstanceState != null) {
            binding.webView.restoreState(savedInstanceState);
            String savedUrl = savedInstanceState.getString(STATE_URL);
            if (binding.webView.getUrl() == null && savedUrl != null) {
                binding.webView.loadUrl(savedUrl);
            }
        } else if (hasInternetConnection()) {
            binding.webView.loadUrl(BuildConfig.BASE_URL);
        } else {
            showNetworkError(getString(R.string.offline_message));
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureWebView() {
        WebView webView = binding.webView;
        WebSettings settings = webView.getSettings();

        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setUserAgentString(settings.getUserAgentString() + " MusicaRepublicaAndroid/1.0");

        if (WebViewFeature.isFeatureSupported(WebViewFeature.SAFE_BROWSING_ENABLE)) {
            WebSettingsCompat.setSafeBrowsingEnabled(settings, true);
        }

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.setWebViewClient(new MusicaWebViewClient());
        webView.setWebChromeClient(new MusicaWebChromeClient());
        webView.setDownloadListener(createDownloadListener());
    }

    private void configureActions() {
        binding.retryButton.setOnClickListener(view -> {
            if (hasInternetConnection()) {
                showWebContent();
                binding.webView.loadUrl(BuildConfig.BASE_URL);
            } else {
                showNetworkError(getString(R.string.offline_message));
            }
        });
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        binding.webView.saveState(outState);
        outState.putString(STATE_URL, binding.webView.getUrl());
        super.onSaveInstanceState(outState);
    }

    @Override
    public void onBackPressed() {
        if (customVideoView != null) {
            hideCustomVideoView();
        } else if (binding.errorContainer.getVisibility() == View.VISIBLE) {
            if (hasInternetConnection()) {
                showWebContent();
                binding.webView.loadUrl(BuildConfig.BASE_URL);
            } else {
                super.onBackPressed();
            }
        } else if (binding.webView.canGoBack()) {
            binding.webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onPause() {
        CookieManager.getInstance().flush();
        binding.webView.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        binding.webView.onResume();
    }

    @Override
    protected void onDestroy() {
        if (binding != null) {
            binding.webView.stopLoading();
            binding.webView.setWebChromeClient(null);
            binding.webView.setWebViewClient(null);
            binding.webView.loadUrl("about:blank");
            binding.webView.clearHistory();
            binding.webView.removeAllViews();
            binding.webView.destroy();
            binding = null;
        }
        super.onDestroy();
    }

    private boolean isTrustedAppUrl(@Nullable Uri uri) {
        return uri != null
                && "https".equalsIgnoreCase(uri.getScheme())
                && TRUSTED_HOST.equalsIgnoreCase(uri.getHost());
    }

    private boolean isHttpUrl(@Nullable Uri uri) {
        if (uri == null) return false;
        String scheme = uri.getScheme();
        return "https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme);
    }

    private void openExternalUri(Uri uri) {
        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            startActivity(intent);
        } catch (ActivityNotFoundException exception) {
            Toast.makeText(this, R.string.no_app_for_link, Toast.LENGTH_LONG).show();
        }
    }

    private boolean hasInternetConnection() {
        ConnectivityManager connectivityManager =
                (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        Network network = connectivityManager.getActiveNetwork();
        if (network == null) return false;
        NetworkCapabilities capabilities = connectivityManager.getNetworkCapabilities(network);
        return capabilities != null && (
                capabilities.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)
                        || capabilities.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)
                        || capabilities.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET)
                        || capabilities.hasTransport(NetworkCapabilities.TRANSPORT_VPN)
        );
    }

    private void showNetworkError(String message) {
        binding.errorMessage.setText(message);
        binding.progressBar.setVisibility(View.GONE);
        binding.webView.setVisibility(View.GONE);
        binding.errorContainer.setVisibility(View.VISIBLE);
    }

    private void showWebContent() {
        binding.errorContainer.setVisibility(View.GONE);
        binding.webView.setVisibility(View.VISIBLE);
    }

    private void launchFileChooser(@Nullable String[] requestedTypes, boolean allowMultiple, boolean captureEnabled) {
        Intent contentIntent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        contentIntent.addCategory(Intent.CATEGORY_OPENABLE);
        contentIntent.setType(resolveMimeType(requestedTypes));
        contentIntent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, allowMultiple);

        if (requestedTypes != null && requestedTypes.length > 1) {
            contentIntent.putExtra(Intent.EXTRA_MIME_TYPES, normalizeMimeTypes(requestedTypes));
        }

        Intent chooser = Intent.createChooser(contentIntent, getString(R.string.choose_file));

        if (captureEnabled || acceptsImages(requestedTypes)) {
            Intent cameraIntent = createCameraIntent();
            if (cameraIntent != null) {
                chooser.putExtra(Intent.EXTRA_INITIAL_INTENTS, new Intent[]{cameraIntent});
            }
        }

        fileChooserLauncher.launch(chooser);
    }

    @Nullable
    private Intent createCameraIntent() {
        if (!getPackageManager().hasSystemFeature(PackageManager.FEATURE_CAMERA_ANY)) {
            return null;
        }

        Intent cameraIntent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
        if (cameraIntent.resolveActivity(getPackageManager()) == null) {
            return null;
        }

        try {
            File photoFile = createImageFile();
            cameraOutputUri = FileProvider.getUriForFile(
                    this,
                    BuildConfig.APPLICATION_ID + ".fileprovider",
                    photoFile
            );
            cameraIntent.putExtra(MediaStore.EXTRA_OUTPUT, cameraOutputUri);
            cameraIntent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            return cameraIntent;
        } catch (IOException exception) {
            cameraOutputUri = null;
            return null;
        }
    }

    private File createImageFile() throws IOException {
        String timestamp = new SimpleDateFormat("yyyyMMdd_HHmmss", Locale.US).format(new Date());
        File storageDir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
        return File.createTempFile("MR_" + timestamp + "_", ".jpg", storageDir);
    }

    private void handleFileChooserResult(ActivityResult result) {
        if (filePathCallback == null) return;

        Uri[] results = null;
        Intent data = result.getData();

        if (result.getResultCode() == Activity.RESULT_OK) {
            if (data == null || (data.getData() == null && data.getClipData() == null)) {
                if (cameraOutputUri != null) {
                    results = new Uri[]{cameraOutputUri};
                }
            } else if (data.getClipData() != null) {
                ClipData clipData = data.getClipData();
                results = new Uri[clipData.getItemCount()];
                for (int index = 0; index < clipData.getItemCount(); index++) {
                    results[index] = clipData.getItemAt(index).getUri();
                }
            } else if (data.getData() != null) {
                results = new Uri[]{data.getData()};
            }
        }

        filePathCallback.onReceiveValue(results);
        filePathCallback = null;
        cameraOutputUri = null;
    }

    private String resolveMimeType(@Nullable String[] requestedTypes) {
        if (requestedTypes == null || requestedTypes.length == 0 || requestedTypes[0].isEmpty()) {
            return "*/*";
        }
        String first = requestedTypes[0].trim();
        if (first.contains(",")) return "*/*";
        return first;
    }

    private String[] normalizeMimeTypes(String[] requestedTypes) {
        java.util.ArrayList<String> normalized = new java.util.ArrayList<>();
        for (String type : requestedTypes) {
            if (type == null) continue;
            for (String item : type.split(",")) {
                String trimmed = item.trim();
                if (!trimmed.isEmpty()) normalized.add(trimmed);
            }
        }
        return normalized.toArray(new String[0]);
    }

    private boolean acceptsImages(@Nullable String[] requestedTypes) {
        if (requestedTypes == null) return true;
        for (String type : requestedTypes) {
            if (type != null && (type.contains("image") || type.equals("*/*"))) return true;
        }
        return false;
    }

    private DownloadListener createDownloadListener() {
        return (url, userAgent, contentDisposition, mimeType, contentLength) -> {
            if (url == null || !url.startsWith("https://")) {
                Toast.makeText(this, R.string.insecure_download_blocked, Toast.LENGTH_LONG).show();
                return;
            }

            try {
                String filename = URLUtil.guessFileName(url, contentDisposition, mimeType);
                DownloadManager.Request request = new DownloadManager.Request(Uri.parse(url));
                request.setMimeType(mimeType);
                request.addRequestHeader("User-Agent", userAgent);
                String cookies = CookieManager.getInstance().getCookie(url);
                if (cookies != null) request.addRequestHeader("Cookie", cookies);
                request.setTitle(filename);
                request.setDescription(getString(R.string.download_description));
                request.setNotificationVisibility(
                        DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
                );
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename);

                DownloadManager manager = (DownloadManager) getSystemService(DOWNLOAD_SERVICE);
                manager.enqueue(request);
                Toast.makeText(this, R.string.download_started, Toast.LENGTH_SHORT).show();
            } catch (Exception exception) {
                Toast.makeText(this, R.string.download_failed, Toast.LENGTH_LONG).show();
            }
        };
    }

    private void requestWebMediaPermissions(PermissionRequest request) {
        java.util.ArrayList<String> androidPermissions = new java.util.ArrayList<>();
        for (String resource : request.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)
                    && ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                    != PackageManager.PERMISSION_GRANTED) {
                androidPermissions.add(Manifest.permission.CAMERA);
            }
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)
                    && ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                    != PackageManager.PERMISSION_GRANTED) {
                androidPermissions.add(Manifest.permission.RECORD_AUDIO);
            }
        }

        if (androidPermissions.isEmpty()) {
            grantSupportedWebPermissions(request);
        } else {
            pendingWebPermissionRequest = request;
            requestPermissions(androidPermissions.toArray(new String[0]), MEDIA_PERMISSION_REQUEST);
        }
    }

    private void grantSupportedWebPermissions(PermissionRequest request) {
        java.util.ArrayList<String> allowed = new java.util.ArrayList<>();
        for (String resource : request.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)
                    && ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                    == PackageManager.PERMISSION_GRANTED) {
                allowed.add(resource);
            } else if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)
                    && ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                    == PackageManager.PERMISSION_GRANTED) {
                allowed.add(resource);
            } else if (PermissionRequest.RESOURCE_PROTECTED_MEDIA_ID.equals(resource)) {
                allowed.add(resource);
            }
        }
        if (allowed.isEmpty()) request.deny();
        else request.grant(allowed.toArray(new String[0]));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == MEDIA_PERMISSION_REQUEST && pendingWebPermissionRequest != null) {
            grantSupportedWebPermissions(pendingWebPermissionRequest);
            pendingWebPermissionRequest = null;
        }
    }

    private void showCustomVideoView(View view, WebChromeClient.CustomViewCallback callback) {
        if (customVideoView != null) {
            callback.onCustomViewHidden();
            return;
        }

        originalSystemUiVisibility = getWindow().getDecorView().getSystemUiVisibility();
        customVideoView = view;
        customVideoCallback = callback;

        binding.fullscreenContainer.addView(
                customVideoView,
                new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT
                )
        );
        binding.fullscreenContainer.setVisibility(View.VISIBLE);
        binding.mainContent.setVisibility(View.GONE);
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
        );
    }

    private void hideCustomVideoView() {
        if (customVideoView == null) return;

        binding.fullscreenContainer.removeView(customVideoView);
        binding.fullscreenContainer.setVisibility(View.GONE);
        binding.mainContent.setVisibility(View.VISIBLE);
        getWindow().getDecorView().setSystemUiVisibility(originalSystemUiVisibility);

        if (customVideoCallback != null) customVideoCallback.onCustomViewHidden();
        customVideoView = null;
        customVideoCallback = null;
    }

    private final class MusicaWebViewClient extends WebViewClient {
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (isTrustedAppUrl(uri)) return false;

            if (isHttpUrl(uri)) {
                openExternalUri(uri);
                return true;
            }

            String scheme = uri.getScheme();
            if ("mailto".equalsIgnoreCase(scheme)
                    || "tel".equalsIgnoreCase(scheme)
                    || "sms".equalsIgnoreCase(scheme)
                    || "intent".equalsIgnoreCase(scheme)
                    || "market".equalsIgnoreCase(scheme)) {
                openExternalUri(uri);
                return true;
            }

            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap favicon) {
            showWebContent();
            binding.progressBar.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            binding.progressBar.setVisibility(View.GONE);
            CookieManager.getInstance().flush();
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame()) {
                showNetworkError(getString(R.string.connection_error_message));
            }
        }
    }

    private final class MusicaWebChromeClient extends WebChromeClient {
        @Override
        public void onProgressChanged(WebView view, int newProgress) {
            binding.progressBar.setProgress(newProgress);
            binding.progressBar.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
        }

        @Override
        public boolean onShowFileChooser(
                WebView webView,
                ValueCallback<Uri[]> newCallback,
                FileChooserParams fileChooserParams
        ) {
            if (filePathCallback != null) filePathCallback.onReceiveValue(null);
            filePathCallback = newCallback;
            launchFileChooser(
                    fileChooserParams.getAcceptTypes(),
                    fileChooserParams.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE,
                    fileChooserParams.isCaptureEnabled()
            );
            return true;
        }

        @Override
        public void onPermissionRequest(PermissionRequest request) {
            runOnUiThread(() -> {
                Uri origin = request.getOrigin();
                if (origin != null && TRUSTED_HOST.equalsIgnoreCase(origin.getHost())) {
                    requestWebMediaPermissions(request);
                } else {
                    request.deny();
                }
            });
        }

        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            showCustomVideoView(view, callback);
        }

        @Override
        public void onHideCustomView() {
            hideCustomVideoView();
        }

        @Override
        public void onGeolocationPermissionsShowPrompt(
                String origin,
                GeolocationPermissions.Callback callback
        ) {
            callback.invoke(origin, false, false);
        }
    }
}