// ============================================
// BIZDASH — Premium Analytics Dashboard
// Professional Data & Interactions
// ============================================

// DOM Elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const menuToggle = document.getElementById('menuToggle');
const themeToggle = document.getElementById('themeToggle');
const refreshBtn = document.getElementById('refreshBtn');
const navLinks = document.querySelectorAll('.nav-link');
const dateBtns = document.querySelectorAll('.date-btn');
const contents = document.querySelectorAll('.content');

// Chart instances
let charts = {};
let currentSection = 'overview';

const sectionChartMap = {
    overview: [
        'revenue',
        'customerAcquisition',
        'acquisitionSources',
        'revenueSparkline',
        'customersSparkline',
        'mrrSparkline',
        'retentionSparkline',
        'aovSparkline',
        'nrrSparkline'
    ],
    analytics: ['traffic', 'bounceRate'],
    customers: [],
    reports: [],
    settings: []
};

function destroyChartsForSection(section) {
    const chartKeys = sectionChartMap[section];
    if (!chartKeys) return;

    chartKeys.forEach(key => {
        if (charts[key]) {
            charts[key].destroy();
            delete charts[key];
        }
    });
}

function destroyAllCharts() {
    Object.keys(charts).forEach(key => {
        if (charts[key]) {
            charts[key].destroy();
            delete charts[key];
        }
    });
}

// ============================================
// THEME MANAGEMENT
// ============================================
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon();
    updateAllChartsTheme(newTheme);
}

function updateThemeIcon() {
    const theme = document.documentElement.getAttribute('data-theme');
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function updateAllChartsTheme(theme) {
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.08)';
    const tickColor = theme === 'dark' ? '#cbd5e1' : '#6b7280';
    const textColor = theme === 'dark' ? '#f1f5f9' : '#111827';
    
    Object.values(charts).forEach(chart => {
        if (chart && chart.options) {
            if (chart.options.scales) {
                if (chart.options.scales.x) {
                    chart.options.scales.x.grid.color = gridColor;
                    chart.options.scales.x.ticks.color = tickColor;
                }
                if (chart.options.scales.y) {
                    chart.options.scales.y.grid.color = gridColor;
                    chart.options.scales.y.ticks.color = tickColor;
                }
            }
            if (chart.options.plugins && chart.options.plugins.legend) {
                chart.options.plugins.legend.labels.color = textColor;
            }
            chart.update('none');
        }
    });
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon();
}

// ============================================
// SIDEBAR MANAGEMENT
// ============================================
function toggleSidebar() {
    sidebar.classList.toggle('collapsed');
    document.querySelector('.main-content').classList.toggle('expanded');
}

function closeSidebarOnMobile() {
    if (window.innerWidth <= 768) {
        sidebar.classList.add('collapsed');
        document.querySelector('.main-content').classList.add('expanded');
    }
}

// ============================================
// NAVIGATION
// ============================================
function switchSection(section) {
    if (section === currentSection) {
        return;
    }

    destroyChartsForSection(currentSection);
    contents.forEach(content => content.classList.remove('active'));
    navLinks.forEach(link => link.classList.remove('active'));
    
    const activeContent = document.querySelector(`.content[data-section="${section}"]`);
    const activeLink = document.querySelector(`.nav-link[data-section="${section}"]`);
    
    if (activeContent) {
        activeContent.classList.add('active');
        
        // Load section-specific content
        if (section === 'overview') {
            loadOverviewSection();
        } else if (section === 'analytics') {
            loadAnalyticsSection();
        } else if (section === 'customers') {
            loadCustomersSection();
        }
    }
    
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    currentSection = section;
    closeSidebarOnMobile();
}

function handleNavClick(e) {
    e.preventDefault();
    const section = e.currentTarget.dataset.section;
    switchSection(section);
}

// ============================================
// DATE RANGE MANAGEMENT
// ============================================
let currentDateRange = '7d';

function handleDateRangeClick(e) {
    dateBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    currentDateRange = e.target.dataset.range;
    updateDashboardData(currentDateRange);
}

