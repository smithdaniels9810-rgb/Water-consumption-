(function() {
    'use strict';
    
    // DOM references
    const litersInput = document.getElementById('litersPerDay');
    const householdInput = document.getElementById('householdSize');
    const calculateBtn = document.getElementById('calculateBtn');
    const resetBtn = document.getElementById('resetBtn');

    const dailyDisplay = document.getElementById('dailyDisplay');
    const weeklyDisplay = document.getElementById('weeklyDisplay');
    const monthlyDisplay = document.getElementById('monthlyDisplay');
    const comparisonBadge = document.getElementById('comparisonBadge');
    const recList = document.getElementById('recList');

    // Chart instance
    let chart = null;

    // ----- helper functions -----
    function getValues() {
        let daily = parseFloat(litersInput.value);
        let household = parseInt(householdInput.value, 10);
        
        // Validate inputs
        if (isNaN(daily) || daily < 0) {
            daily = 0;
            litersInput.value = 0;
        }
        if (isNaN(household) || household < 1) {
            household = 1;
            householdInput.value = 1;
        }
        
        return { daily, household };
    }

    // Main calculation function
    function calculateWaterUsage() {
        const { daily, household } = getValues();
        
        // Calculate total daily usage
        const totalDaily = daily * household;
        
        // Calculate weekly (7 days)
        const weekly = totalDaily * 7;
        
        // Calculate monthly (30.44 days - average month)
        const monthly = totalDaily * 30.44;
        
        return {
            totalDaily,
            weekly,
            monthly,
            daily,
            household
        };
    }

    // Update all displays
    function updateDashboard() {
        // Perform calculations
        const results = calculateWaterUsage();
        const { totalDaily, weekly, monthly, daily, household } = results;
        
        // Update stats display
        dailyDisplay.textContent = Math.round(totalDaily).toLocaleString();
        weeklyDisplay.textContent = Math.round(weekly).toLocaleString();
        monthlyDisplay.textContent = Math.round(monthly).toLocaleString();
        
        // Calculate comparison against recommended (120 L per person per day)
        const recommendedPerPerson = 120;
        const recommendedTotal = recommendedPerPerson * household;
        const diff = totalDaily - recommendedTotal;
        
        let comparisonText = '';
        let badgeColor = '#0d3b34';
        let diffPercentage = 0;
        
        if (totalDaily === 0) {
            comparisonText = '⏳ No data entered';
            badgeColor = '#6f8b80';
        } else if (diff <= 0) {
            const percentage = Math.round((Math.abs(diff) / recommendedTotal) * 100);
            comparisonText = `✅ ${percentage}% below recommendation (${Math.abs(Math.round(diff))} L saved)`;
            badgeColor = '#1f6b5c';
        } else {
            const percentage = Math.round((diff / recommendedTotal) * 100);
            comparisonText = `⚠️ ${percentage}% above recommendation (${Math.round(diff)} L extra)`;
            badgeColor = '#b15e4b';
        }
        
        comparisonBadge.textContent = comparisonText;
        comparisonBadge.style.backgroundColor = badgeColor;
        
        // Generate recommendations
        generateRecommendations(totalDaily, household, recommendedTotal);
        
        // Update chart
        updateChart(totalDaily, household, recommendedTotal);
    }

    // Generate water-saving recommendations
    function generateRecommendations(totalDaily, household, recommendedTotal) {
        const tips = [];
        const perPerson = household > 0 ? totalDaily / household : 0;
        
        if (totalDaily === 0) {
            tips.push('📝 Enter your daily water usage to see personalized tips.');
            tips.push('💡 Start by tracking your shower time and faucet usage.');
        } else {
            // High usage tips (>150 L per person)
            if (perPerson > 150) {
                tips.push('🚿 Shorten showers to 5 minutes – save ~30 L per person per day.');
                tips.push('🧼 Turn off tap while brushing teeth – saves ~8 L per minute.');
                tips.push('💧 Fix leaky faucets – a drip can waste 30 L per day.');
            }
            
            // Above recommended but not extreme
            if (perPerson > 120 && perPerson <= 150) {
                tips.push('💧 Fix any leaks – even small drips add up quickly.');
                tips.push('🌱 Water plants early morning or late evening to reduce evaporation.');
                tips.push('🧺 Run washing machine and dishwasher only with full loads.');
            }
            
            // At or below recommended
            if (perPerson <= 120 && perPerson > 80) {
                tips.push('👍 Great job! You\'re near or below the recommended usage.');
                tips.push('🧺 Continue using water-efficient appliances and full loads.');
                tips.push('💡 Consider installing aerators on faucets for even more savings.');
            }
            
            // Excellent usage
            if (perPerson <= 80 && totalDaily > 0) {
                tips.push('🌟 Excellent! You\'re well below the average usage.');
                tips.push('💧 Consider rainwater harvesting for outdoor watering.');
                tips.push('🌿 Share your water-saving habits with friends and family!');
            }
            
            // Household-specific tips
            if (household > 4) {
                tips.push('👨‍👩‍👧‍👦 For larger households, install water-efficient showerheads.');
                tips.push('📊 Monitor each person\'s usage to identify high users.');
            }
            
            if (household === 1) {
                tips.push('🧑 Solo living? Try collecting shower water for plants.');
            }
            
            // Always include at least one general tip
            if (tips.length === 0) {
                tips.push('🧽 Use a broom instead of a hose to clean driveways.');
                tips.push('💧 Check your water meter for hidden leaks.');
            }
        }
        
        // Limit to 6 tips
        while (tips.length > 6) tips.pop();
        
        // Update DOM
        recList.innerHTML = tips.map(t => `<li>${t}</li>`).join('');
    }

    // Chart.js update function
    function updateChart(totalDaily, household, recommendedTotal) {
        const ctx = document.getElementById('usageChart').getContext('2d');
        
        // Destroy existing chart if it exists
        if (chart) {
            chart.destroy();
            chart = null;
        }
        
        // Create new chart
        chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Your Daily Usage', 'Recommended Limit'],
                datasets: [{
                    label: 'Litres per day',
                    data: [Math.round(totalDaily), Math.round(recommendedTotal)],
                    backgroundColor: [
                        totalDaily > recommendedTotal ? '#b15e4b' : '#2a7a66',
                        '#b2cdc0'
                    ],
                    borderColor: [
                        totalDaily > recommendedTotal ? '#8a3f2f' : '#1e5f4f',
                        '#8bb0a0'
                    ],
                    borderWidth: 2,
                    borderRadius: 8,
                    barPercentage: 0.6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { 
                        display: true,
                        labels: {
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.parsed.y} L`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { 
                            color: '#d0e3db' 
                        },
                        ticks: { 
                            callback: function(value) {
                                return value + ' L';
                            }
                        }
                    },
                    x: {
                        grid: { 
                            display: false 
                        }
                    }
                }
            }
        });
    }

    // Reset to default values
    function resetToDefault() {
        litersInput.value = '180';
        householdInput.value = '3';
        updateDashboard();
    }

    // Auto-calculate on input change with debounce
    let debounceTimer;
    function debounceUpdate() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(updateDashboard, 300);
    }

    // Event listeners
    calculateBtn.addEventListener('click', updateDashboard);
    resetBtn.addEventListener('click', resetToDefault);
    
    // Auto-update on input changes
    litersInput.addEventListener('input', debounceUpdate);
    householdInput.addEventListener('input', debounceUpdate);
    
    // Enter key support
    litersInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            updateDashboard();
        }
    });
    householdInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            updateDashboard();
        }
    });

    // Initialize on load
    window.addEventListener('DOMContentLoaded', function() {
        // Set default values
        litersInput.value = '180';
        householdInput.value = '3';
        updateDashboard();
    });

    // Handle window resize for chart
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            if (chart) {
                chart.resize();
            }
        }, 250);
    });

})();