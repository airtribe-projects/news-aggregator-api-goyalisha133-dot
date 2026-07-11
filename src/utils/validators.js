// Small hand-rolled validators. Each returns an error string, or null if valid.

function validateEmail(email) {
    if (!email || typeof email !== 'string') return 'email is required';
    if (!/^\S+@\S+\.\S+$/.test(email)) return 'email is not valid';
    return null;
}

function validatePassword(password) {
    if (!password || typeof password !== 'string') return 'password is required';
    if (password.length < 6) return 'password must be at least 6 characters';
    return null;
}

// Preferences: a non-empty array of strings.
function validatePreferences(preferences) {
    if (!Array.isArray(preferences) || preferences.length === 0) {
        return 'preferences must be a non-empty array';
    }
    if (!preferences.every((p) => typeof p === 'string' && p.trim() !== '')) {
        return 'preferences must be an array of non-empty strings';
    }
    return null;
}

module.exports = { validateEmail, validatePassword, validatePreferences };
