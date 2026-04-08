// CHART MODULE - Financial charts and graphs

class ChartManager {
    static charts = {};
    
    static renderDashboardCharts(transactions, currentMonth) {
        const chartContainer = document.getElementById('chartContainer');
        if (!chartContainer) return;
        
        const monthlyData = this.getMonthlyData(transactions);
        const categoryData = this.getCategoryData(transactions, currentMonth);
        
        const html = `
            <div class="charts-grid">
                <div class="chart-card">
                    <h4>Monthly Trend / Tren Bulanan</h4>
                    <canvas id="trendChart" width="400" height="300"></canvas>
                </div>
                <div class="chart-card">
                    <h4>Expense by Category / Pengeluaran per Kategori</h4>
                    <canvas id="categoryChart" width="400" height="300"></canvas>
                </div>
                <div class="chart-card">
                    <h4>Income vs Expense / Pemasukan vs Pengeluaran</h4>
                    <canvas id="comparisonChart" width="400" height="300"></canvas>
                </div>
            </div>
        `;
        
        const existingChart = document.querySelector('.charts-grid');
        if (existingChart) existingChart.remove();
        
        const dashboardContent = document.querySelector('.dashboard-content');
        if (dashboardContent) {
            dashboardContent.insertAdjacentHTML('afterbegin', html);
        }
        
        this.createTrendChart(monthlyData);
        this.createCategoryChart(categoryData);
        this.createComparisonChart(monthlyData);
    }
    
    static getMonthlyData(transactions) {
        const months = {};
        transactions.forEach(t => {
            if (t.date) {
                const month = t.date.substring(0, 7);
                if (!months[month]) months[month] = { income: 0, expense: 0 };
                if (t.type === 'income') months[month].income += t.amount;
                else months[month].expense += t.amount;
            }
        });
        
        const sortedMonths = Object.keys(months).sort();
        return {
            labels: sortedMonths.map(m => m.substring(5) + '/' + m.substring(2,4)),
            income: sortedMonths.map(m => months[m].income),
            expense: sortedMonths.map(m => months[m].expense)
        };
    }
    
    static getCategoryData(transactions, currentMonth) {
        const categories = {};
        const monthTxns = transactions.filter(t => t.date && t.date.startsWith(currentMonth) && t.type === 'expense');
        
        monthTxns.forEach(t => {
            categories[t.category] = (categories[t.category] || 0) + t.amount;
        });
        
        return {
            labels: Object.keys(categories),
            data: Object.values(categories)
        };
    }
    
    static createTrendChart(data) {
        const ctx = document.getElementById('trendChart')?.getContext('2d');
        if (!ctx) return;
        
        if (this.charts.trend) this.charts.trend.destroy();
        
        this.charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [
                    {
                        label: 'Income / Pemasukan',
                        data: data.income,
                        borderColor: '#10b981',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        tension: 0.3,
                        fill: true
                    },
                    {
                        label: 'Expense / Pengeluaran',
                        data: data.expense,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        tension: 0.3,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    static createCategoryChart(data) {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;
        
        if (this.charts.category) this.charts.category.destroy();
        
        this.charts.category = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.data,
                    backgroundColor: ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }
    
    static createComparisonChart(data) {
        const ctx = document.getElementById('comparisonChart')?.getContext('2d');
        if (!ctx) return;
        
        const lastMonth = data.labels.length > 0 ? data.labels[data.labels.length - 1] : 'Current';
        const lastIncome = data.income.length > 0 ? data.income[data.income.length - 1] : 0;
        const lastExpense = data.expense.length > 0 ? data.expense[data.expense.length - 1] : 0;
        
        if (this.charts.comparison) this.charts.comparison.destroy();
        
        this.charts.comparison = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Income', 'Expense'],
                datasets: [{
                    label: lastMonth,
                    data: [lastIncome, lastExpense],
                    backgroundColor: ['#10b981', '#ef4444'],
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: { legend: { display: false } }
            }
        });
    }
    
    static renderReportCharts(transactions) {
        const reportChartContainer = document.getElementById('reportChartContainer');
        if (!reportChartContainer) return;
        
        const yearlyData = this.getYearlyData(transactions);
        
        const html = `
            <div class="chart-card">
                <h4>Yearly Summary / Ringkasan Tahunan</h4>
                <canvas id="yearlyChart" width="600" height="300"></canvas>
            </div>
        `;
        
        reportChartContainer.innerHTML = html;
        
        const ctx = document.getElementById('yearlyChart')?.getContext('2d');
        if (ctx) {
            new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: yearlyData.labels,
                    datasets: [
                        { label: 'Income', data: yearlyData.income, backgroundColor: '#10b981' },
                        { label: 'Expense', data: yearlyData.expense, backgroundColor: '#ef4444' }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
    }
    
    static getYearlyData(transactions) {
        const years = {};
        transactions.forEach(t => {
            if (t.date) {
                const year = t.date.substring(0, 4);
                if (!years[year]) years[year] = { income: 0, expense: 0 };
                if (t.type === 'income') years[year].income += t.amount;
                else years[year].expense += t.amount;
            }
        });
        
        const sortedYears = Object.keys(years).sort();
        return {
            labels: sortedYears,
            income: sortedYears.map(y => years[y].income),
            expense: sortedYears.map(y => years[y].expense)
        };
    }
}

window.ChartManager = ChartManager;