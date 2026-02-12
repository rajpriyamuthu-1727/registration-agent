const API_URL = 'http://localhost:3000/api/auth';

// Enhanced color palette with better colors
const COLORS = [
    { name: 'Crimson Red', value: '#DC2626', emoji: '🔴' },
    { name: 'Neon Orange', value: '#FF6B35', emoji: '🟠' },
    { name: 'Golden Yellow', value: '#F59E0B', emoji: '🟡' },
    { name: 'Lime Green', value: '#84CC16', emoji: '🟢' },
    { name: 'Ocean Teal', value: '#14B8A6', emoji: '🌊' },
    { name: 'Royal Blue', value: '#3B82F6', emoji: '🔵' },
    { name: 'Electric Indigo', value: '#6366F1', emoji: '💜' },
    { name: 'Mystic Purple', value: '#A855F7', emoji: '💎' },
    { name: 'Hot Pink', value: '#EC4899', emoji: '💗' },
    { name: 'Rose Gold', value: '#F43F5E', emoji: '🌹' },
    { name: 'Slate Gray', value: '#64748B', emoji: '⚫' },
    { name: 'Midnight Black', value: '#1E293B', emoji: '🖤' }
];

const state = {
    email: '',
    username: '',
    signupSequence: [],
    loginSequence: [],
    step: 'welcome'
};

// Elements
const steps = {
    welcome: document.getElementById('step-welcome'),
    signupEmail: document.getElementById('step-signup-email'),
    loginEmail: document.getElementById('step-login-email'),
    username: document.getElementById('step-username'),
    colors: document.getElementById('step-colors')
};

const cards = {
    auth: document.getElementById('auth-card'),
    dashboard: document.getElementById('dashboard-card')
};

const messageEl = document.getElementById('message');

// Sound effects (optional - using Web Audio API)
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        if (type === 'click') {
            oscillator.frequency.value = 800;
            gainNode.gain.value = 0.1;
        } else if (type === 'success') {
            oscillator.frequency.value = 600;
            gainNode.gain.value = 0.1;
        } else if (type === 'error') {
            oscillator.frequency.value = 200;
            gainNode.gain.value = 0.1;
        }

        oscillator.start();
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // Audio not supported
    }
}

// Initialize color palettes
function initColorPalettes() {
    // Signup palette
    const signupPalette = document.getElementById('signup-palette');
    if (signupPalette) {
        signupPalette.innerHTML = '';
        COLORS.forEach((color, index) => {
            const colorBtn = document.createElement('div');
            colorBtn.className = 'color-option';
            colorBtn.style.backgroundColor = color.value;
            colorBtn.dataset.color = color.value;
            colorBtn.dataset.name = color.name;
            colorBtn.title = color.name;
            colorBtn.textContent = color.emoji;
            colorBtn.style.animationDelay = `${index * 0.05}s`;
            colorBtn.addEventListener('click', () => handleColorSelection(color.value, 'signup'));
            signupPalette.appendChild(colorBtn);
        });
    }

    // Login palette
    const loginPalette = document.getElementById('login-palette');
    if (loginPalette) {
        loginPalette.innerHTML = '';
        COLORS.forEach((color, index) => {
            const colorBtn = document.createElement('div');
            colorBtn.className = 'color-option';
            colorBtn.style.backgroundColor = color.value;
            colorBtn.dataset.color = color.value;
            colorBtn.dataset.name = color.name;
            colorBtn.title = color.name;
            colorBtn.textContent = color.emoji;
            colorBtn.style.animationDelay = `${index * 0.05}s`;
            colorBtn.addEventListener('click', () => handleColorSelection(color.value, 'login'));
            loginPalette.appendChild(colorBtn);
        });
    }
}

// Handle color selection
function handleColorSelection(color, mode) {
    const sequence = mode === 'signup' ? state.signupSequence : state.loginSequence;
    const displayId = mode === 'signup' ? 'signup-sequence' : 'login-sequence';

    if (sequence.length >= 4) {
        playSound('error');
        return;
    }

    sequence.push(color);
    playSound('click');
    updateSequenceDisplay(displayId, sequence);

    // Visual feedback for selected colors
    const paletteId = mode === 'signup' ? 'signup-palette' : 'login-palette';
    const palette = document.getElementById(paletteId);

    palette.querySelectorAll('.color-option').forEach(btn => {
        if (btn.dataset.color === color) {
            btn.classList.add('selected');
        }
    });

    // Trigger haptic feedback (if supported)
    if (navigator.vibrate) {
        navigator.vibrate(50);
    }
}

