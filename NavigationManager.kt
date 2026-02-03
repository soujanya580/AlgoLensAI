
package com.algolens.navigation

import androidx.lifecycle.ViewModel
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Stack

/**
 * Represents the various destinations within the AlgoLens dashboard.
 */
sealed class Screen {
    object Home : Screen()
    object Curriculum : Screen()
    data class LessonDetail(val lessonId: String, val title: String) : Screen()
    object Practice : Screen()
    object Settings : Screen()
}

/**
 * Senior Architect's Implementation: Custom Navigation Manager.
 * Maintains a persistent stack for back-navigation without fragment overhead.
 */
class NavigationManager : ViewModel() {
    private val _navigationStack = Stack<Screen>().apply { push(Screen.Home) }
    
    private val _currentScreen = MutableStateFlow<Screen>(Screen.Home)
    val currentScreen: StateFlow<Screen> = _currentScreen.asStateFlow()

    private val _canGoBack = MutableStateFlow(false)
    val canGoBack: StateFlow<Boolean> = _canGoBack.asStateFlow()

    /**
     * Navigate to a new screen and add it to the stack.
     */
    fun navigateTo(screen: Screen) {
        if (_navigationStack.peek() != screen) {
            _navigationStack.push(screen)
            _currentScreen.value = screen
            updateBackState()
        }
    }

    /**
     * Replaces the current screen without growing the stack.
     */
    fun replaceWith(screen: Screen) {
        if (_navigationStack.isNotEmpty()) {
            _navigationStack.pop()
        }
        _navigationStack.push(screen)
        _currentScreen.value = screen
        updateBackState()
    }

    /**
     * Pops the top screen and returns to the previous state.
     */
    fun goBack(): Boolean {
        if (_navigationStack.size > 1) {
            _navigationStack.pop()
            _currentScreen.value = _navigationStack.peek()
            updateBackState()
            return true
        }
        return false
    }

    private fun updateBackState() {
        _canGoBack.value = _navigationStack.size > 1
    }
}
