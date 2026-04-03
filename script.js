let customers = JSON.parse(localStorage.getItem("customers")) || [];
let editIndex = -1;

displayCustomers();

function addCustomer() {
  let name = document.getElementById("name").value;
  let phone = document.getElementById("phone").value;
  let drug = document.getElementById("drug").value;
  let days = parseInt(document.getElementById("days").value);

  if (!name || !phone || !drug || !days) {
    alert("Fill all fields");
    return;
  }

  let startDate;
  if (editIndex >= 0) {
    startDate = customers[editIndex].startDate; // keep original
  } else {
    startDate = Date.now();
  }

  let customer = {
    name,
    phone,
    drug,
    days,
    startDate
  };

  if (editIndex >= 0) {
    customers[editIndex] = customer;
    editIndex = -1;
    document.getElementById("mainBtn").textContent = "Add";
  } else {
    let exists = customers.some(c =>
      c.phone === phone && c.drug.toLowerCase() === drug.toLowerCase()
    );
    if (exists) {
      alert("This customer already exists for this drug");
      return;
    }
    customers.push(customer);
  }

  localStorage.setItem("customers", JSON.stringify(customers));
  displayCustomers();

  // clear inputs
  document.getElementById("name").value = "";
  document.getElementById("phone").value = "";
  document.getElementById("drug").value = "";
  document.getElementById("days").value = "";
  document.getElementById("name").focus();
}

function displayCustomers() {
  let table = document.getElementById("tableBody");
  table.innerHTML = "";

  let today = new Date().toDateString();

  customers.sort((a, b) => {
    let dateA = new Date(a.startDate);
    dateA.setDate(dateA.getDate() + a.days);

    let dateB = new Date(b.startDate);
    dateB.setDate(dateB.getDate() + b.days);

    return dateA - dateB;
  });

  let dueCount = 0;

  customers.forEach((c, index) => {
    let start = new Date(c.startDate);
    let refill = new Date(start);
    refill.setDate(start.getDate() + c.days);
    let refillDateText = refill.toDateString();

    let row = document.createElement("tr");
    row.innerHTML = `
      <td>${c.name}</td>
      <td>${c.phone}</td>
      <td>${c.drug}</td>
      <td>${refillDateText}</td>
      <td>
        <button onclick="sendReminder('${c.phone}', '${c.drug}', '${c.name}')">Send Reminder</button>
        <button onclick="editCustomer(${index})">Edit</button>
        <button onclick="deleteCustomer(${index})">Delete</button>
      </td>
    `;

    if (refillDateText === today) {
      row.style.backgroundColor = "#ffcccc";
      dueCount++;
    }

    table.appendChild(row);
  });

  document.getElementById("notice").textContent = dueCount > 0 ? `${dueCount} reminders due today` : "";
}


function editCustomer(index) {
  editIndex = index;
  let c = customers[index];
  document.getElementById("name").value = c.name;
  document.getElementById("phone").value = c.phone;
  document.getElementById("drug").value = c.drug;
  document.getElementById("days").value = c.days;
  document.getElementById("mainBtn").textContent = "Update";
}

function deleteCustomer(index) {
  customers.splice(index, 1);
  localStorage.setItem("customers", JSON.stringify(customers));
  displayCustomers();
}



function sendReminder(phone, drug, name) {
    let formattedPhone = phone.replace(/\D/g, "");
    if (formattedPhone.startsWith("0")) {
        formattedPhone = "263" + formattedPhone.slice(1);
    } else if (formattedPhone.startsWith("+")) {
        formattedPhone = formattedPhone.slice(1);
    }

    let message = `Hello ${name}, this is your reminder to refill your ${drug}.`;
    let url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
}


