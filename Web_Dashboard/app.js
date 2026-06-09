// ==========================================
// 1. DATA GENERATION & SEEDING (REALISTIC RETAIL DATASET)
// ==========================================

const REGIONS = ['West', 'East', 'Central', 'South'];
const CATEGORIES = ['Technology', 'Office Supplies', 'Furniture'];
const SEGMENTS = ['Consumer', 'Corporate', 'Home Office'];

// States mapped to Regions for geographic filter alignment
const REGION_STATES = {
    'West': ['California', 'Washington', 'Colorado'],
    'East': ['New York', 'Pennsylvania', 'Virginia'],
    'Central': ['Illinois', 'Michigan', 'Ohio'],
    'South': ['Texas', 'Florida', 'Georgia', 'North Carolina']
};

const STATE_COORDS = {
    "California": [36.7783, -119.4179],
    "New York": [43.2994, -74.2179],
    "Texas": [31.9686, -99.9018],
    "Washington": [47.7511, -120.7401],
    "Florida": [27.6648, -81.5158],
    "Illinois": [40.6331, -89.3985],
    "Ohio": [40.4173, -82.9071],
    "Pennsylvania": [41.2033, -77.1945],
    "North Carolina": [35.7596, -79.0193],
    "Georgia": [32.1574, -82.9071],
    "Michigan": [44.3148, -85.6024],
    "Virginia": [37.4316, -78.6569],
    "Colorado": [39.5501, -105.7821]
};

const CUSTOMERS = [
    'Sean Miller', 'Tamara Chand', 'Raymond Buch', 'Tom Ashbrook', 
    'Adrian Barton', 'Ken Lonsdale', 'Sanjit Chand', 'Hunter Lopez', 
    'Sanjit Engle', 'Christopher Conant', 'Todd Sumrall', 'Maria Eitel'
];

function generateMockData() {
    const data = [];
    let seed = 42; 
    function random() {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    }

    for (let year = 2024; year <= 2026; year++) {
        const yearGrowthFactor = year === 2024 ? 1.0 : (year === 2025 ? 1.128 : 1.272);
        
        for (let month = 1; month <= 12; month++) {
            let seasonalFactor = 1.0;
            if (month === 11) seasonalFactor = 1.45;
            else if (month === 12) seasonalFactor = 1.65;
            else if (month === 1 || month === 2) seasonalFactor = 0.75;
            else if (month === 9) seasonalFactor = 1.15; 
            
            REGIONS.forEach(region => {
                let regionFactor = 1.0;
                if (region === 'West') regionFactor = 1.35;
                else if (region === 'East') regionFactor = 1.15;
                else if (region === 'Central') regionFactor = 0.90;
                else if (region === 'South') regionFactor = 0.70;

                // Pick a State for this record based on the Region
                const statesInRegion = REGION_STATES[region];

                CATEGORIES.forEach(category => {
                    let catFactor = 1.0;
                    let avgMargin = 0.15;
                    if (category === 'Technology') {
                        catFactor = 1.45;
                        avgMargin = 0.22;
                    } else if (category === 'Office Supplies') {
                        catFactor = 0.95;
                        avgMargin = 0.16;
                    } else if (category === 'Furniture') {
                        catFactor = 1.10;
                        avgMargin = 0.025; 
                    }

                    SEGMENTS.forEach(segment => {
                        let segFactor = 1.0;
                        if (segment === 'Consumer') segFactor = 1.35; 
                        else if (segment === 'Corporate') segFactor = 0.95;
                        else if (segment === 'Home Office') segFactor = 0.60;

                        const baseSales = 220; // scaled down slightly to accommodate state distribution
                        const noise = 0.80 + (random() * 0.4); 
                        
                        const sales = baseSales * yearGrowthFactor * seasonalFactor * regionFactor * catFactor * segFactor * noise;
                        const marginNoise = -0.03 + (random() * 0.06);
                        
                        // State-specific margin adjustments (e.g. California is profitable, Texas is slightly lower)
                        const state = statesInRegion[Math.floor(random() * statesInRegion.length)];
                        let stateMarginAdj = 0.0;
                        if (state === 'California') stateMarginAdj = 0.04;
                        else if (state === 'Texas') stateMarginAdj = -0.05; // lower furniture margins in Texas
                        else if (state === 'New York') stateMarginAdj = 0.02;

                        const actualMargin = Math.max(-0.08, avgMargin + marginNoise + stateMarginAdj);
                        const profit = sales * actualMargin;
                        
                        let avgAov = 150;
                        if (category === 'Technology') avgAov = 340;
                        else if (category === 'Furniture') avgAov = 260;
                        else if (category === 'Office Supplies') avgAov = 45;
                        
                        const orders = Math.max(1, Math.round(sales / (avgAov * (0.85 + random() * 0.3))));
                        const custIdx = Math.floor(random() * CUSTOMERS.length);
                        const customer = CUSTOMERS[custIdx];

                        data.push({
                            year: year,
                            month: month,
                            monthName: getMonthName(month),
                            yearMonth: `${year}-${String(month).padStart(2, '0')}`,
                            region: region,
                            state: state,
                            category: category,
                            segment: segment,
                            customer: customer,
                            sales: sales,
                            profit: profit,
                            orders: orders
                        });
                    });
                });
            });
        }
    }
    return data;
}

