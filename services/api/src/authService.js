const { query } = require("./db");
const { student } = require("./mock-data");

function parseGoogleClaims(idToken) {
  const parts = String(idToken || "").split(".");
  if (parts.length < 2) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return payload;
  } catch (error) {
    return null;
  }
}

async function verifyGoogleIdToken(idToken) {
  const claims = parseGoogleClaims(idToken);
  if (!claims) {
    return null;
  }

  if (claims.email_verified !== true) {
    return null;
  }

  const email = String(claims.email || "").toLowerCase();
  if (!email) {
    return null;
  }

  try {
    const result = await query(
      `SELECT id, full_name, email, phone, reminder_notifications_enabled, general_notifications_enabled, status
       FROM students
       WHERE lower(email) = $1 AND status = 'active' LIMIT 1`,
      [email]
    );

    if (!result.rows[0]) {
      return null;
    }

    return {
      id: result.rows[0].id,
      fullName: result.rows[0].full_name,
      email: result.rows[0].email,
      phone: result.rows[0].phone,
      reminderNotificationsEnabled: result.rows[0].reminder_notifications_enabled,
      generalNotificationsEnabled: result.rows[0].general_notifications_enabled
    };
  } catch (error) {
    return null;
  }
}

module.exports = {
  verifyGoogleIdToken
};
