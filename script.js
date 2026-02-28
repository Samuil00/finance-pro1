class FinanceApp {
    constructor() {
        this.balance = 0;
        this.incomes = [];
        this.debts = [];
        this.investments = [];
        this.expenses = [];
        this.distribution = { debts: 30, expenses: 40, investments: 30 };

        this.initTelegram();
        this.loadData();
        this.initUI();
        this.attachEvents();
        this.updateAllUI();
    }

    // Инициализация Telegram Web App
    initTelegram() {
        this.tg = window.Telegram.WebApp;
        this.tg.ready();
        this.tg.expand();

        // Поддержка тёмной темы
        if (this.tg.colorScheme === 'dark') {
            document.body.setAttribute('data-theme', 'dark');
        }
    }

    // Загрузка данных из localStorage
    loadData() {
        const saved = localStorage.getItem('financePro');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.balance = data.balance || 0;
                this.incomes = data.incomes || [];
                this.debts = data.debts || [];
                this.investments = data.investments || [];
                this.expenses = data.expenses || [];
                this.distribution = data.distribution || this.distribution;
            } catch (e) {
                console.error('Ошибка загрузки', e);
            }
        }
    }

    // Сохранение данных
    saveData() {
        const data = {
            balance: this.balance,
            incomes: this.incomes,
            debts: this.debts,
            investments: this.investments,
            expenses: this.expenses,
            distribution: this.distribution
        };
        localStorage.setItem('financePro', JSON.stringify(data));
    }

    // Инициализация ссылок на элементы DOM
    initUI() {
        // Баланс
        this.balanceEl = document.getElementById('balance');

        // Вкладки
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');

        // Доходы
        this.incomeAmount = document.getElementById('incomeAmount');
        this.incomePeriod = document.getElementById('incomePeriod');
        this.incomeSource = document.getElementById('incomeSource');
        this.addIncomeBtn = document.getElementById('addIncomeBtn');

        // Слайдеры
        this.debtSlider = document.getElementById('debtSlider');
        this.expensesSlider = document.getElementById('expensesSlider');
        this.investSlider = document.getElementById('investSlider');
        this.debtPercent = document.getElementById('debtPercent');
        this.expensesPercent = document.getElementById('expensesPercent');
        this.investPercent = document.getElementById('investPercent');
        this.saveDistributionBtn = document.getElementById('saveDistributionBtn');

        // Долги
        this.debtName = document.getElementById('debtName');
        this.debtAmount = document.getElementById('debtAmount');
        this.debtInterest = document.getElementById('debtInterest');
        this.debtDeadline = document.getElementById('debtDeadline');
        this.debtPriority = document.getElementById('debtPriority');
        this.addDebtBtn = document.getElementById('addDebtBtn');
        this.debtsListEl = document.getElementById('debtsList');
        this.repaymentForecastEl = document.getElementById('repaymentForecast');

        // Инвестиции
        this.investName = document.getElementById('investName');
        this.investAmount = document.getElementById('investAmount');
        this.investReturn = document.getElementById('investReturn');
        this.investRisk = document.getElementById('investRisk');
        this.investType = document.getElementById('investType');
        this.addInvestBtn = document.getElementById('addInvestBtn');
        this.investmentsListEl = document.getElementById('investmentsList');
        this.investForecastEl = document.getElementById('investForecast');

        // Статистика
        this.statsGrid = document.getElementById('statsGrid');
        this.tipsEl = document.getElementById('tips');

        // Расходы
        this.expensesListEl = document.getElementById('expensesList');
    }

    // Привязка событий
    attachEvents() {
        // Переключение вкладок
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.target.dataset.tab;
                this.switchTab(tab);
            });
        });

        // Слайдеры
        this.debtSlider.addEventListener('input', () => this.updateSliderLabels());
        this.expensesSlider.addEventListener('input', () => this.updateSliderLabels());
        this.investSlider.addEventListener('input', () => this.updateSliderLabels());

        // Кнопки
        this.addIncomeBtn.addEventListener('click', () => this.addIncome());
        this.saveDistributionBtn.addEventListener('click', () => this.saveDistribution());
        this.addDebtBtn.addEventListener('click', () => this.addDebt());
        this.addInvestBtn.addEventListener('click', () => this.addInvestment());
    }

    // Переключение вкладок
    switchTab(tabId) {
        this.tabBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        this.tabContents.forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
        // Обновить данные при переключении
        if (tabId === 'debts') {
            this.renderDebts();
            this.updateRepaymentForecast();
        } else if (tabId === 'invest') {
            this.renderInvestments();
            this.updateInvestForecast();
        } else if (tabId === 'stats') {
            this.renderStats();
            this.updateTips();
        } else if (tabId === 'income') {
            this.renderExpenses();
        }
    }

    // Обновление меток слайдеров
    updateSliderLabels() {
        let debt = parseInt(this.debtSlider.value);
        let exp = parseInt(this.expensesSlider.value);
        let inv = parseInt(this.investSlider.value);
        const total = debt + exp + inv;

        if (total !== 100) {
            // Корректировка (простая версия – подгоняем последний)
            if (event && event.target === this.debtSlider) {
                this.expensesSlider.value = Math.max(0, Math.min(100, exp + (100 - total)));
                this.investSlider.value = Math.max(0, 100 - debt - parseInt(this.expensesSlider.value));
            } else if (event && event.target === this.expensesSlider) {
                this.debtSlider.value = Math.max(0, Math.min(100, debt + (100 - total)));
                this.investSlider.value = Math.max(0, 100 - exp - parseInt(this.debtSlider.value));
            } else {
                this.debtSlider.value = Math.max(0, Math.min(100, debt + (100 - total)));
                this.expensesSlider.value = Math.max(0, 100 - inv - parseInt(this.debtSlider.value));
            }
            debt = parseInt(this.debtSlider.value);
            exp = parseInt(this.expensesSlider.value);
            inv = parseInt(this.investSlider.value);
        }

        this.debtPercent.textContent = debt;
        this.expensesPercent.textContent = exp;
        this.investPercent.textContent = inv;
    }

    // Сохранить распределение
    saveDistribution() {
        this.distribution = {
            debts: parseInt(this.debtSlider.value),
            expenses: parseInt(this.expensesSlider.value),
            investments: parseInt(this.investSlider.value)
        };
        this.saveData();
        this.showToast('Распределение сохранено', 'success');
    }

    // Добавление дохода
    addIncome() {
        const amount = parseFloat(this.incomeAmount.value);
        const period = this.incomePeriod.value;
        const source = this.incomeSource.value.trim() || 'Доход';

        if (!amount || amount <= 0) {
            this.showToast('Введите сумму', 'error');
            return;
        }

        const income = {
            id: Date.now(),
            amount,
            period,
            source,
            date: new Date().toISOString()
        };
        this.incomes.push(income);
        this.balance += amount;

        this.distributeIncome(amount);

        this.updateBalance();
        this.saveData();
        this.showToast('Доход добавлен', 'success');

        this.incomeAmount.value = '';
        this.incomeSource.value = '';
    }

    // Распределение дохода
    distributeIncome(amount) {
        const debtPart = (amount * this.distribution.debts) / 100;
        const expPart = (amount * this.distribution.expenses) / 100;
        const invPart = (amount * this.distribution.investments) / 100;

        if (debtPart > 0 && this.debts.length > 0) {
            this.payDebtsAuto(debtPart);
        }

        if (expPart > 0) {
            this.addExpense('Автоматические расходы', expPart);
        }

        if (invPart > 0 && this.investments.length > 0) {
            this.addToInvestments(invPart);
        }

        this.renderExpenses();
    }

    // Автоматическая оплата долгов
    payDebtsAuto(amount) {
        let remaining = amount;
        const sorted = [...this.debts].sort((a, b) => {
            const priority = { high: 3, medium: 2, low: 1 };
            return (priority[b.priority] - priority[a.priority]) ||
                   (new Date(a.deadline) - new Date(b.deadline));
        });

        for (let debt of sorted) {
            if (remaining <= 0) break;
            const payment = Math.min(remaining, debt.remaining);
            debt.remaining -= payment;
            remaining -= payment;
            if (debt.remaining <= 0) {
                this.debts = this.debts.filter(d => d.id !== debt.id);
            }
        }
    }

    // Добавление расхода
    addExpense(name, amount) {
        this.expenses.push({
            id: Date.now(),
            name,
            amount,
            date: new Date().toISOString()
        });
        if (this.expenses.length > 50) this.expenses = this.expenses.slice(-50);
    }

    // Добавление к инвестициям
    addToInvestments(amount) {
        if (this.investments.length === 0) return;
        const total = this.investments.reduce((s, inv) => s + inv.amount, 0);
        this.investments.forEach(inv => {
            const share = inv.amount / total;
            inv.currentValue = (inv.currentValue || inv.amount) + amount * share;
        });
    }

    // Добавление долга
    addDebt() {
        const name = this.debtName.value.trim();
        const amount = parseFloat(this.debtAmount.value);
        const interest = parseFloat(this.debtInterest.value) || 0;
        const deadline = this.debtDeadline.value;
        const priority = this.debtPriority.value;

        if (!name || !amount || amount <= 0) {
            this.showToast('Заполните название и сумму', 'error');
            return;
        }

        const debt = {
            id: Date.now(),
            name,
            amount,
            remaining: amount,
            interest,
            deadline,
            priority,
            date: new Date().toISOString()
        };
        this.debts.push(debt);
        this.saveData();
        this.renderDebts();
        this.updateRepaymentForecast();
        this.showToast('Долг добавлен', 'success');

        this.debtName.value = '';
        this.debtAmount.value = '';
        this.debtInterest.value = '';
        this.debtDeadline.value = '';
    }

    // Добавление инвестиции
    addInvestment() {
        const name = this.investName.value.trim();
        const amount = parseFloat(this.investAmount.value);
        const expectedReturn = parseFloat(this.investReturn.value) || 0;
        const risk = this.investRisk.value;
        const type = this.investType.value;

        if (!name || !amount || amount <= 0) {
            this.showToast('Заполните название и сумму', 'error');
            return;
        }

        const invest = {
            id: Date.now(),
            name,
            amount,
            currentValue: amount,
            expectedReturn,
            risk,
            type,
            date: new Date().toISOString()
        };
        this.investments.push(invest);
        this.saveData();
        this.renderInvestments();
        this.updateInvestForecast();
        this.showToast('Инвестиция добавлена', 'success');

        this.investName.value = '';
        this.investAmount.value = '';
        this.investReturn.value = '';
    }

    // Оплата долга вручную
    payDebt(id) {
        const debt = this.debts.find(d => d.id === id);
        if (!debt) return;

        const paymentStr = prompt(`Сумма платежа (макс. ${this.formatMoney(debt.remaining)}):`);
        if (!paymentStr) return;
        const payment = parseFloat(paymentStr);
        if (isNaN(payment) || payment <= 0 || payment > debt.remaining) {
            this.showToast('Некорректная сумма', 'error');
            return;
        }

        debt.remaining -= payment;
        this.balance -= payment;

        if (debt.remaining <= 0) {
            this.debts = this.debts.filter(d => d.id !== id);
        }

        this.addExpense(`Платёж по долгу "${debt.name}"`, payment);
        this.updateBalance();
        this.saveData();
        this.renderDebts();
        this.updateRepaymentForecast();
        this.showToast('Платёж выполнен', 'success');
    }

    // Удаление долга
    deleteDebt(id) {
        if (confirm('Удалить долг?')) {
            this.debts = this.debts.filter(d => d.id !== id);
            this.saveData();
            this.renderDebts();
            this.updateRepaymentForecast();
            this.showToast('Долг удалён', 'success');
        }
    }

    // Обновление стоимости инвестиции
    updateInvestmentValue(id) {
        const inv = this.investments.find(i => i.id === id);
        if (!inv) return;

        const newValue = prompt(`Новая стоимость (текущая ${this.formatMoney(inv.currentValue)}):`);
        if (!newValue) return;
        const val = parseFloat(newValue);
        if (isNaN(val) || val < 0) {
            this.showToast('Некорректное значение', 'error');
            return;
        }

        inv.currentValue = val;
        this.saveData();
        this.renderInvestments();
        this.updateInvestForecast();
        this.showToast('Стоимость обновлена', 'success');
    }

    // Удаление инвестиции
    deleteInvestment(id) {
        if (confirm('Удалить инвестицию?')) {
            this.investments = this.investments.filter(i => i.id !== id);
            this.saveData();
            this.renderInvestments();
            this.updateInvestForecast();
            this.showToast('Инвестиция удалена', 'success');
        }
    }

    // Форматирование денег
    formatMoney(amount) {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    // Обновление баланса в UI
    updateBalance() {
        this.balanceEl.textContent = this.formatMoney(this.balance);
    }

    // Рендер расходов
    renderExpenses() {
        const recent = this.expenses.slice(-5).reverse();
        if (recent.length === 0) {
            this.expensesListEl.innerHTML = '<div class="list-placeholder">Нет расходов</div>';
            return;
        }
        this.expensesListEl.innerHTML = recent.map(e => `
            <div class="debt-item" style="border-left-color: var(--warning);">
                <div style="display:flex; justify-content:space-between;">
                    <span>${e.name}</span>
                    <span style="color:var(--warning); font-weight:600;">${this.formatMoney(e.amount)}</span>
                </div>
                <div style="font-size:12px; color:var(--text-secondary);">${new Date(e.date).toLocaleString()}</div>
            </div>
        `).join('');
    }

    // Рендер долгов
    renderDebts() {
        if (this.debts.length === 0) {
            this.debtsListEl.innerHTML = '<div class="list-placeholder">Нет долгов</div>';
            return;
        }

        this.debtsListEl.innerHTML = this.debts.map(debt => {
            const paidPercent = ((debt.amount - debt.remaining) / debt.amount * 100).toFixed(1);
            const priorityColor = debt.priority === 'high' ? 'var(--danger)' : debt.priority === 'medium' ? 'var(--warning)' : 'var(--success)';
            return `
                <div class="debt-item" style="border-left-color: ${priorityColor};">
                    <div class="debt-header">
                        <span class="debt-name">${debt.name}</span>
                        <span class="debt-amount">${this.formatMoney(debt.remaining)}</span>
                    </div>
                    <div class="debt-details">
                        <span class="badge">${debt.priority === 'high' ? '🔴' : debt.priority === 'medium' ? '🟡' : '🟢'} ${debt.priority}</span>
                        <span>💰 ${this.formatMoney(debt.amount)}</span>
                        ${debt.interest ? `<span>📊 ${debt.interest}%</span>` : ''}
                        ${debt.deadline ? `<span>📅 ${new Date(debt.deadline).toLocaleDateString()}</span>` : ''}
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${paidPercent}%"></div>
                    </div>
                    <div class="debt-actions">
                        <button class="btn-success" onclick="app.payDebt(${debt.id})">💰 Оплатить</button>
                        <button class="btn-danger" onclick="app.deleteDebt(${debt.id})">🗑️ Удалить</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Прогноз погашения долгов
    updateRepaymentForecast() {
        if (this.debts.length === 0) {
            this.repaymentForecastEl.innerHTML = '<div class="forecast-card">Нет долгов</div>';
            return;
        }

        const totalDebt = this.debts.reduce((s, d) => s + d.remaining, 0);
        const monthlyPayment = this.getMonthlyDebtPayment();

        if (monthlyPayment <= 0) {
            this.repaymentForecastEl.innerHTML = '<div class="forecast-card">Добавьте доход для расчёта</div>';
            return;
        }

        const months = Math.ceil(totalDebt / monthlyPayment);
        const years = Math.floor(months / 12);
        const remainMonths = months % 12;

        let timeStr = '';
        if (years > 0) timeStr += `${years} ${this.plural(years, 'год', 'года', 'лет')} `;
        if (remainMonths > 0) timeStr += `${remainMonths} ${this.plural(remainMonths, 'месяц', 'месяца', 'месяцев')}`;

        this.repaymentForecastEl.innerHTML = `
            <div class="forecast-card">
                <div>💰 Общий долг: ${this.formatMoney(totalDebt)}</div>
                <div>📆 Ежемесячный платёж: ${this.formatMoney(monthlyPayment)}</div>
                <div style="font-size:28px; font-weight:bold; margin:10px 0;">${timeStr}</div>
                <div>до полного погашения</div>
            </div>
        `;
    }

    // Среднемесячный платёж по долгам из доходов
    getMonthlyDebtPayment() {
        let monthly = 0;
        this.incomes.forEach(inc => {
            if (inc.period === 'daily') monthly += inc.amount * 30;
            else if (inc.period === 'weekly') monthly += inc.amount * 4.33;
            else if (inc.period === 'monthly') monthly += inc.amount;
            else if (inc.period === 'yearly') monthly += inc.amount / 12;
        });
        return (monthly * this.distribution.debts) / 100;
    }

    // Рендер инвестиций
    renderInvestments() {
        if (this.investments.length === 0) {
            this.investmentsListEl.innerHTML = '<div class="list-placeholder">Нет инвестиций</div>';
            return;
        }

        this.investmentsListEl.innerHTML = this.investments.map(inv => {
            const profit = inv.currentValue - inv.amount;
            const profitPercent = ((profit / inv.amount) * 100).toFixed(1);
            const riskColor = inv.risk === 'low' ? 'var(--success)' : inv.risk === 'medium' ? 'var(--warning)' : 'var(--danger)';
            return `
                <div class="invest-item" style="border-left-color: ${riskColor};">
                    <div class="invest-header">
                        <span class="invest-name">${inv.name}</span>
                        <span class="${profit >= 0 ? 'profit' : 'loss'}">${profit >= 0 ? '+' : ''}${this.formatMoney(profit)}</span>
                    </div>
                    <div class="invest-details">
                        <span>💰 ${this.formatMoney(inv.amount)}</span>
                        <span>📈 ${this.formatMoney(inv.currentValue)}</span>
                        <span class="${profit >= 0 ? 'profit' : 'loss'}">${profitPercent}%</span>
                    </div>
                    <div class="invest-details">
                        <span>🎯 ${inv.expectedReturn}% год.</span>
                        <span>${inv.type}</span>
                        <span>${inv.risk === 'low' ? '🟢' : inv.risk === 'medium' ? '🟡' : '🔴'}</span>
                    </div>
                    <div class="invest-actions">
                        <button class="btn-success" onclick="app.updateInvestmentValue(${inv.id})">📈 Обновить</button>
                        <button class="btn-danger" onclick="app.deleteInvestment(${inv.id})">🗑️ Удалить</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Прогноз доходности инвестиций
    updateInvestForecast() {
        if (this.investments.length === 0) {
            this.investForecastEl.innerHTML = '<div class="forecast-card">Нет инвестиций</div>';
            return;
        }

        const totalInvested = this.investments.reduce((s, i) => s + i.amount, 0);
        const totalCurrent = this.investments.reduce((s, i) => s + i.currentValue, 0);
        const totalProfit = totalCurrent - totalInvested;
        const profitPercent = ((totalProfit / totalInvested) * 100).toFixed(1);

        const expectedYearly = this.investments.reduce((s, i) => s + (i.amount * i.expectedReturn / 100), 0);

        this.investForecastEl.innerHTML = `
            <div class="forecast-card">
                <div>Инвестировано: ${this.formatMoney(totalInvested)}</div>
                <div>Текущая стоимость: ${this.formatMoney(totalCurrent)}</div>
                <div class="${totalProfit >= 0 ? 'profit' : 'loss'}">Прибыль: ${totalProfit >= 0 ? '+' : ''}${this.formatMoney(totalProfit)} (${profitPercent}%)</div>
                <div>Ожидаемый годовой доход: ${this.formatMoney(expectedYearly)}</div>
            </div>
        `;
    }

    // Рендер статистики
    renderStats() {
        const totalDebt = this.debts.reduce((s, d) => s + d.remaining, 0);
        const totalInvested = this.investments.reduce((s, i) => s + i.amount, 0);
        const totalCurrent = this.investments.reduce((s, i) => s + i.currentValue, 0);
        const totalExpenses = this.expenses.reduce((s, e) => s + e.amount, 0);
        const monthlyIncome = this.calcMonthlyIncome();

        const stats = [
            { label: 'Ежемесячный доход', value: this.formatMoney(monthlyIncome) },
            { label: 'Общий долг', value: this.formatMoney(totalDebt) },
            { label: 'Инвестиции', value: this.formatMoney(totalCurrent) },
            { label: 'Прибыль инвестиций', value: this.formatMoney(totalCurrent - totalInvested), className: totalCurrent - totalInvested >= 0 ? 'profit' : 'loss' },
            { label: 'Всего расходов', value: this.formatMoney(totalExpenses) },
            { label: 'Баланс', value: this.formatMoney(this.balance) }
        ];

        this.statsGrid.innerHTML = stats.map(s => `
            <div class="stat-card">
                <div class="stat-label">${s.label}</div>
                <div class="stat-value ${s.className || ''}">${s.value}</div>
            </div>
        `).join('');
    }

    // Расчёт месячного дохода
    calcMonthlyIncome() {
        let monthly = 0;
        this.incomes.forEach(inc => {
            if (inc.period === 'daily') monthly += inc.amount * 30;
            else if (inc.period === 'weekly') monthly += inc.amount * 4.33;
            else if (inc.period === 'monthly') monthly += inc.amount;
            else if (inc.period === 'yearly') monthly += inc.amount / 12;
        });
        return monthly;
    }

    // Советы
    updateTips() {
        const totalDebt = this.debts.reduce((s, d) => s + d.remaining, 0);
        const monthlyIncome = this.calcMonthlyIncome();
        const emergencyFund = monthlyIncome * 3;
        const hasInvestments = this.investments.length > 0;

        let tip = '';
        if (totalDebt > 0) {
            if (totalDebt > monthlyIncome * 6) tip = '⚠️ У вас высокая долговая нагрузка. Постарайтесь увеличить выплаты по долгам.';
            else tip = '✅ Долговая нагрузка в норме. Продолжайте выплаты.';
        } else {
            tip = '🎉 У вас нет долгов! Отлично!';
        }

        if (this.balance < emergencyFund) {
            tip += ' Создайте подушку безопасности (3-6 месячных доходов).';
        }

        if (!hasInvestments) {
            tip += ' Начните инвестировать, чтобы сохранить и приумножить капитал.';
        }

        this.tipsEl.innerHTML = `<div class="tips-card">💡 ${tip}</div>`;
    }

    // Обновление всего UI
    updateAllUI() {
        this.updateBalance();
        this.updateSliderLabels();
        this.renderExpenses();
        this.renderDebts();
        this.renderInvestments();
        this.updateRepaymentForecast();
        this.updateInvestForecast();
        this.renderStats();
        this.updateTips();
    }

    // Показ уведомления
    showToast(msg, type = 'info') {
        // Простой alert, можно заменить на кастомный тост
        alert(msg);
    }

    // Склонение числительных
    plural(n, one, few, many) {
        n = Math.abs(n) % 100;
        const n1 = n % 10;
        if (n > 10 && n < 20) return many;
        if (n1 > 1 && n1 < 5) return few;
        if (n1 === 1) return one;
        return many;
    }
}

// Глобальный экземпляр для вызова из HTML (onclick)
const app = new FinanceApp();