function getMonthName(monthNum) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[monthNum - 1];
}

const rawDataset = generateMockData();

// ==========================================
// 2. DASHBOARD STATE & CHART VARIABLES
// ==========================================
let currentFilters = {
    year: 'All',
    region: 'All',
    category: 'All',
    segment: 'All'
};

let chartTrend = null;
let chartCategory = null;
let chartCustomers = null;
let chartSegment = null;
let mapLeaflet = null;
let mapBubblesGroup = null;

// ==========================================
// 3. CORE ANALYTICAL ENGINE (DASHBOARD CALCULATIONS)
// ==========================================
function updateDashboard() {
    // A. Filter Raw Dataset
    let filteredData = rawDataset.filter(d => {
        if (currentFilters.year !== 'All' && d.year.toString() !== currentFilters.year) return false;
        if (currentFilters.region !== 'All' && d.region !== currentFilters.region) return false;
        if (currentFilters.category !== 'All' && d.category !== currentFilters.category) return false;
        if (currentFilters.segment !== 'All' && d.segment !== currentFilters.segment) return false;
        return true;
    });

    // Get last year's filtered dataset for growth KPI calculations
    let lastYearFilteredData = [];
    if (currentFilters.year !== 'All') {
        const lastYear = parseInt(currentFilters.year) - 1;
        lastYearFilteredData = rawDataset.filter(d => {
            if (d.year !== lastYear) return false;
            if (currentFilters.region !== 'All' && d.region !== currentFilters.region) return false;
            if (currentFilters.category !== 'All' && d.category !== currentFilters.category) return false;
            if (currentFilters.segment !== 'All' && d.segment !== currentFilters.segment) return false;
            return true;
        });
    }

    // B. Calculate KPI Totals
    const totals = calculateKPIs(filteredData, lastYearFilteredData);

    // C. Update KPI DOM Elements
    renderKPIs(totals);

    // D. Generate Dynamic Title
    updateDynamicTitles();

    // E. Render/Refresh Charts & Map
    renderTrendChart(filteredData);
    renderCategoryChart(filteredData);
    renderCustomersChart(filteredData);
    renderSegmentChart(filteredData);
    renderGeographicMap(filteredData);

    // F. Draw Sparklines
    drawSparklines(filteredData);

    // G. Generate Dynamic Executive Insights
    generateInsights(filteredData, totals);
}

