package com.neonglass.browser

import android.content.SharedPreferences
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.ListView
import android.widget.SimpleAdapter
import androidx.appcompat.app.AppCompatActivity

class ExtensionsActivity : AppCompatActivity() {
    private lateinit var prefs: SharedPreferences
    private lateinit var extensionInput: EditText
    private lateinit var addButton: Button
    private lateinit var extensionList: ListView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_extensions)

        prefs = getSharedPreferences(MainActivity.PREFS_NAME, MODE_PRIVATE)
        extensionInput = findViewById(R.id.extensionInput)
        addButton = findViewById(R.id.addExtensionButton)
        extensionList = findViewById(R.id.extensionList)

        addButton.setOnClickListener {
            val script = extensionInput.text.toString().trim()
            if (script.isNotEmpty()) {
                val existing = prefs.getStringSet(MainActivity.KEY_EXTENSIONS, mutableSetOf())?.toMutableSet() ?: mutableSetOf()
                existing.add(script)
                prefs.edit().putStringSet(MainActivity.KEY_EXTENSIONS, existing).apply()
                extensionInput.text.clear()
                renderExtensions()
            }
        }

        renderExtensions()
    }

    private fun renderExtensions() {
        val scripts = prefs.getStringSet(MainActivity.KEY_EXTENSIONS, emptySet())?.toList() ?: emptyList()
        val items = scripts.map { mapOf("script" to it) }
        val adapter = SimpleAdapter(
            this,
            items,
            android.R.layout.simple_list_item_1,
            arrayOf("script"),
            intArrayOf(android.R.id.text1)
        )
        extensionList.adapter = adapter
    }
}
