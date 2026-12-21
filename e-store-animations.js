import { initializeApp } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js";
import { getDatabase, ref, push } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-database.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/9.0.0/firebase-auth.js";

import { firebaseConfig } from "./firebase-config.js";

//Initialize Firebase
const app = initializeApp(firebaseConfig)
const database = getDatabase(app);
const auth = getAuth(app);

let cart = [];

// Lisab asjad ostukorvi
function addToCart(product, price) {
  cart.push({ product, price });
  alert(`${product} added to cart.`);
}
window.addToCart = addToCart;

// Saveb tellimuse firebase
function saveOrderToFirebase(order) {
  const userEmail = auth.currentUser ? auth.currentUser.email : null;

  if (!userEmail) {
    alert("User not logged in!");
    return;
  }

  // Clean email for Firebase (replace '.' with '_')
  const userEmailKey = userEmail.replace('.', '_');
  const orderRef = ref(database, `orders/${userEmailKey}`);

  push(orderRef, order)
      .then(() => {
        alert("Thank you for your purchase!" + "\n" + "The bill has been sent to your email." + "\n" + "Your order will be sent to you after receiving payment.");
      })
      .catch((error) => {
        console.error("Error adding order: ", error);
      });
}

// Näitab ostukorvi sisu
function displayCart() {
  const modal = document.getElementById("cartModal");
  const cartItemsContainer = document.getElementById("cartItems");
  const totalPriceContainer = document.getElementById("totalPrice");

  // Tühjendab ostukorvi
  cartItemsContainer.innerHTML = '';

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    totalPriceContainer.textContent = '';
  } else {
    let total = 0;

    // Lisab asju ostukorvi (+arvutused)
    cart.forEach((item, index) => {
      total += item.price;
      const itemRow = document.createElement("div");
      itemRow.innerHTML = `
        ${item.product} - ${item.price.toFixed(2)}€ 
        <button class="remove-item" onclick="removeFromCart(${index})">Remove</button>
      `;
      cartItemsContainer.appendChild(itemRow);
    });

    // Summa
    totalPriceContainer.textContent = `Total: ${total.toFixed(2)}€`;
  }

  // Popup
  modal.style.display = "block";
}

// Võimaldab kasutajal kustutada asju ostukorvist
function removeFromCart(index) {
  cart.splice(index, 1);
  displayCart();
}
window.removeFromCart = removeFromCart;

// Ostukorvi avamine/sulgemine
document.getElementById("cartButton").addEventListener("click", displayCart);

document.getElementById("closeModal").addEventListener("click", () => {
  document.getElementById("cartModal").style.display = "none";
});

window.onclick = function (event) {
  const modal = document.getElementById("cartModal");
  if (event.target === modal) {
    modal.style.display = "none";
  }
};

// Sooritab tellimuse (kui asjad olemas)
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (cart.length === 0){
    alert("Your cart was empty, try again!")
  }
  else {
    // Teeb asjadest tellimuse
    const order = {
      items: cart,
      total: cart.reduce((sum, item) => sum + item.price, 0),
      timestamp: new Date().toISOString(),
    };

    saveOrderToFirebase(order);

    cart = []; // Tühjendab ostukorvi
    document.getElementById("cartModal").style.display = "none";
  }
});

