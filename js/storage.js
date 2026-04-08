// STORAGE MODULE - With encryption & multi-currency support

const STORAGE_KEYS = {
    USERS: 'finwise_users_enc',
    TRANSACTIONS: 'finwise_transactions',
    BUDGETS: 'finwise_budgets_enc',
    GOALS: 'finwise_goals_enc',
    ACTIVE_USER: 'finwise_active_user',
    SETTINGS: 'finwise_settings_enc',
    LANGUAGE: 'finwise_language',
    CURRENCY: 'finwise_currency'
};

const defaultUsers = [
    { id: 'u1', name: 'Saya / Me', isActive: true }
];

const defaultBudgets = [];

const defaultCurrency = {
    code: 'IDR',
    symbol: 'Rp',
    locale: 'id-ID',
    name: 'Indonesian Rupiah',
    isCustom: false
};

function getCurrentMonth() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}`;
}

class Storage {
    
    // ========== USERS ==========
    static getUsers() {
        const encrypted = localStorage.getItem(STORAGE_KEYS.USERS);
        if (!encrypted) {
            this.setUsers(defaultUsers);
            return defaultUsers;
        }
        try {
            const decrypted = CryptoManager.decrypt(encrypted);
            return JSON.parse(decrypted);
        } catch(e) {
            return defaultUsers;
        }
    }
    
    static setUsers(users) {
        const encrypted = CryptoManager.encrypt(JSON.stringify(users));
        localStorage.setItem(STORAGE_KEYS.USERS, encrypted);
    }
    
    static addUser(name) {
        const users = this.getUsers();
        const newId = 'u' + Date.now();
        users.push({ id: newId, name: name });
        this.setUsers(users);
        return newId;
    }
    
    static deleteUser(userId) {
        let users = this.getUsers();
        if (users.length <= 1) return false;
        users = users.filter(u => u.id !== userId);
        this.setUsers(users);
        
        let txns = this.getTransactions();
        txns = txns.filter(t => t.userId !== userId);
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txns));
        
        if (this.getActiveUser() === userId) {
            this.setActiveUser(users[0]?.id || 'u1');
        }
        return true;
    }
    
    // ========== TRANSACTIONS ==========
    static getTransactions() {
        const txns = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
        return txns ? JSON.parse(txns) : [];
    }
    
    static saveTransaction(txn) {
        if (typeof LicenseManager !== 'undefined' && LicenseManager.isDemoMode()) {
            const txns = this.getTransactions();
            if (txns.length >= 20) {
                alert("Demo mode limited to 20 transactions. Purchase premium license.");
                return false;
            }
        }
        
        let txns = this.getTransactions();
        if (txn.id) {
            const index = txns.findIndex(t => t.id === txn.id);
            if (index !== -1) txns[index] = txn;
        } else {
            txn.id = Date.now().toString();
            txns.push(txn);
        }
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txns));
        return true;
    }
    
    static deleteTransaction(id) {
        let txns = this.getTransactions();
        txns = txns.filter(t => t.id !== id);
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txns));
    }
    
    // ========== BUDGETS ==========
    static getBudgets() {
        const encrypted = localStorage.getItem(STORAGE_KEYS.BUDGETS);
        if (!encrypted) {
            this.saveBudgets(defaultBudgets);
            return defaultBudgets;
        }
        try {
            const decrypted = CryptoManager.decrypt(encrypted);
            return JSON.parse(decrypted);
        } catch(e) {
            return defaultBudgets;
        }
    }
    
    static saveBudgets(budgets) {
        const encrypted = CryptoManager.encrypt(JSON.stringify(budgets));
        localStorage.setItem(STORAGE_KEYS.BUDGETS, encrypted);
    }
    
    static addBudget(budget) {
        let budgets = this.getBudgets();
        const existing = budgets.findIndex(b => b.category === budget.category && b.month === budget.month);
        if (existing !== -1) budgets[existing].amount = budget.amount;
        else budgets.push(budget);
        this.saveBudgets(budgets);
    }
    
    static deleteBudget(category, month) {
        let budgets = this.getBudgets();
        budgets = budgets.filter(b => !(b.category === category && b.month === month));
        this.saveBudgets(budgets);
    }
    
    // ========== GOALS ==========
    static getGoals() {
        const encrypted = localStorage.getItem(STORAGE_KEYS.GOALS);
        if (!encrypted) return [];
        try {
            const decrypted = CryptoManager.decrypt(encrypted);
            return JSON.parse(decrypted);
        } catch(e) {
            return [];
        }
    }
    
    static saveGoal(goal) {
        let goals = this.getGoals();
        if (goal.id) {
            const index = goals.findIndex(g => g.id === goal.id);
            if (index !== -1) goals[index] = goal;
        } else {
            goal.id = Date.now().toString();
            goals.push(goal);
        }
        const encrypted = CryptoManager.encrypt(JSON.stringify(goals));
        localStorage.setItem(STORAGE_KEYS.GOALS, encrypted);
    }
    
    static deleteGoal(id) {
        let goals = this.getGoals();
        goals = goals.filter(g => g.id !== id);
        const encrypted = CryptoManager.encrypt(JSON.stringify(goals));
        localStorage.setItem(STORAGE_KEYS.GOALS, encrypted);
    }
    
    // ========== ACTIVE USER ==========
    static getActiveUser() {
        return localStorage.getItem(STORAGE_KEYS.ACTIVE_USER) || 'u1';
    }
    
    static setActiveUser(userId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_USER, userId);
    }
    
    // ========== SETTINGS ==========
    static getSettings() {
        const encrypted = localStorage.getItem(STORAGE_KEYS.SETTINGS);
        if (!encrypted) return { darkMode: false, privacyMode: false, focusMode: false };
        try {
            const decrypted = CryptoManager.decrypt(encrypted);
            return JSON.parse(decrypted);
        } catch(e) {
            return { darkMode: false, privacyMode: false, focusMode: false };
        }
    }
    
    static saveSettings(settings) {
        const encrypted = CryptoManager.encrypt(JSON.stringify(settings));
        localStorage.setItem(STORAGE_KEYS.SETTINGS, encrypted);
    }
    
    // ========== LANGUAGE ==========
    static getLanguage() {
        return localStorage.getItem(STORAGE_KEYS.LANGUAGE) || 'en';
    }
    
    static setLanguage(lang) {
        localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
    }
    
    // ========== CURRENCY MANAGEMENT ==========
    static getCurrency() {
        const currency = localStorage.getItem(STORAGE_KEYS.CURRENCY);
        if (!currency) {
            this.setCurrency(defaultCurrency);
            return defaultCurrency;
        }
        try {
            return JSON.parse(currency);
        } catch(e) {
            return defaultCurrency;
        }
    }
    
    static setCurrency(currencyData) {
        localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify(currencyData));
    }
    
    static getAvailableCurrencies() {
        return [
            { code: 'IDR', symbol: 'Rp', locale: 'id-ID', name: 'Indonesian Rupiah' },
            { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar' },
            { code: 'EUR', symbol: '€', locale: 'de-DE', name: 'Euro' },
            { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British Pound' },
            { code: 'JPY', symbol: '¥', locale: 'ja-JP', name: 'Japanese Yen' },
            { code: 'SGD', symbol: 'S$', locale: 'en-SG', name: 'Singapore Dollar' },
            { code: 'MYR', symbol: 'RM', locale: 'ms-MY', name: 'Malaysian Ringgit' },
            { code: 'PHP', symbol: '₱', locale: 'en-PH', name: 'Philippine Peso' },
            { code: 'THB', symbol: '฿', locale: 'th-TH', name: 'Thai Baht' },
            { code: 'VND', symbol: '₫', locale: 'vi-VN', name: 'Vietnamese Dong' },
            { code: 'AUD', symbol: 'A$', locale: 'en-AU', name: 'Australian Dollar' },
            { code: 'CAD', symbol: 'C$', locale: 'en-CA', name: 'Canadian Dollar' },
            { code: 'CHF', symbol: 'Fr', locale: 'de-CH', name: 'Swiss Franc' },
            { code: 'CNY', symbol: '¥', locale: 'zh-CN', name: 'Chinese Yuan' },
            { code: 'INR', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee' },
            { code: 'KRW', symbol: '₩', locale: 'ko-KR', name: 'South Korean Won' },
            { code: 'TRY', symbol: '₺', locale: 'tr-TR', name: 'Turkish Lira' },
            { code: 'RUB', symbol: '₽', locale: 'ru-RU', name: 'Russian Ruble' },
            { code: 'BRL', symbol: 'R$', locale: 'pt-BR', name: 'Brazilian Real' },
            { code: 'ZAR', symbol: 'R', locale: 'en-ZA', name: 'South African Rand' },
            { code: 'NZD', symbol: 'NZ$', locale: 'en-NZ', name: 'New Zealand Dollar' },
            { code: 'SEK', symbol: 'kr', locale: 'sv-SE', name: 'Swedish Krona' },
            { code: 'NOK', symbol: 'kr', locale: 'nb-NO', name: 'Norwegian Krone' },
            { code: 'DKK', symbol: 'kr', locale: 'da-DK', name: 'Danish Krone' },
            { code: 'PLN', symbol: 'zł', locale: 'pl-PL', name: 'Polish Zloty' },
            { code: 'HKD', symbol: 'HK$', locale: 'zh-HK', name: 'Hong Kong Dollar' },
            { code: 'TWD', symbol: 'NT$', locale: 'zh-TW', name: 'New Taiwan Dollar' }
        ];
    }
    
    static saveCustomCurrency(currencyData) {
        this.setCurrency(currencyData);
    }
    
    // ========== EXPORT / IMPORT ==========
    static exportData() {
        if (typeof LicenseManager !== 'undefined' && LicenseManager.isDemoMode()) {
            alert("Export not available in demo mode. Purchase premium to unlock.");
            return null;
        }
        
        return {
            users: this.getUsers(),
            transactions: this.getTransactions(),
            budgets: this.getBudgets(),
            goals: this.getGoals(),
            settings: this.getSettings(),
            currency: this.getCurrency(),
            exportDate: new Date().toISOString(),
            version: "2.0"
        };
    }
    
    static importData(data) {
        if (data.users) this.setUsers(data.users);
        if (data.transactions) localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(data.transactions));
        if (data.budgets) this.saveBudgets(data.budgets);
        if (data.goals) {
            const encrypted = CryptoManager.encrypt(JSON.stringify(data.goals));
            localStorage.setItem(STORAGE_KEYS.GOALS, encrypted);
        }
        if (data.settings) this.saveSettings(data.settings);
        if (data.currency) this.setCurrency(data.currency);
    }
    
    static resetAll() {
        if (confirm('Are you sure? This will delete ALL your data!')) {
            localStorage.clear();
            this.setUsers(defaultUsers);
            this.saveBudgets([]);
            this.setActiveUser('u1');
            this.setCurrency(defaultCurrency);
            return true;
        }
        return false;
    }
    
    static exportToExcel() {
        const transactions = this.getTransactions();
        const users = this.getUsers();
        const currency = this.getCurrency();
        
        const excelData = transactions.map(t => ({
            'Date / Tanggal': t.date || '',
            'Description / Deskripsi': t.desc || '',
            'Category / Kategori': t.category || '',
            'Sub Category / Sub Kategori': t.subCategory || '',
            'Amount / Jumlah': `${currency.symbol} ${(t.amount || 0).toLocaleString()}`,
            'Type / Tipe': t.type === 'income' ? 'Income / Pemasukan' : 'Expense / Pengeluaran',
            'Member / Anggota': users.find(u => u.id === t.userId)?.name || '',
            'Notes / Catatan': t.note || ''
        }));
        
        const totalIncome = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const totalExpense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        
        const summary = [
            { 'Report Type': 'FINWISE FINANCIAL REPORT' },
            { 'Generated': new Date().toLocaleString() },
            { 'Currency': `${currency.symbol} (${currency.code}) - ${currency.name}` },
            {},
            { 'Total Income': `${currency.symbol} ${totalIncome.toLocaleString()}` },
            { 'Total Expense': `${currency.symbol} ${totalExpense.toLocaleString()}` },
            { 'Net Savings': `${currency.symbol} ${(totalIncome - totalExpense).toLocaleString()}` },
            { 'Total Transactions': transactions.length }
        ];
        
        const wsData = [...summary, {}, ...excelData];
        const ws = XLSX.utils.json_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Finwise_Report');
        XLSX.writeFile(wb, `finwise_report_${new Date().toISOString().slice(0,10)}.xlsx`);
    }
}

window.Storage = Storage;