// ============================================
// DATA GENERATION - Realistic Business Data
// ============================================
function generateRealisticRevenue(days) {
    const data = [];
    let baseValue = 1500;
    const growth = 0.02; // 2% growth trend
    const seasonalFactor = 0.1; // 10% seasonal variation
    
    for (let i = 0; i < days; i++) {
        const trend = baseValue * (1 + growth * i / 30);
        const seasonal = Math.sin(i / 7 * Math.PI * 2) * seasonalFactor * baseValue;
        const noise = (Math.random() - 0.5) * 0.15 * baseValue;
        const weekendEffect = (i % 7 === 5 || i % 7 === 6) ? -0.2 : 0;
        
        const value = Math.max(500, trend + seasonal + noise + weekendEffect * baseValue);
        data.push(Math.round(value));
    }
    return data;
}

function generateRealisticMRR(days) {
    const data = [];
    let baseValue = 12000;
    
    for (let i = 0; i < days; i++) {
        const growth = baseValue * (1 + 0.01 * i / 30);
        const noise = (Math.random() - 0.5) * 0.05 * baseValue;
        const value = Math.max(10000, growth + noise);
        data.push(Math.round(value));
    }
    return data;
}

function generateRealisticCustomers(days) {
    const data = [];
    let cumulative = 850;
    
    for (let i = 0; i < days; i++) {
        const newCustomers = Math.floor(Math.random() * 15) + 8; // 8-23 new customers per day
        const churn = Math.floor(Math.random() * 3); // 0-2 churn per day
        cumulative += newCustomers - churn;
        data.push(cumulative);
    }
    return data;
}

function generateRealisticAcquisition() {
    return {
        labels: ['Organic Search', 'Paid Ads', 'Social Media', 'Referrals', 'Email', 'Direct'],
        newCustomers: [342, 287, 198, 156, 134, 167],
        revenue: [28500, 42300, 18900, 24500, 12300, 31200]
    };
}

function generateTopProducts() {
    return [
        { name: 'Premium Subscription', category: 'Subscription', revenue: 28500, units: 142, percentage: 35.2 },
        { name: 'Basic Plan', category: 'Subscription', revenue: 19200, units: 384, percentage: 23.7 },
        { name: 'Enterprise License', category: 'License', revenue: 15600, units: 12, percentage: 19.3 },
        { name: 'Add-on Pack', category: 'Add-on', revenue: 12400, units: 248, percentage: 15.3 },
        { name: 'Consulting Hours', category: 'Service', revenue: 5200, units: 52, percentage: 6.4 }
    ];
}

function generateRecentTransactions() {
    const customers = ['Acme Corp', 'TechStart Inc', 'Global Solutions', 'Digital Dynamics', 'Innovation Labs', 'Future Systems'];
    const products = ['Premium Subscription', 'Basic Plan', 'Enterprise License', 'Add-on Pack'];
    const statuses = ['completed', 'pending', 'completed', 'completed', 'pending'];
    const transactions = [];
    
    for (let i = 0; i < 8; i++) {
        const date = new Date();
        date.setDate(date.getDate() - Math.floor(Math.random() * 7));
        
        transactions.push({
            customer: customers[Math.floor(Math.random() * customers.length)],
            product: products[Math.floor(Math.random() * products.length)],
            amount: Math.floor(Math.random() * 2000) + 200,
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            status: statuses[Math.floor(Math.random() * statuses.length)]
        });
    }
    
    return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function generateCustomerData() {
    const names = ['John Smith', 'Sarah Johnson', 'Michael Brown', 'Emily Davis', 'David Wilson', 'Lisa Anderson', 'James Taylor', 'Emma Martinez'];
    const domains = ['gmail.com', 'yahoo.com', 'company.com', 'business.org'];
    const customers = [];
    
    for (let i = 0; i < 15; i++) {
        const name = names[Math.floor(Math.random() * names.length)];
        const domain = domains[Math.floor(Math.random() * domains.length)];
        const email = name.toLowerCase().replace(' ', '.') + '@' + domain;
        const signupDate = new Date();
        signupDate.setDate(signupDate.getDate() - Math.floor(Math.random() * 90));
        
        customers.push({
            name: name,
            email: email,
            signupDate: signupDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            totalSpent: Math.floor(Math.random() * 5000) + 500,
            status: Math.random() > 0.2 ? 'active' : 'inactive'
        });
    }
    
    return customers;
}

// ============================================
// CHART CREATION
// ============================================
function createSparkline(canvasId, data, color) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return null;
    
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.map((_, i) => i),
            datasets: [{
                data: data,
                borderColor: color,
                borderWidth: 2,
                fill: false,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
            scales: { x: { display: false }, y: { display: false } },
            elements: { line: { borderWidth: 2 } }
        }
    });
}

