// DOM elements
const sidebar = document.getElementById('sidebar');
const sidebarToggle = document.getElementById('sidebarToggle');
const menuToggle = document.getElementById('menuToggle');
const themeToggle = document.getElementById('themeToggle');
const navLinks = document.querySelectorAll('.nav-link');
const filterBtns = document.querySelectorAll('.filter-btn');

// Theme management
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon();
    updateChartThemes(newTheme);
}

function updateThemeIcon() {
    const theme = document.documentElement.getAttribute('data-theme');
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function updateChartThemes(theme) {
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const tickColor = theme === 'dark' ? '#e0e0e0' : '#333';
    const legendColor = theme === 'dark' ? '#e0e0e0' : '#333';

    if (salesChart) {
        salesChart.options.scales.y.grid.color = gridColor;
        salesChart.options.scales.x.grid.color = gridColor;
        salesChart.options.scales.y.ticks.color = tickColor;
        salesChart.options.scales.x.ticks.color = tickColor;
        salesChart.update();
    }

    if (customersChart) {
        customersChart.options.scales.y.grid.color = gridColor;
        customersChart.options.scales.x.grid.color = gridColor;
        customersChart.options.scales.y.ticks.color = tickColor;
        customersChart.options.scales.x.ticks.color = tickColor;
        customersChart.update();
    }

    if (reviewsChart) {
        reviewsChart.options.plugins.legend.labels.color = legendColor;
        reviewsChart.update();
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon();
    updateChartThemes(savedTheme);
}

// Sidebar management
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

// Navigation
function handleNavClick(e) {
    e.preventDefault();
    navLinks.forEach(link => link.classList.remove('active'));
    e.target.classList.add('active');
    closeSidebarOnMobile();
    // In a real app, this would load different sections
    console.log('Navigating to:', e.target.dataset.section);
}

// Filter management
function handleFilterClick(e) {
    filterBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    updateCharts(e.target.dataset.filter);
}

// Chart data generation
function generateRandomData(length, min = 0, max = 100) {
    return Array.from({ length }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

function generateTrendingData(length, start, growth, variation) {
    let data = [start];
    for (let i = 1; i < length; i++) {
        let next = data[i-1] + growth + (Math.random() - 0.5) * variation;
        data.push(Math.max(0, Math.floor(next)));
    }
    return data;
}

// Mock data for stable charts
const mockData = {
    '7d': {
        sales: [2100, 2200, 2150, 2300, 2250, 2400, 2350],
        customers: [105, 110, 108, 115, 112, 118, 116]
    },
    '30d': {
        sales: [2000, 2050, 2100, 2150, 2200, 2250, 2300, 2350, 2400, 2450, 2500, 2550, 2600, 2650, 2700, 2750, 2800, 2850, 2900, 2950, 3000, 3050, 3100, 3150, 3200, 3250, 3300, 3350, 3400, 3450],
        customers: [100, 102, 105, 108, 110, 113, 115, 118, 120, 123, 125, 128, 130, 133, 135, 138, 140, 143, 145, 148, 150, 153, 155, 158, 160, 163, 165, 168, 170, 173]
    },
    '90d': {
        sales: [1800, 1850, 1900, 1950, 2000, 2050, 2100, 2150, 2200, 2250, 2300, 2350],
        customers: [90, 92, 95, 98, 100, 103, 105, 108, 110, 113, 115, 118]
    },
    '1y': {
        sales: [1500, 1600, 1700, 1800, 1900, 2000, 2100, 2200, 2300, 2400, 2500, 2600],
        customers: [80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135]
    },
    reviews: [45, 35, 15, 3, 2] // 5-star to 1-star
};

function generateLabels(filter) {
    const now = new Date();
    switch (filter) {
        case '7d':
            return Array.from({ length: 7 }, (_, i) => {
                const date = new Date(now);
                date.setDate(now.getDate() - (6 - i));
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            });
        case '30d':
            return Array.from({ length: 30 }, (_, i) => {
                const date = new Date(now);
                date.setDate(now.getDate() - (29 - i));
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            });
        case '90d':
            return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].slice(0, 3);
        case '1y':
            return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        default:
            return Array.from({ length: 12 }, (_, i) => `Month ${i + 1}`);
    }
}

// Chart instances
let salesChart, customersChart, reviewsChart;

function createCharts() {
    const theme = document.documentElement.getAttribute('data-theme') || 'light';
    const gridColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const tickColor = theme === 'dark' ? '#e0e0e0' : '#333';
    const legendColor = theme === 'dark' ? '#e0e0e0' : '#333';

    const ctxSales = document.getElementById('salesChart').getContext('2d');
    const ctxCustomers = document.getElementById('customersChart').getContext('2d');
    const ctxReviews = document.getElementById('reviewsChart').getContext('2d');

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: gridColor
                },
                ticks: {
                    color: tickColor
                }
            },
            x: {
                grid: {
                    color: gridColor
                },
                ticks: {
                    color: tickColor
                }
            }
        }
    };

    const salesData = mockData['30d'].sales;
    const customersData = mockData['30d'].customers;
    const reviewsData = mockData.reviews;

    salesChart = new Chart(ctxSales, {
        type: 'line',
        data: {
            labels: generateLabels('30d'),
            datasets: [{
                label: 'Sales',
                data: salesData,
                borderColor: 'var(--primary-color)',
                backgroundColor: 'rgba(0, 123, 255, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: chartOptions
    });

    customersChart = new Chart(ctxCustomers, {
        type: 'bar',
        data: {
            labels: generateLabels('30d'),
            datasets: [{
                label: 'Customers',
                data: customersData,
                backgroundColor: 'var(--accent-color)',
                borderColor: 'var(--accent-color)',
                borderWidth: 1
            }]
        },
        options: chartOptions
    });

    reviewsChart = new Chart(ctxReviews, {
        type: 'doughnut',
        data: {
            labels: ['5 Stars', '4 Stars', '3 Stars', '2 Stars', '1 Star'],
            datasets: [{
                data: reviewsData,
                backgroundColor: [
                    '#28a745',
                    '#20c997',
                    '#ffc107',
                    '#fd7e14',
                    '#dc3545'
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: legendColor
                    }
                }
            }
        }
    });

    updateKPIs(salesData, customersData, reviewsData);
}

function updateCharts(filter) {
    const labels = generateLabels(filter);

    const salesData = mockData[filter].sales;
    const customersData = mockData[filter].customers;
    const reviewsData = mockData.reviews;

    salesChart.data.labels = labels;
    salesChart.data.datasets[0].data = salesData;
    salesChart.update();

    customersChart.data.labels = labels;
    customersChart.data.datasets[0].data = customersData;
    customersChart.update();

    if (filter === '7d' || filter === '30d') {
        reviewsChart.data.datasets[0].data = reviewsData;
        reviewsChart.update();
    }

    // Update KPIs
    updateKPIs(salesData, customersData, reviewsData);
}

function updateKPIs(salesData, customersData, reviewsData) {
    const totalSales = salesData.reduce((sum, val) => sum + val, 0);
    const totalCustomers = customersData.reduce((sum, val) => sum + val, 0);
    const totalReviews = reviewsData.reduce((sum, val) => sum + val, 0);
    const avgRating = (reviewsData[0] * 5 + reviewsData[1] * 4 + reviewsData[2] * 3 + reviewsData[3] * 2 + reviewsData[4] * 1) / totalReviews;

    document.getElementById('totalSales').textContent = `$${totalSales.toLocaleString()}`;
    document.getElementById('totalCustomers').textContent = totalCustomers.toLocaleString();
    document.getElementById('avgRating').textContent = avgRating.toFixed(1);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    createCharts();

    sidebarToggle.addEventListener('click', toggleSidebar);
    menuToggle.addEventListener('click', toggleSidebar);
    themeToggle.addEventListener('click', toggleTheme);

    navLinks.forEach(link => link.addEventListener('click', handleNavClick));
    filterBtns.forEach(btn => btn.addEventListener('click', handleFilterClick));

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
});

// Resize handler for charts
window.addEventListener('resize', () => {
    if (salesChart) salesChart.resize();
    if (customersChart) customersChart.resize();
    if (reviewsChart) reviewsChart.resize();
});