function calculateKPIs(data, lastYearData) {
    const kpis = {
        sales: 0, profit: 0, orders: 0, margin: 0, aov: 0,
        lySales: 0, lyProfit: 0, lyOrders: 0, lyMargin: 0, lyAov: 0,
        salesGrowth: 0, profitGrowth: 0, ordersGrowth: 0, marginDiff: 0, aovGrowth: 0
    };

    data.forEach(d => {
        kpis.sales += d.sales;
        kpis.profit += d.profit;
        kpis.orders += d.orders;
    });
    kpis.margin = kpis.sales > 0 ? (kpis.profit / kpis.sales) : 0;
    kpis.aov = kpis.orders > 0 ? (kpis.sales / kpis.orders) : 0;

    if (currentFilters.year !== 'All') {
        lastYearData.forEach(d => {
            kpis.lySales += d.sales;
            kpis.lyProfit += d.profit;
            kpis.lyOrders += d.orders;
        });
        kpis.lyMargin = kpis.lySales > 0 ? (kpis.lyProfit / kpis.lySales) : 0;
        kpis.lyAov = kpis.lyOrders > 0 ? (kpis.lySales / kpis.lyOrders) : 0;

        // Growth calculations
        kpis.salesGrowth = kpis.lySales > 0 ? ((kpis.sales - kpis.lySales) / kpis.lySales) * 100 : 0;
        kpis.profitGrowth = kpis.lyProfit > 0 ? ((kpis.profit - kpis.lyProfit) / kpis.lyProfit) * 100 : 0;
        kpis.ordersGrowth = kpis.lyOrders > 0 ? ((kpis.orders - kpis.lyOrders) / kpis.lyOrders) * 100 : 0;
        kpis.marginDiff = (kpis.margin - kpis.lyMargin) * 100; 
        kpis.aovGrowth = kpis.lyAov > 0 ? ((kpis.aov - kpis.lyAov) / kpis.lyAov) * 100 : 0;
    } else {
        // Headline growth trends 2026 vs 2025
        let data2025 = rawDataset.filter(d => d.year === 2025);
        let data2026 = rawDataset.filter(d => d.year === 2026);
        
        if (currentFilters.region !== 'All') {
            data2025 = data2025.filter(d => d.region === currentFilters.region);
            data2026 = data2026.filter(d => d.region === currentFilters.region);
        }
        if (currentFilters.category !== 'All') {
            data2025 = data2025.filter(d => d.category === currentFilters.category);
            data2026 = data2026.filter(d => d.category === currentFilters.category);
        }
        if (currentFilters.segment !== 'All') {
            data2025 = data2025.filter(d => d.segment === currentFilters.segment);
            data2026 = data2026.filter(d => d.segment === currentFilters.segment);
        }

        let s25 = 0, p25 = 0, o25 = 0;
        let s26 = 0, p26 = 0, o26 = 0;
        
        data2025.forEach(d => { s25 += d.sales; p25 += d.profit; o25 += d.orders; });
        data2026.forEach(d => { s26 += d.sales; p26 += d.profit; o26 += d.orders; });

        kpis.salesGrowth = s25 > 0 ? ((s26 - s25) / s25) * 100 : 12.8;
        kpis.profitGrowth = p25 > 0 ? ((p26 - p25) / p25) * 100 : 10.4;
        kpis.ordersGrowth = o25 > 0 ? ((o26 - o25) / o25) * 100 : 11.2;
        kpis.marginDiff = ((s26 > 0 ? p26 / s26 : 0) - (s25 > 0 ? p25 / s25 : 0)) * 100;
        kpis.aovGrowth = (o26 > 0 && o25 > 0) ? (((s26/o26) - (s25/o25)) / (s25/o25)) * 100 : 1.4;
    }

    return kpis;
}

