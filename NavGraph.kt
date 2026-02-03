
package com.algolens.navigation

import androidx.compose.runtime.Composable
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.navArgument
import com.algolens.ui.DashboardScreen
import com.algolens.ui.LessonScreen
import com.algolens.ui.PracticeScreen
import com.algolens.ui.ProfileScreen
import com.algolens.settings.SettingsScreen
import com.algolens.ui.InfoPlaceholderScreen

@Composable
fun NavGraph(navController: NavHostController) {
    NavHost(
        navController = navController,
        startDestination = "dashboard"
    ) {
        composable("dashboard") {
            DashboardScreen(
                onLessonClick = { lessonId ->
                    navController.navigate("lesson/$lessonId")
                }
            )
        }
        
        composable("lessons") {
            DashboardScreen(
                onLessonClick = { lessonId ->
                    navController.navigate("lesson/$lessonId")
                }
            )
        }

        composable(
            route = "lesson/{lessonId}",
            arguments = listOf(navArgument("lessonId") { type = NavType.StringType })
        ) { backStackEntry ->
            val lessonId = backStackEntry.arguments?.getString("lessonId") ?: ""
            LessonScreen(lessonId = lessonId)
        }
        
        composable("practice") {
            PracticeScreen()
        }

        composable("profile") {
            ProfileScreen()
        }

        composable("settings") {
            SettingsScreen()
        }

        composable("help") {
            InfoPlaceholderScreen("Help & Support", "Our AI support agents are here to help you master algorithms 24/7.")
        }

        composable("about") {
            InfoPlaceholderScreen("About AlgoLens", "AlgoLens AI is a next-generation education platform that uses Google Gemini to visualize complex logic through cinematic animations.")
        }
    }
}
