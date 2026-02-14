let select = document.getElementById("category");
let numInput = document.getElementById("numInput");
let dateInput = document.getElementById("dateInput");
let Btn = document.getElementById("btnAdd");
let tableBody = document.getElementById("expense-table-body");
let customCategoryDiv = document.getElementById("custom-category-div");
let customCategoryInput = document.getElementById("custom-category");
// let descriptionInput = document.getElementById('descriptionId'); // description

select.addEventListener("change", function () {
  if (select.value === "custom") {
    customCategoryDiv.style.display = "flex";
    customCategoryDiv.style.flexDirection = "column";
    customCategoryInput.focus(); // Focus on the input
  } else {
    customCategoryDiv.style.display = "none";
    customCategoryInput.value = ""; // Clear custom input
  }
});

// Array which stores the expense data
let expenses = [];

Btn.addEventListener("click", function (e) {
  let selectvalue = select.value;
  //  let descriptionInputvalue = descriptionInput.value.trim(); // description
  let numInputvalue = numInput.value;
  let dateInputvalue = dateInput.value;

  // Handle custom category
  let finalCategory = selectvalue;
  if (selectvalue === "custom") {
    let customValue = customCategoryInput.value.trim();
    if (!customValue) {
      alert("Please enter a custom category!");
      return;
    }
    finalCategory = customValue;
  }

  if (finalCategory && numInputvalue && dateInputvalue) {
    console.log("All fields are filled.");

    // Create expense object and add to array
    let newExpense = {
      id: Date.now(), // Add unique ID
      category: finalCategory,
      // description: descriptionInputvalue, // description
      amount: parseFloat(numInputvalue),
      date: dateInputvalue,
    };
    expenses.push(newExpense);
    saveExpenses();
    displayExpenses();

    // Clear form
    select.value = "";
    // descriptionInput.value = ""; // description
    numInput.value = "";
    dateInput.value = "";
    customCategoryInput.value = "";
    customCategoryDiv.style.display = "none";
  } else {
    console.log("Please fill all fields!");
  }
  // Handle delete button clicks
});
tableBody.addEventListener("click", function (e) {
  if (e.target.classList.contains("delete-btn")) {
    let expenseId = e.target.getAttribute("data-id");
    expenses = expenses.filter((expenses) => expenses.id != expenseId);
    saveExpenses();
    displayExpenses();
  }
});

// adding localstorage

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}
function loadExpenses() {
  let savedExpenses = localStorage.getItem("expenses");
  if (savedExpenses) {
    expenses = JSON.parse(savedExpenses);
    displayExpenses();
  }
}

function displayExpenses() {
  tableBody.innerHTML = "";
  expenses.forEach(function (expense) {
    const newRow = document.createElement("tr");
    // <td>${expense.description}</td> //description (it be there below the expense.category [td ])
    newRow.innerHTML = `  
        <td>${expense.category}</td>
       
        <td>${expense.amount}</td>
        <td>${expense.date}</td>
        <td><button class="delete-btn" data-id="${expense.id}">Delete</button></td>
        `;
    tableBody.appendChild(newRow);
  });
  calculateTotal();
  calculateTodayTotal();
  calculateWeeklyTotal();
  calculateMonthlyTotal();
}
// Add this function after your displayExpenses function
function calculateTotal() {
  let total = 0;
  expenses.forEach(function (expense) {
    total += parseFloat(expense.amount);
  });
  document.getElementById("total-amount").textContent = total.toFixed(2);
}
window.addEventListener("load", function () {
  loadExpenses();
});
///////////////////////////////////////////////////////////////////////////////////////////////////

// first make a function of todays total
// filter todays expenses and then sun amount

// collect todays expenses and then sum the amount.
const todayTotal = expenses
  .filter((expense) => {
    const today = new Date();

    const expenseDate = new Date(expense.date); // assuming your expense object has a 'date' property

    return expenseDate.toDateString() === today.toDateString();
  })
  .reduce((total, expense) => total + expense.amount, 0);

////////////////////////////////////////////////////////////////////////////////////////////////////
function calculateTodayTotal() {
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const todayTotal = expenses
    .filter((expense) => expense.date === todayStr)
    .reduce((total, expense) => total + parseFloat(expense.amount), 0);

  document.getElementById("today-total").textContent = todayTotal.toFixed(2);
}
/////////////////////////////////////////////////////////////////////////////////////////////////////
function calculateWeeklyTotal() {
  const today = new Date();

  // Get Monday of this week (start of week)
  const mondayOfThisWeek = new Date(today);
  const dayOfWeek = today.getDay(); // 0=Sunday, 1=Monday, etc.
  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  mondayOfThisWeek.setDate(today.getDate() - daysToMonday);
  mondayOfThisWeek.setHours(0, 0, 0, 0); // Start of day

  // Get Sunday of this week (end of week)
  const sundayOfThisWeek = new Date(mondayOfThisWeek);
  sundayOfThisWeek.setDate(mondayOfThisWeek.getDate() + 6);
  sundayOfThisWeek.setHours(23, 59, 59, 999); // End of day

  const weeklyTotal = expenses
    .filter((expense) => {
      const expenseDate = new Date(expense.date + "T00:00:00");
      return expenseDate >= mondayOfThisWeek && expenseDate <= sundayOfThisWeek;
    })
    .reduce((total, expense) => total + parseFloat(expense.amount), 0);

  document.getElementById("weekly-total").textContent = weeklyTotal.toFixed(2);
}

