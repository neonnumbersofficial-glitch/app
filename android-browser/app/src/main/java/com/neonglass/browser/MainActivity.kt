package com.neonglass.browser

import android.annotation.SuppressLint
import android.content.Intent
import android.content.SharedPreferences
import android.net.Uri
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.ImageButton
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView
    private lateinit var addressInput: EditText
    private lateinit var backButton: ImageButton
    private lateinit var forwardButton: ImageButton
    private lateinit var refreshButton: ImageButton
    private lateinit var adBlockStatus: TextView
    private lateinit var extensionsButton: Button
    private lateinit var settingsButton: Button

    private lateinit var prefs: SharedPreferences

    private val extensionScripts: List<String>
        get() = prefs.getStringSet(KEY_EXTENSIONS, emptySet())?.toList() ?: emptyList()

    private var adBlockEnabled: Boolean
        get() = prefs.getBoolean(KEY_ADBLOCK, true)
        set(value) = prefs.edit().putBoolean(KEY_ADBLOCK, value).apply()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        prefs = getSharedPreferences(PREFS_NAME, MODE_PRIVATE)

        webView = findViewById(R.id.browserWebView)
        addressInput = findViewById(R.id.addressInput)
        backButton = findViewById(R.id.backButton)
        forwardButton = findViewById(R.id.forwardButton)
        refreshButton = findViewById(R.id.refreshButton)
        adBlockStatus = findViewById(R.id.adBlockStatus)
        extensionsButton = findViewById(R.id.extensionsButton)
        settingsButton = findViewById(R.id.settingsButton)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest): WebResourceResponse? {
                if (adBlockEnabled && isAdRequest(request.url)) {
                    return WebResourceResponse("text/plain", "utf-8", null)
                }
                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                updateNavigationState()
                url?.let { saveHistory(it) }
                injectExtensions()
            }
        }

        findViewById<Button>(R.id.goButton).setOnClickListener {
            loadUrl(addressInput.text.toString())
        }
        backButton.setOnClickListener { if (webView.canGoBack()) webView.goBack() }
        forwardButton.setOnClickListener { if (webView.canGoForward()) webView.goForward() }
        refreshButton.setOnClickListener { webView.reload() }
        extensionsButton.setOnClickListener { startActivity(Intent(this, ExtensionsActivity::class.java)) }
        settingsButton.setOnClickListener { toggleAdBlock() }

        loadInitialPage()
        renderAdBlockStatus()
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    private fun loadInitialPage() {
        val lastUrl = prefs.getString(KEY_LAST_URL, null)
        if (lastUrl.isNullOrEmpty()) {
            loadUrl(DEFAULT_HOME)
        } else {
            loadUrl(lastUrl)
        }
    }

    private fun loadUrl(input: String) {
        val url = normalizeUrl(input)
        addressInput.setText(url)
        webView.loadUrl(url)
        prefs.edit().putString(KEY_LAST_URL, url).apply()
    }

    private fun normalizeUrl(value: String): String {
        val trimmed = value.trim()
        if (trimmed.isEmpty()) return DEFAULT_HOME
        val hasProtocol = trimmed.startsWith("http://") || trimmed.startsWith("https://")
        val isSearch = !trimmed.contains('.') || trimmed.contains(' ')
        return when {
            isSearch -> SEARCH_URL + Uri.encode(trimmed)
            hasProtocol -> trimmed
            else -> "https://$trimmed"
        }
    }

    private fun saveHistory(url: String) {
        val history = prefs.getStringSet(KEY_HISTORY, mutableSetOf())?.toMutableSet() ?: mutableSetOf()
        history.add(url)
        prefs.edit().putStringSet(KEY_HISTORY, history).apply()
    }

    private fun updateNavigationState() {
        backButton.isEnabled = webView.canGoBack()
        forwardButton.isEnabled = webView.canGoForward()
    }

    private fun renderAdBlockStatus() {
        adBlockStatus.text = if (adBlockEnabled) "AdBlock: ON" else "AdBlock: OFF"
    }

    private fun toggleAdBlock() {
        adBlockEnabled = !adBlockEnabled
        renderAdBlockStatus()
    }

    private fun injectExtensions() {
        if (extensionScripts.isEmpty()) return
        extensionScripts.forEach { script ->
            webView.evaluateJavascript(script, null)
        }
    }

    private fun isAdRequest(url: Uri): Boolean {
        val host = url.host ?: return false
        val blockedHosts = listOf("doubleclick.net", "googlesyndication.com", "adservice.google.com", "ads.youtube.com", "ads.twitter.com", "adroll.com")
        if (blockedHosts.any { host.contains(it) }) return true
        val path = url.path ?: ""
        return path.contains("/ads") || path.contains("ads?") || path.contains("advert")
    }

    companion object {
        const val PREFS_NAME = "neonglass_browser_prefs"
        const val KEY_LAST_URL = "last_url"
        const val KEY_HISTORY = "browsing_history"
        const val KEY_ADBLOCK = "adblock_enabled"
        const val KEY_EXTENSIONS = "custom_extensions"
        const val DEFAULT_HOME = "https://www.duckduckgo.com"
        const val SEARCH_URL = "https://www.duckduckgo.com/?q="
    }
}
