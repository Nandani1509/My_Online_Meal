// ===============================
// Cart System
// ===============================
let cart = JSON.parse(localStorage.getItem("cart")) || [];
let currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;

// Update cart count in navbar
function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if (cartCount) {
    const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
    cartCount.textContent = count;
  }
}

// Add to cart
document.querySelectorAll(".add-to-cart").forEach(btn => {
  btn.addEventListener("click", (e) => {
    if (!currentUser) {
      alert("Please login first to add items to your cart.");
      window.location.href = "login.html";
      return;
    }

    const card = e.target.closest(".menu-card");
    const itemName = card.dataset.name;
    const itemPrice = parseInt(card.dataset.price);

    // Check if already in cart
    let existing = cart.find(i => i.name === itemName);
    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ name: itemName, price: itemPrice, quantity: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
    alert(`${itemName} added to cart!`);
  });
});

// ===============================
// Cart Page
// ===============================
const cartItemsDiv = document.getElementById("cart-items");
if (cartItemsDiv) {
  if (!currentUser) {
    alert("Please login to view your cart.");
    window.location.href = "login.html";
  } else if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItemsDiv.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <p>${item.name} - ₹${item.price} x ${item.quantity}</p>
        <button onclick="removeItem(${index})">Remove</button>
      </div>
    `).join("");
  }

  // Update total
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalElement = document.getElementById("cart-total");
  if (totalElement) totalElement.textContent = `Total: ₹${total}`;

  // Checkout button
  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
      if (cart.length === 0) {
        alert("Your cart is empty!");
      } else {
        window.location.href = "checkout.html";
      }
    });
  }
}

// Remove item
function removeItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  location.reload();
}

// ===============================
// Checkout Page Script
// ===============================
if (window.location.pathname.includes("checkout.html")) {
  if (!currentUser) {
    alert("Please login to proceed with checkout.");
    window.location.href = "login.html";
  }

  const summaryItems = document.getElementById("summary-items");
  const summaryPrice = document.getElementById("summary-price");

  let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  let totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (summaryItems && summaryPrice) {
    summaryItems.textContent = totalItems;
    summaryPrice.textContent = totalPrice;
  }

  const checkoutForm = document.querySelector(".checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      // Save order details for order.html
      localStorage.setItem("lastOrder", JSON.stringify({ items: cart, total: totalPrice }));
      localStorage.removeItem("cart");
      window.location.href = "order.html";
    });
  }
}

// ===============================
// Order Confirmation Page
// ===============================
if (window.location.pathname.includes("order.html")) {
  if (!currentUser) {
    alert("Please login to view your order details.");
    window.location.href = "login.html";
  }

  const orderDetails = JSON.parse(localStorage.getItem("lastOrder")) || { items: [], total: 0 };
  const orderDiv = document.getElementById("order-details");

  if (orderDiv && orderDetails.items.length > 0) {
    orderDiv.innerHTML = `
      <h2>Thank you for your order!</h2>
      <p><strong>Items:</strong></p>
      <ul>
        ${orderDetails.items.map(i => `<li>${i.name} x ${i.quantity} - ₹${i.price * i.quantity}</li>`).join("")}
      </ul>
      <p><strong>Total:</strong> ₹${orderDetails.total}</p>
    `;
  } else if (orderDiv) {
    orderDiv.innerHTML = "<p>No recent order found.</p>";
  }
}

// ===============================
// User Authentication
// ===============================

// Signup
if (window.location.pathname.includes("signup.html")) {
  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("signup-name").value;
      const email = document.getElementById("signup-email").value;
      const password = document.getElementById("signup-password").value;

      let users = JSON.parse(localStorage.getItem("users")) || [];
      if (users.find(u => u.email === email)) {
        alert("User already exists!");
        return;
      }

      let newUser = { name, email, password };
      users.push(newUser);
      localStorage.setItem("users", JSON.stringify(users));

      // Auto login after signup
      localStorage.setItem("currentUser", JSON.stringify(newUser));
      alert(`Welcome, ${name}! Your account has been created.`);
      window.location.href = "index.html";
    });
  }
}

// Login
if (window.location.pathname.includes("login.html")) {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value;
      const password = document.getElementById("login-password").value;

      let users = JSON.parse(localStorage.getItem("users")) || [];
      let user = users.find(u => u.email === email && u.password === password);

      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user));
        alert(`Welcome back, ${user.name}!`);
        window.location.href = "index.html";
      } else {
        alert("Invalid credentials!");
      }
    });
  }
}

// Logout
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Update Navbar (Login/Logout Links)
function updateNavbar() {
  const loginLink = document.getElementById("login-link");
  const signupLink = document.getElementById("signup-link");

  if (currentUser && loginLink && signupLink) {
    loginLink.textContent = `Hello, ${currentUser.name}`;
    loginLink.href = "#";
    signupLink.textContent = "Logout";
    signupLink.href = "#";
    signupLink.onclick = logout;
  }
}

updateNavbar();
updateCartCount();
