// UI MODULE - Complete UI rendering with multi-currency support

const translations = {
    en: {
        nav_dashboard: "Dashboard", nav_transactions: "Transactions", nav_budgets: "Budgets",
        nav_goals: "Goals", nav_simulation: "Simulator", nav_reports: "Reports", nav_settings: "Settings",
        add_transaction: "Add Transaction", edit_transaction: "Edit Transaction", description: "Description",
        amount: "Amount", type: "Type", category: "Category", subcategory: "Sub Category",
        family_member: "Family Member", date: "Date", notes: "Notes", save: "Save", cancel: "Cancel",
        expense: "Expense", income: "Income", manage_budgets: "Manage Budgets", add_new_budget: "Add New Budget",
        add: "Add", savings_goal: "Savings Goal", goal_name: "Goal Name", target_amount: "Target Amount",
        current_saved: "Current Saved", save_goal: "Save Goal", manage_family: "Manage Family Members",
        total_income: "Total Income", total_expense: "Total Expense", net_savings: "Net Savings",
        health_status: "Financial Health", family_combined: "Family Combined", budget_status: "Budget Status",
        financial_insights: "Financial Insights", action_plan: "Action Plan", simulation: "Savings Simulator",
        monthly_saving: "Monthly Saving", target_goal: "Target Goal", calculate: "Calculate",
        export_excel: "Export to Excel", export_json: "Export JSON", import_json: "Import JSON",
        reset_data: "Reset All Data", family_members: "Family Members", about: "About Finwise",
        no_transactions: "No transactions yet", no_budgets: "No budgets for this month", no_goals: "No savings goals yet",
        start_recording: "Start Recording", edit: "Edit", delete: "Delete", currency_settings: "Currency Settings",
        select_currency: "Select Currency", custom_currency: "Custom Currency", preview: "Preview"
    },
    id: {
        nav_dashboard: "Beranda", nav_transactions: "Transaksi", nav_budgets: "Anggaran",
        nav_goals: "Tujuan", nav_simulation: "Simulasi", nav_reports: "Laporan", nav_settings: "Pengaturan",
        add_transaction: "Tambah Transaksi", edit_transaction: "Edit Transaksi", description: "Deskripsi",
        amount: "Jumlah", type: "Tipe", category: "Kategori", subcategory: "Sub Kategori",
        family_member: "Anggota Keluarga", date: "Tanggal", notes: "Catatan", save: "Simpan", cancel: "Batal",
        expense: "Pengeluaran", income: "Pemasukan", manage_budgets: "Kelola Anggaran", add_new_budget: "Tambah Anggaran",
        add: "Tambah", savings_goal: "Tujuan Tabungan", goal_name: "Nama Tujuan", target_amount: "Target Jumlah",
        current_saved: "Terkumpul", save_goal: "Simpan Tujuan", manage_family: "Kelola Anggota",
        total_income: "Total Pemasukan", total_expense: "Total Pengeluaran", net_savings: "Tabungan Bersih",
        health_status: "Kesehatan Finansial", family_combined: "Gabungan Keluarga", budget_status: "Status Anggaran",
        financial_insights: "Wawasan Finansial", action_plan: "Rencana Aksi", simulation: "Simulasi Tabungan",
        monthly_saving: "Tabungan Per Bulan", target_goal: "Target Tujuan", calculate: "Hitung",
        export_excel: "Ekspor ke Excel", export_json: "Ekspor JSON", import_json: "Impor JSON",
        reset_data: "Reset Semua Data", family_members: "Anggota Keluarga", about: "Tentang Finwise",
        no_transactions: "Belum ada transaksi", no_budgets: "Belum ada anggaran", no_goals: "Belum ada tujuan",
        start_recording: "Mulai Mencatat", edit: "Edit", delete: "Hapus", currency_settings: "Pengaturan Mata Uang",
        select_currency: "Pilih Mata Uang", custom_currency: "Mata Uang Kustom", preview: "Pratinjau"
    }
};

let currentLang = 'en';

