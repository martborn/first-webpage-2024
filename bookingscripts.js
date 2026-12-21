import { firebaseConfig } from "./firebase-config.js";

// Initialize Firebase
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js';
import { getFirestore, collection, addDoc, getDocs, query, where, updateDoc, doc, arrayUnion, serverTimestamp } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js';

initializeApp(firebaseConfig);
const db = getFirestore();  // Initialize Firestore
const auth = getAuth();

// Monitor authentication state
onAuthStateChanged(auth, (user) => {
    if (user) {
        console.log('User is logged in:', user);
        // Store user info (UID, email, etc.)
        window.currentUser = {
            uid: user.uid,
            email: user.email,
        };
    } else {
        // User is not logged in, redirect to login page
        window.location.href = 'login_page.html';
    }
});

// Function to fetch current booked times
async function fetchBookedTimes(date, sport) {
    try {
        const bookingsSnapshot = await getDocs(
            query(collection(db, 'bookings'), where('date', '==', date), where('sport', '==', sport))
        );

        const bookedTimes = [];
        bookingsSnapshot.forEach(doc => {
            const data = doc.data();
            if (Array.isArray(data.selectedTimes)) {
                bookedTimes.push(...data.selectedTimes); // Collect all the times
            } else {
                console.warn('selectedTimes field is missing or not an array for booking:', data);
            }
        });

        return bookedTimes;
    } catch (error) {
        console.error('Error fetching booked times:', error);
        return [];
    }
}

// Function to handle updating the booking with selected times
async function updateBooking(date, sport, newTimesToAdd) {
    try {
        // Fetch the current booked times for the given date and sport
        const currentBookedTimes = await fetchBookedTimes(date, sport);

        // Ensure that we don't add duplicates by combining the arrays and using a Set
        const allBookedTimes = [...currentBookedTimes, ...newTimesToAdd];
        const uniqueBookedTimes = [...new Set(allBookedTimes)];

        // Now update the Firestore document with the new unique booked times
        await updateDoc(
            doc(db, 'bookings', `${date}_${sport}`),
            {
                selectedTimes: arrayUnion(...uniqueBookedTimes)  // Use arrayUnion to merge safely
            }
        );

        console.log('Booking updated successfully with selected times:', uniqueBookedTimes);
    } catch (error) {
        console.error('Error updating booking:', error);
    }
}

// Select all stadium buttons
const buttons = document.querySelectorAll('.stadium-button');

// Select the calendar container
const calendar = document.getElementById('calendar');

// Add event listeners for each stadium button
buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Deactivate all buttons
        buttons.forEach(btn => btn.classList.remove('active'));

        // Activate the clicked button
        button.classList.add('active');

        // Show the calendar container
        calendar.style.display = 'block';

        // Update the calendar header based on the selected sport
        const sportName = button.textContent.trim();
        calendar.querySelector('label').textContent = `Pick a date for ${sportName}:`;

        // Clear any previously selected date or time slots
        const dateInput = calendar.querySelector('input[type="date"]');
        dateInput.value = ''; // Clear the selected date
        const timeSlotsContainer = calendar.querySelector('.time-slots');
        timeSlotsContainer.innerHTML = ''; // Clear any previous time slots

        // Log the selected sport name for debugging
        console.log('Selected sport:', sportName);
    });
});