// Update sequence display with animations
function updateSequenceDisplay(displayId, sequence) {
    const display = document.getElementById(displayId);
    const slots = display.querySelectorAll('.sequence-slot');

    slots.forEach((slot, index) => {
        if (sequence[index]) {
            slot.style.backgroundColor = sequence[index];
            slot.classList.add('filled');
            slot.innerHTML = `<span>${index + 1}</span>`;

            // Adjust text color based on background brightness
            const brightness = getBrightness(sequence[index]);
            slot.style.color = brightness > 128 ? '#1F2937' : 'white';

            // Add pop animation
            slot.style.animation = 'none';
            setTimeout(() => {
                slot.style.animation = 'scaleIn 0.3s ease-out';
            }, 10);
        } else {
            slot.style.backgroundColor = '';
            slot.classList.remove('filled');
            slot.innerHTML = `<span>${index + 1}</span>`;
        }
    });

    // Update progress indicator
    updateProgressIndicator(sequence.length);
}

// Calculate brightness of a color
function getBrightness(hex) {
    const rgb = parseInt(hex.slice(1), 16);
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = (rgb >> 0) & 0xff;
    return (r * 299 + g * 587 + b * 114) / 1000;
}

// Update progress indicator
function updateProgressIndicator(length) {
    // You can add a progress bar here if needed
    const progressElement = document.querySelector('.progress-indicator');
    if (progressElement) {
        progressElement.style.width = `${(length / 4) * 100}%`;
    }
}

// Reset sequence
function resetSequence(mode) {
    playSound('click');
    if (mode === 'signup') {
        state.signupSequence = [];
        updateSequenceDisplay('signup-sequence', []);
        document.getElementById('signup-palette').querySelectorAll('.color-option').forEach(btn => {
            btn.classList.remove('selected');
        });
    } else {
        state.loginSequence = [];
        updateSequenceDisplay('login-sequence', []);
        document.getElementById('login-palette').querySelectorAll('.color-option').forEach(btn => {
            btn.classList.remove('selected');
        });
    }
}

// Helpers
function showMessage(text, type = 'info') {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;

    if (type === 'error') {
        playSound('error');
    } else if (type === 'success') {
        playSound('success');
    }

    setTimeout(() => {
        messageEl.textContent = '';
        messageEl.className = 'message';
    }, 5000);
}

function setStep(stepName) {
    // Fade out current step
    const currentStep = document.querySelector('.step.active');
    if (currentStep) {
        currentStep.style.opacity = '0';
        currentStep.style.transform = 'translateY(-20px)';

        setTimeout(() => {
            Object.values(steps).forEach(el => {
                el.classList.remove('active');
                el.style.opacity = '0';
                el.style.transform = 'translateY(20px)';
            });

            if (steps[stepName]) {
                steps[stepName].classList.add('active');
                setTimeout(() => {
                    steps[stepName].style.opacity = '1';
                    steps[stepName].style.transform = 'translateY(0)';
                }, 50);
            }
        }, 200);
    }

    state.step = stepName;
}

function showDashboard(user) {
    playSound('success');

    // Animate transition to dashboard
    cards.auth.style.transition = 'all 0.5s ease';
    cards.auth.style.opacity = '0';
    cards.auth.style.transform = 'scale(0.9)';

    setTimeout(() => {
        cards.auth.style.display = 'none';
        cards.dashboard.style.display = 'block';
        cards.dashboard.style.opacity = '0';
        cards.dashboard.style.transform = 'scale(0.9)';

        document.getElementById('user-name').textContent = user.username;
        document.getElementById('user-email').textContent = user.email;

        const initial = user.username.charAt(0).toUpperCase();
        document.getElementById('user-avatar').textContent = initial;

        setTimeout(() => {
            cards.dashboard.style.opacity = '1';
            cards.dashboard.style.transform = 'scale(1)';
        }, 50);
    }, 300);
}

// Event Listeners with enhanced interactions

// Welcome Page - Go to Signup
document.getElementById('btn-goto-signup').addEventListener('click', () => {
    playSound('click');
    resetSequence('signup');
    setStep('signupEmail');
    setTimeout(() => {
        document.getElementById('signup-email').focus();
    }, 300);
});