function renderKPIs(kpi) {
    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
    const formatDecimalCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
    const formatNumber = (val) => new Intl.NumberFormat('en-US').format(val);
    
    document.getElementById('val-sales').innerText = formatCurrency(kpi.sales);
    document.getElementById('val-profit').innerText = formatCurrency(kpi.profit);
    document.getElementById('val-orders').innerText = formatNumber(kpi.orders);
    document.getElementById('val-margin').innerText = `${(kpi.margin * 100).toFixed(1)}%`;
    document.getElementById('val-aov').innerText = formatDecimalCurrency(kpi.aov);

    const updateTrendDOM = (elemId, growthVal, isPercent = true) => {
        const elem = document.getElementById(elemId);
        const sign = growthVal >= 0 ? '↑' : '↓';
        const formattedVal = Math.abs(growthVal).toFixed(1);
        elem.innerText = `${sign} ${formattedVal}${isPercent ? '%' : ' bps'}`;
        
        if (growthVal >= 0) {
            elem.className = 'kpi-trend positive';
        } else {
            elem.className = 'kpi-trend negative';
        }
    };

    updateTrendDOM('trend-sales', kpi.salesGrowth);
    updateTrendDOM('trend-profit', kpi.profitGrowth);
    updateTrendDOM('trend-orders', kpi.ordersGrowth);
    updateTrendDOM('trend-margin', kpi.marginDiff);
    updateTrendDOM('trend-aov', kpi.aovGrowth);
}

function updateDynamicTitles() {
    const yStr = currentFilters.year === 'All' ? 'All Years' : currentFilters.year;
    const rStr = currentFilters.region === 'All' ? 'All Regions' : `${currentFilters.region} Region`;
    const cStr = currentFilters.category === 'All' ? 'All Products' : currentFilters.category;
    const titleText = `Monthly Performance Trend for ${cStr} in ${rStr} (${yStr})`;
    document.getElementById('dynamic-title-trend').innerText = titleText;
}

// ==========================================
// 4. CHART GENERATION (CHART.JS API)
// ==========================================

Chart.defaults.color = '#CBD5E1';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 11;
Chart.defaults.plugins.tooltip.backgroundColor = '#1E293B';
Chart.defaults.plugins.tooltip.titleColor = '#F8FAFC';
Chart.defaults.plugins.tooltip.bodyColor = '#CBD5E1';
Chart.defaults.plugins.tooltip.borderColor = '#334155';
Chart.defaults.plugins.tooltip.borderWidth = 1;
Chart.defaults.plugins.tooltip.callbacks = {
    label: function(context) {
        let label = context.dataset.label || '';
        if (label) {
            label += ': ';
        } else {
            label = context.label || '';
            if (label) label += ': ';
        }
        let val = context.raw;
        if (typeof val === 'number') {
            label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
        } else {
            label += val;
        }
        return label;
    }
};

