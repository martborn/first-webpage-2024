import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.3.0/firebase-app.js';
import { getAuth, sendPasswordResetEmail } from 'https://www.gstatic.com/firebasejs/10.3.0/firebase-auth.js';

import { firebaseConfig } from "./firebase-config.js";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const form = document.getElementById('forgotPasswordForm');

form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value;

    sendPasswordResetEmail(auth, email)
        .then(() => {
            // Display success message as a pop-up
            alert('Password reset email sent! Check your inbox.');
        })
        .catch((error) => {
            // Display error message as a pop-up
            console.error(error);
            alert('Error: ' + error.message);
        });
});
