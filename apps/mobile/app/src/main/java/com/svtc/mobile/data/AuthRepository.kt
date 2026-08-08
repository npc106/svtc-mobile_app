package com.svtc.mobile.data

import android.content.Context
import androidx.core.content.edit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

class AuthRepository(private val context: Context) {
    private val prefs by lazy {
        context.getSharedPreferences("svtc_auth", Context.MODE_PRIVATE)
    }

    suspend fun signInWithGoogle(idToken: String, deviceId: String): AuthResult = withContext(Dispatchers.IO) {
        val payload = JSONObject().apply {
            put("idToken", idToken)
            put("deviceId", deviceId)
        }

        val connection = (URL("http://10.0.2.2:4000/api/v1/auth/google").openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("Accept", "application/json")
            doOutput = true
        }

        connection.outputStream.use { output ->
            output.write(payload.toString().toByteArray(Charsets.UTF_8))
        }

        val responseCode = connection.responseCode
        val responseBody = connection.inputStream.bufferedReader().use { it.readText() }

        if (responseCode !in 200..299) {
            return@withContext AuthResult.Error("Đăng nhập thất bại")
        }

        val json = JSONObject(responseBody)
        val accessToken = json.optString("accessToken")
        val refreshToken = json.optString("refreshToken")
        val student = json.optJSONObject("student")

        prefs.edit {
            putString("access_token", accessToken)
            putString("refresh_token", refreshToken)
            putString("student_name", student?.optString("fullName") ?: "")
            putString("student_email", student?.optString("email") ?: "")
        }

        AuthResult.Success(accessToken, refreshToken, student?.optString("fullName") ?: "")
    }

    fun isLoggedIn(): Boolean = !prefs.getString("access_token", null).isNullOrBlank()

    fun clearSession() {
        prefs.edit { clear() }
    }

    fun currentUserName(): String = prefs.getString("student_name", "") ?: ""

    fun currentUserEmail(): String = prefs.getString("student_email", "") ?: ""
}

sealed interface AuthResult {
    data class Success(val accessToken: String, val refreshToken: String, val fullName: String) : AuthResult
    data class Error(val message: String) : AuthResult
}
