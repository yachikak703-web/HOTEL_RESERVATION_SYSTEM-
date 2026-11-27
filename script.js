let currentUser = "";
let bookings = JSON.parse(localStorage.getItem("hotelBookings")) || [];

// 1. Handle Email Login (Customer & Admin)
document.getElementById("authForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    let role = document.getElementById("roleSelect").value;
    let email = document.getElementById("emailInput").value.trim();
    let pass = document.getElementById("passInput").value.trim();

    if (role === "admin") {
        if (email === "admin@hotel.com" && pass === "admin123") {
            currentUser = email;
            showDashboard("admin");
        } else {
            alert("Wrong Admin Email or Password!");
        }
    } else {
        currentUser = email;
        showDashboard("customer");
    }
});

// 2. Switch Visible Screen
function showDashboard(role) {
    document.getElementById("authSection").style.display = "none";
    document.getElementById("logoutBtn").style.display = "inline-block";
    document.getElementById("userDisplay").innerText = currentUser;

    if (role === "admin") {
        document.getElementById("adminSection").style.display = "block";
        renderAdminTable();
    } else {
        document.getElementById("customerSection").style.display = "block";
        renderCustomerTable();
    }
}

// 3. Customer Room Booking with Dates
document.getElementById("bookingForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let checkIn = document.getElementById("checkIn").value;
    let checkOut = document.getElementById("checkOut").value;

    if (checkOut <= checkIn) {
        alert("Check-out date must be after Check-in date!");
        return;
    }

    let newBooking = {
        id: Date.now(),
        email: currentUser,
        name: document.getElementById("guestName").value,
        room: document.getElementById("roomType").value,
        checkIn: checkIn,
        checkOut: checkOut,
        status: "Pending"
    };

    bookings.push(newBooking);
    saveData();
    renderCustomerTable();
    document.getElementById("bookingForm").reset();
    alert("Room booked! Status is Pending for Admin approval.");
});

// 4. Show Bookings to Customer
function renderCustomerTable() {
    let tbody = document.getElementById("customerTable");
    tbody.innerHTML = "";

    let myBookings = bookings.filter(b => b.email === currentUser);

    myBookings.forEach(b => {
        let statusClass = "status-" + b.status.toLowerCase();
        tbody.innerHTML += `
            <tr>
                <td>${b.room}</td>
                <td>${b.checkIn}</td>
                <td>${b.checkOut}</td>
                <td class="${statusClass}">${b.status}</td>
            </tr>
        `;
    });
}

// 5. Show All Bookings to Admin
function renderAdminTable() {
    let tbody = document.getElementById("adminTable");
    tbody.innerHTML = "";

    bookings.forEach(b => {
        let statusClass = "status-" + b.status.toLowerCase();
        tbody.innerHTML += `
            <tr>
                <td>${b.email}</td>
                <td>${b.name}</td>
                <td>${b.room}</td>
                <td>${b.checkIn} to ${b.checkOut}</td>
                <td class="${statusClass}">${b.status}</td>
                <td>
                    <button class="action-btn accept-btn" onclick="updateStatus(${b.id}, 'Accepted')">Accept</button>
                    <button class="action-btn cancel-btn" onclick="updateStatus(${b.id}, 'Cancelled')">Cancel</button>
                    <button class="action-btn delete-btn" onclick="deleteBooking(${b.id})">Delete</button>
                </td>
            </tr>
        `;
    });
}

// 6. Admin Update Status (Accepted / Cancelled)
function updateStatus(id, newStatus) {
    bookings = bookings.map(b => {
        if (b.id === id) {
            b.status = newStatus;
        }
        return b;
    });
    saveData();
    renderAdminTable();
}

// 7. Admin Delete Single Booking
function deleteBooking(id) {
    if (confirm("Delete this booking permanently?")) {
        bookings = bookings.filter(b => b.id !== id);
        saveData();
        renderAdminTable();
    }
}

// 8. Admin Clear All Bookings
function clearAllBookings() {
    if (confirm("Are you sure you want to delete ALL bookings?")) {
        bookings = [];
        localStorage.removeItem("hotelBookings");
        renderAdminTable();
    }
}

// 9. Save to LocalStorage & Logout
function saveData() {
    localStorage.setItem("hotelBookings", JSON.stringify(bookings));
}

function logout() {
    location.reload();
}