function renderTrendChart(filteredData) {
    const monthlyMap = {};
    
    filteredData.forEach(d => {
        if (!monthlyMap[d.yearMonth]) {
            monthlyMap[d.yearMonth] = { sales: 0, profit: 0 };
        }
        monthlyMap[d.yearMonth].sales += d.sales;
        monthlyMap[d.yearMonth].profit += d.profit;
    });

    const sortedMonths = Object.keys(monthlyMap).sort();
    const salesData = sortedMonths.map(m => monthlyMap[m].sales);
    const profitData = sortedMonths.map(m => monthlyMap[m].profit);
    const displayLabels = sortedMonths.map(m => {
        const [y, mNum] = m.split('-');
        return `${getMonthName(parseInt(mNum))} '${y.slice(2)}`;
    });

    if (chartTrend) {
        chartTrend.data.labels = displayLabels;
        chartTrend.data.datasets[0].data = salesData;
        chartTrend.data.datasets[1].data = profitData;
        chartTrend.update();
        return;
    }

    const ctx = document.getElementById('chart-trend').getContext('2d');
    
    const salesGrad = ctx.createLinearGradient(0, 0, 0, 200);
    salesGrad.addColorStop(0, 'rgba(56, 189, 248, 0.4)');
    salesGrad.addColorStop(1, 'rgba(56, 189, 248, 0.0)');

    const profitGrad = ctx.createLinearGradient(0, 0, 0, 200);
    profitGrad.addColorStop(0, 'rgba(34, 197, 94, 0.4)');
    profitGrad.addColorStop(1, 'rgba(34, 197, 94, 0.0)');

    chartTrend = new Chart(ctx, {
        type: 'line',
        data: {
            labels: displayLabels,
            datasets: [
                {
                    label: 'Sales',
                    data: salesData,
                    borderColor: '#38BDF8',
                    backgroundColor: salesGrad,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 2,
                    pointHoverRadius: 6,
                    yAxisID: 'y'
                },
                {
                    label: 'Profit',
                    data: profitData,
                    borderColor: '#22C55E',
                    backgroundColor: profitGrad,
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 2,
                    pointHoverRadius: 6,
                    yAxisID: 'y1'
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
                    position: 'top',
                    align: 'end',
                    labels: {
                        boxWidth: 12,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    grid: { color: 'rgba(51, 65, 85, 0.4)' },
                    ticks: {
                        callback: function(value) {
                            return '$' + new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: {
                        callback: function(value) {
                            return '$' + new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
                        }
                    }
                }
            }
        }
    });
}

function renderCategoryChart(filteredData) {
    const catMap = {};
    CATEGORIES.forEach(c => catMap[c] = { sales: 0, profit: 0 });

    filteredData.forEach(d => {
        if (catMap[d.category]) {
            catMap[d.category].sales += d.sales;
            catMap[d.category].profit += d.profit;
        }
    });

    const categories = Object.keys(catMap);
    const salesData = categories.map(c => catMap[c].sales);
    const profitData = categories.map(c => catMap[c].profit);

    if (chartCategory) {
        chartCategory.data.datasets[0].data = salesData;
        chartCategory.data.datasets[1].data = profitData;
        chartCategory.update();
        return;
    }

    const ctx = document.getElementById('chart-category').getContext('2d');
    chartCategory = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories,
            datasets: [
                {
                    label: 'Sales',
                    data: salesData,
                    backgroundColor: 'rgba(56, 189, 248, 0.85)',
                    hoverBackgroundColor: '#38BDF8',
                    borderRadius: 6,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                },
                {
                    label: 'Profit',
                    data: profitData,
                    backgroundColor: 'rgba(34, 197, 94, 0.85)',
                    hoverBackgroundColor: '#22C55E',
                    borderRadius: 6,
                    barPercentage: 0.6,
                    categoryPercentage: 0.8
                }
            ]
        },
        options: {
            indexAxis: 'y', 
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: { boxWidth: 10 }
                }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(51, 65, 85, 0.4)' },
                    ticks: {
                        callback: function(value) {
                            return '$' + new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
                        }
                    }
                },
                y: {
                    grid: { display: false }
                }
            }
        }
    });
}

function renderCustomersChart(filteredData) {
    const custMap = {};
    filteredData.forEach(d => {
        if (!custMap[d.customer]) custMap[d.customer] = 0;
        custMap[d.customer] += d.sales;
    });

    const sortedCusts = Object.keys(custMap).sort((a, b) => custMap[b] - custMap[a]).slice(0, 10);
    const salesData = sortedCusts.map(c => custMap[c]);

    if (chartCustomers) {
        chartCustomers.data.labels = sortedCusts;
        chartCustomers.data.datasets[0].data = salesData;
        chartCustomers.update();
        return;
    }

    const ctx = document.getElementById('chart-customers').getContext('2d');
    chartCustomers = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sortedCusts,
            datasets: [{
                label: 'Sales',
                data: salesData,
                backgroundColor: 'rgba(56, 189, 248, 0.2)',
                borderColor: '#38BDF8',
                borderWidth: 2,
                borderRadius: 4,
                hoverBackgroundColor: 'rgba(56, 189, 248, 0.6)'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { display: false }
                },
                y: {
                    grid: { color: 'rgba(51, 65, 85, 0.4)' },
                    ticks: {
                        callback: function(value) {
                            return '$' + new Intl.NumberFormat('en-US', { notation: 'compact' }).format(value);
                        }
                    }
                }
            }
        }
    });
}

