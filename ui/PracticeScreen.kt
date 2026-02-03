
package com.algolens.ui

import androidx.compose.animation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

@Composable
fun PracticeScreen() {
    var currentStep by remember { mutableStateOf(1) }
    val totalSteps = 3
    
    // Wizard State
    var selectedTopic by remember { mutableStateOf<String?>(null) }
    var selectedDifficulty by remember { mutableStateOf("Intermediate") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp)
    ) {
        // Step Progress Indicator
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            repeat(totalSteps) { index ->
                val step = index + 1
                val isActive = step <= currentStep
                LinearProgressIndicator(
                    progress = { if (isActive) 1f else 0f },
                    modifier = Modifier
                        .weight(1f)
                        .height(6.dp),
                    color = if (isActive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surfaceVariant,
                    trackColor = MaterialTheme.colorScheme.surfaceVariant,
                    strokeCap = androidx.compose.ui.graphics.StrokeCap.Round
                )
            }
        }
        
        Text(
            text = "Step $currentStep of $totalSteps",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            modifier = Modifier.padding(top = 8.dp)
        )

        Spacer(modifier = Modifier.height(32.dp))

        // Step Content with Animation
        Box(modifier = Modifier.weight(1f)) {
            AnimatedContent(
                targetState = currentStep,
                transitionSpec = {
                    if (targetState > initialState) {
                        slideInHorizontally { it } + fadeIn() togetherWith slideOutHorizontally { -it } + fadeOut()
                    } else {
                        slideInHorizontally { -it } + fadeIn() togetherWith slideOutHorizontally { it } + fadeOut()
                    }
                },
                label = "StepTransition"
            ) { step ->
                when (step) {
                    1 -> StepChooseTopic(
                        selectedTopic = selectedTopic,
                        onTopicSelected = { selectedTopic = it }
                    )
                    2 -> StepSelectDifficulty(
                        difficulty = selectedDifficulty,
                        onDifficultyChange = { selectedDifficulty = it }
                    )
                    3 -> StepReview(
                        topic = selectedTopic ?: "None",
                        difficulty = selectedDifficulty
                    )
                }
            }
        }

        // Navigation Buttons
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 16.dp),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            TextButton(
                onClick = { if (currentStep > 1) currentStep-- },
                enabled = currentStep > 1
            ) {
                Icon(Icons.Default.ChevronLeft, contentDescription = null)
                Spacer(Modifier.width(4.dp))
                Text("Back")
            }

            Button(
                onClick = { 
                    if (currentStep < totalSteps) currentStep++ 
                    else { /* Final Action: Start Session */ }
                },
                enabled = when(currentStep) {
                    1 -> selectedTopic != null
                    else -> true
                },
                shape = MaterialTheme.shapes.medium
            ) {
                val isLastStep = currentStep == totalSteps
                Text(if (isLastStep) "Start Session" else "Next")
                Spacer(Modifier.width(4.dp))
                Icon(
                    if (isLastStep) Icons.Default.Check else Icons.Default.ChevronRight, 
                    contentDescription = null
                )
            }
        }
    }
}

@Composable
fun StepChooseTopic(selectedTopic: String?, onTopicSelected: (String) -> Unit) {
    val topics = listOf("Sorting", "Trees", "Graphs", "Dynamic Programming")
    Column {
        Text("Choose a Practice Topic", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(16.dp))
        topics.forEach { topic ->
            val isSelected = topic == selectedTopic
            FilterChip(
                selected = isSelected,
                onClick = { onTopicSelected(topic) },
                label = { Text(topic) },
                modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp),
                leadingIcon = if (isSelected) {
                    { Icon(Icons.Default.Check, contentDescription = null, modifier = Modifier.size(18.dp)) }
                } else null
            )
        }
    }
}

@Composable
fun StepSelectDifficulty(difficulty: String, onDifficultyChange: (String) -> Unit) {
    val levels = listOf("Beginner", "Intermediate", "Advanced")
    Column {
        Text("Select Difficulty", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(16.dp))
        levels.forEach { level ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp)
            ) {
                RadioButton(
                    selected = (level == difficulty),
                    onClick = { onDifficultyChange(level) }
                )
                Spacer(Modifier.width(8.dp))
                Text(level, style = MaterialTheme.typography.bodyLarge)
            }
        }
    }
}

@Composable
fun StepReview(topic: String, difficulty: String) {
    Column {
        Text("Review Your Session", style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(24.dp))
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.2f))
        ) {
            Column(modifier = Modifier.padding(24.dp)) {
                Text("TOPIC", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                Text(topic, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                
                Spacer(Modifier.height(16.dp))
                
                Text("DIFFICULTY", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.primary)
                Text(difficulty, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
                
                Spacer(Modifier.height(24.dp))
                
                Text(
                    "You will be presented with 5 challenges tailored to your selection. Ready to level up?",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
