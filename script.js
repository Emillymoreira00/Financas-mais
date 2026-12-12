const themeToggle = document.querySelector(".theme-toggle");

function changeTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", theme === "dark");
    }

    localStorage.setItem("financas-theme", theme);
}

const savedTheme = localStorage.getItem("financas-theme");

changeTheme(savedTheme === "dark" ? "dark" : "light");

if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        changeTheme(currentTheme === "dark" ? "light" : "dark");
    });
}

const loginForm = document.querySelector("#login-form");

if (loginForm) {
    const emailInput = document.querySelector("#email");
    const senhaInput = document.querySelector("#senha");
    const loginMessage = document.querySelector("#login-message");

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = emailInput.value.trim();
        const senha = senhaInput.value;

        loginMessage.textContent = "";

        if (!email || !senha) {
            loginMessage.textContent = "Preencha todos os campos.";
            return;
        }

        if (!emailInput.validity.valid) {
            loginMessage.textContent = "Digite um e-mail válido.";
            return;
        }

        if (senha.length < 4) {
            loginMessage.textContent = "A senha deve ter pelo menos 4 caracteres.";
            return;
        }

        loginMessage.textContent = "Dados validados! A autenticação da conta será implementada posteriormente.";
    });

    loginForm.addEventListener("input", function () {
        loginMessage.textContent = "";
    });
}

const registerForm = document.querySelector("#register-form");

if (registerForm) {
    const nameInput = document.querySelector("#nome");
    const emailInput = document.querySelector("#email");
    const passwordInput = document.querySelector("#senha");
    const confirmPasswordInput = document.querySelector("#confirmar-senha");
    const registerMessage = document.querySelector("#register-message");

    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        registerMessage.textContent = "";

        if (!name || !email || !password || !confirmPassword) {
            registerMessage.textContent = "Preencha todos os campos.";
            return;
        }

        if (!emailInput.validity.valid) {
            registerMessage.textContent = "Digite um e-mail válido.";
            return;
        }

        if (password.length < 4) {
            registerMessage.textContent = "A senha deve ter pelo menos 4 caracteres.";
            return;
        }

        if (password !== confirmPassword) {
            registerMessage.textContent = "As senhas não correspondem.";
            return;
        }

        registerMessage.textContent = "Cadastro validado! O registro da conta será implementado posteriormente.";
    });

    registerForm.addEventListener("input", function () {
        registerMessage.textContent = "";
    });
}

const dashboard = document.querySelector(".dashboard-details");

if (dashboard) {
    const financialCards = document.querySelectorAll(".financial-card");
    const quickButtons = document.querySelectorAll(".quick-actions button");
    const transactionsBody = document.querySelector(".recent-transactions tbody");
    const pieChart = document.querySelector(".pie-chart");
    const legend = document.querySelector(".chart-legend");

    const saldoCard = financialCards[0].querySelector("p");
    const receitasCard = financialCards[1].querySelector("p");
    const despesasCard = financialCards[2].querySelector("p");

    const formatCurrency = function (value) {
        return value.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    const getCurrencyValue = function (text) {
        return Number(
            text.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")
        ) || 0;
    };

    const initialBalance = getCurrencyValue(saldoCard.textContent);
    const initialIncome = getCurrencyValue(receitasCard.textContent);
    const initialExpenses = getCurrencyValue(despesasCard.textContent);

    let transactions = JSON.parse(
        localStorage.getItem("financas-transactions") || "[]"
    );

    let income = initialIncome;
    let expenses = initialExpenses;
    let balance = initialBalance;

    let categories = {};

    legend.querySelectorAll(".legend-item").forEach(function (item) {
        const name = item.querySelector(".legend-info span").textContent;
        const value = getCurrencyValue(
            item.querySelector(".legend-info strong").textContent
        );

        categories[name] = value;
    });

    transactions.forEach(function (transaction) {
        if (transaction.type === "receita") {
            income += transaction.amount;
            balance += transaction.amount;
        } else {
            expenses += transaction.amount;
            balance -= transaction.amount;

            categories[transaction.category] =
                (categories[transaction.category] || 0) + transaction.amount;
        }
    });

    function updateSummary() {
        saldoCard.textContent = formatCurrency(balance);
        receitasCard.textContent = formatCurrency(income);
        despesasCard.textContent = formatCurrency(expenses);
    }

    function updateChart() {
        const total = Object.values(categories).reduce(function (sum, value) {
            return sum + value;
        }, 0);

        legend.innerHTML = "";

        if (total === 0) {
            pieChart.style.background = "var(--cor-borda)";
            return;
        }

        let currentPercentage = 0;

        const chartColors = [
            "var(--cor-principal)",
            "var(--cor-destaque)",
            "#6845A5",
            "#B9A2D8",
            "#D5C5E8"
        ];

        const gradientParts = [];

        Object.entries(categories).forEach(function (entry, index) {
            const name = entry[0];
            const value = entry[1];
            const percentage = (value / total) * 100;
            const nextPercentage = currentPercentage + percentage;

            gradientParts.push(
                `${chartColors[index % chartColors.length]} ${currentPercentage}% ${nextPercentage}%`
            );

            const legendItem = document.createElement("div");
            legendItem.className = "legend-item";

            const color = document.createElement("span");
            color.className = "legend-color";
            color.style.backgroundColor = chartColors[index % chartColors.length];

            const info = document.createElement("div");
            info.className = "legend-info";

            const categoryName = document.createElement("span");
            categoryName.textContent = name;

            const categoryValue = document.createElement("strong");
            categoryValue.textContent =
                `${formatCurrency(value)} (${percentage.toFixed(1).replace(".", ",")}%)`;

            info.append(categoryName, categoryValue);
            legendItem.append(color, info);
            legend.appendChild(legendItem);

            currentPercentage = nextPercentage;
        });

        pieChart.style.background = `conic-gradient(${gradientParts.join(", ")})`;
    }

    function updateTransactions() {
        transactionsBody.querySelectorAll(".new-transaction").forEach(function (row) {
            row.remove();
        });

        transactions.slice().reverse().forEach(function (transaction) {
            const row = document.createElement("tr");
            row.className = "new-transaction";

            const description = document.createElement("td");
            description.textContent = transaction.description;

            const category = document.createElement("td");
            category.textContent = transaction.category;

            const date = document.createElement("td");
            date.textContent = transaction.date;

            const value = document.createElement("td");
            value.textContent =
                `${transaction.type === "receita" ? "+ " : "- "}${formatCurrency(transaction.amount)}`;

            value.className = transaction.type === "receita" ? "entrada" : "saida";

            row.append(description, category, date, value);
            transactionsBody.prepend(row);
        });
    }

    function saveTransactions() {
        localStorage.setItem("financas-transactions", JSON.stringify(transactions));
    }

    function addTransaction(type) {
        const description = prompt("Digite a descrição da movimentação:");

        if (!description || !description.trim()) {
            return;
        }

        const amountInput = prompt("Digite o valor da movimentação:");

        if (!amountInput) {
            return;
        }

        const amount = Number(
            amountInput.replace(/\./g, "").replace(",", ".")
        );

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Digite um valor válido.");
            return;
        }

        let category = "Receita";

        if (type === "despesa") {
            category = prompt("Digite a categoria da despesa:");

            if (!category || !category.trim()) {
                return;
            }

            category = category.trim();
        }

        const transaction = {
            description: description.trim(),
            amount: amount,
            category: category,
            date: new Date().toLocaleDateString("pt-BR"),
            type: type
        };

        transactions.push(transaction);

        if (type === "receita") {
            income += amount;
            balance += amount;
        } else {
            expenses += amount;
            balance -= amount;
            categories[category] = (categories[category] || 0) + amount;
        }

        saveTransactions();
        updateSummary();
        updateTransactions();
        updateChart();
    }

    quickButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const action = button.textContent.trim();

            if (action === "Adicionar receita") {
                addTransaction("receita");
            }

            if (action === "Adicionar despesa") {
                addTransaction("despesa");
            }

            if (action === "Ver carteira") {
                window.location.href = "carteira.html";
            }
        });
    });

    updateSummary();
    updateTransactions();
    updateChart();
}

