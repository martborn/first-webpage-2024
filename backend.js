import { initializeApp } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js";
import { getDatabase, ref, set } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-database.js";
import { get, update } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-database.js";

import { firebaseConfig } from "./firebase-config.js";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
auth.languageCode = "en"
const database = getDatabase(app);
const provider = new GoogleAuthProvider();


//LISTEN FOR AUTH STATUS CHANGES
document.addEventListener("DOMContentLoaded", () =>{
    const homeLink = document.getElementById("homeLink")
    const homeLink2 = document.getElementById("homelink2")

        auth.onAuthStateChanged(user => {
        if (user){
            if (homeLink) homeLink.href = "User-HP.html"
            if (homeLink2) homeLink2.href = "User-HP.html"
        } else {
            if (homeLink) homeLink.href = "HomePage.html"
            if (homeLink2) homeLink2.href = "HomePage.html"
        }
    });
});


// REGISTER PAGE.
function register (){
  var email = document.getElementById("email").value;
  var password = document.getElementById("password").value;
  var confirm_password = document.getElementById("confirm-password").value;

  if (validate_email(email) === false || confirm(password, confirm_password) === false){
    alert("Email or Password not correct!");
    return
  }
  if (validate_field(email) === false || validate_field(password) === false || validate_field(confirm_password) === false){
    alert("All fields must be filled!");
  }

  createUserWithEmailAndPassword(auth, email, password)
  .then((userCredential) => {
    const user = userCredential.user;

    const databaseRef = ref(database, "users/" + user.uid);

    // info for account
    const userData = {
      email: email,
      fullName: "",
      birthDate: "",
      postalCode: "",
      country: "",
      city: "",
      address: "",
      phoneNumber: ""
    };

    set(databaseRef, userData)
      .then(() => {
        alert("User created!");
        window.location.href = "User-HP.html";
      })
      .catch((error) => {
        console.error("Database error:", error);
      });
  })
  .catch((error) => {
    console.error("Error creating user:", error);
    alert("Error creating user: " + error.message);
  });
}

function validate_email(email) {
  var expression = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return expression.test(email);
}

function confirm(password, confirm_password) {
  return password === confirm_password
}

function validate_field(field) {
  return field != null && field.trim() !== "";
}

window.register = register;


//LOGIN PAGE
function login(event) {
  event.preventDefault();
  var email = document.getElementById("email").value;
  var password = document.getElementById("password").value;

  signInWithEmailAndPassword(auth, email, password)
    .then((userCredential) => {
      const user = userCredential.user;
      const databaseRef = ref(database, "users/" + user.uid);
      get(databaseRef)
        .then((snapshot) => {
          if (snapshot.exists()) {
            const userData = snapshot.val();
            const updatedUserData = {
              email: userData.email || "",
              fullName: userData.fullName || "",
              birthDate: userData.birthDate || "",
              city: userData.city || "",
              country: userData.country || "",
              address: userData.address || "",
              phoneNumber: userData.phoneNumber || "",
              postalCode: userData.postalCode || ""
            };

            // set() IT IS unacceptable, must be update(). Update do not delete all users data!!!!!!!!!!!
            update(databaseRef, updatedUserData)
              .then(() => {
                alert("Logged in!");
                window.location.href = "User-HP.html";
              })
              .catch((error) => {
                alert("Error updating user data: " + error.message);
              });
          } else {
            alert("Error: No user data found in the database.");
          }
        })
        .catch((error) => {
          alert("Error fetching user data: " + error.message);
        });
    })
    .catch((error) => {
      alert("Error logging in: " + error.message);
    });
}
window.login = login;

// LOGIN WITH GOOGLE
document.addEventListener("DOMContentLoaded", () => {
    const googleLogin = document.getElementById("google-login");
    if (googleLogin) {
        googleLogin.addEventListener("click", (event) => {
            event.preventDefault();

            signInWithPopup(auth, provider)
                .then((result) => {
                    const user = result.user;

                    const databaseRef = ref(database, "users/" + user.uid);

                    const userData = {
                        email: user.email,
                        fullName: user.displayName || "",
                        birthDate: "",
                        postalCode: "",
                        country: "",
                        city: "",
                        address: "",
                        phoneNumber: user.phoneNumber || ""
                    };

                    set(databaseRef, userData)
                        .then(() => {
                            alert("Logged in with Google!");
                            window.location.href = "User-HP.html";
                        })
                        .catch((error) => {
                            console.error("Database error:", error);
                        });
                })
                .catch((error) => {
                    alert("Error logging in with Google: " + error.message);
                });
        });
    }
});


//LOGOUT
document.addEventListener("DOMContentLoaded", () => {
    const logout = document.querySelector("#logout");

    if (logout) {
        logout.addEventListener("click", (e) => {
            e.preventDefault();

            // Perform logout operation
            signOut(auth)
                .then(() => {
                    alert("Successfully logged out");

                    sessionStorage.clear();
                    localStorage.clear();

                    // Replace the current page in history so the user cannot go back
                    window.history.replaceState(null, null, window.location.href);  // Replace current URL

                    // WAIT BEFORE REDIRECTING / MAYBE UNNECESSARY
                    setTimeout(() => {
                        console.log("Redirecting....");
                        window.location.href = "HomePage.html";
                    }, 500);
                })
                .catch((error) => {
                    alert("Error signing out: " + error.message);
                });
        });
    }
});


//PREVENT AUTO LOGIN
setPersistence(auth, browserSessionPersistence)
.then(() => {

})
.catch((error) => {
    console.error("Error setting persistence:", error)
});