function createRevenueChart() {
    const ctx = document.getElementById('revenueChart');
    if (!ctx) return;
    
    const days = currentDateRange === '7d' ? 7 : currentDateRange === '30d' ? 30 : currentDateRange === '90d' ? 90 : 365;
    const labels = generateDateLabels(days);
    const revenueData = generateRealisticRevenue(days);
    const mrrData = generateRealisticMRR(days);
    const onetimeData = revenueData.map(v => v * 0.15 + Math.random() * 500);
    
    charts.revenue = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Total Revenue',
                    data: revenueData,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#6366f1',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'MRR',
                    data: mrrData,
                    borderColor: '#8b5cf6',
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#8b5cf6',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                },
                {
                    label: 'One-time Revenue',
                    data: onetimeData,
                    borderColor: '#ec4899',
                    backgroundColor: 'transparent',
                    fill: false,
                    tension: 0.4,
                    borderWidth: 2,
                    borderDash: [5, 5],
                    pointRadius: 0,
                    pointHoverRadius: 6,
                    pointHoverBackgroundColor: '#ec4899',
                    pointHoverBorderColor: '#fff',
                    pointHoverBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: { size: 12, weight: '500' }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 13, weight: '600' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': $' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                    ticks: {
                        color: '#6b7280',
                        callback: function(value) {
                            return '$' + (value / 1000).toFixed(0) + 'k';
                        }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#6b7280', maxTicksLimit: 10 }
                }
            }
        }
    });
}

function createCustomerAcquisitionChart() {
    const ctx = document.getElementById('customerAcquisitionChart');
    if (!ctx) return;
    
    const days = currentDateRange === '7d' ? 7 : currentDateRange === '30d' ? 30 : 12;
    const labels = generateDateLabels(days);
    const newCustomers = Array.from({ length: days }, () => Math.floor(Math.random() * 20) + 10);
    const churnedCustomers = Array.from({ length: days }, () => Math.floor(Math.random() * 5) + 1);
    
    charts.customerAcquisition = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'New Customers',
                    data: newCustomers,
                    backgroundColor: '#10b981',
                    borderRadius: 6,
                    borderSkipped: false
                },
                {
                    label: 'Churned',
                    data: churnedCustomers,
                    backgroundColor: '#ef4444',
                    borderRadius: 6,
                    borderSkipped: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    align: 'end',
                    labels: { usePointStyle: true, padding: 15, font: { size: 12, weight: '500' } }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.08)' },
                    ticks: { color: '#6b7280' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#6b7280', maxTicksLimit: 10 }
                }
            }
        }
    });
}

function createAcquisitionSourcesChart() {
    const ctx = document.getElementById('acquisitionSourcesChart');
    if (!ctx) return;
    
    const data = generateRealisticAcquisition();
    
    charts.acquisitionSources = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: data.labels,
            datasets: [{
                data: data.newCustomers,
                backgroundColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#ec4899',
                    '#10b981',
                    '#f59e0b',
                    '#3b82f6'
                ],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        padding: 12,
                        font: { size: 12 },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return context.label + ': ' + context.parsed + ' (' + percentage + '%)';
                        }
                    }
                }
            }
        }
    });
}

function createSparklines() {
    const days = 30;
    const revenueData = generateRealisticRevenue(days);
    const customersData = generateRealisticCustomers(days);
    const mrrData = generateRealisticMRR(days);
    
    // Retention (inverse of churn)
    const retentionData = Array.from({ length: days }, (_, i) => 95 - Math.random() * 2);
    
    // AOV (fluctuates around $65-70)
    const aovData = Array.from({ length: days }, () => 65 + Math.random() * 10);
    
    // NRR (fluctuates around 115-120%)
    const nrrData = Array.from({ length: days }, () => 115 + Math.random() * 8);
    
    charts.revenueSparkline = createSparkline('revenueSparkline', revenueData, '#6366f1');
    charts.customersSparkline = createSparkline('customersSparkline', customersData, '#10b981');
    charts.mrrSparkline = createSparkline('mrrSparkline', mrrData, '#8b5cf6');
    charts.retentionSparkline = createSparkline('retentionSparkline', retentionData, '#ec4899');
    charts.aovSparkline = createSparkline('aovSparkline', aovData, '#f59e0b');
    charts.nrrSparkline = createSparkline('nrrSparkline', nrrData, '#10b981');
}

