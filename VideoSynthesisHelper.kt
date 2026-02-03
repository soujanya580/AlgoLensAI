
package com.algolens.ai

import kotlinx.coroutines.delay
import android.util.Log

class VideoSynthesisHelper {
    /**
     * Bypasses the paid video synthesis API for demo purposes.
     * Simulates a network call and returns a mock video URL.
     */
    suspend fun generateVideo(prompt: String): String {
        Log.d("AlgoLensDemo", "Synthesizing video for: $prompt")
        
        // Simulate realistic network latency (2 seconds)
        delay(2000)
        
        // Mock logic: Return a successful demo video URL
        // In the production version, this would call the Veo or OpenAI Sora API
        return "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4"
    }
}