///////////////////////////////////////////////////////////////////////////////////////////////

function calculateMonthlyTotal() {
  const today = new Date();

  // Get first day of current month
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  startOfMonth.setHours(0, 0, 0, 0); // Start of day

  // Get last day of current month
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999); // End of day

  const monthlyTotal = expenses
    .filter((expense) => {
      const expenseDate = new Date(expense.date + "T00:00:00");
      return expenseDate >= startOfMonth && expenseDate <= endOfMonth;
    })
    .reduce((total, expense) => total + parseFloat(expense.amount), 0);

  document.getElementById("monthly-total").textContent =
    monthlyTotal.toFixed(2);
}
//-----------/-------------/-------------/-------------/------------/------------/----------/

// Search bar

const SearchBar = document.querySelector(".inputSearchBar");

const Magnifier = document.querySelector(".mag-btn");

Magnifier.addEventListener("click", () => {
  const query = SearchBar.value.toLowerCase().trim();

  //IF input is empty, show all expenses
  if (!query) {
    displayExpenses();
    return;
  }

  //Filter expenses
  const filtered = expenses.filter(
    (exp) =>
      exp.category.toLowerCase().includes(query) ||
      exp.amount.toString().includes(query) ||
      exp.date.includes(query)
  );

  // Show only filtered results
  tableBody.innerHTML = "";
  filtered.forEach(function (expense) {
    const newRow = document.createElement("tr");
    newRow.innerHTML = `
    <td> ${expense.category}</td>
    <td> ${expense.amount}</td>
    <td> ${expense.date}</td>
    <td><button class="delete-btn" data-id="$expense.id}">Delete</button></td>
    `;
    tableBody.appendChild(newRow);
  });
});

// Live search as you type
SearchBar.addEventListener("input", () => {
  Magnifier.click(); //reuse the same logic
});

// filter section
// elements
const section = document.getElementById("filterSection");
const filterBtn = document.getElementById("filterBtn");
const filterBar = document.getElementById("filterBar");
//Toggle the whole filter bar
filterBtn.addEventListener("click", (e) => {
  const willOpen = !section.classList.contains("open");
  section.classList.toggle("open", willOpen);

  //when opening , focus the first option optionally
  if (willOpen) {
    const firstOption = filterBar.querySelector(".filter-option");
    if (firstOption) firstOption.focus();
  } else {
    // also close any open sub-dropdowns
    closeAllDropdowns();
  }
});

// Helper: close all dropdown menus
function closeAllDropdowns() {
  document.querySelectorAll(".dropdown").forEach(d => d.classList.remove("open"));
  };

// Toggle each sub-dropdown when its button is cilcked
document.querySelectorAll(".filter-option").forEach((btn) => {
  const menuId = btn.dataset.drop;
  const menu = menuId ? document.getElementById(menuId) : null;

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!menu) return;

    const wasOpen = menu.classList.contains("open");
    //close others
    closeAllDropdowns();
    // then open this one if it was closed
    if (!wasOpen) {
      menu.classList.add("open");


      // focus first item inside menu for keyboard users
      const firstItem = menu.querySelector('button');
      if (firstItem) firstItem.focus();
    // } else {
    //   menu.classList.remove("open");
    // }
  };
 })
});

// When you click an item in a dropdown -> do task and close the submenus

document
  .querySelectorAll('.dropdown button')
  .forEach(item => {
    item.addEventListener("click", (e) => {
        e.stopPropagation();
      // Example: read the chosen value and print to console
      console.log("Selected:", item.textContent.trim());
      // Close only the dropdowns (keep filter bar open)
      closeAllDropdowns();
    });
  });

// Close everything if user clicks outside the filter area
document.addEventListener("click", (e) => {
  if (!section.contains(e.target)) {
    section.classList.remove("open");
    closeAllDropdowns();
  }
});

// Close on Escape

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    section.classList.remove("open");
    closeAllDropdowns();
  }
});

// Prevent the document click handler closing when interacting inside dropdown
// (Not required because we check wrapper.contains (e.target)above, but safe to keep)

filterBar.addEventListener("click", (e) => {
  e.stopPropagation();
});