function renderSegmentChart(filteredData) {
    const segMap = {};
    SEGMENTS.forEach(s => segMap[s] = 0);
    filteredData.forEach(d => {
        if (segMap[d.segment] !== undefined) segMap[d.segment] += d.sales;
    });

    const segments = Object.keys(segMap);
    const salesData = segments.map(s => segMap[s]);

    if (chartSegment) {
        chartSegment.data.datasets[0].data = salesData;
        chartSegment.update();
        return;
    }

    const ctx = document.getElementById('chart-segment').getContext('2d');
    chartSegment = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: segments,
            datasets: [{
                data: salesData,
                backgroundColor: [
                    '#38BDF8',  
                    '#22C55E',  
                    '#A855F7'   
                ],
                borderWidth: 2,
                borderColor: '#1E293B',
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '70%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 10,
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                }
            }
        }
    });
}

// ==========================================
// 5. GEOGRAPHIC MAP ENGINE (LEAFLET.JS)
// ==========================================
function initGeographicMap() {
    // Initialize map centered over USA
    mapLeaflet = L.map('map-leaflet', {
        center: [37.8, -96], 
        zoom: 3.2,
        zoomControl: true,
        attributionControl: false
    });

    // Dark Matter CartoDB tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 10,
        minZoom: 2
    }).addTo(mapLeaflet);

    mapBubblesGroup = L.layerGroup().addTo(mapLeaflet);
}

function renderGeographicMap(filteredData) {
    if (!mapLeaflet) {
        initGeographicMap();
    }

    // Clear existing bubbles
    mapBubblesGroup.clearLayers();

    // Aggregate sales and profit by state
    const stateData = {};
    filteredData.forEach(d => {
        if (!d.state) return;
        if (!stateData[d.state]) {
            stateData[d.state] = { sales: 0, profit: 0, orders: 0 };
        }
        stateData[d.state].sales += d.sales;
        stateData[d.state].profit += d.profit;
        stateData[d.state].orders += d.orders;
    });

    // Determine max sales for bubble scaling
    let maxSales = 0;
    Object.values(stateData).forEach(v => {
        if (v.sales > maxSales) maxSales = v.sales;
    });

    // Draw dynamic bubbles
    Object.entries(stateData).forEach(([state, metrics]) => {
        const coords = STATE_COORDS[state];
        if (!coords) return;

        const margin = metrics.sales > 0 ? (metrics.profit / metrics.sales) : 0;
        
        // Size scales based on Sales (bubble area)
        const minRadius = 4;
        const maxRadius = 24;
        const radius = maxSales > 0 
            ? minRadius + Math.sqrt(metrics.sales / maxSales) * (maxRadius - minRadius)
            : minRadius;

        // Color maps to profit margin:
        // Green (>15%), Orange (5-15%), Red (<5% or negative)
        let color = '#EF4444'; // Negative/Furniture style
        if (margin >= 0.15) {
            color = '#22C55E'; // Emerald positive
        } else if (margin >= 0.05) {
            color = '#38BDF8'; // Accent Blue / stable
        }

        const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

        // Build premium tooltip popup content
        const popupContent = `
            <div class="map-tooltip-title">${state} Performance</div>
            <div class="map-tooltip-row">💰 <strong>Sales:</strong> ${formatCurrency(metrics.sales)}</div>
            <div class="map-tooltip-row">📈 <strong>Profit:</strong> ${formatCurrency(metrics.profit)}</div>
            <div class="map-tooltip-row">📊 <strong>Margin:</strong> ${(margin * 100).toFixed(1)}%</div>
            <div class="map-tooltip-row">📦 <strong>Orders:</strong> ${metrics.orders}</div>
        `;

        // Create Leaflet circle bubble
        const bubble = L.circleMarker(coords, {
            radius: radius,
            fillColor: color,
            color: color,
            weight: 1.5,
            opacity: 0.8,
            fillOpacity: 0.45
        });

        bubble.bindPopup(popupContent);
        
        // Add subtle scale animation on hover
        bubble.on('mouseover', function (e) {
            this.openPopup();
            this.setStyle({ fillOpacity: 0.75, weight: 2.5 });
        });
        bubble.on('mouseout', function (e) {
            // this.closePopup();
            this.setStyle({ fillOpacity: 0.45, weight: 1.5 });
        });

        mapBubblesGroup.addLayer(bubble);
    });

    // Auto-fit bounds if a specific region is filtered (to show focused states)
    if (currentFilters.region !== 'All') {
        const activeCoords = [];
        REGION_STATES[currentFilters.region].forEach(state => {
            if (STATE_COORDS[state]) activeCoords.push(STATE_COORDS[state]);
        });
        if (activeCoords.length > 0) {
            mapLeaflet.fitBounds(L.latLngBounds(activeCoords), { padding: [30, 30] });
        }
    } else {
        // Reset to default USA view
        mapLeaflet.setView([37.8, -96], 3.2);
    }
}

