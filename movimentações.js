const movementsPage = document.querySelector(".pagina-movimentacoes");

if (movementsPage) {
    const searchInput = movementsPage.querySelector(".busca");
    const typeSelect = movementsPage.querySelector('[aria-label="Tipo de movimentação"]');
    const monthSelect = movementsPage.querySelector('[aria-label="Mês"]');
    const newButton = movementsPage.querySelector(".botao-novo");
    const tableBody = movementsPage.querySelector(".tabela-box tbody");
    const cards = movementsPage.querySelectorAll(".resumo .card strong");

    const storageKey = "financas-transactions";

    const formatMoney = function (value) {
        return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    };

    const readMoney = function (text) {
        let clean = text.replace(/[^\d,.]/g, "");

        // Aceita "1.200,50", "1200,50", "1.200" e "12.50"
        if (clean.includes(",") || /^\d{1,3}(\.\d{3})+$/.test(clean)) {
            clean = clean.replace(/\./g, "").replace(",", ".");
        }

        return Number(clean) || 0;
    };

    const baseBalance = readMoney(cards[0].textContent);
    const baseIncome = readMoney(cards[1].textContent);
    const baseExpenses = readMoney(cards[2].textContent);
    const baseMonth = "12/2026";

    const baseRows = Array.from(tableBody.rows).map(function (row) {
        return {
            description: row.cells[0].textContent.trim(),
            category: row.cells[1].textContent.trim(),
            date: row.cells[2].textContent.trim(),
            amount: readMoney(row.cells[3].textContent),
            type: row.cells[3].classList.contains("receita") ? "receita" : "despesa"
        };
    });

    let saved = JSON.parse(localStorage.getItem(storageKey) || "[]");

    const currentMonth = new Date().toLocaleDateString("pt-BR").slice(3);

    function fillMonths() {
        const months = new Set([currentMonth]);

        baseRows.concat(saved).forEach(function (item) {
            months.add(item.date.slice(3));
        });

        const sorted = Array.from(months).sort(function (a, b) {
            return b.split("/").reverse().join("").localeCompare(a.split("/").reverse().join(""));
        });

        monthSelect.innerHTML = "";

        sorted.forEach(function (month) {
            const parts = month.split("/");
            const name = new Date(Number(parts[1]), Number(parts[0]) - 1)
                .toLocaleDateString("pt-BR", { month: "long" });

            const label = `${name.charAt(0).toUpperCase() + name.slice(1)} ${parts[1]}`;
            monthSelect.add(new Option(label, month));
        });

        monthSelect.value = currentMonth;
    }

    function updateCards() {
        const month = monthSelect.value;
        let balance = baseBalance;
        let income = month === baseMonth ? baseIncome : 0;
        let expenses = month === baseMonth ? baseExpenses : 0;

        saved.forEach(function (item) {
            const isIncome = item.type === "receita";
            balance += isIncome ? item.amount : -item.amount;

            if (item.date.slice(3) === month) {
                if (isIncome) {
                    income += item.amount;
                } else {
                    expenses += item.amount;
                }
            }
        });

        cards[0].textContent = formatMoney(balance);
        cards[1].textContent = formatMoney(income);
        cards[2].textContent = formatMoney(expenses);
    }

    function updateTable() {
        const search = searchInput.value.trim().toLowerCase();
        const filters = { "Receitas": "receita", "Despesas": "despesa" };
        const type = filters[typeSelect.value];

        const list = saved.slice().reverse().concat(baseRows)
            .filter(function (item) {
                const text = `${item.description} ${item.category}`.toLowerCase();

                return item.date.slice(3) === monthSelect.value
                    && (!type || item.type === type)
                    && text.includes(search);
            })
            .sort(function (a, b) {
                return b.date.split("/").reverse().join("")
                    .localeCompare(a.date.split("/").reverse().join(""));
            });

        tableBody.innerHTML = "";

        if (list.length === 0) {
            const cell = tableBody.insertRow().insertCell();
            cell.colSpan = 4;
            cell.textContent = "Nenhuma movimentação encontrada.";
            return;
        }

        list.forEach(function (item) {
            const row = tableBody.insertRow();
            const sign = item.type === "receita" ? "+ " : "− ";

            [item.description, item.category, item.date, sign + formatMoney(item.amount)]
                .forEach(function (value) {
                    row.insertCell().textContent = value;
                });

            row.cells[3].className = item.type;
        });
    }

    function addMovement() {
        const option = prompt("Digite 1 para receita ou 2 para despesa:");

        if (option === null) {
            return;
        }

        if (option.trim() !== "1" && option.trim() !== "2") {
            alert("Opção inválida.");
            return;
        }

        const type = option.trim() === "1" ? "receita" : "despesa";
        const description = prompt("Digite a descrição da movimentação:");

        if (!description || !description.trim()) {
            return;
        }

        const amountText = prompt("Digite o valor da movimentação:");

        if (!amountText) {
            return;
        }

        const amount = readMoney(amountText);

        if (amountText.includes("-") || amount <= 0) {
            alert("Digite um valor válido.");
            return;
        }

        let category = "Receita";

        if (type === "despesa") {
            category = prompt("Digite a categoria da despesa:");

            if (!category || !category.trim()) {
                return;
            }
        }

        saved.push({
            description: description.trim(),
            amount: amount,
            category: category.trim(),
            date: new Date().toLocaleDateString("pt-BR"),
            type: type
        });

        localStorage.setItem(storageKey, JSON.stringify(saved));

        searchInput.value = "";
        typeSelect.selectedIndex = 0;
        fillMonths();
        updateCards();
        updateTable();
    }

    searchInput.addEventListener("input", updateTable);
    typeSelect.addEventListener("change", updateTable);
    monthSelect.addEventListener("change", function () {
        updateCards();
        updateTable();
    });
    newButton.addEventListener("click", addMovement);

    fillMonths();
    updateCards();
    updateTable();
}