<h1>Hello!<h1>
  // CRM Customer Management System

let customers = JSON.parse(
    localStorage.getItem("crmCustomers") || "[]"
);

// Save customers
function saveCustomers() {
    localStorage.setItem(
        "crmCustomers",
        JSON.stringify(customers)
    );
}

// Safely display user-entered text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Update dashboard statistics
function updateDashboard() {

    document.getElementById("totalCustomers").textContent =
        customers.length;

    document.getElementById("activeCustomers").textContent =
        customers.filter(c => c.status === "Active").length;

    document.getElementById("leadCustomers").textContent =
        customers.filter(c => c.status === "Lead").length;

    document.getElementById("inactiveCustomers").textContent =
        customers.filter(c => c.status === "Inactive").length;
}

// Display customer records
function displayCustomers() {

    const table = document.getElementById("customerTable");

    const search = document.getElementById("search")
        .value.toLowerCase().trim();

    const filter = document.getElementById("filterStatus").value;

    const filtered = customers.filter(customer => {

        const matchesSearch =
            customer.name.toLowerCase().includes(search) ||
            customer.email.toLowerCase().includes(search) ||
            customer.company.toLowerCase().includes(search);

        const matchesStatus =
            filter === "All" || customer.status === filter;

        return matchesSearch && matchesStatus;
    });

    table.innerHTML = "";

    document.getElementById("emptyMessage").style.display =
        filtered.length === 0 ? "block" : "none";

    filtered.forEach(customer => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(customer.name)}</td>
            <td>${escapeHTML(customer.email)}</td>
            <td>${escapeHTML(customer.phone)}</td>
            <td>${escapeHTML(customer.company)}</td>
            <td>
                <span class="status ${customer.status}">
                    ${customer.status}
                </span>
            </td>
            <td>
                <button class="edit"
                    onclick="editCustomer(${customer.id})">
                    Edit
                </button>

                <button class="delete"
                    onclick="deleteCustomer(${customer.id})">
                    Delete
                </button>
            </td>
        `;

        table.appendChild(row);
    });

    updateDashboard();
}

// Add or update customer
document.getElementById("customerFormElement")
    .addEventListener("submit", function(event) {

    event.preventDefault();

    const id = document.getElementById("editId").value;

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const company = document.getElementById("company").value.trim();
    const status = document.getElementById("status").value;

    if (!name || !email || !phone) {
        alert("Please fill all required fields!");
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        alert("Please enter a valid email address!");
        return;
    }

    if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
        alert("Please enter a valid phone number!");
        return;
    }

    const customerData = {
        name,
        email,
        phone,
        company,
        status
    };

    if (id) {

        const index = customers.findIndex(
            customer => customer.id === Number(id)
        );

        if (index !== -1) {
            customers[index] = {
                id: Number(id),
                ...customerData
            };
        }

        alert("Customer updated successfully!");

    } else {

        customers.push({
            id: Date.now(),
            ...customerData
        });

        alert("Customer added successfully!");
    }

    saveCustomers();

    this.reset();
    resetForm();

    displayCustomers();
});

// Edit customer
function editCustomer(id) {

    const customer = customers.find(
        c => c.id === id
    );

    if (!customer) return;

    document.getElementById("editId").value = customer.id;
    document.getElementById("name").value = customer.name;
    document.getElementById("email").value = customer.email;
    document.getElementById("phone").value = customer.phone;
    document.getElementById("company").value = customer.company;
    document.getElementById("status").value = customer.status;

    document.getElementById("formTitle").textContent =
        "Edit Customer";

    document.getElementById("submitBtn").textContent =
        "Update Customer";

    document.getElementById("cancelBtn").classList.remove("hidden");

    document.getElementById("customerForm").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete customer
function deleteCustomer(id) {

    if (confirm("Are you sure you want to delete this customer?")) {

        customers = customers.filter(
            customer => customer.id !== id
        );

        saveCustomers();
        displayCustomers();

        alert("Customer deleted successfully!");
    }
}

// Reset form after editing
function resetForm() {

    document.getElementById("editId").value = "";

    document.getElementById("formTitle").textContent =
        "Add New Customer";

    document.getElementById("submitBtn").textContent =
        "Add Customer";

    document.getElementById("cancelBtn").classList.add("hidden");
}

// Cancel editing
document.getElementById("cancelBtn")
    .addEventListener("click", function() {

        document.getElementById("customerFormElement").reset();

        resetForm();
    });

// Search customers
document.getElementById("search")
    .addEventListener("input", displayCustomers);

// Filter customers
document.getElementById("filterStatus")
    .addEventListener("change", displayCustomers);

// Initial display
displayCustomers();