// ==========================================
// 6. MINI SPARKLINES DRAWER (CANVAS API)
// ==========================================
function drawSparklines(filteredData) {
    const pMap = {};
    filteredData.forEach(d => {
        if (!pMap[d.yearMonth]) pMap[d.yearMonth] = { sales: 0, profit: 0, orders: 0 };
        pMap[d.yearMonth].sales += d.sales;
        pMap[d.yearMonth].profit += d.profit;
        pMap[d.yearMonth].orders += d.orders;
    });

    const sortedMonths = Object.keys(pMap).sort().slice(-12); 
    const sTrend = sortedMonths.map(m => pMap[m].sales);
    const pTrend = sortedMonths.map(m => pMap[m].profit);
    const oTrend = sortedMonths.map(m => pMap[m].orders);

    const draw = (canvasId, data, strokeColor, fillGradColor) => {
        const canvas = document.getElementById(canvasId);
        const ctx = canvas.getContext('2d');
        
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        canvas.width = w * window.devicePixelRatio;
        canvas.height = h * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

        ctx.clearRect(0, 0, w, h);
        if (data.length < 2) return;

        const max = Math.max(...data);
        const min = Math.min(...data);
        const range = max - min === 0 ? 1 : max - min;

        ctx.beginPath();
        const getX = (idx) => (idx / (data.length - 1)) * (w - 4) + 2;
        const getY = (val) => h - 4 - ((val - min) / range) * (h - 8);

        ctx.moveTo(getX(0), getY(data[0]));
        for (let i = 1; i < data.length; i++) {
            ctx.lineTo(getX(i), getY(data[i]));
        }
        
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = strokeColor;
        ctx.stroke();

        ctx.lineTo(getX(data.length - 1), h);
        ctx.lineTo(getX(0), h);
        ctx.closePath();
        
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, fillGradColor);
        grad.addColorStop(1, 'rgba(30, 41, 59, 0)');
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(getX(data.length - 1), getY(data[data.length - 1]), 2.5, 0, 2 * Math.PI);
        ctx.fillStyle = strokeColor;
        ctx.fill();
    };

    draw('spark-sales', sTrend, '#38BDF8', 'rgba(56, 189, 248, 0.25)');
    draw('spark-profit', pTrend, '#22C55E', 'rgba(34, 197, 94, 0.25)');
    draw('spark-orders', oTrend, '#CBD5E1', 'rgba(203, 213, 225, 0.25)');
}

