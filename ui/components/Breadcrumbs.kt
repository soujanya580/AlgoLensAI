
package com.algolens.ui.components

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.navigation.NavBackStackEntry
import androidx.navigation.NavDestination.Companion.hierarchy
import androidx.navigation.NavHostController

data class BreadcrumbSegment(
    val label: String,
    val route: String?,
    val icon: ImageVector? = null
)

@Composable
fun Breadcrumbs(
    navController: NavHostController,
    currentDestination: String?,
    modifier: Modifier = Modifier
) {
    // Map current route to a list of segments
    val segments = remember(currentDestination) {
        generateSegments(currentDestination)
    }

    if (segments.isEmpty()) return

    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        val maxVisibleSegments = 3
        val showTruncation = segments.size > maxVisibleSegments

        segments.forEachIndexed { index, segment ->
            val isLast = index == segments.size - 1
            
            // Truncation logic: hide middle items if list is too long
            if (showTruncation && index > 0 && index < segments.size - 1) {
                if (index == 1) {
                    BreadcrumbTruncator()
                    BreadcrumbSeparator()
                }
                return@forEachIndexed
            }

            BreadcrumbItem(
                segment = segment,
                isLast = isLast,
                onClick = {
                    segment.route?.let { route ->
                        navController.navigate(route) {
                            popUpTo(route) { inclusive = true }
                        }
                    }
                }
            )

            if (!isLast) {
                BreadcrumbSeparator()
            }
        }
    }
}

@Composable
private fun BreadcrumbItem(
    segment: BreadcrumbSegment,
    isLast: Boolean,
    onClick: () -> Unit
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .then(if (!isLast) Modifier.clickable { onClick() } else Modifier)
            .padding(vertical = 4.dp)
    ) {
        if (segment.icon != null) {
            Icon(
                imageVector = segment.icon,
                contentDescription = null,
                modifier = Modifier.size(14.dp),
                tint = if (isLast) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.width(4.dp))
        }
        
        Text(
            text = segment.label,
            style = MaterialTheme.typography.labelMedium,
            color = if (isLast) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.primary,
            fontWeight = if (isLast) FontWeight.Bold else FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun BreadcrumbSeparator() {
    Icon(
        imageVector = Icons.Default.ChevronRight,
        contentDescription = null,
        modifier = Modifier.size(16.dp).padding(horizontal = 4.dp),
        tint = MaterialTheme.colorScheme.outline.copy(alpha = 0.5f)
    )
}

@Composable
private fun BreadcrumbTruncator() {
    var expanded by remember { mutableStateOf(false) }
    Box {
        Icon(
            imageVector = Icons.Default.MoreHoriz,
            contentDescription = "Show more",
            modifier = Modifier
                .size(18.dp)
                .clickable { expanded = true },
            tint = MaterialTheme.colorScheme.primary
        )
        // In a real implementation, this Dropdown would list hidden segments
    }
}

private fun generateSegments(route: String?): List<BreadcrumbSegment> {
    val segments = mutableListOf<BreadcrumbSegment>()
    segments.add(BreadcrumbSegment("Home", "dashboard", Icons.Default.Home))
    
    when {
        route == "lessons" -> {
            segments.add(BreadcrumbSegment("Lessons", null))
        }
        route?.startsWith("lesson/") == true -> {
            segments.add(BreadcrumbSegment("Lessons", "lessons"))
            val lessonId = route.substringAfter("lesson/")
            segments.add(BreadcrumbSegment(lessonId.replace("_", " ").capitalize(), null))
        }
        route == "practice" -> {
            segments.add(BreadcrumbSegment("Practice", null))
        }
        route == "profile" -> {
            segments.add(BreadcrumbSegment("Profile", null))
        }
        route == "settings" -> {
            segments.add(BreadcrumbSegment("Settings", null))
        }
        route == "help" -> {
            segments.add(BreadcrumbSegment("Help", null))
        }
        route == "about" -> {
            segments.add(BreadcrumbSegment("About", null))
        }
    }
    return segments
}

private fun String.capitalize() = this.replaceFirstChar { if (it.isLowerCase()) it.titlecase() else it.toString() }
