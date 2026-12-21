import { initializeApp } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js";
import { getAuth, onAuthStateChanged, updatePassword, signOut, updateEmail  } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js";
import { getDatabase, ref, set, get, update, remove } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-database.js";

import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const database = getDatabase(app);

window.updateAccount = updateAccount;
window.deleteAccount = deleteAccount;

function updateAccount() {
    const user = auth.currentUser;

    if (user) {
        const userRef = ref(database, 'users/' + user.uid);
        const newPassword = document.getElementById('newPassword').value;
        const confirmNewPassword = document.getElementById('confirmNewPassword').value;

        let updatedData = {
            email: document.getElementById('email').value,
            phoneNumber: document.getElementById('phoneNumber').value,
            fullName: document.getElementById('fullName').value,
            birthDate: document.getElementById('birthDate').value,
            postalCode: document.getElementById('postalCode').value,
            country: document.getElementById('country').value,
            city: document.getElementById('city').value,
            address: document.getElementById('address').value
        };

        let hasError = false;

        // Regular expressions for validation
        const phoneRegex = /^\+\d{3} \d{7,}$/; // +XXX(3) XXXXXXX(7)
        const fullNameRegex = /^[a-zA-Z]+(-[a-zA-Z]+)? [a-zA-Z]+$/; // Two words for fullname or it can be for example Hans-Oliver.
        const birthDateRegex = /^\d{2}\.\d{2}\.\d{4}$/; // 10.10.2005
        const alphaOnlyRegex = /^[a-zA-Z]+$/; // Only letters

        // Validate and sanitize input fields
        if (updatedData.phoneNumber && !phoneRegex.test(updatedData.phoneNumber)) {
            alert('Invalid phone number format. Use +325 5234623.');
            delete updatedData.phoneNumber;
            hasError = true;
        }

        if (updatedData.fullName && !fullNameRegex.test(updatedData.fullName)) {
            alert('Invalid full name format. Enter two words, only letters, and at most one hyphen in the first name.');
            delete updatedData.fullName;
            hasError = true;
        }

        if (updatedData.birthDate && !birthDateRegex.test(updatedData.birthDate)) {
            alert('Invalid birth date format. Use DD.MM.YYYY.');
            delete updatedData.birthDate;
            hasError = true;
        }

        const capitalize = str => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

        if (updatedData.country) {
            if (alphaOnlyRegex.test(updatedData.country)) {
                updatedData.country = capitalize(updatedData.country);
            } else {
                alert('Country name must contain only letters.');
                delete updatedData.country;
                hasError = true;
            }
        }

        if (updatedData.city) {
            if (alphaOnlyRegex.test(updatedData.city)) {
                updatedData.city = capitalize(updatedData.city);
            } else {
                alert('City name must contain only letters.');
                delete updatedData.city;
                hasError = true;
            }
        }

        const newEmail = updatedData.email;

        // Check if user logged in with Google
        const isGoogleUser = user.providerData.some(provider => provider.providerId === 'google.com');

        // Update password
        if (newPassword && newPassword === confirmNewPassword) {
            updatePassword(user, newPassword)
                .then(() => alert('Password updated successfully!'))
                .catch(error => {
                    alert('Error updating password: ' + error.message);
                    hasError = true;
                });
        } else if (newPassword || confirmNewPassword) {
            alert('Passwords do not match.');
            hasError = true;
        }

        // new email not an old email
        if (newEmail && newEmail !== user.email) {
            if (isGoogleUser) {
                alert("You cannot update your email if you logged in with Google.");
                hasError = true;
            } else {
                alert('Changing the email address is not allowed according to our website policy.');
                hasError = true;
            }
        } else {
            delete updatedData.email;
            update(userRef, updatedData)
                .then(() => {
                    if (!hasError) alert('Account updated successfully!');
                })
                .catch(error => {
                    alert('Error updating account in database: ' + error.message);
                    hasError = true;
                });
        }
    } else {
        alert("User not logged in.");
    }
}

// Delete user account
function deleteAccount() {
    const user = auth.currentUser;
    if (user) {
        const userRef = ref(database, 'users/' + user.uid);
        remove(userRef)
            .then(() => user.delete())
            .then(() => {
                alert('Account deleted successfully!');
                window.location.href = 'HomePage.html';
            })
            .catch(error => alert('Error deleting account: ' + error.message));
    } else {
        alert("User not logged in.");
    }
}

// Load user data on page load
loadUserData();

function loadUserData() {
    onAuthStateChanged(auth, user => {
        if (user) {
            const userRef = ref(database, 'users/' + user.uid);
            get(userRef).then(snapshot => {
                const data = snapshot.val();
                if (data) {
                    // Populate input fields
                    document.getElementById('email').value = data.email || '';
                    document.getElementById('phoneNumber').value = data.phoneNumber || '';
                    document.getElementById('fullName').value = data.fullName || '';
                    document.getElementById('birthDate').value = data.birthDate || '';
                    document.getElementById('postalCode').value = data.postalCode || '';
                    document.getElementById('country').value = data.country || '';
                    document.getElementById('city').value = data.city || '';
                    document.getElementById('address').value = data.address || '';
                    if (data.fullName) {
                        const initials = data.fullName
                            .split(' ')
                            .map(word => word.charAt(0).toUpperCase())
                            .join('');
                        document.querySelector('.orange-circle h1').textContent = initials;
                    }
                }
                console.log('User data:', data);
            }).catch(error => {
                console.error('Error loading user data:', error);
            });
        } else {
            alert("Not logged in");
        }
    });
}