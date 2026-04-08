// FINANCIAL ADVISOR MODULE - With anomaly detection & smart budgeting

class FinancialAdvisor {
    
    static getCurrentMonth() {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}`;
    }
    
    static getPreviousMonth() {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        return `${d.getFullYear()}-${d.getMonth() + 1}`;
    }
    
    static getCurrentDay() {
        const d = new Date();
        return d.getDate();
    }
    
    static getDaysInMonth() {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    }
    
    // Helper untuk format currency (menggunakan UI jika tersedia)
    static formatAmount(amount) {
        if (typeof UI !== 'undefined' && UI.formatCurrency) {
            return UI.formatCurrency(amount);
        }
        const currency = Storage.getCurrency();
        return `${currency.symbol} ${amount.toLocaleString()}`;
    }
    
    // DETECTION ANOMALI: Kenaikan pengeluaran kategori tertentu
    static detectAnomalies(transactions, currentMonth, previousMonth) {
        const anomalies = [];
        const categories = [...new Set(transactions.map(t => t.category))];
        
        for (const category of categories) {
            const currentSpent = transactions
                .filter(t => t.date && t.date.startsWith(currentMonth) && t.category === category && t.type === 'expense')
                .reduce((s, t) => s + t.amount, 0);
            
            const previousSpent = transactions
                .filter(t => t.date && t.date.startsWith(previousMonth) && t.category === category && t.type === 'expense')
                .reduce((s, t) => s + t.amount, 0);
            
            if (previousSpent > 0 && currentSpent > previousSpent) {
                const increasePercent = ((currentSpent - previousSpent) / previousSpent * 100);
                
                if (increasePercent >= 50) {
                    let message = "";
                    if (category === "Food & Drinks" || category === "Makanan & Minuman") {
                        message = `🍔 Wah, jajanmu bulan ini naik ${increasePercent.toFixed(0)}% drastis nih! Coba review lagi ya.`;
                    } else {
                        message = `⚠️ Pengeluaran ${category} naik ${increasePercent.toFixed(0)}% dibanding bulan lalu. Perhatikan ya!`;
                    }
                    anomalies.push({ category, increasePercent, message, type: 'warning' });
                }
            }
        }
        
        return anomalies;
    }
    
    // SMART BUDGETING: Deteksi sisa budget tipis di pertengahan bulan
    static detectBudgetWarnings(budgets, transactions, currentMonth) {
        const warnings = [];
        const currentDay = this.getCurrentDay();
        const totalDays = this.getDaysInMonth();
        const expectedUsagePercent = (currentDay / totalDays) * 100;
        
        for (const budget of budgets) {
            const spent = transactions
                .filter(t => t.date && t.date.startsWith(currentMonth) && t.category === budget.category && t.type === 'expense')
                .reduce((s, t) => s + t.amount, 0);
            
            const remaining = budget.amount - spent;
            const remainingPercent = (remaining / budget.amount) * 100;
            const usedPercent = (spent / budget.amount) * 100;
            
            // Jika sisa tinggal 10% padahal masih pertengahan bulan
            if (remainingPercent <= 10 && currentDay <= 20 && remainingPercent > 0 && budget.amount > 0) {
                warnings.push({
                    category: budget.category,
                    remaining: remaining,
                    remainingPercent: remainingPercent.toFixed(0),
                    message: `⚠️ PERINGATAN! Budget ${budget.category} tersisa ${remainingPercent.toFixed(0)}% padahal masih tanggal ${currentDay}. Hemat ya!`,
                    type: 'danger'
                });
            }
            // Jika pengeluaran sudah melebihi 70% di pertengahan bulan
            else if (usedPercent >= 70 && currentDay <= 20 && remaining > 0 && budget.amount > 0) {
                warnings.push({
                    category: budget.category,
                    usedPercent: usedPercent.toFixed(0),
                    message: `📊 Perhatian! Budget ${budget.category} sudah terpakai ${usedPercent.toFixed(0)}% di pertengahan bulan. Atur pengeluaran!`,
                    type: 'warning'
                });
            }
            // Jika sudah overspending
            else if (remaining < 0) {
                warnings.push({
                    category: budget.category,
                    overspent: Math.abs(remaining),
                    message: `🚨 DARURAT! Budget ${budget.category} sudah overspend ${this.formatAmount(Math.abs(remaining))}. Segera evaluasi!`,
                    type: 'danger'
                });
            }
        }
        
        return warnings;
    }
    
    static getFinancialHealthAnalysis(transactions, budgets, currentMonth) {
        const monthlyTxns = transactions.filter(t => t.date && t.date.startsWith(currentMonth.split('-')[0]) && 
            t.date.split('-')[1] === currentMonth.split('-')[1]);
        
        const totalIncome = monthlyTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        const totalExpense = monthlyTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const savings = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;
        
        let status = "", recommendation = "", color = "", icon = "";
        
        if (totalIncome === 0 && transactions.length === 0) {
            status = "No Data";
            recommendation = "Start recording your income and expenses to get financial insights.";
            color = "secondary";
            icon = "fa-chart-line";
        } else if (savingsRate >= 25) {
            status = "Excellent!";
            recommendation = "Your financial habits are outstanding! Consider diversifying investments.";
            color = "success";
            icon = "fa-crown";
        } else if (savingsRate >= 15) {
            status = "Healthy";
            recommendation = "Good financial condition. Try to increase savings to 25%.";
            color = "success";
            icon = "fa-smile";
        } else if (savingsRate >= 5) {
            status = "Fair";
            recommendation = "Savings are minimal. Review your lifestyle expenses.";
            color = "warning";
            icon = "fa-chart-simple";
        } else if (savingsRate > 0) {
            status = "Needs Attention";
            recommendation = "Thin savings. Create a strict budget and prioritize needs.";
            color = "warning";
            icon = "fa-exclamation-triangle";
        } else if (savingsRate <= 0 && totalIncome > 0) {
            status = "Financial Emergency!";
            recommendation = "DEFICIT! Cut unnecessary expenses and find additional income sources.";
            color = "danger";
            icon = "fa-skull-crossbones";
        } else {
            status = "Start Recording";
            recommendation = "Add your first transaction to see your financial status.";
            color = "secondary";
            icon = "fa-rocket";
        }
        
        let budgetStatus = "";
        let overspentCategories = [];
        
        for (let b of budgets) {
            const spent = monthlyTxns.filter(t => t.category === b.category && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
            if (spent > b.amount && b.amount > 0) {
                overspentCategories.push({ category: b.category, overspent: spent - b.amount });
            }
        }
        
        if (overspentCategories.length > 0) {
            budgetStatus = `⚠️ Overspending in: ${overspentCategories.map(c => c.category).join(', ')}`;
        } else if (budgets.length > 0) {
            budgetStatus = `✓ All budget categories under control`;
        } else if (budgets.length === 0 && transactions.length > 0) {
            budgetStatus = `📋 No budgets set. Create monthly budgets for better control.`;
        }
        
        return { status, recommendation, color, icon, budgetStatus, savingsRate: savingsRate.toFixed(1), 
                 totalIncome, totalExpense, savings, hasOverspending: overspentCategories.length > 0, overspentCategories };
    }
    
    static generateInsights(transactions, budgets, currentMonth, previousMonth) {
        const insights = [];
        const currentTxns = transactions.filter(t => t.date && t.date.startsWith(currentMonth));
        const prevTxns = transactions.filter(t => t.date && t.date.startsWith(previousMonth));
        
        const currentExpense = currentTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const prevExpense = prevTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
        const currentIncome = currentTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
        
        // Anomaly detection
        const anomalies = this.detectAnomalies(transactions, currentMonth, previousMonth);
        anomalies.forEach(a => {
            insights.push({ text: a.message, type: a.type, critical: true });
        });
        
        // Budget warnings
        const budgetWarnings = this.detectBudgetWarnings(budgets, transactions, currentMonth);
        budgetWarnings.forEach(w => {
            insights.push({ text: w.message, type: w.type, critical: true });
        });
        
        // Expense trend
        if (currentExpense > prevExpense && prevExpense > 0) {
            const increase = ((currentExpense - prevExpense) / prevExpense * 100).toFixed(0);
            insights.push({ 
                text: `📈 Expenses increased ${increase}% compared to last month. Check your spending categories.`,
                type: 'warning', critical: true
            });
        } else if (currentExpense < prevExpense && prevExpense > 0 && currentExpense > 0) {
            const decrease = ((prevExpense - currentExpense) / prevExpense * 100).toFixed(0);
            insights.push({ 
                text: `🎉 Great! Expenses decreased ${decrease}%. Keep up this good habit!`,
                type: 'success', critical: false
            });
        }
        
        // Deficit alert
        if (currentExpense > currentIncome && currentIncome > 0) {
            const deficit = currentExpense - currentIncome;
            insights.push({ 
                text: `🚨 EMERGENCY! ${this.formatAmount(deficit)} deficit. Stop non-essential spending now!`,
                type: 'danger', critical: true
            });
        }
        
        // Savings insight
        if (currentIncome > 0 && currentExpense > 0) {
            const savingAmount = currentIncome - currentExpense;
            const savingPercent = (savingAmount / currentIncome * 100).toFixed(0);
            
            if (savingPercent >= 25) {
                insights.push({ text: `🏆 Champion! You're saving ${savingPercent}% of income. Time to invest!`, type: 'success', critical: false });
            } else if (savingPercent >= 15) {
                insights.push({ text: `💪 Solid! Saving ${savingPercent}%. Try to increase by 10% more.`, type: 'success', critical: false });
            } else if (savingPercent >= 5) {
                insights.push({ text: `📊 Saving ${savingPercent}% of income. There's room for improvement.`, type: 'info', critical: false });
            } else if (savingPercent > 0) {
                insights.push({ text: `⚠️ Thin savings (${savingPercent}%). Prioritize essential needs first.`, type: 'warning', critical: false });
            }
        }
        
        // Top spending categories
        const categorySpending = {};
        currentTxns.filter(t => t.type === 'expense').forEach(t => {
            categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
        });
        const topCategories = Object.entries(categorySpending).sort((a, b) => b[1] - a[1]).slice(0, 2);
        if (topCategories.length > 0 && topCategories[0][1] > 0) {
            insights.push({ text: `🔍 Top expenses: ${topCategories.map(c => `${c[0]} (${this.formatAmount(c[1])})`).join(' and ')}. Review if necessary.`, type: 'info', critical: false });
        }
        
        if (transactions.length === 0) {
            insights.push({ text: `✨ Welcome to Finwise! Add your first transaction to get personalized insights.`, type: 'info', critical: false });
        }
        
        return insights;
    }
    
    static getActionPlan(analysis) {
        const actions = [];
        
        if (analysis.savingsRate < 10 && analysis.totalIncome > 0) {
            actions.push({ text: "💰 Reduce one monthly expense (subscriptions, eating out)", priority: "high" });
            actions.push({ text: "📱 Use cashback/reward apps for routine shopping", priority: "medium" });
        }
        
        if (analysis.totalExpense > analysis.totalIncome && analysis.totalIncome > 0) {
            actions.push({ text: "✂️ Cut all non-essential subscriptions for 3 months", priority: "high" });
            actions.push({ text: "🛒 Make a shopping list before going to supermarket", priority: "high" });
        }
        
        if (analysis.hasOverspending) {
            actions.push({ text: `🎯 Focus on reducing ${analysis.overspentCategories[0]?.category} spending`, priority: "high" });
        }
        
        if (actions.length === 0 && analysis.totalIncome > 0) {
            actions.push({ text: "✅ Maintain good habits! Consider allocating 10% for investment", priority: "medium" });
            actions.push({ text: "📊 Compare this month's spending with your annual savings goal", priority: "low" });
        }
        
        return actions;
    }
    
    static simulateSavings(monthlySaving, currentSavings = 0, target = 10000000) {
        if (monthlySaving <= 0) {
            return { months: Infinity, message: 'Enter monthly savings amount' };
        }
        
        const monthsNeeded = Math.ceil((target - currentSavings) / monthlySaving);
        
        if (monthsNeeded <= 0) {
            return { months: 0, message: '🎉 Congratulations! Target reached!' };
        }
        
        let message = "";
        if (monthsNeeded <= 6) {
            message = `🚀 Amazing! ${monthsNeeded} months to reach ${this.formatAmount(target)}!`;
        } else if (monthsNeeded <= 12) {
            message = `📅 ${monthsNeeded} months (${(monthsNeeded / 12).toFixed(1)} years) to reach target. Stay consistent!`;
        } else if (monthsNeeded <= 24) {
            message = `⏳ ${monthsNeeded} months (${(monthsNeeded / 12).toFixed(1)} years). Try to increase monthly savings.`;
        } else {
            message = `🐢 ${monthsNeeded} months (${(monthsNeeded / 12).toFixed(1)} years). Need more aggressive strategy.`;
        }
        
        return { months: monthsNeeded, message };
    }
}

window.FinancialAdvisor = FinancialAdvisor;