
package com.algolens

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.animation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.algolens.navigation.NavGraph
import com.algolens.ui.theme.AlgoLensTheme
import com.algolens.ui.components.Breadcrumbs
import kotlinx.coroutines.launch

sealed class NavigationItem(
    val route: String,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
) {
    object Dashboard : NavigationItem("dashboard", "Dashboard", Icons.Filled.Home, Icons.Outlined.Home)
    object Lessons : NavigationItem("lessons", "Lessons", Icons.Filled.Book, Icons.Outlined.Book)
    object Practice : NavigationItem("practice", "Practice", Icons.Filled.Code, Icons.Outlined.Code)
    object Profile : NavigationItem("profile", "Profile", Icons.Filled.Person, Icons.Outlined.Person)
    
    object Settings : NavigationItem("settings", "Settings", Icons.Filled.Settings, Icons.Outlined.Settings)
    object Help : NavigationItem("help", "Help", Icons.Filled.Help, Icons.Outlined.Help)
    object About : NavigationItem("about", "About", Icons.Filled.Info, Icons.Outlined.Info)
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            AlgoLensTheme {
                MainAppContainer()
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainAppContainer() {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentDestination = navBackStackEntry?.destination
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    
    val configuration = LocalConfiguration.current
    val isExpanded = configuration.screenWidthDp >= 600

    val mainItems = listOf(
        NavigationItem.Dashboard,
        NavigationItem.Lessons,
        NavigationItem.Practice,
        NavigationItem.Profile
    )
    
    val secondaryItems = listOf(
        NavigationItem.Settings,
        NavigationItem.Help,
        NavigationItem.About
    )

    val screenTitle = when (val route = currentDestination?.route) {
        "dashboard" -> "AlgoLens AI"
        "lessons" -> "Curriculum"
        "practice" -> "Practice Arena"
        "profile" -> "Your Progress"
        else -> if (route?.startsWith("lesson/") == true) "DSA Lesson" else "AlgoLens"
    }

    if (drawerState.isOpen && !isExpanded) {
        BackHandler { scope.launch { drawerState.close() } }
    }

    val drawerContent = @Composable {
        ModalDrawerSheet(modifier = Modifier.width(if (isExpanded) 320.dp else 280.dp)) {
            Column(modifier = Modifier.fillMaxHeight().padding(horizontal = 12.dp)) {
                Box(modifier = Modifier.fillMaxWidth().padding(top = 48.dp, bottom = 24.dp, start = 16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                        Spacer(Modifier.width(12.dp))
                        Text("AlgoLens Pro", style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Black)
                    }
                }

                Column(modifier = Modifier.verticalScroll(rememberScrollState()).weight(1f)) {
                    Text("MAIN MENU", style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(start = 16.dp, bottom = 8.dp), color = MaterialTheme.colorScheme.onSurfaceVariant)
                    
                    mainItems.forEach { item ->
                        val selected = currentDestination?.hierarchy?.any { it.route == item.route } == true
                        NavigationDrawerItem(
                            label = { Text(item.label) },
                            selected = selected,
                            onClick = {
                                scope.launch { drawerState.close() }
                                navController.navigate(item.route) {
                                    popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(if (selected) item.selectedIcon else item.unselectedIcon, null) },
                            modifier = Modifier.padding(vertical = 2.dp)
                        )
                    }

                    HorizontalDivider(modifier = Modifier.padding(vertical = 16.dp, horizontal = 12.dp))
                    
                    Text("PREFERENCES", style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(start = 16.dp, bottom = 8.dp), color = MaterialTheme.colorScheme.onSurfaceVariant)
                    
                    secondaryItems.forEach { item ->
                        val selected = currentDestination?.hierarchy?.any { it.route == item.route } == true
                        NavigationDrawerItem(
                            label = { Text(item.label) },
                            selected = selected,
                            onClick = { 
                                scope.launch { drawerState.close() }
                                navController.navigate(item.route) 
                            },
                            icon = { Icon(if (selected) item.selectedIcon else item.unselectedIcon, null) }
                        )
                    }
                }
                
                Text("Version 1.0.4-flash", style = MaterialTheme.typography.labelSmall, modifier = Modifier.padding(16.dp), color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f))
            }
        }
    }

    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Row(modifier = Modifier.fillMaxSize()) {
            AnimatedVisibility(
                visible = isExpanded,
                enter = slideInHorizontally { -it } + fadeIn(),
                exit = slideOutHorizontally { -it } + fadeOut()
            ) {
                NavigationRail(
                    containerColor = MaterialTheme.colorScheme.surface,
                    header = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, "Menu")
                        }
                    }
                ) {
                    Spacer(Modifier.weight(1f))
                    mainItems.forEach { item ->
                        val selected = currentDestination?.hierarchy?.any { it.route == item.route } == true
                        NavigationRailItem(
                            selected = selected,
                            onClick = { navController.navigate(item.route) },
                            icon = { Icon(if (selected) item.selectedIcon else item.unselectedIcon, null) },
                            label = { Text(item.label) },
                            alwaysShowLabel = true
                        )
                    }
                    Spacer(Modifier.weight(1f))
                }
            }

            Box(modifier = Modifier.weight(1f)) {
                if (isExpanded) {
                    PermanentNavigationDrawer(drawerContent = drawerContent) {
                        ScaffoldWrapper(screenTitle, isExpanded, navController, currentDestination, mainItems, drawerState, scope)
                    }
                } else {
                    ModalNavigationDrawer(drawerState = drawerState, drawerContent = drawerContent) {
                        ScaffoldWrapper(screenTitle, isExpanded, navController, currentDestination, mainItems, drawerState, scope)
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScaffoldWrapper(
    title: String,
    isExpanded: Boolean,
    navController: androidx.navigation.NavHostController,
    currentDestination: androidx.navigation.NavDestination?,
    mainItems: List<NavigationItem>,
    drawerState: DrawerState,
    scope: kotlinx.coroutines.CoroutineScope
) {
    Scaffold(
        topBar = {
            Column {
                CenterAlignedTopAppBar(
                    title = { Text(title, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleMedium) },
                    navigationIcon = {
                        val canGoBack = currentDestination?.route?.startsWith("lesson/") == true
                        if (canGoBack) {
                            IconButton(onClick = { navController.navigateUp() }) { Icon(Icons.Default.ArrowBack, "Back") }
                        } else if (!isExpanded) {
                            IconButton(onClick = { scope.launch { drawerState.open() } }) { Icon(Icons.Default.Menu, "Menu") }
                        }
                    },
                    actions = {
                        IconButton(onClick = { /* Search logic */ }) { Icon(Icons.Default.Search, "Search") }
                    }
                )
                Breadcrumbs(navController, currentDestination?.route)
                HorizontalDivider(modifier = Modifier.alpha(0.1f))
            }
        },
        bottomBar = {
            if (!isExpanded) {
                NavigationBar(
                    tonalElevation = 8.dp
                ) {
                    mainItems.forEach { item ->
                        val selected = currentDestination?.hierarchy?.any { it.route == item.route } == true
                        NavigationBarItem(
                            selected = selected,
                            onClick = {
                                navController.navigate(item.route) {
                                    popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            },
                            icon = { Icon(if (selected) item.selectedIcon else item.unselectedIcon, null) },
                            label = { Text(item.label) },
                            alwaysShowLabel = false
                        )
                    }
                }
            }
        }
    ) { padding ->
        Box(Modifier.padding(padding).fillMaxSize()) {
            NavGraph(navController)
        }
    }
}
