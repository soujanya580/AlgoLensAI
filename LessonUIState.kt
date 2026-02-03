
package com.algolens.ui

import com.algolens.models.InteractiveStep

/**
 * Robust UI State for AI-generated algorithm explanations.
 */
sealed class ExplanationState {
    object Idle : ExplanationState()
    object Loading : ExplanationState()
    data class Success(
        val explanation: String,
        val pattern: String,
        val interactiveSteps: List<InteractiveStep>
    ) : ExplanationState()
    data class Error(val message: String) : ExplanationState()
}