// ============================================
// TABLE POPULATION
// ============================================
function populateTopProductsTable() {
    const products = generateTopProducts();
    const tbody = document.querySelector('#topProductsTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = products.map(product => `
        <tr>
            <td><strong>${product.name}</strong></td>
            <td>${product.category}</td>
            <td><strong>$${product.revenue.toLocaleString()}</strong></td>
            <td>${product.units}</td>
            <td>
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <div style="flex: 1; height: 6px; background: var(--bg-tertiary); border-radius: 3px; overflow: hidden;">
                        <div style="width: ${product.percentage}%; height: 100%; background: linear-gradient(90deg, #6366f1, #8b5cf6); border-radius: 3px;"></div>
                    </div>
                    <span style="font-size: 0.875rem; color: var(--text-secondary); min-width: 45px;">${product.percentage}%</span>
                </div>
            </td>
        </tr>
    `).join('');
}

function populateRecentTransactionsTable() {
    const transactions = generateRecentTransactions();
    const tbody = document.querySelector('#recentTransactionsTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td><strong>${t.customer}</strong></td>
            <td>${t.product}</td>
            <td><strong>$${t.amount.toLocaleString()}</strong></td>
            <td>${t.date}</td>
            <td><span class="status-badge ${t.status}">${t.status}</span></td>
        </tr>
    `).join('');
}

function populateCustomersTable() {
    const customers = generateCustomerData();
    const tbody = document.querySelector('#allCustomersTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = customers.map(c => `
        <tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.email}</td>
            <td>${c.signupDate}</td>
            <td><strong>$${c.totalSpent.toLocaleString()}</strong></td>
            <td><span class="status-badge ${c.status}">${c.status}</span></td>
            <td>
                <button class="icon-btn" style="width: 32px; height: 32px; padding: 0.5rem;" aria-label="Edit">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function generateDateLabels(days) {
    const labels = [];
    const now = new Date();
    
    if (days <= 30) {
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        }
    } else if (days <= 90) {
        for (let i = 11; i >= 0; i--) {
            const date = new Date(now);
            date.setMonth(date.getMonth() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        }
    } else {
        for (let i = 11; i >= 0; i--) {
            const date = new Date(now);
            date.setMonth(date.getMonth() - i);
            labels.push(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        }
    }
    
    return labels;
}

function updateKPIs() {
    const totalRevenue = document.getElementById('totalRevenue');
    const newCustomers = document.getElementById('newCustomers');
    const mrr = document.getElementById('mrr');
    const retention = document.getElementById('retention');
    const aov = document.getElementById('aov');
    const nrr = document.getElementById('nrr');
    
    if (totalRevenue) {
        const base = 45000;
        const variation = Math.floor(Math.random() * 5000) - 2500;
        totalRevenue.textContent = '$' + (base + variation).toLocaleString();
    }
    
    if (newCustomers) {
        const base = 1200;
        const variation = Math.floor(Math.random() * 200) - 100;
        newCustomers.textContent = (base + variation).toLocaleString();
    }
    
    if (mrr) {
        const base = 12000;
        const variation = Math.floor(Math.random() * 1000) - 500;
        mrr.textContent = '$' + (base + variation).toLocaleString();
    }
    
    if (retention) {
        const value = (94 + Math.random() * 2).toFixed(1);
        retention.textContent = value + '%';
    }
    
    if (aov) {
        const value = (65 + Math.random() * 5).toFixed(2);
        aov.textContent = '$' + value;
    }
    
    if (nrr) {
        const value = (115 + Math.random() * 8).toFixed(0);
        nrr.textContent = value + '%';
    }
}

// ============================================
// SECTION LOADERS
// ============================================
function loadOverviewSection() {
    createRevenueChart();
    createCustomerAcquisitionChart();
    createAcquisitionSourcesChart();
    createSparklines();
    populateTopProductsTable();
    populateRecentTransactionsTable();
    updateKPIs();
}

function loadAnalyticsSection() {
    const days = currentDateRange === '7d' ? 7 : currentDateRange === '30d' ? 30 : currentDateRange === '90d' ? 90 : 365;
    const labels = generateDateLabels(days);
    const pointCount = labels.length;

    // Traffic chart
    const trafficCtx = document.getElementById('trafficChart');
    if (trafficCtx && !charts.traffic) {
        const pageViews = Array.from({ length: pointCount }, () => Math.floor(Math.random() * 3000) + 2000);
        const uniqueVisitors = pageViews.map(v => Math.floor(v * (0.6 + Math.random() * 0.2)));
        
        charts.traffic = new Chart(trafficCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Page Views',
                        data: pageViews,
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        fill: true,
                        tension: 0.4,
                        borderWidth: 2
                    },
                    {
                        label: 'Unique Visitors',
                        data: uniqueVisitors,
                        borderColor: '#8b5cf6',
                        backgroundColor: 'transparent',
                        fill: false,
                        tension: 0.4,
                        borderWidth: 2
                    }
                ]
            },
            options: getChartOptions('Visitors')
        });
    }
    
    // Bounce rate chart
    const bounceCtx = document.getElementById('bounceRateChart');
    if (bounceCtx && !charts.bounceRate) {
        const bounceRate = Array.from({ length: pointCount }, () => 35 + Math.random() * 15);
        
        charts.bounceRate = new Chart(bounceCtx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Bounce Rate',
                    data: bounceRate,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: getChartOptions('%')
        });
    }
}