const walletSection = document.querySelector(".carteira-summary");

if (walletSection) {
    const balanceElement = walletSection.querySelector(".carteira-card p");
    const accountsSection = document.querySelectorAll(".financial-summary")[1];
    const objectiveCard = accountsSection.querySelector(".objective-card");
    const addAccountButton = walletSection.querySelector(".contas-header button");

    const formatWalletCurrency = function (value) {
        return value.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    };

    const readWalletValue = function (text) {
        return Number(
            text.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".")
        ) || 0;
    };

    const originalAccounts = Array.from(
        accountsSection.querySelectorAll(".financial-card:not(.objective-card)")
    ).map(function (card) {
        return {
            name: card.querySelector("h3").textContent.trim(),
            type: card.querySelector("h4").textContent.trim(),
            balance: readWalletValue(card.querySelector("p").textContent)
        };
    });

    let accounts = JSON.parse(
        localStorage.getItem("financas-accounts") || "null"
    );

    if (!Array.isArray(accounts) || accounts.length === 0) {
        accounts = originalAccounts;
        localStorage.setItem("financas-accounts", JSON.stringify(accounts));
    }

    function updateWallet() {
        accountsSection.querySelectorAll(".financial-card:not(.objective-card)").forEach(function (card) {
            card.remove();
        });

        let total = 0;

        accounts.forEach(function (account) {
            total += account.balance;

            const card = document.createElement("div");
            card.className = "financial-card wallet-account-card";

            const name = document.createElement("h3");
            name.textContent = account.name;

            const type = document.createElement("h4");
            type.textContent = account.type;

            const balance = document.createElement("p");
            balance.textContent = formatWalletCurrency(account.balance);

            card.append(name, type, balance);
            accountsSection.insertBefore(card, objectiveCard);
        });

        balanceElement.textContent = formatWalletCurrency(total);
    }

    function addAccount() {
        const name = prompt("Digite o nome da conta:");

        if (!name || !name.trim()) {
            return;
        }

        const type = prompt("Digite o tipo da conta:");

        if (!type || !type.trim()) {
            return;
        }

        const balanceInput = prompt("Digite o saldo inicial da conta:");

        if (!balanceInput) {
            return;
        }

        const balance = Number(
            balanceInput.replace(/\./g, "").replace(",", ".")
        );

        if (!Number.isFinite(balance) || balance < 0) {
            alert("Digite um saldo válido.");
            return;
        }

        accounts.push({
            name: name.trim(),
            type: type.trim(),
            balance: balance
        });

        localStorage.setItem("financas-accounts", JSON.stringify(accounts));

        updateWallet();
    }

    addAccountButton.addEventListener("click", addAccount);

    updateWallet();
}
