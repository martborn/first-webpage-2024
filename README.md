# Rent.Sport

Rent.Sport is a website for an indoor sports hall where users can book courts for tennis, badminton and basketball
and buy or rent sports equipment from an online store.

This was our very first team project, built at the beginning of our studies for the course ITI0105 at TalTech (2024).
The same team later built the multiplayer game [Killing the Princess Saving the Dragons](https://github.com/martborn/game-project).

## Features

- **Home page** with an overview of the sports hall and the e-store
- **Court booking** – choose a sport, court, date and time; already booked time slots are loaded from the database
- **Booking confirmation** page with a summary of the reservation
- **E-store** with tennis, badminton and basketball equipment and a shopping cart
- **User accounts** – registration and login with email/password or a Google account, password reset via email
- **Account page** where users can update their personal details and password
- **Feedback form**
- **Rules & Policy** page
- **Admin page** (UI prototype)

## Technologies

- HTML, CSS, vanilla JavaScript (ES modules)
- Firebase Authentication (email/password and Google sign-in)
- Firebase Realtime Database and Cloud Firestore

## Running locally

1. **Firebase:** copy `firebase-config.example.js` to `firebase-config.js` and fill in the web app configuration of your
   own Firebase project. Enable Email/Password and Google sign-in in Authentication, and create a Realtime Database and
   a Firestore database.
2. **Images:** the images used on the site are **not included** in this repository, because some of them come from
   third-party sources whose licenses do not allow redistribution. Place your own images into the `images/` and
   `pictures_for_main_page/` folders (both folders are git-ignored).
3. **Serve the site** over HTTP (ES modules do not work when opened via `file://`), for example:
   ```
   python -m http.server 8000
   ```
   and open http://localhost:8000/HomePage.html

## Authors

- Mart Born
- Märt Kurvet
- Pjotr Gortšakov
