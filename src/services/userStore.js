// In-memory user store. No database — users live in this Map for the life of
// the process (which is fine for the assignment). Keyed by email.
const users = new Map();
let nextId = 1;

function findByEmail(email) {
    return users.get(email);
}

function createUser({ name, email, passwordHash, preferences }) {
    const user = {
        id: nextId++,
        name,
        email,
        passwordHash,
        preferences: preferences || [],
    };
    users.set(email, user);
    return user;
}

function updatePreferences(email, preferences) {
    const user = users.get(email);
    user.preferences = preferences;
    return user;
}

module.exports = { findByEmail, createUser, updatePreferences };