const UI = {
    currentView: 'dashboard',
    
    setLanguage(lang) {
        currentLang = lang;
        Storage.setLanguage(lang);
        const indicator = document.getElementById('langIndicator');
        if (indicator) indicator.innerText = lang.toUpperCase();
        this.updateAllTexts();
    },
    
    getText(key) {
        return translations[currentLang][key] || translations['en'][key] || key;
    },
    
    updateAllTexts() {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (key) el.innerText = this.getText(key);
        });
        this.refreshAllViews();
    },
    
    formatCurrency(amount) {
        const currency = Storage.getCurrency();
        if (!currency) return `Rp ${amount.toLocaleString()}`;
        
        try {
            return new Intl.NumberFormat(currency.locale, {
                style: 'currency',
                currency: currency.code,
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(amount);
        } catch(e) {
            return `${currency.symbol} ${amount.toLocaleString()}`;
        }
    },
    
    formatCurrencyDecimal(amount) {
        const currency = Storage.getCurrency();
        if (!currency) return `Rp ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        
        try {
            return new Intl.NumberFormat(currency.locale, {
                style: 'currency',
                currency: currency.code,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
        } catch(e) {
            return `${currency.symbol} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        }
    },
    
    showNotification(message, type = 'info') {
        const toast = document.getElementById('notificationToast');
        const toastMsg = document.getElementById('toastMessage');
        if (toast && toastMsg) {
            toastMsg.innerText = message;
            toast.classList.remove('hidden');
            toast.style.background = type === 'danger' ? '#ef4444' : type === 'warning' ? '#f59e0b' : '#3b82f6';
            setTimeout(() => toast.classList.add('hidden'), 4000);
        }
    },
    
    refreshAllViews() {
        if (this.currentView === 'dashboard') this.renderDashboard();
        else if (this.currentView === 'transactions') this.renderTransactions();
        else if (this.currentView === 'budgets') this.renderBudgets();
        else if (this.currentView === 'goals') this.renderGoals();
        else if (this.currentView === 'simulation') this.renderSimulation();
        else if (this.currentView === 'reports') this.renderReports();
        else if (this.currentView === 'settings') this.renderSettings();
    },
    
    renderDashboard() {
        const activeUser = Storage.getActiveUser();
        const users = Storage.getUsers();
        const transactions = Storage.getTransactions();
        const budgets = Storage.getBudgets().filter(b => b.month === FinancialAdvisor.getCurrentMonth());
        const currentMonth = FinancialAdvisor.getCurrentMonth();
        const previousMonth = FinancialAdvisor.getPreviousMonth();
        
        const userTxns = transactions.filter(t => t.userId === activeUser);
        const totalInc = userTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const totalExp = userTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        
        const healthAnalysis = FinancialAdvisor.getFinancialHealthAnalysis(userTxns, budgets, currentMonth);
        const insights = FinancialAdvisor.generateInsights(userTxns, budgets, currentMonth, previousMonth);
        const actionPlan = FinancialAdvisor.getActionPlan(healthAnalysis);
        const anomalies = FinancialAdvisor.detectAnomalies(userTxns, currentMonth, previousMonth);
        const budgetWarnings = FinancialAdvisor.detectBudgetWarnings(budgets, userTxns, currentMonth);
        
        const familyInc = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const familyExp = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        
        const statusColors = { success: '#10b981', warning: '#f59e0b', danger: '#ef4444', secondary: '#94a3b8' };
        
        const html = `
            <div class="dashboard-container">
                <div class="stats-grid">
                    <div class="stat-card"><div class="stat-icon"><i class="fas fa-arrow-up"></i></div><div class="stat-info"><div class="stat-title">${this.getText('total_income')}</div><div class="stat-value amount">${this.formatCurrency(totalInc)}</div></div></div>
                    <div class="stat-card"><div class="stat-icon"><i class="fas fa-arrow-down"></i></div><div class="stat-info"><div class="stat-title">${this.getText('total_expense')}</div><div class="stat-value amount">${this.formatCurrency(totalExp)}</div></div></div>
                    <div class="stat-card"><div class="stat-icon"><i class="fas fa-piggy-bank"></i></div><div class="stat-info"><div class="stat-title">${this.getText('net_savings')}</div><div class="stat-value amount">${this.formatCurrency(totalInc - totalExp)}</div></div></div>
                    <div class="stat-card health-card" style="border-left-color: ${statusColors[healthAnalysis.color]}"><div class="stat-icon"><i class="fas ${healthAnalysis.icon}"></i></div><div class="stat-info"><div class="stat-title">${this.getText('health_status')}</div><div class="health-status" style="color: ${statusColors[healthAnalysis.color]}">${healthAnalysis.status}</div><div class="stat-description">${healthAnalysis.recommendation}</div></div></div>
                </div>
                
                <div class="family-card"><div class="stat-title"><i class="fas fa-users"></i> ${this.getText('family_combined')}</div><div class="family-stats"><span>📈 ${this.formatCurrency(familyInc)}</span><span>📉 ${this.formatCurrency(familyExp)}</span><span>💎 ${this.formatCurrency(familyInc - familyExp)}</span></div></div>
                
                ${healthAnalysis.budgetStatus ? `<div class="budget-status-card"><div class="stat-title"><i class="fas fa-chart-pie"></i> ${this.getText('budget_status')}</div><div class="budget-status-text">${healthAnalysis.budgetStatus}</div></div>` : ''}
                
                <div class="charts-grid" id="chartContainer">
                    <div class="chart-card"><h4>Monthly Trend / Tren Bulanan</h4><canvas id="trendChart" width="400" height="250"></canvas></div>
                    <div class="chart-card"><h4>Expense by Category</h4><canvas id="categoryChart" width="400" height="250"></canvas></div>
                    <div class="chart-card"><h4>Income vs Expense</h4><canvas id="comparisonChart" width="400" height="250"></canvas></div>
                </div>
                
                <div class="insights-card"><div class="card-header"><i class="fas fa-brain"></i><h3>${this.getText('financial_insights')}</h3></div><div class="insights-list">${insights.map(i => `<div class="insight-item ${i.critical ? 'critical' : ''}"><div class="insight-icon"><i class="fas ${i.type === 'warning' ? 'fa-exclamation-triangle' : i.type === 'danger' ? 'fa-skull-crossbones' : i.type === 'success' ? 'fa-check-circle' : 'fa-lightbulb'}"></i></div><div class="insight-content"><div class="insight-text">${i.text}</div></div></div>`).join('')}</div></div>
                
                ${actionPlan.length > 0 ? `<div class="action-plan-card"><div class="card-header"><i class="fas fa-clipboard-list"></i><h3>${this.getText('action_plan')}</h3></div><div class="action-list">${actionPlan.map(action => `<div class="action-item priority-${action.priority}"><i class="fas fa-arrow-right"></i><span>${action.text}</span></div>`).join('')}</div></div>` : ''}
            </div>
        `;
        
        document.getElementById('mainContent').innerHTML = html;
        
        setTimeout(() => {
            const monthlyData = ChartManager.getMonthlyData(transactions);
            const categoryData = ChartManager.getCategoryData(transactions, currentMonth);
            ChartManager.createTrendChart(monthlyData);
            ChartManager.createCategoryChart(categoryData);
            ChartManager.createComparisonChart(monthlyData);
        }, 100);
        
        anomalies.forEach(a => this.showNotification(a.message, 'warning'));
        budgetWarnings.forEach(w => this.showNotification(w.message, 'danger'));
    },
    
    renderTransactions() {
        const activeUser = Storage.getActiveUser();
        let txns = Storage.getTransactions().filter(t => t.userId === activeUser).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        
        const html = `
            <div class="transactions-header">
                <button id="addTransactionBtn" class="btn-primary"><i class="fas fa-plus"></i> ${this.getText('add_transaction')}</button>
                <button id="quickAddHeaderBtn" class="btn-secondary"><i class="fas fa-bolt"></i> Quick Add</button>
                <span class="txn-count">${txns.length} transactions</span>
            </div>
            ${txns.length === 0 ? `<div class="empty-state"><i class="fas fa-receipt"></i><p>${this.getText('no_transactions')}</p><button class="btn-secondary" onclick="UI.openTransactionModal()">${this.getText('start_recording')}</button></div>` : `
            <div class="transactions-grid">${txns.map(t => `
                <div class="transaction-card ${t.type}">
                    <div class="txn-card-header">
                        <span class="txn-card-desc">${this.escapeHtml(t.desc)}</span>
                        <span class="txn-card-amount ${t.type}">${t.type === 'income' ? '+' : '-'} ${this.formatCurrency(t.amount)}</span>
                    </div>
                    <div class="txn-card-meta">
                        <span><i class="fas fa-tag"></i> ${t.category}</span>
                        ${t.subCategory ? `<span><i class="fas fa-tags"></i> ${this.escapeHtml(t.subCategory)}</span>` : ''}
                        ${t.note ? `<span><i class="fas fa-sticky-note"></i> ${this.escapeHtml(t.note)}</span>` : ''}
                    </div>
                    <div class="txn-card-footer">
                        <span class="txn-card-date"><i class="fas fa-calendar"></i> ${t.date || '-'}</span>
                        <div class="txn-card-actions">
                            <button class="btn-icon edit-txn" data-id="${t.id}" title="${this.getText('edit')}"><i class="fas fa-edit"></i></button>
                            <button class="btn-icon delete-txn" data-id="${t.id}" title="${this.getText('delete')}"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            `).join('')}</div>`}
        `;
        
        document.getElementById('mainContent').innerHTML = html;
        
        document.getElementById('addTransactionBtn')?.addEventListener('click', () => this.openTransactionModal());
        document.getElementById('quickAddHeaderBtn')?.addEventListener('click', () => this.openQuickAddModal());
        document.querySelectorAll('.edit-txn').forEach(btn => btn.addEventListener('click', (e) => this.openTransactionModal(btn.dataset.id)));
        document.querySelectorAll('.delete-txn').forEach(btn => btn.addEventListener('click', (e) => { 
            if(confirm('Delete this transaction?')){ 
                Storage.deleteTransaction(btn.dataset.id); 
                this.renderTransactions(); 
                if (this.currentView === 'dashboard') this.renderDashboard();
            } 
        }));
    },
    
    openQuickAddModal() {
        const modal = document.getElementById('quickAddModal');
        if (modal) modal.classList.remove('hidden');
        
        document.querySelectorAll('.quick-expense, .quick-income').forEach(btn => {
            btn.removeEventListener('click', this.handleQuickAdd);
            btn.addEventListener('click', this.handleQuickAdd.bind(this));
        });
        
        const customBtn = document.getElementById('quickAddCustom');
        if (customBtn) {
            customBtn.removeEventListener('click', this.handleCustomQuickAdd);
            customBtn.addEventListener('click', this.handleCustomQuickAdd.bind(this));
        }
    },
    
    handleQuickAdd(e) {
        const btn = e.currentTarget;
        const amount = parseFloat(btn.dataset.amount);
        const category = btn.dataset.category;
        const type = btn.classList.contains('quick-income') ? 'income' : 'expense';
        const desc = type === 'income' ? 'Quick Income' : 'Quick Expense';
        
        const txn = {
            id: '',
            desc: desc,
            amount: amount,
            type: type,
            category: category,
            subCategory: '',
            userId: Storage.getActiveUser(),
            date: new Date().toISOString().slice(0, 10),
            note: 'Quick add'
        };
        
        Storage.saveTransaction(txn);
        document.getElementById('quickAddModal')?.classList.add('hidden');
        if (this.currentView === 'transactions') this.renderTransactions();
        else this.renderDashboard();
        this.showNotification(`${type === 'income' ? '+' : '-'} ${this.formatCurrency(amount)} added`, 'success');
    },
    
    handleCustomQuickAdd() {
        const desc = document.getElementById('quickDesc')?.value;
        const amount = parseFloat(document.getElementById('quickAmount')?.value);
        const type = document.getElementById('quickType')?.value;
        
        if (!desc || !amount || isNaN(amount)) {
            this.showNotification('Please fill description and amount', 'warning');
            return;
        }
        
        const txn = {
            id: '',
            desc: desc,
            amount: amount,
            type: type,
            category: type === 'income' ? 'Income' : 'Other',
            subCategory: '',
            userId: Storage.getActiveUser(),
            date: new Date().toISOString().slice(0, 10),
            note: 'Quick add'
        };
        
        Storage.saveTransaction(txn);
        document.getElementById('quickAddModal')?.classList.add('hidden');
        document.getElementById('quickDesc').value = '';
        document.getElementById('quickAmount').value = '';
        if (this.currentView === 'transactions') this.renderTransactions();
        else this.renderDashboard();
        this.showNotification(`${type === 'income' ? '+' : '-'} ${this.formatCurrency(amount)} added`, 'success');
    },
    
    openTransactionModal(id = null) {
        const modal = document.getElementById('transactionModal');
        const userSelect = document.getElementById('txnUserId');
        userSelect.innerHTML = Storage.getUsers().map(u => `<option value="${u.id}">${this.escapeHtml(u.name)}</option>`).join('');
        document.getElementById('txnDate').value = new Date().toISOString().slice(0, 10);
        
        if (id) {
            const txn = Storage.getTransactions().find(t => t.id === id);
            if (txn) {
                document.getElementById('txnId').value = txn.id;
                document.getElementById('txnDesc').value = txn.desc;
                document.getElementById('txnAmount').value = txn.amount;
                document.getElementById('txnType').value = txn.type;
                document.getElementById('txnCategory').value = txn.category;
                document.getElementById('txnSubCategory').value = txn.subCategory || '';
                document.getElementById('txnUserId').value = txn.userId;
                document.getElementById('txnDate').value = txn.date || new Date().toISOString().slice(0, 10);
                document.getElementById('txnNote').value = txn.note || '';
                document.getElementById('modalTitle').innerHTML = `<i class="fas fa-edit"></i> ${this.getText('edit_transaction')}`;
            }
        } else {
            document.getElementById('transactionForm').reset();
            document.getElementById('txnId').value = '';
            document.getElementById('modalTitle').innerHTML = `<i class="fas fa-plus-circle"></i> ${this.getText('add_transaction')}`;
        }
        modal.classList.remove('hidden');
    },
    
    saveTransactionFromForm() {
        const txn = {
            id: document.getElementById('txnId').value,
            desc: document.getElementById('txnDesc').value,
            amount: parseFloat(document.getElementById('txnAmount').value),
            type: document.getElementById('txnType').value,
            category: document.getElementById('txnCategory').value,
            subCategory: document.getElementById('txnSubCategory').value,
            userId: document.getElementById('txnUserId').value,
            date: document.getElementById('txnDate').value || new Date().toISOString().slice(0, 10),
            note: document.getElementById('txnNote').value
        };
        if (!txn.desc || !txn.amount || isNaN(txn.amount)) { 
            this.showNotification('Fill description and valid amount', 'warning');
            return; 
        }
        Storage.saveTransaction(txn);
        document.getElementById('transactionModal').classList.add('hidden');
        if (this.currentView === 'transactions') this.renderTransactions();
        else this.renderDashboard();
        this.showNotification('Transaction saved!', 'success');
    },
    
    renderBudgets() {
        const currentMonth = FinancialAdvisor.getCurrentMonth();
        let budgets = Storage.getBudgets().filter(b => b.month === currentMonth);
        const transactions = Storage.getTransactions();
        
        const html = `
            <div class="budgets-header">
                <button id="manageBudgetsBtn" class="btn-primary"><i class="fas fa-sliders-h"></i> ${this.getText('manage_budgets')}</button>
                <span class="budget-month">${currentMonth.replace('-', ' / ')}</span>
            </div>
            ${budgets.length === 0 ? `<div class="empty-state"><i class="fas fa-wallet"></i><p>${this.getText('no_budgets')}</p><button class="btn-secondary" onclick="UI.openBudgetModal()">${this.getText('add_new_budget')}</button></div>` :
            `<div class="budgets-grid">${budgets.map(b => { 
                const spent = transactions.filter(t => t.category === b.category && t.type === 'expense' && t.date?.startsWith(currentMonth)).reduce((s, t) => s + t.amount, 0); 
                const remain = b.amount - spent; 
                const percent = Math.min(100, (spent / b.amount) * 100);
                const isWarning = remain > 0 && remain < (b.amount * 0.1);
                return `<div class="budget-card ${remain < 0 ? 'overspent' : ''}">
                    <div class="budget-header"><span class="budget-category">${b.category}</span><span class="budget-amount">${this.formatCurrency(b.amount)}</span></div>
                    <div class="progress-bar"><div class="progress-fill ${remain < 0 ? 'danger' : isWarning ? 'warning' : ''}" style="width: ${percent}%"></div></div>
                    <div class="budget-stats"><span>Spent: ${this.formatCurrency(spent)}</span>
                    <span class="${remain < 0 ? 'danger-text' : isWarning ? 'warning-text' : 'success-text'}">${remain < 0 ? `Over ${this.formatCurrency(Math.abs(remain))}` : `Remaining: ${this.formatCurrency(remain)}`}</span></div>
                </div>`; }).join('')}</div>`}
        `;
        document.getElementById('mainContent').innerHTML = html;
        document.getElementById('manageBudgetsBtn')?.addEventListener('click', () => this.openBudgetModal());
    },
    
    openBudgetModal() {
        const currentMonth = FinancialAdvisor.getCurrentMonth();
        let budgets = Storage.getBudgets().filter(b => b.month === currentMonth);
        const modal = document.getElementById('budgetModal');
        const container = document.getElementById('budgetListContainer');
        container.innerHTML = budgets.map(b => `<div class="budget-edit-item"><span><strong>${b.category}</strong></span><div class="budget-edit-controls"><input type="number" id="edit-budget-${b.category.replace(/\s/g, '')}" value="${b.amount}" step="10000" class="budget-input"><button class="btn-icon update-budget" data-cat="${b.category}"><i class="fas fa-save"></i></button><button class="btn-icon delete-budget" data-cat="${b.category}"><i class="fas fa-trash"></i></button></div></div>`).join('');
        document.querySelectorAll('.update-budget').forEach(btn => btn.addEventListener('click', () => { const cat = btn.dataset.cat; const input = document.getElementById(`edit-budget-${cat.replace(/\s/g, '')}`); const newAmount = parseFloat(input.value); if (newAmount > 0) { Storage.addBudget({ category: cat, amount: newAmount, month: currentMonth }); this.openBudgetModal(); this.renderBudgets(); } }));
        document.querySelectorAll('.delete-budget').forEach(btn => btn.addEventListener('click', () => { Storage.deleteBudget(btn.dataset.cat, currentMonth); this.openBudgetModal(); this.renderBudgets(); }));
        document.getElementById('addBudgetBtn').onclick = () => { const cat = document.getElementById('newBudgetCategory').value; const amount = parseFloat(document.getElementById('newBudgetAmount').value); if (amount > 0) { Storage.addBudget({ category: cat, amount: amount, month: currentMonth }); this.openBudgetModal(); this.renderBudgets(); document.getElementById('newBudgetAmount').value = ''; } else alert('Enter valid amount'); };
        modal.classList.remove('hidden');
    },
    
    renderGoals() {
        let goals = Storage.getGoals();
        const html = `<div class="goals-header"><button id="addGoalBtn" class="btn-primary"><i class="fas fa-plus"></i> ${this.getText('savings_goal')}</button></div>
            ${goals.length === 0 ? `<div class="empty-state"><i class="fas fa-bullseye"></i><p>${this.getText('no_goals')}</p><button class="btn-secondary" onclick="UI.openGoalModal()">${this.getText('savings_goal')}</button></div>` :
            `<div class="goals-grid">${goals.map(g => { const percent = (g.current / g.target) * 100; return `<div class="goal-card"><div class="goal-header"><h4><i class="fas fa-flag-checkered"></i> ${this.escapeHtml(g.name)}</h4><button class="btn-icon delete-goal" data-id="${g.id}"><i class="fas fa-trash"></i></button></div><div class="progress-bar"><div class="progress-fill" style="width: ${Math.min(100, percent)}%"></div></div><div class="goal-stats"><span>${this.formatCurrency(g.current)}</span><span>of ${this.formatCurrency(g.target)}</span><span class="goal-percent">${percent.toFixed(1)}%</span></div></div>`; }).join('')}</div>`}`;
        document.getElementById('mainContent').innerHTML = html;
        document.getElementById('addGoalBtn')?.addEventListener('click', () => this.openGoalModal());
        document.querySelectorAll('.delete-goal').forEach(btn => btn.addEventListener('click', () => { if(confirm('Delete this goal?')){ Storage.deleteGoal(btn.dataset.id); this.renderGoals(); } }));
    },
    
    openGoalModal(id = null) {
        const modal = document.getElementById('goalModal');
        if (id) { const goal = Storage.getGoals().find(g => g.id === id); if (goal) { document.getElementById('goalId').value = goal.id; document.getElementById('goalName').value = goal.name; document.getElementById('goalTarget').value = goal.target; document.getElementById('goalCurrent').value = goal.current; } }
        else { document.getElementById('goalForm').reset(); document.getElementById('goalId').value = ''; }
        modal.classList.remove('hidden');
    },
    
    saveGoalFromForm() {
        const goal = { id: document.getElementById('goalId').value, name: document.getElementById('goalName').value, target: parseFloat(document.getElementById('goalTarget').value), current: parseFloat(document.getElementById('goalCurrent').value) };
        if (!goal.name || !goal.target || isNaN(goal.target)) { alert('Fill goal name and target'); return; }
        Storage.saveGoal(goal);
        document.getElementById('goalModal').classList.add('hidden');
        this.renderGoals();
    },
    
    renderSimulation() {
        const html = `<div class="simulation-container"><div class="simulation-card"><div class="card-header"><i class="fas fa-chart-line"></i><h3>${this.getText('simulation')}</h3></div><div class="sim-input-group"><label><i class="fas fa-money-bill-wave"></i> ${this.getText('monthly_saving')}</label><input type="number" id="simMonthly" placeholder="e.g., 500000" step="50000" class="sim-input"></div><div class="sim-input-group"><label><i class="fas fa-bullseye"></i> ${this.getText('target_goal')}</label><input type="number" id="simTarget" placeholder="e.g., 10000000" step="1000000" class="sim-input" value="10000000"></div><button id="simulateBtn" class="btn-primary btn-large"><i class="fas fa-calculator"></i> ${this.getText('calculate')}</button><div id="simResult" class="sim-result hidden"></div></div><div class="simulation-tips"><div class="card-header"><i class="fas fa-lightbulb"></i><h3>Savings Tips</h3></div><ul class="tips-list"><li><i class="fas fa-check-circle"></i> Start small but stay consistent</li><li><i class="fas fa-check-circle"></i> Automate transfers to savings account</li><li><i class="fas fa-check-circle"></i> Reduce one lifestyle expense per day</li><li><i class="fas fa-check-circle"></i> Track every expense for awareness</li></ul></div></div>`;
        document.getElementById('mainContent').innerHTML = html;
        document.getElementById('simulateBtn')?.addEventListener('click', () => { const monthly = parseFloat(document.getElementById('simMonthly').value); const target = parseFloat(document.getElementById('simTarget').value) || 10000000; if (isNaN(monthly) || monthly <= 0) alert('Enter valid monthly savings amount'); else { const result = FinancialAdvisor.simulateSavings(monthly, 0, target); document.getElementById('simResult').innerHTML = `<i class="fas fa-clock"></i> ${result.message}`; document.getElementById('simResult').classList.remove('hidden'); } });
    },
    
    renderReports() {
        const transactions = Storage.getTransactions();
        const users = Storage.getUsers();
        
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        
        const html = `
            <div class="reports-container">
                <div class="reports-header">
                    <h3><i class="fas fa-chart-bar"></i> Financial Reports / Laporan Keuangan</h3>
                    <button id="exportExcelBtn" class="btn-primary"><i class="fas fa-file-excel"></i> ${this.getText('export_excel')}</button>
                </div>
                
                <div class="summary-cards">
                    <div class="stat-card"><div class="stat-title">Total Income</div><div class="stat-value">${this.formatCurrency(totalIncome)}</div></div>
                    <div class="stat-card"><div class="stat-title">Total Expense</div><div class="stat-value">${this.formatCurrency(totalExpense)}</div></div>
                    <div class="stat-card"><div class="stat-title">Net Savings</div><div class="stat-value">${this.formatCurrency(totalIncome - totalExpense)}</div></div>
                    <div class="stat-card"><div class="stat-title">Total Transactions</div><div class="stat-value">${transactions.length}</div></div>
                </div>
                
                <div id="reportChartContainer" class="chart-card"></div>
                
                <div class="transactions-list">
                    <h4>Recent Transactions / Transaksi Terbaru</h4>
                    <div class="transactions-grid">
                        ${transactions.slice(0, 10).map(t => `
                            <div class="transaction-card ${t.type}">
                                <div class="txn-card-header"><span class="txn-card-desc">${this.escapeHtml(t.desc)}</span><span class="txn-card-amount ${t.type}">${t.type === 'income' ? '+' : '-'} ${this.formatCurrency(t.amount)}</span></div>
                                <div class="txn-card-meta"><span><i class="fas fa-tag"></i> ${t.category}</span><span><i class="fas fa-user"></i> ${users.find(u => u.id === t.userId)?.name || ''}</span></div>
                                <div class="txn-card-footer"><span class="txn-card-date"><i class="fas fa-calendar"></i> ${t.date || '-'}</span></div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('mainContent').innerHTML = html;
        
        ChartManager.renderReportCharts(transactions);
        
        document.getElementById('exportExcelBtn')?.addEventListener('click', () => {
            Storage.exportToExcel();
            this.showNotification('Exporting to Excel...', 'success');
        });
    },
    
    renderSettings() {
        const isDemo = LicenseManager.isDemoMode();
        const currentCurrency = Storage.getCurrency();
        const availableCurrencies = Storage.getAvailableCurrencies();
        
        const html = `
            <div class="settings-container">
                <div class="settings-card">
                    <div class="card-header">
                        <i class="fas fa-money-bill-wave"></i>
                        <h3>${this.getText('currency_settings')}</h3>
                    </div>
                    <div class="settings-content" style="padding: 1.25rem;">
                        <div class="form-group">
                            <label>${this.getText('select_currency')}</label>
                            <select id="currencySelect" class="currency-select">
                                ${availableCurrencies.map(c => `
                                    <option value="${c.code}" data-symbol="${c.symbol}" data-locale="${c.locale}" data-name="${c.name}" 
                                        ${currentCurrency.code === c.code && !currentCurrency.isCustom ? 'selected' : ''}>
                                        ${c.symbol} - ${c.code} (${c.name})
                                    </option>
                                `).join('')}
                                <option value="CUSTOM" ${currentCurrency.isCustom ? 'selected' : ''}>✨ ${this.getText('custom_currency')}</option>
                            </select>
                        </div>
                        
                        <div id="customCurrencyPanel" class="custom-currency-panel" style="display: ${currentCurrency.isCustom ? 'block' : 'none'}; margin-top: 1rem;">
                            <div class="form-row">
                                <div class="form-group flex-1">
                                    <label>Currency Code (e.g., USD, EUR)</label>
                                    <input type="text" id="customCurrencyCode" placeholder="USD" value="${currentCurrency.isCustom ? currentCurrency.code : ''}" maxlength="3">
                                </div>
                                <div class="form-group flex-1">
                                    <label>Currency Symbol (e.g., $, €, Rp)</label>
                                    <input type="text" id="customCurrencySymbol" placeholder="$" value="${currentCurrency.isCustom ? currentCurrency.symbol : ''}">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group flex-1">
                                    <label>Locale (e.g., en-US, id-ID)</label>
                                    <input type="text" id="customCurrencyLocale" placeholder="en-US" value="${currentCurrency.isCustom ? currentCurrency.locale : ''}">
                                </div>
                                <div class="form-group flex-1">
                                    <label>Currency Name</label>
                                    <input type="text" id="customCurrencyName" placeholder="US Dollar" value="${currentCurrency.isCustom ? currentCurrency.name : ''}">
                                </div>
                            </div>
                            <button id="saveCustomCurrencyBtn" class="btn-primary" style="margin-top: 0.5rem;">Save Custom Currency</button>
                        </div>
                        
                        <div class="currency-preview" style="margin-top: 1rem; padding: 0.75rem; background: var(--bg-tertiary); border-radius: var(--radius-md);">
                            <p><strong>${this.getText('preview')}:</strong></p>
                            <p>💰 ${this.formatCurrency(1000000)} (1,000,000)</p>
                            <p>📉 ${this.formatCurrency(50000)} (50,000)</p>
                            <p>💎 ${this.formatCurrency(250000)} (250,000)</p>
                        </div>
                    </div>
                </div>
                
                <div class="settings-card">
                    <div class="card-header">
                        <i class="fas fa-database"></i>
                        <h3>${this.getText('data_management')}</h3>
                    </div>
                    <div class="settings-buttons">
                        <button id="exportExcelBtn" class="btn-secondary"><i class="fas fa-file-excel"></i> ${this.getText('export_excel')}</button>
                        <button id="exportBtn" class="btn-secondary" ${isDemo ? 'disabled style="opacity:0.5"' : ''}><i class="fas fa-download"></i> ${this.getText('export_json')}</button>
                        <button id="importBtn" class="btn-secondary"><i class="fas fa-upload"></i> ${this.getText('import_json')}</button>
                        <button id="resetBtn" class="btn-danger"><i class="fas fa-trash-alt"></i> ${this.getText('reset_data')}</button>
                    </div>
                </div>
                
                <div class="settings-card">
                    <div class="card-header">
                        <i class="fas fa-users"></i>
                        <h3>${this.getText('family_members')}</h3>
                    </div>
                    <button id="manageUsersSettingsBtn" class="btn-primary"><i class="fas fa-user-plus"></i> ${this.getText('manage_family')}</button>
                </div>
                
                <div class="settings-card">
                    <div class="card-header">
                        <i class="fas fa-info-circle"></i>
                        <h3>${this.getText('about')}</h3>
                    </div>
                    <p class="about-text">
                        <strong>Finwise Premium</strong> - Personal & Family Financial Management System<br>
                        Version 2.0<br><br>
                        ${isDemo ? '<span style="color:var(--warning)">⚠️ Demo Mode: Limited to 20 transactions and 2 family members</span><br><br>' : ''}
                        Designed to help you and your family achieve financial freedom.
                    </p>
                </div>
            </div>
        `;
        
        document.getElementById('mainContent').innerHTML = html;
        
        const currencySelect = document.getElementById('currencySelect');
        const customPanel = document.getElementById('customCurrencyPanel');
        
        if (currencySelect) {
            currencySelect.addEventListener('change', (e) => {
                if (e.target.value === 'CUSTOM') {
                    customPanel.style.display = 'block';
                } else {
                    customPanel.style.display = 'none';
                    const option = e.target.selectedOptions[0];
                    const newCurrency = {
                        code: option.value,
                        symbol: option.dataset.symbol,
                        locale: option.dataset.locale,
                        name: option.dataset.name,
                        isCustom: false
                    };
                    Storage.setCurrency(newCurrency);
                    this.showNotification(`Currency changed to ${newCurrency.symbol} ${newCurrency.code}`, 'success');
                    this.refreshAllViews();
                }
            });
        }
        
        const saveCustomBtn = document.getElementById('saveCustomCurrencyBtn');
        if (saveCustomBtn) {
            saveCustomBtn.addEventListener('click', () => {
                const customCurrency = {
                    code: document.getElementById('customCurrencyCode')?.value.toUpperCase() || 'USD',
                    symbol: document.getElementById('customCurrencySymbol')?.value || '$',
                    locale: document.getElementById('customCurrencyLocale')?.value || 'en-US',
                    name: document.getElementById('customCurrencyName')?.value || 'Custom Currency',
                    isCustom: true
                };
                
                if (customCurrency.code.length !== 3) {
                    this.showNotification('Currency code must be 3 letters (e.g., USD, EUR, IDR)', 'warning');
                    return;
                }
                
                Storage.setCurrency(customCurrency);
                this.showNotification(`Custom currency saved: ${customCurrency.symbol} ${customCurrency.code}`, 'success');
                this.refreshAllViews();
            });
        }
        
        document.getElementById('exportExcelBtn')?.addEventListener('click', () => Storage.exportToExcel());
        document.getElementById('exportBtn')?.addEventListener('click', () => { 
            const data = Storage.exportData(); 
            if(data){ 
                const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'}); 
                const a = document.createElement('a'); 
                a.href = URL.createObjectURL(blob); 
                a.download = `finwise_backup_${new Date().toISOString().slice(0,10)}.json`; 
                a.click(); 
            } 
        });
        document.getElementById('importBtn')?.addEventListener('click', () => { 
            const input = document.createElement('input'); 
            input.type = 'file'; 
            input.accept = 'application/json'; 
            input.onchange = e => { 
                const file = e.target.files[0]; 
                const reader = new FileReader(); 
                reader.onload = ev => { 
                    try { 
                        Storage.importData(JSON.parse(ev.target.result)); 
                        alert('Import successful! Reloading...'); 
                        location.reload(); 
                    } catch(err){ 
                        alert('Invalid file'); 
                    } 
                }; 
                reader.readAsText(file); 
            }; 
            input.click(); 
        });
        document.getElementById('resetBtn')?.addEventListener('click', () => { if(Storage.resetAll()) location.reload(); });
        document.getElementById('manageUsersSettingsBtn')?.addEventListener('click', () => this.openUserModal());
    },
    
    openUserModal() {
        const modal = document.getElementById('userModal');
        const container = document.getElementById('userListContainer');
        const users = Storage.getUsers();
        const isDemo = LicenseManager.isDemoMode();
        const maxUsers = isDemo ? 2 : 99;
        
        container.innerHTML = users.map(u => `<div class="user-edit-item"><span><i class="fas fa-user"></i> ${this.escapeHtml(u.name)}</span>${users.length > 1 ? `<button class="btn-icon delete-user" data-id="${u.id}"><i class="fas fa-trash"></i></button>` : ''}</div>`).join('');
        document.querySelectorAll('.delete-user').forEach(btn => btn.addEventListener('click', () => { if(confirm('Delete this member and all their transactions?')){ Storage.deleteUser(btn.dataset.id); this.openUserModal(); this.refreshUserUI(); if(this.currentView === 'dashboard') this.renderDashboard(); } }));
        document.getElementById('addUserBtn').onclick = () => { const name = document.getElementById('newUserName').value.trim(); if(name){ if(users.length >= maxUsers) alert(isDemo ? 'Demo mode limited to 2 family members. Purchase premium for unlimited.' : 'Maximum members reached'); else { Storage.addUser(name); this.openUserModal(); this.refreshUserUI(); document.getElementById('newUserName').value = ''; } } else alert('Enter name'); };
        modal.classList.remove('hidden');
    },
    
    refreshUserUI() {
        const users = Storage.getUsers();
        const activeId = Storage.getActiveUser();
        const activeUser = users.find(u => u.id === activeId);
        const userNameSpan = document.getElementById('activeUserName');
        if (userNameSpan) userNameSpan.innerText = activeUser?.name || 'User';
        const menu = document.getElementById('userDropdownMenu');
        if (menu) {
            menu.innerHTML = users.map(u => `<button data-id="${u.id}" class="${u.id === activeId ? 'active-user' : ''}">${this.escapeHtml(u.name)} ${u.id === activeId ? '✓' : ''}</button>`).join('');
            document.querySelectorAll('#userDropdownMenu button').forEach(btn => btn.addEventListener('click', () => { Storage.setActiveUser(btn.dataset.id); this.refreshUserUI(); if(this.currentView === 'dashboard') this.renderDashboard(); else if(this.currentView === 'transactions') this.renderTransactions(); }));
        }
    },
    
    escapeHtml(str) { if(!str) return ''; return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
};

window.UI = UI;