function loadCustomersSection() {
    populateCustomersTable();
}

function getChartOptions(yAxisLabel) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: 'end',
                labels: { usePointStyle: true, padding: 15, font: { size: 12, weight: '500' } }
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: 'rgba(255, 255, 255, 0.08)' },
                ticks: { color: '#6b7280' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#6b7280', maxTicksLimit: 10 }
            }
        }
    };
}

// ============================================
// DATA UPDATE
// ============================================
function updateDashboardData(range) {
    // Destroy existing charts before rebuilding the visible section.
    destroyAllCharts();
    
    // Reload current section
    const activeSection = document.querySelector('.content.active');
    if (activeSection) {
        const section = activeSection.dataset.section;
        if (section === 'overview') {
            loadOverviewSection();
        } else if (section === 'analytics') {
            loadAnalyticsSection();
        }
    }
    
    updateKPIs();
}

// ============================================
// REFRESH FUNCTIONALITY
// ============================================
function refreshData() {
    refreshBtn.querySelector('i').style.animation = 'spin 1s linear';
    
    setTimeout(() => {
        updateDashboardData(currentDateRange);
        refreshBtn.querySelector('i').style.animation = '';
    }, 1000);
}

// Add spin animation
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    sidebarToggle.addEventListener('click', toggleSidebar);
    menuToggle.addEventListener('click', toggleSidebar);
    themeToggle.addEventListener('click', toggleTheme);
    refreshBtn.addEventListener('click', refreshData);

    navLinks.forEach(link => link.addEventListener('click', handleNavClick));
    dateBtns.forEach(btn => btn.addEventListener('click', handleDateRangeClick));

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768 && 
            !sidebar.contains(e.target) && 
            !menuToggle.contains(e.target) && 
            !sidebar.classList.contains('collapsed')) {
            toggleSidebar();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && window.innerWidth <= 768 && !sidebar.classList.contains('collapsed')) {
            toggleSidebar();
        }
    });

    // Resize handler
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            Object.values(charts).forEach(chart => {
                if (chart && chart.canvas && chart.canvas.closest('.content.active')) {
                    chart.resize();
                }
            });
        }, 250);
    });
}

// ============================================
// INITIALIZATION
// ============================================
function initializeDashboard() {
    try {
        console.log('🚀 BizDash Dashboard initializing...');
        
        // Load saved theme
        loadTheme();
        
        // Initialize sidebar state for mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.add('collapsed');
            document.querySelector('.main-content').classList.add('expanded');
        }
        
        // Setup event listeners
        setupEventListeners();
        
        // Load overview section
        loadOverviewSection();
        
        console.log('✅ BizDash Dashboard initialized successfully');
        console.log('📊 Features: Realistic data, Interactive charts, Dark mode, Responsive design');
    } catch (error) {
        console.error('❌ Error initializing dashboard:', error);
    }
}

// Start the dashboard when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeDashboard);
} else {
    initializeDashboard();
}
