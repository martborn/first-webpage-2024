import { initializeApp } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js";

import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

document.getElementById("feedback-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const comment = document.getElementById("comment").value.trim();

  console.log("Form data:", { name, email, comment });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!name || !email || !comment) {
    alert("All fields are required!");
    return;
  }
  if (!emailRegex.test(email)) {
    alert("Please provide a valid email address!");
    return;
  }

  try {
    console.log("Sending feedback...");
    await addDoc(collection(db, "feedbacks"), {
      name: name,
      email: email,
      comment: comment,
      timestamp: new Date(),
    });
    console.log("Feedback submitted successfully!");
    alert("Feedback submitted successfully!");

    setTimeout(() => {
      document.getElementById("feedback-form").reset();
      auth.onAuthStateChanged(user => {
        if (user){
          window.location.href = "User-HP.html"
        } else {
          window.location.href = "HomePage.html"
        }
      })
      //window.location.href = "HomePage.html";
    }, 2000);

  } catch (error) {
    console.error("Error adding document to Firestore:", error);
    console.error("Error details:", error.message);
    console.error("Error code:", error.code);
    alert("Error submitting feedback. Please try again.");
  }
});

document.addEventListener("DOMContentLoaded", () =>{
    const homeLink = document.getElementById("homeLink")
    const homeLink2 = document.getElementById("homelink2")

        auth.onAuthStateChanged(user => {
        if (user){
            console.log("user logged in: ", user);
            if (homeLink) homeLink.href = "User-HP.html"
            if (homeLink2) homeLink2.href = "User-HP.html"
        } else {
            console.log("user logged out");
            if (homeLink) homeLink.href = "HomePage.html"
            if (homeLink2) homeLink2.href = "HomePage.html"
        }
    });
});
