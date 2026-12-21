import { firebaseConfig } from "./firebase-config.js";

// Initialize Firebase
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js';

// Initialize Firebase app
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth();

// Monitor authentication state
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is logged in, you can access their info
        console.log('User is logged in:', user);

        // Store user info (UID, email, etc.)
        window.currentUser = {
            uid: user.uid,      // User ID
            email: user.email,  // User email
            displayName: user.displayName,  // If you have display name set
            photoURL: user.photoURL   // If you have a profile photo
        };

        // Optionally, you can display the user's email on the page or perform other actions
        const userInfoElement = document.getElementById('user-info');
        if (userInfoElement) {
            userInfoElement.textContent = `Logged in as: ${user.email}`;
        }

    } else {
        // User is not logged in, redirect to login page
        console.log('No user is logged in');
        window.location.href = 'login_page.html'; // Redirect to login page if not logged in
    }
});

// Get booking details from localStorage on page load
document.addEventListener('DOMContentLoaded', () => {
    const bookingData = JSON.parse(localStorage.getItem('bookingDetails'));
    console.log('Booking data from localStorage on load:', bookingData);

    if (bookingData && bookingData.sport && bookingData.date) {
        // Get the booking container to append new content
        const bookingDetailsContainer = document.querySelector('#booking-details');

        // Create a new div to hold the booking details
        const bookingDiv = document.createElement('div');
        bookingDiv.classList.add('booking-item'); // Optional, you can add a class for styling

        // Create and append sport element
        const sportElement = document.createElement('h3');
        sportElement.textContent = `Court: ${bookingData.sport}`;
        bookingDiv.appendChild(sportElement);

        // Create and append date element
        const dateElement = document.createElement('h3');
        dateElement.textContent = `Date: ${bookingData.date}`;
        bookingDiv.appendChild(dateElement);

        // Create and append time element
        const timeElement = document.createElement('h3');
        timeElement.textContent = `Time: ${bookingData.times ? bookingData.times.join(', ') : 'No time selected'}`;
        bookingDiv.appendChild(timeElement);

        // Append the bookingDiv to the container
        bookingDetailsContainer.appendChild(bookingDiv);

        console.log('Displayed booking details:', {
            sport: bookingData.sport,
            date: bookingData.date,
            times: bookingData.times
        });
    } else {
        console.log('No valid booking data found in localStorage.');
    }
});


// Handle the Pay button click
document.getElementById('pay-button').addEventListener('click', async () => {
    event.preventDefault(); // Prevent the default form submission behavior

    // Get the booking data from localStorage again to ensure it's up-to-date
    const rawBookingData = localStorage.getItem('bookingDetails');
    console.log('Raw booking data from localStorage at Pay button click:', rawBookingData); // log raw data

    const booking = JSON.parse(rawBookingData);
    console.log('Booking details retrieved from localStorage:', booking); // log parsed data

    if (!booking || !booking.date || !booking.sport) {
        console.error("Error: Missing or incomplete booking details");
        alert('Error: Missing booking details');
        return; // Stop the function if no valid booking details
    }

    // Get form values
    const firstName = document.getElementById('user-name').value;
    const lastName = document.getElementById('user-lastname').value;
    const email = document.getElementById('user-email').value;
    const address = document.getElementById('user-address').value;
    const city = document.getElementById('user-city').value;
    const card = document.getElementById('user-card').value;
    const mmdd = document.getElementById('user-mmdd').value;
    const cvv = document.getElementById('user-cvv').value;
    const rentEquipment = document.getElementById('rent-equipment-checkbox').checked; // Get checkbox state

    console.log('Form values:', {
        firstName,
        lastName,
        email,
        address,
        city,
        card,
        mmdd,
        cvv
    });

    // Regex patterns for validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email validation
    const cardRegex = /^\d{4}-\d{4}-\d{4}-\d{4}$/; // 16-digit credit card number
    const mmddRegex = /^\d{2}\/\d{2}$/; // MM/DD format
    const cvvRegex = /^\d{3,4}$/; // 3-digit CVV code

    // Validate form inputs
    if (!firstName || !lastName || !email || !address || !city || !card || !mmdd || !cvv) {
        alert('Please fill in all fields.');
        return;
    }

    console.log('Validating email');
    if (!emailRegex.test(email)) {
        console.log('Invalid email');
        alert('Please enter a valid email address.');
        return;
    }

    console.log('Validating card number');
    if (!cardRegex.test(card)) {
        console.log('Invalid card number');
        alert('Please enter a valid 16-digit credit card number.');
        return;
    }

    console.log('Validating expiration date');
    if (!mmddRegex.test(mmdd)) {
        console.log('Invalid expiration date');
        alert('Please enter a valid expiration date in MM/YY format.');
        return;
    }

    console.log('Validating CVV');
    if (!cvvRegex.test(cvv)) {
        console.log('Invalid CVV');
        alert('Please enter a valid 3-digit CVV code.');
        return;
    }

    // Prepare booking details to be sent to Firebase
    const bookingDetails = {
        firstName,
        lastName,
        email,
        address,
        city,
        card,
        mmdd,
        cvv,
        rentEquipment,
        sport: booking.sport,
        date: booking.date,
        selectedTimes: booking.times || [], // Use times stored in localStorage
        timestamp: serverTimestamp() // Save the time of booking
    };

    console.log('Booking details to send to Firebase:', bookingDetails);

    try {
        // Save booking details to Firebase
        const bookingRef = collection(db, 'bookings');
        await addDoc(bookingRef, bookingDetails);

        alert('Booking confirmed! Your details have been saved.');
        window.location.href = 'User-HP.html'; // Redirect to homepage

    } catch (error) {
        console.error("Error adding document: ", error);
        alert('An error occurred. Please try again.');
    }
});
