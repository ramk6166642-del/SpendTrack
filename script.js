
    let users =
        JSON.parse(
            localStorage.getItem(
                "spendTrackUsers"
            )
        ) || [];
    let currentUser =
        JSON.parse(
            localStorage.getItem(
                "spendTrackCurrentUser"
            )
        );
    function showRegister() {
        document
            .getElementById("loginForm")
            .style.display = "none";
        document
            .getElementById("registerForm")
            .style.display = "block";
        document
            .getElementById("authTitle")
            .textContent = "Create Account";
        document
            .getElementById("authSubtitle")
            .textContent =
                "Create your SpendTrack account";
        document
            .getElementById("switchText")
            .innerHTML =
                `Already have an account?
                <span onclick="showLogin()">
                    Login
                </span>`;
    }
    function showLogin() {
        document
            .getElementById("registerForm")
            .style.display = "none";
        document
            .getElementById("loginForm")
            .style.display = "block";
        document
            .getElementById("authTitle")
            .textContent = "SpendTrack";
        document
            .getElementById("authSubtitle")
            .textContent =
                "Manage your daily expenses easily";
        document
            .getElementById("switchText")
            .innerHTML =
                `Don't have an account?
                <span onclick="showRegister()">
                    Register
                </span>`;
    }
    document
        .getElementById("registerForm")
        .addEventListener(
            "submit",
            function(event) {
                event.preventDefault();
                const name =
                    document
                        .getElementById("registerName")
                        .value
                        .trim();
                const email =
                    document
                        .getElementById("registerEmail")
                        .value
                        .trim()
                        .toLowerCase();
                const password =
                    document
                        .getElementById("registerPassword")
                        .value;
                const confirmPassword =
                    document
                        .getElementById("confirmPassword")
                        .value;
                const message =
                    document
                        .getElementById("authMessage");
                if (password !== confirmPassword) {
                    message.textContent =
                        "Passwords do not match.";
                    message.className =
                        "message error";
                    return;
                }
                if (password.length < 6) {
                    message.textContent =
                        "Password must contain at least 6 characters.";
                    message.className =
                        "message error";
                    return;
                }
                const exists =
                    users.find(
                        user =>
                            user.email === email
                    );
                if (exists) {
                    message.textContent =
                        "Email already registered.";
                    message.className =
                        "message error";
                    return;
                }
                const newUser = {
                    id: Date.now(),
                    name: name,
                    email: email,
                    password: password
                };
                users.push(newUser);
                localStorage.setItem(
                    "spendTrackUsers",
                    JSON.stringify(users)
                );
                message.textContent =
                    "Registration successful! Please login.";
                message.className =
                    "message success";
                document
                    .getElementById("registerForm")
                    .reset();
                setTimeout(
                    showLogin,
                    1000
                );
            }
        );
    document
        .getElementById("loginForm")
        .addEventListener(
            "submit",
            function(event) {
                event.preventDefault();
                const email =
                    document
                        .getElementById("loginEmail")
                        .value
                        .trim()
                        .toLowerCase();
                const password =
                    document
                        .getElementById("loginPassword")
                        .value;
                const message =
                    document
                        .getElementById("authMessage");
                const user =
                    users.find(
                        item =>
                            item.email === email &&
                            item.password === password
                    );
                if (!user) {
                    message.textContent =
                        "Invalid email or password.";
                    message.className =
                        "message error";
                    return;
                }
                currentUser = {
                    id: user.id,
                    name: user.name,
                    email: user.email
                };
                localStorage.setItem(
                    "spendTrackCurrentUser",
                    JSON.stringify(currentUser)
                );
                message.textContent =
                    "Login successful!";
                message.className =
                    "message success";
                setTimeout(
                    loadApplication,
                    500
                );
            }
        );
    function expenseKey() {
        return `spendTrackExpenses_${currentUser.id}`;
    }
    function budgetKey() {
        return `spendTrackBudget_${currentUser.id}`;
    }
    let expenses = [];
    let budget = 10000;
    function loadApplication() {
        document
            .getElementById("authScreen")
            .style.display = "none";
        document
            .getElementById("app")
            .style.display = "block";
        expenses =
            JSON.parse(
                localStorage.getItem(
                    expenseKey()
                )
            ) || [];
        budget =
            Number(
                localStorage.getItem(
                    budgetKey()
                )
            ) || 10000;
        document
            .getElementById("userName")
            .textContent =
                currentUser.name;
        document
            .getElementById("expenseDate")
            .value =
                getToday();
        document
            .getElementById("budgetInput")
            .value =
                budget;
        updateDashboard();
    }
    function logout() {
        localStorage.removeItem(
            "spendTrackCurrentUser"
        );
        currentUser = null;
        document
            .getElementById("app")
            .style.display = "none";
        document
            .getElementById("authScreen")
            .style.display = "flex";
        showLogin();
    }
    function getToday() {
        const date = new Date();
        return date
            .toISOString()
            .split("T")[0];
    }
    function getMonthStart() {
        const date = new Date();
        return `${date.getFullYear()}-${
            String(date.getMonth() + 1)
                .padStart(2, "0")
        }-01`;
    }
    function getWeekStart() {
        const date = new Date();
        const day = date.getDay();
        const difference =
            day === 0
                ? -6
                : 1 - day;
        date.setDate(
            date.getDate() + difference
        );
        return date
            .toISOString()
            .split("T")[0];
    }
    function saveData() {
        localStorage.setItem(
            expenseKey(),
            JSON.stringify(expenses)
        );
        localStorage.setItem(
            budgetKey(),
            budget
        );
    }
    function money(value) {
        return "₹" +
            Number(value)
                .toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                });
    }
    function updateDashboard() {
        const today =
            getToday();
        const weekStart =
            getWeekStart();
        const monthStart =
            getMonthStart();
        const todayExpenses =
            expenses.filter(
                e => e.date === today
            );
        const weekExpenses =
            expenses.filter(
                e =>
                    e.date >= weekStart &&
                    e.date <= today
            );
        const monthExpenses =
            expenses.filter(
                e =>
                    e.date >= monthStart &&
                    e.date <= today
            );
        const total =
            list =>
                list.reduce(
                    (sum, e) =>
                        sum + Number(e.amount),
                    0
                );
        const todayTotal =
            total(todayExpenses);
        const weekTotal =
            total(weekExpenses);
        const monthTotal =
            total(monthExpenses);
        document
            .getElementById("todayTotal")
            .textContent =
                money(todayTotal);
        document
            .getElementById("weekTotal")
            .textContent =
                money(weekTotal);
        document
            .getElementById("monthTotal")
            .textContent =
                money(monthTotal);
        const remaining =
            budget - monthTotal;
        document
            .getElementById("budgetRemaining")
            .textContent =
                money(
                    Math.max(
                        remaining,
                        0
                    )
                );
        updateBudget(monthTotal);
        updateInsight(monthExpenses);
        displayRecentExpenses();
        displayCategoryReport();
    }
    document
        .getElementById("expenseForm")
        .addEventListener(
            "submit",
            function(event) {
                event.preventDefault();
                const id =
                    document
                        .getElementById("expenseId")
                        .value;
                const expense = {
                    id:
                        id
                            ? Number(id)
                            : Date.now(),
                    amount:
                        Number(
                            document
                                .getElementById("amount")
                                .value
                        ),
                    category:
                        document
                            .getElementById("category")
                            .value,
                    date:
                        document
                            .getElementById("expenseDate")
                            .value,
                    paymentMethod:
                        document
                            .getElementById("paymentMethod")
                            .value,
                    description:
                        document
                            .getElementById("description")
                            .value
                            .trim()
                };
                if (id) {
                    const index =
                        expenses.findIndex(
                            e =>
                                e.id === Number(id)
                        );
                    if (index !== -1) {
                        expenses[index] =
                            expense;
                    }
                } else {
                    expenses.push(expense);
                }
                saveData();
                resetForm();
                updateDashboard();
                showSection("dashboard");
            }
        );
    function resetForm() {
        document
            .getElementById("expenseForm")
            .reset();
        document
            .getElementById("expenseId")
            .value = "";
        document
            .getElementById("expenseDate")
            .value =
                getToday();
    }
    function displayExpenses() {
        const list =
            document
                .getElementById("expenseList");
        const search =
            document
                .getElementById("searchInput")
                .value
                .toLowerCase()
                .trim();
        const category =
            document
                .getElementById("filterCategory")
                .value;
        let filtered =
            expenses.filter(
                expense => {
                    const text =
                        `${expense.category}
                         ${expense.description}
                         ${expense.paymentMethod}`
                            .toLowerCase();
                    const matchSearch =
                        text.includes(search);
                    const matchCategory =
                        category === "all" ||
                        expense.category === category;
                    return (
                        matchSearch &&
                        matchCategory
                    );
                }
            );
        filtered.sort(
            (a, b) =>
                new Date(b.date) -
                new Date(a.date)
        );
        if (filtered.length === 0) {
            list.innerHTML =
                `<div class="empty">
                    No expenses found.
                </div>`;
            return;
        }
        list.innerHTML =
            filtered
                .map(createExpenseRow)
                .join("");
    }
    function createExpenseRow(expense) {
        return `
            <div class="expense-row">
                <div>
                    <div class="expense-name">
                        ${expense.description || expense.category}
                    </div>
                    <div class="expense-date">
                        ${expense.date}
                    </div>
                </div>
                <div>
                    ${expense.category}
                </div>
                <div>
                    ${expense.paymentMethod}
                </div>
                <div class="expense-amount">
                    ${money(expense.amount)}
                </div>
                <div>
                    <button
                        class="edit-btn"
                        onclick="editExpense(${expense.id})">
                        ✏️
                    </button>
                    <button
                        class="delete-btn"
                        onclick="deleteExpense(${expense.id})">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    }
    function editExpense(id) {
        const expense =
            expenses.find(
                e => e.id === id
            );
        if (!expense) return;
        document
            .getElementById("expenseId")
            .value =
                expense.id;
        document
            .getElementById("amount")
            .value =
                expense.amount;
        document
            .getElementById("category")
            .value =
                expense.category;
        document
            .getElementById("expenseDate")
            .value =
                expense.date;
        document
            .getElementById("paymentMethod")
            .value =
                expense.paymentMethod;
        document
            .getElementById("description")
            .value =
                expense.description;
        showSection("addExpense");
    }
    function deleteExpense(id) {
        if (
            !confirm(
                "Delete this expense?"
            )
        ) {
            return;
        }
        expenses =
            expenses.filter(
                e => e.id !== id
            );
        saveData();
        updateDashboard();
        displayExpenses();
    }
    document
        .getElementById("searchInput")
        .addEventListener(
            "input",
            displayExpenses
        );
    document
        .getElementById("filterCategory")
        .addEventListener(
            "change",
            displayExpenses
        );
    function saveBudget() {
        const value =
            Number(
                document
                    .getElementById("budgetInput")
                    .value
            );
        if (value < 0) {
            alert(
                "Enter a valid budget."
            );
            return;
        }
        budget = value;
        saveData();
        updateDashboard();
        alert(
            "Budget saved successfully!"
        );
    }
    function updateBudget(monthTotal) {
        const percentage =
            budget > 0
                ? Math.min(
                    (monthTotal / budget) * 100,
                    100
                )
                : 0;
        document
            .getElementById("progressBar")
            .style.width =
                percentage + "%";
        document
            .getElementById("budgetInfo")
            .textContent =
                `${money(monthTotal)}
                 spent of
                 ${money(budget)}
                 (${percentage.toFixed(0)}% used)`;
    }
    function updateInsight(monthExpenses) {
        const element =
            document
                .getElementById("insightText");
        if (
            monthExpenses.length === 0
        ) {
            element.textContent =
                "Start adding expenses to receive smart spending insights.";
            return;
        }
        const categoryTotals = {};
        monthExpenses.forEach(
            expense => {
                categoryTotals[
                    expense.category
                ] =
                    (
                        categoryTotals[
                            expense.category
                        ] || 0
                    ) +
                    Number(
                        expense.amount
                    );
            }
        );
        let highestCategory = "";
        let highestAmount = 0;
        for (
            const category in categoryTotals
        ) {
            if (
                categoryTotals[category] >
                highestAmount
            ) {
                highestAmount =
                    categoryTotals[category];
                highestCategory =
                    category;
            }
        }
        const total =
            monthExpenses.reduce(
                (sum, e) =>
                    sum +
                    Number(e.amount),
                0
            );
        let message =
            `Your highest spending category is
            ${highestCategory}
            with ${money(highestAmount)} spent.`;
        if (
            budget > 0 &&
            total >= budget * 0.8
        ) {
            message +=
                ` You have used more than
                80% of your monthly budget.`;
        }
        if (
            budget > 0 &&
            total > budget
        ) {
            message +=
                ` Your monthly budget has been exceeded.`;
        }
        element.textContent =
            message;
    }
    function displayRecentExpenses() {
        const container =
            document
                .getElementById("recentExpenses");
        const recent =
            [...expenses]
                .sort(
                    (a, b) =>
                        new Date(b.date) -
                        new Date(a.date)
                )
                .slice(0, 5);
        if (recent.length === 0) {
            container.innerHTML =
                `<div class="empty">
                    No expenses recorded yet.
                </div>`;
            return;
        }
        container.innerHTML =
            recent
                .map(createExpenseRow)
                .join("");
    }
    function displayCategoryReport() {
        const container =
            document
                .getElementById("categoryReport");
        const categories = {};
        expenses.forEach(
            expense => {
                categories[
                    expense.category
                ] =
                    (
                        categories[
                            expense.category
                        ] || 0
                    ) +
                    Number(
                        expense.amount
                    );
            }
        );
        const sorted =
            Object.entries(categories)
                .sort(
                    (a, b) =>
                        b[1] - a[1]
                );
        if (sorted.length === 0) {
            container.innerHTML =
                `<div class="empty">
                    No report data available.
                </div>`;
            return;
        }
        container.innerHTML =
            sorted
                .map(
                    item => `
                        <div class="expense-row">
                            <div>
                                <strong>
                                    ${item[0]}
                                </strong>
                            </div>
                            <div>
                                ${money(item[1])}
                            </div>
                        </div>
                    `
                )
                .join("");
    }
    function exportCSV() {
        if (expenses.length === 0) {
            alert(
                "No expenses available."
            );
            return;
        }
        let csv =
            "Date,Category,Amount,Payment Method,Description\n";
        expenses.forEach(
            expense => {
                csv +=
                    `${expense.date},` +
                    `${expense.category},` +
                    `${expense.amount},` +
                    `${expense.paymentMethod},` +
                    `"${expense.description || ""}"\n`;
            }
        );
        const blob =
            new Blob(
                [csv],
                {
                    type: "text/csv"
                }
            );
        const url =
            URL.createObjectURL(blob);
        const link =
            document.createElement("a");
        link.href = url;
        link.download =
            "SpendTrack_Report.csv";
        link.click();
        URL.revokeObjectURL(url);
    }
    function showSection(sectionId) {
        document
            .querySelectorAll(".section")
            .forEach(
                section =>
                    section.classList.remove(
                        "active"
                    )
            );
        document
            .getElementById(sectionId)
            .classList.add("active");
        if (
            sectionId === "history"
        ) {
            displayExpenses();
        }
        updateDashboard();
    }
    if (currentUser) {
        loadApplication();
    }