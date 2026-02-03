
package com.algolens.ai

/**
 * Refactored Enricher: Focuses on logical constraints and sandbox state 
 * machine rules rather than cinematic visuals.
 */
class PromptEnricher {

    fun getSandboxConstraints(pattern: String): String {
        return when {
            pattern.contains("Search", ignoreCase = true) -> 
                "Constraint: Array must be sorted. Highlights: Comparison index. Pointers: Left, Right, Mid."
            
            pattern.contains("Sort", ignoreCase = true) -> 
                "Constraint: Use random integers. Highlights: Swap indices. State: Partial sort progress."
            
            else -> "Constraint: Minimalist logical progression."
        }
    }
}
