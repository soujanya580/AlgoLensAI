
package com.algolens.settings

import android.content.Context
import android.speech.tts.TextToSpeech
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Zap
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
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

private val Context.dataStore by preferencesDataStore(name = "settings")
private val DARK_MODE_KEY = booleanPreferencesKey("dark_mode")
private val FLASH_MODE_KEY = booleanPreferencesKey("flash_mode")

class TtsManager(context: Context) {
    private var tts: TextToSpeech? = null
    var isReady = mutableStateOf(false)
        private set

    init {
        tts = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                tts?.apply {
                    language = Locale.US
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
    val isDarkMode: Flow<Boolean> = context.dataStore.data
        .map { it[DARK_MODE_KEY] ?: true }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    val isFlashMode: Flow<Boolean> = context.dataStore.data
        .map { it[FLASH_MODE_KEY] ?: true }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), true)

    fun toggleDarkMode(enabled: Boolean) {
        viewModelScope.launch {
            context.dataStore.edit { it[DARK_MODE_KEY] = enabled }
        }
    }

    fun toggleFlashMode(enabled: Boolean) {
        viewModelScope.launch {
            context.dataStore.edit { it[FLASH_MODE_KEY] = enabled }
        }
    }
}

@Composable
fun SettingsScreen(
    viewModel: SettingsViewModel = viewModel(factory = SettingsViewModelFactory(LocalContext.current))
) {
    val context = LocalContext.current
    val isDarkMode by viewModel.isDarkMode.collectAsState(initial = true)
    val isFlashMode by viewModel.isFlashMode.collectAsState(initial = true)
    
    val ttsManager = remember { TtsManager(context) }
    
    DisposableEffect(Unit) {
        onDispose { ttsManager.shutdown() }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp)
    ) {
        Text(
            text = "Settings",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Black,
            modifier = Modifier.padding(bottom = 24.dp)
        )

        Text("Display", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(bottom = 8.dp))
        
        ListItem(
            headlineContent = { Text("Dark Theme") },
            supportingContent = { Text("Easy on the eyes in low light") },
            trailingContent = {
                Switch(
                    checked = isDarkMode,
                    onCheckedChange = { viewModel.toggleDarkMode(it) }
                )
            }
        )

        HorizontalDivider(modifier = Modifier.padding(vertical = 16.dp))

        Text("AI Engine", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(bottom = 8.dp))

        ListItem(
            headlineContent = { 
                Row {
                    Text("Flash Synthesis Mode")
                    Spacer(Modifier.width(8.dp))
                    Icon(Icons.Default.Zap, null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(16.dp))
                }
            },
            supportingContent = { Text("Optimizes Gemini API for maximum speed") },
            trailingContent = {
                Switch(
                    checked = isFlashMode,
                    onCheckedChange = { viewModel.toggleFlashMode(it) }
                )
            }
        )
        
        HorizontalDivider(modifier = Modifier.padding(vertical = 16.dp))
        
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("Voice Synthesis Engine", style = MaterialTheme.typography.bodyMedium)
            Text(
                text = if (ttsManager.isReady.value) "ONLINE" else "LOADING...",
                color = if (ttsManager.isReady.value) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.labelLarge,
                fontWeight = FontWeight.Bold
            )
        }

        Spacer(modifier = Modifier.height(32.dp))

        Button(
            onClick = { ttsManager.speak("Flash mode enabled. Initializing voice synthesis.") },
            enabled = ttsManager.isReady.value,
            modifier = Modifier.fillMaxWidth(),
            shape = MaterialTheme.shapes.large
        ) {
            Text("Test Audio Diagnostics")
        }
    }
}

class SettingsViewModelFactory(private val context: Context) : androidx.lifecycle.viewmodel.ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return SettingsViewModel(context) as T
    }
}