// ==========================================
// 7. EXECUTIVE INSIGHTS GENERATOR
// ==========================================
function generateInsights(filteredData, totals) {
    const container = document.getElementById('insights-panel');
    container.innerHTML = '';

    const catSales = {};
    CATEGORIES.forEach(c => catSales[c] = 0);
    filteredData.forEach(d => catSales[d.category] += d.sales);
    
    let topCategory = 'Technology';
    let topCatPct = 45;
    if (totals.sales > 0) {
        const sortedCats = Object.keys(catSales).sort((a,b) => catSales[b] - catSales[a]);
        topCategory = sortedCats[0];
        topCatPct = ((catSales[topCategory] / totals.sales) * 100).toFixed(0);
    }

    const catProfit = {};
    CATEGORIES.forEach(c => { catProfit[c] = { s: 0, p: 0 }; });
    filteredData.forEach(d => {
        catProfit[d.category].s += d.sales;
        catProfit[d.category].p += d.profit;
    });
    
    let lowestMarginCat = 'Furniture';
    let lowestMarginVal = 2.5;
    let minMargin = 999;
    CATEGORIES.forEach(c => {
        if (catProfit[c].s > 0) {
            const margin = catProfit[c].p / catProfit[c].s;
            if (margin < minMargin) {
                minMargin = margin;
                lowestMarginCat = c;
                lowestMarginVal = (margin * 100).toFixed(1);
            }
        }
    });

    const segSales = {};
    SEGMENTS.forEach(s => segSales[s] = 0);
    filteredData.forEach(d => segSales[d.segment] += d.sales);
    
    let topSegment = 'Consumer';
    let topSegPct = 52;
    if (totals.sales > 0) {
        const sortedSegs = Object.keys(segSales).sort((a,b) => segSales[b] - segSales[a]);
        topSegment = sortedSegs[0];
        topSegPct = ((segSales[topSegment] / totals.sales) * 100).toFixed(0);
    }

    const regProfit = {};
    REGIONS.forEach(r => regProfit[r] = 0);
    filteredData.forEach(d => regProfit[d.region] += d.profit);
    
    let topRegion = 'West';
    let topRegProfit = 108342;
    const sortedRegs = Object.keys(regProfit).sort((a,b) => regProfit[b] - regProfit[a]);
    topRegion = sortedRegs[0];
    topRegProfit = regProfit[topRegion];

    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

    const insights = [
        {
            icon: '🏆',
            text: `<strong>${topCategory}</strong> contributes <strong>${topCatPct}%</strong> of total sales.`
        },
        {
            icon: '📈',
            text: `Sales increased by <strong>${totals.salesGrowth.toFixed(1)}%</strong> YoY.`
        },
        {
            icon: '👤',
            text: `<strong>${topSegment}</strong> drives <strong>${topSegPct}%</strong> of segment revenue.`
        },
        {
            icon: '🌎',
            text: `<strong>${topRegion}</strong> generates highest profit (<strong>${formatCurrency(topRegProfit)}</strong>).`
        },
        {
            icon: '⚠',
            text: `<strong>${lowestMarginCat}</strong> has the lowest profit margin (<strong>${lowestMarginVal}%</strong>).`
        }
    ];

    insights.forEach(ins => {
        const div = document.createElement('div');
        div.className = 'insight-item';
        div.innerHTML = `
            <span class="insight-icon">${ins.icon}</span>
            <span class="insight-text">${ins.text}</span>
        `;
        container.appendChild(div);
    });
}

// ==========================================
// 8. EVENTS & INITIALIZATION
// ==========================================

function initFilters() {
    const bindFilter = (id, stateKey) => {
        const select = document.getElementById(id);
        select.addEventListener('change', (e) => {
            currentFilters[stateKey] = e.target.value;
            updateDashboard();
        });
    };

    bindFilter('filter-year', 'year');
    bindFilter('filter-region', 'region');
    bindFilter('filter-category', 'category');
    bindFilter('filter-segment', 'segment');

    document.getElementById('btn-reset').addEventListener('click', () => {
        currentFilters = { year: 'All', region: 'All', category: 'All', segment: 'All' };
        
        document.getElementById('filter-year').value = 'All';
        document.getElementById('filter-region').value = 'All';
        document.getElementById('filter-category').value = 'All';
        document.getElementById('filter-segment').value = 'All';
        
        updateDashboard();
    });
}

window.addEventListener('resize', () => {
    let filteredData = rawDataset.filter(d => {
        if (currentFilters.year !== 'All' && d.year.toString() !== currentFilters.year) return false;
        if (currentFilters.region !== 'All' && d.region !== currentFilters.region) return false;
        if (currentFilters.category !== 'All' && d.category !== currentFilters.category) return false;
        if (currentFilters.segment !== 'All' && d.segment !== currentFilters.segment) return false;
        return true;
    });
    drawSparklines(filteredData);
    
    // Invalidate map size on window resizing to prevent blank map tiles
    if (mapLeaflet) {
        mapLeaflet.invalidateSize();
    }
});

// Run
initFilters();
updateDashboard();
console.log("Retail Sales & Customer Intelligence Dashboard Web Preview initialized with US Map support.");
