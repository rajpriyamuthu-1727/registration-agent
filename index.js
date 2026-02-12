const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-Memory Data Store
const users = []; // { id, email, username, colorSequence: [] }
const tokens = new Map(); // token -> { email, username, expires, type }

// Email Transporter Configuration
let transporter;

async function getTransporter() {
    if (transporter) return transporter;

    // Check if real credentials are provided
    if (process.env.EMAIL_USER && !process.env.EMAIL_USER.includes('your_email')) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });
    } else {
        // Use Ethereal for testing
        console.log('No real email credentials found. Creating Ethereal test account...');
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
            host: 'smtp.ethereal.email',
            port: 587,
            secure: false,
            auth: {
                user: testAccount.user,
                pass: testAccount.pass
            }
        });
        console.log(`[ETHEREAL] Test account created: ${testAccount.user}`);
    }
    return transporter;
}

// Helper to generate Secure Token
const crypto = require('crypto');
const generateToken = () => crypto.randomBytes(32).toString('hex');

// Helper to send email
async function sendEmail(email, otp) {
    try {
        const transport = await getTransporter();

        const mailOptions = {
            from: '"Auth System" <noreply@example.com>',
            to: email,
            subject: 'Your Login Code',
            text: `Your verification code is: ${otp}. It expires in 5 minutes.`,
            html: `<div style="font-family: sans-serif; padding: 20px;">
                    <h2>Your Verification Code</h2>
                    <p style="font-size: 24px; font-weight: bold; letter-spacing: 5px;">${otp}</p>
                    <p>This code expires in 5 minutes.</p>
                   </div>`
        };

        const info = await transport.sendMail(mailOptions);
        console.log(`[EMAIL SENT] Message ID: ${info.messageId}`);

        // Return preview URL if using Ethereal
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
            console.log(`[ETHEREAL PREVIEW] Click here to view email: ${previewUrl}`);
        }
    } catch (error) {
        console.error(`[EMAIL ERROR] Could not send email to ${email}:`, error.message);
        // Fallback to console log for dev continuity
        console.log(`[FALLBACK LOG] OTP for ${email}: ${otp}`);
    }
}

// Routes

// Check if user exists (for UI flow decision)
app.post('/api/auth/check', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    const user = users.find(u => u.email === email);
    res.json({ exists: !!user });
});

// Signup (initiate) - with Color Sequence
app.post('/api/auth/signup', async (req, res) => {
    const { email, username, colorSequence } = req.body;
    if (!email || !username) return res.status(400).json({ error: 'Email and Username required' });
    if (!colorSequence || !Array.isArray(colorSequence) || colorSequence.length !== 4) {
        return res.status(400).json({ error: 'Please select 4 colors in sequence' });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) return res.status(400).json({ error: 'User already exists' });

    // Create user with color sequence
    const user = {
        id: Date.now().toString(),
        email,
        username,
        colorSequence // Store the color sequence as password
    };
    users.push(user);

    res.json({
        success: true,
        message: 'Account created successfully!',
        user: { id: user.id, email: user.email, username: user.username }
    });
});

// Login - with Color Sequence Verification
app.post('/api/auth/login', async (req, res) => {
    const { email, colorSequence } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });
    if (!colorSequence || !Array.isArray(colorSequence) || colorSequence.length !== 4) {
        return res.status(400).json({ error: 'Please select 4 colors in sequence' });
    }

    const user = users.find(u => u.email === email);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Verify color sequence
    const isMatch = JSON.stringify(user.colorSequence) === JSON.stringify(colorSequence);
    if (!isMatch) {
        return res.status(401).json({ error: 'Incorrect color sequence. Please try again.' });
    }

    res.json({
        success: true,
        message: 'Login successful!',
        user: { id: user.id, email: user.email, username: user.username }
    });
});

// Verify Token
app.post('/api/auth/verify', (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token required' });

    const record = tokens.get(token);
    if (!record) return res.status(400).json({ error: 'Invalid or expired link' });

    if (record.expires < Date.now()) {
        tokens.delete(token);
        return res.status(400).json({ error: 'Link expired' });
    }

    // Token Valid
    let user = users.find(u => u.email === record.email);

    if (record.type === 'signup') {
        if (!user) {
            user = {
                id: Date.now().toString(),
                email: record.email,
                username: record.username
            };
            users.push(user);
        }
    }

    tokens.delete(token); // consume token
    res.json({ success: true, user });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
