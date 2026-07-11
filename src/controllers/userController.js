const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userStore = require('../services/userStore');
const { validateEmail, validatePassword, validatePreferences } = require('../utils/validators');

const SALT_ROUNDS = 10;

async function signup(req, res) {
    const { name, email, password, preferences } = req.body;

    if (!name || typeof name !== 'string') {
        return res.status(400).json({ error: 'name is required' });
    }
    const emailError = validateEmail(email);
    if (emailError) return res.status(400).json({ error: emailError });
    const passwordError = validatePassword(password);
    if (passwordError) return res.status(400).json({ error: passwordError });

    // preferences are optional at signup; if present they must be valid
    if (preferences !== undefined) {
        const prefError = validatePreferences(preferences);
        if (prefError) return res.status(400).json({ error: prefError });
    }

    if (userStore.findByEmail(email)) {
        return res.status(409).json({ error: 'Email already registered' });
    }

    // hash before storing so we never keep the plaintext password
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = userStore.createUser({ name, email, passwordHash, preferences });

    return res.status(200).json({
        message: 'Signup successful',
        user: { id: user.id, name: user.name, email: user.email },
    });
}

async function login(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'email and password are required' });
    }

    const user = userStore.findByEmail(email);
    // Same 401 whether the email is unknown or the password is wrong, so we
    // don't reveal which field was wrong.
    const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
    if (!passwordMatches) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
        { id: user.id, email: user.email },
        config.jwtSecret,
        { expiresIn: config.jwtExpiresIn }
    );

    return res.status(200).json({ token });
}

// req.user is set by the auth middleware
function getPreferences(req, res) {
    return res.status(200).json({ preferences: req.user.preferences });
}

function updatePreferences(req, res) {
    const { preferences } = req.body;

    const prefError = validatePreferences(preferences);
    if (prefError) return res.status(400).json({ error: prefError });

    const user = userStore.updatePreferences(req.user.email, preferences);
    return res.status(200).json({ preferences: user.preferences });
}

module.exports = { signup, login, getPreferences, updatePreferences };
