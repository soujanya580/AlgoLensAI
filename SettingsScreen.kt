
package com.algolens.settings

import android.content.Context
import android.speech.tts.TextToSpeech
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.preferencesDataStore
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.util.Locale

// DataStore Extension - Singleton instance recommended in a real app context
private val Context.dataStore by preferencesDataStore(name = "settings")
private val DARK_MODE_KEY = booleanPreferencesKey("dark_mode")

/**
 * Manages the Text-to-Speech engine lifecycle.
 * Note: Should be initialized and shut down carefully to avoid leaks.
 */
class TtsManager(context: Context) {
    private var tts: TextToSpeech? = null
    var isReady = mutableStateOf(false)
        private set

    init {
        // Eagerly initialize the engine
        tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                tts?.apply {
                    language = Locale.US
                    // Pre-warm: Synthesize a silent utterance to force the engine to load resources
                    speak("", TextToSpeech.QUEUE_FLUSH, null, "warmup_id")
                }
                isReady.value = true
            }
        }
    }

    fun speak(text: String) {
        if (isReady.value) {
            tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "content_id")
        }
    }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
        tts = null
    }
}

class SettingsViewModel(private val context: Context) : ViewModel() {
    // Observable theme state using StateFlow for better performance in Compose
    val isDarkMode: Flow<Boolean> = context.dataStore.data
        .map { it[DARK_MODE_KEY] ?: true }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    fun toggleDarkMode(enabled: Boolean) {
        viewModelScope.launch {
            context.dataStore.edit { it[DARK_MODE_KEY] = enabled }
        }
    }
}

@Composable
fun SettingsScreen(
    viewModel: SettingsViewModel = viewModel(factory = SettingsViewModelFactory(LocalContext.current))
) {
    val context = LocalContext.current
    val isDarkMode by viewModel.isDarkMode.collectAsState(initial = true)
    
    // Manage TTS Instance lifecycle to prevent memory leaks
    val ttsManager = remember { TtsManager(context) }
    
    DisposableEffect(Unit) {
        onDispose {
            // CRITICAL: Prevent memory leaks by shutting down the engine
            ttsManager.shutdown()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp)
    ) {
        Text(
            text = "Settings",
            style = MaterialTheme.typography.headlineMedium,
            modifier = Modifier.padding(bottom = 24.dp)
        )

        ListItem(
            headlineContent = { Text("Dark Theme") },
            supportingContent = { Text("Persistent across app restarts") },
            trailingContent = {
                Switch(
                    checked = isDarkMode,
                    onCheckedChange = { viewModel.toggleDarkMode(it) }
                )
            }
        )
        
        HorizontalDivider(modifier = Modifier.padding(vertical = 16.dp))
        
        // Status indicator with dynamic color
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Engine Status", style = MaterialTheme.typography.bodyMedium)
            Text(
                text = if (ttsManager.isReady.value) "READY" else "INITIALIZING...",
                color = if (ttsManager.isReady.value) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.labelLarge
            )
        }

        Spacer(modifier = Modifier.height(32.dp))

        Button(
            onClick = { ttsManager.speak("Testing the pre-warmed speech engine.") },
            enabled = ttsManager.isReady.value,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Test Speech Output")
        }
    }
}

// Simple Factory for ViewModel (In a real app, use Hilt or Koin)
class SettingsViewModelFactory(private val context: Context) : androidx.lifecycle.viewmodel.ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return SettingsViewModel(context) as T
    }
}