// Function to generate time slots based on the selected date and sport
async function generateTimeSlots() {
    const timeSlotsContainer = document.querySelector('#calendar .time-slots');
    const dateInput = document.querySelector('#court-date');
    const selectedDate = new Date(dateInput.value);
    const today = new Date();

    // Reset time for comparison (set hours to midnight)
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    // Clear previous time slots
    timeSlotsContainer.innerHTML = '';

    // Date validation: Check if the selected date is in the past
    if (selectedDate < today) {
        alert('You cannot select a date in the past.');
        dateInput.value = ''; // Reset the input
        return;
    }

    // Get the current time for comparison
    const currentTime = new Date();
    const selectedSport = document.querySelector('.stadium-button.active').textContent.trim();

    // Fetch booked times from Firebase for the selected date and sport
    const bookedTimes = await fetchBookedTimes(dateInput.value, selectedSport);

    // Generate time slots for the hours between 10 and 21
    for (let hour = 10; hour <= 21; hour++) {
        const timeSlotButton = document.createElement('button');
        timeSlotButton.classList.add('time-slot');
        timeSlotButton.textContent = `${hour}:00`;

        // Disable time slots that are already booked
        if (bookedTimes.includes(`${hour}:00`)) {
            timeSlotButton.disabled = true;
            timeSlotButton.classList.add('booked'); // Add a booked style to indicate it's unavailable
        }

        // Disable past time slots if the selected date is today
        if (selectedDate.toDateString() === today.toDateString() && hour <= currentTime.getHours()) {
            timeSlotButton.disabled = true;
            timeSlotButton.classList.add('disabled'); // Add a disabled style
        }

        // Add click event listener for time slots
        timeSlotButton.addEventListener('click', () => {
            // Toggle selection for this time slot
            timeSlotButton.classList.toggle('selected');

            // Get all selected time slots
            const selectedTimes = Array.from(document.querySelectorAll('.time-slot.selected')).map(
                button => button.textContent
            );

            // Show the confirm button if at least one time slot is selected
            const confirmButton = document.querySelector('#calendar .confirm-button');
            confirmButton.style.display = selectedTimes.length > 0 ? 'inline-block' : 'none';
        });

        timeSlotsContainer.appendChild(timeSlotButton);
    }

    // Show cancel button
    const cancelButton = document.querySelector('#calendar .cancel-button');
    cancelButton.style.display = 'inline-block';
}


// Add event listener to the date input
document.querySelector('#court-date').addEventListener('change', generateTimeSlots);

// Function to save booking details to Firebase
async function saveBookingDetails() {
    const selectedTimes = [];
    const selectedTimeSlots = document.querySelectorAll('.time-slot.selected'); // Get selected time slots

    // Log the number of selected time slots for debugging
    console.log('Number of selected time slots:', selectedTimeSlots.length);

    // Loop through each selected time slot and add the time to the array
    selectedTimeSlots.forEach(timeSlot => {
        selectedTimes.push(timeSlot.textContent.trim()); // Add the selected time to the array
    });

    // Check if the user has selected at least one time
    if (selectedTimes.length === 0) {
        alert('Please select at least one time.');
        return;
    }

    // Ensure no duplicate times
    const uniqueSelectedTimes = [...new Set(selectedTimes)];

    // Log unique selected times for debugging
    console.log('Unique selected times:', uniqueSelectedTimes);

    // Create the booking details object
    const bookingDetails = {
        sport: document.querySelector('.stadium-button.active').textContent.trim(),  // e.g., "Basketball"
        date: document.querySelector('#court-date').value,  // e.g., "2024-11-30"
        times: uniqueSelectedTimes,  // The array of selected times
    };

    // Log booking details before saving for debugging
    console.log('Booking details object:', bookingDetails);

    // Save the booking details object to Firebase Firestore
    try {
        const docRef = await addDoc(collection(db, 'bookings'), bookingDetails);
        console.log('Booking saved with ID:', docRef.id);  // Log the ID of the saved document
    } catch (e) {
        console.error('Error adding document:', e);
    }
}

document.querySelector('#confirm-button').addEventListener('click', () => {
    // Only store booking if there are selected times
    if (document.querySelectorAll('.time-slot.selected').length > 0) {
        // Get selected times
        const selectedTimes = Array.from(document.querySelectorAll('.time-slot.selected')).map(
            button => button.textContent.trim()
        );

        // Create the booking details object
        const bookingDetails = {
            sport: document.querySelector('.stadium-button.active').textContent.trim(),  // e.g., "Basketball"
            date: document.querySelector('#court-date').value,  // e.g., "2024-11-30"
            times: selectedTimes,  // The array of selected times
        };

        // Save the booking details object to localStorage
        localStorage.setItem('bookingDetails', JSON.stringify(bookingDetails));

        // Redirect to confirm booking page
        window.location.href = 'confirmbooking.html';
    } else {
        alert('Please select a time slot first.');
    }
});


// Cancel button action
document.querySelector('#cancel-button').addEventListener('click', () => {
    document.getElementById('calendar').style.display = 'none'; // Hide the calendar container
});
