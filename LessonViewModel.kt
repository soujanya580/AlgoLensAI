
package com.algolens.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.algolens.repository.AlgorithmRepository
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull

/**
 * Senior-level ViewModel implementation for non-blocking AI logic synthesis.
 */
class LessonViewModel(
    private val repository: AlgorithmRepository = AlgorithmRepository()
) : ViewModel() {

    private val _uiState = MutableStateFlow<ExplanationState>(ExplanationState.Idle)
    val uiState: StateFlow<ExplanationState> = _uiState.asStateFlow()

    /**
     * Triggers AI synthesis in a background thread with strict timeout constraints.
     */
    fun fetchExplanation(userInput: String) {
        if (userInput.isBlank()) return

        viewModelScope.launch {
            _uiState.value = ExplanationState.Loading

            try {
                // Offload heavy AI processing to IO Dispatcher to prevent UI jank
                val result = withContext(Dispatchers.IO) {
                    // Implement 30-second global timeout for AI responsiveness
                    withTimeoutOrNull(30000L) {
                        repository.generateExplanation(userInput)
                    }
                }

                if (result != null) {
                    _uiState.value = ExplanationState.Success(
                        explanation = result.analogy,
                        pattern = result.pattern,
                        interactiveSteps = result.interactiveSteps
                    )
                } else {
                    _uiState.value = ExplanationState.Error("The synthesis timed out. Please try a simpler query.")
                }
            } catch (e: Exception) {
                // Graceful error handling for network or API failures
                _uiState.value = ExplanationState.Error(
                    e.message ?: "An unexpected error occurred during synthesis."
                )
            }
        }
    }
}