// Welcome Page - Go to Login
document.getElementById('btn-goto-login').addEventListener('click', () => {
    playSound('click');
    resetSequence('login');
    setStep('loginEmail');
    setTimeout(() => {
        document.getElementById('login-email').focus();
    }, 300);
});

// Signup Email Check
document.getElementById('btn-signup-check').addEventListener('click', async () => {
    const email = document.getElementById('signup-email').value.trim();
    if (!email || !email.includes('@')) {
        return showMessage('Please enter a valid email', 'error');
    }

    state.email = email;
    showMessage('Checking...', 'info');

    try {
        const res = await fetch(`${API_URL}/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await res.json();

        if (data.exists) {
            showMessage('Account already exists. Please login instead.', 'error');
        } else {
            setStep('username');
            setTimeout(() => {
                document.getElementById('username').focus();
            }, 300);
            showMessage('');
        }
    } catch (err) {
        showMessage('Error connecting to server', 'error');
    }
});

// Login Email Check
document.getElementById('btn-login-check').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value.trim();
    if (!email || !email.includes('@')) {
        return showMessage('Please enter a valid email', 'error');
    }

    state.email = email;
    showMessage('Checking...', 'info');

    try {
        const res = await fetch(`${API_URL}/check`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        });
        const data = await res.json();

        if (data.exists) {
            setStep('colors');
            showMessage('');
        } else {
            showMessage('Account not found. Please signup first.', 'error');
        }
    } catch (err) {
        showMessage('Error connecting to server', 'error');
    }
});

// Signup (Submit Username + Color Sequence)
document.getElementById('btn-signup').addEventListener('click', async () => {
    const username = document.getElementById('username').value.trim();
    if (!username) return showMessage('Username is required', 'error');
    if (state.signupSequence.length !== 4) {
        return showMessage('Please select 4 colors for your sequence', 'error');
    }

    state.username = username;
    showMessage('Creating account...', 'info');

    try {
        const res = await fetch(`${API_URL}/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: state.email,
                username,
                colorSequence: state.signupSequence
            })
        });
        const data = await res.json();

        if (res.ok) {
            showDashboard(data.user);
        } else {
            showMessage(data.error || 'Signup failed', 'error');
        }
    } catch (err) {
        console.error(err);
        showMessage('Network error: ' + err.message, 'error');
    }
});

// Login with Color Sequence
document.getElementById('btn-login').addEventListener('click', async () => {
    if (state.loginSequence.length !== 4) {
        return showMessage('Please select 4 colors', 'error');
    }

    showMessage('Verifying...', 'info');

    try {
        const res = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: state.email,
                colorSequence: state.loginSequence
            })
        });

        const data = await res.json();

        if (res.ok) {
            showDashboard(data.user);
        } else {
            showMessage(data.error || 'Login failed', 'error');
            resetSequence('login');
        }
    } catch (err) {
        showMessage('Network error', 'error');
    }
});

// Reset Buttons
document.getElementById('reset-sequence').addEventListener('click', () => resetSequence('signup'));
document.getElementById('reset-login-sequence').addEventListener('click', () => resetSequence('login'));

// Back Buttons
document.getElementById('back-to-email').addEventListener('click', () => setStep('signupEmail'));
document.getElementById('back-to-email-login').addEventListener('click', () => setStep('loginEmail'));
document.getElementById('back-to-welcome-signup').addEventListener('click', () => {
    playSound('click');
    setStep('welcome');
});
document.getElementById('back-to-welcome-login').addEventListener('click', () => {
    playSound('click');
    setStep('welcome');
});

document.getElementById('btn-logout').addEventListener('click', () => {
    playSound('click');
    window.location.reload();
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        // Go back to welcome
        setStep('welcome');
    }
});

// Enter key support for inputs
document.getElementById('signup-email').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btn-signup-check').click();
    }
});

document.getElementById('login-email').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btn-login-check').click();
    }
});

document.getElementById('username').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('btn-signup').click();
    }
});

// Initialize on load with entrance animation
document.addEventListener('DOMContentLoaded', () => {
    initColorPalettes();

    // Add entrance animation to the card
    const card = document.querySelector('.card');
    card.style.opacity = '0';
    card.style.transform = 'scale(0.8) translateY(50px)';

    setTimeout(() => {
        card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        card.style.opacity = '1';
        card.style.transform = 'scale(1) translateY(0)';
    }, 100);
});
