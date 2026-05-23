/* ============================================================================
   ROI CALCULATOR - JAVASCRIPT FUNCTIONALITY
   ============================================================================ */

document.addEventListener('DOMContentLoaded', function() {
    
    // ========================================================================
    // 4.1 USER DETAILS FORM VALIDATION
    // ========================================================================

    const fullNameInput = document.getElementById('fullName');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const addressInput = document.getElementById('address');
    const ageGroupInput = document.getElementById('ageGroup');
    const saveDetailsBtn = document.getElementById('saveDetailsBtn');
    const successPopup = document.getElementById('successPopup');

    // Validation regex patterns
    const patterns = {
        fullName: /^[A-Za-z\s]+$/,
        phone: /^\+?[\d\s\-]{7,15}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    };

    // Error messages
    const errorMessages = {
        fullName: 'Please enter a valid full name (letters only).',
        phone: 'Please enter a valid phone number.',
        email: 'Please enter a valid email address.',
        address: 'Please enter your full address (min. 10 characters).',
        ageGroup: 'Please select your age group.'
    };

    /**
     * Clear error state for a specific input
     */
    function clearErrorState(input) {
        input.classList.remove('error');
        const errorMsg = input.parentElement.querySelector('.error-msg');
        if (errorMsg) {
            errorMsg.style.display = 'none';
            errorMsg.textContent = '';
        }
    }

    /**
     * Show error state for a specific input
     */
    function showErrorState(input, message) {
        input.classList.add('error');
        const errorMsg = input.parentElement.querySelector('.error-msg');
        if (errorMsg) {
            errorMsg.textContent = message;
            errorMsg.style.display = 'block';
        }
    }

    /**
     * Validate a single field
     */
    function validateField(input, fieldName) {
        const value = input.value.trim();
        let isValid = true;

        if (fieldName === 'fullName') {
            if (value === '' || value.length < 2 || !patterns.fullName.test(value)) {
                showErrorState(input, errorMessages.fullName);
                isValid = false;
            } else {
                clearErrorState(input);
            }
        } else if (fieldName === 'phone') {
            if (value === '' || !patterns.phone.test(value)) {
                showErrorState(input, errorMessages.phone);
                isValid = false;
            } else {
                clearErrorState(input);
            }
        } else if (fieldName === 'email') {
            if (value === '' || !patterns.email.test(value)) {
                showErrorState(input, errorMessages.email);
                isValid = false;
            } else {
                clearErrorState(input);
            }
        } else if (fieldName === 'address') {
            if (value === '' || value.length < 10) {
                showErrorState(input, errorMessages.address);
                isValid = false;
            } else {
                clearErrorState(input);
            }
        } else if (fieldName === 'ageGroup') {
            if (value === '') {
                showErrorState(input, errorMessages.ageGroup);
                isValid = false;
            } else {
                clearErrorState(input);
            }
        }

        return isValid;
    }

    /**
     * Validate entire details form
     */
    function validateDetailsForm() {
        let isValid = true;

        isValid &= validateField(fullNameInput, 'fullName');
        isValid &= validateField(phoneInput, 'phone');
        isValid &= validateField(emailInput, 'email');
        isValid &= validateField(addressInput, 'address');
        isValid &= validateField(ageGroupInput, 'ageGroup');

        if (isValid) {
            showSuccessPopup();
        }

        return isValid;
    }

    /**
     * Show success popup with auto-hide
     */
    function showSuccessPopup() {
        successPopup.classList.add('show');
        setTimeout(function() {
            successPopup.classList.remove('show');
        }, 3000);
    }

    // Add real-time error clearing on input
    [fullNameInput, phoneInput, emailInput, addressInput, ageGroupInput].forEach(input => {
        input.addEventListener('input', function() {
            clearErrorState(this);
        });
    });

    // Save Details button click
    if (saveDetailsBtn) {
        saveDetailsBtn.addEventListener('click', validateDetailsForm);
    }

    // ========================================================================
    // 4.2 TIER SELECTION LOGIC
    // ========================================================================

    const tierOptions = document.querySelectorAll('.tier-option');
    const investmentInputsSection = document.getElementById('investmentInputs');
    const selectedTierDisplay = document.getElementById('selectedTierDisplay');
    const liveResults = document.getElementById('liveResults');
    let selectedROI = null;

    tierOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove selected class from all options
            tierOptions.forEach(opt => opt.classList.remove('selected'));
            
            // Add selected class to clicked option
            this.classList.add('selected');
            
            // Extract ROI and tier name
            selectedROI = parseFloat(this.getAttribute('data-roi'));
            const tierName = this.querySelector('.option-name').textContent;
            
            // Update selected tier display
            selectedTierDisplay.textContent = `Selected: ${tierName} Plan | ${selectedROI}% Monthly ROI`;
            
            // Show investment inputs section
            investmentInputsSection.classList.add('show');
            investmentInputsSection.style.display = 'block';
            
            // Clear results
            document.getElementById('roiReturn').textContent = '—';
            document.getElementById('totalRevenue').textContent = '—';
            liveResults.style.display = 'none';
            
            // Clear any previous error messages
            const tierErrorMsg = document.querySelector('.tier-error-msg');
            if (tierErrorMsg) {
                tierErrorMsg.style.display = 'none';
                tierErrorMsg.textContent = '';
            }
        });
    });

    // ========================================================================
    // 4.3 LIVE CALCULATION (real-time as user types)
    // ========================================================================

    const investmentAmountInput = document.getElementById('investmentAmount');
    const investmentPeriodInput = document.getElementById('investmentPeriod');
    const periodValueDisplay = document.getElementById('periodValue');
    const currencyBtns = document.querySelectorAll('.currency-btn');
    
    // Track current currency
    let currentCurrency = 'naira';

    /**
     * Format value as currency (Naira or USD)
     */
    function formatCurrency(value) {
        if (currentCurrency === 'usd') {
            return '$ ' + value.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        } else {
            return '₦ ' + value.toLocaleString('en-NG', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    }

    /**
     * Get currency symbol
     */
    function getCurrencySymbol() {
        return currentCurrency === 'usd' ? '$' : '₦';
    }

    /**
     * Handle currency toggle
     */
    currencyBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            currencyBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentCurrency = this.getAttribute('data-currency');
            
            // Recalculate results with new currency
            calculateResults();
        });
    });

    /**
     * Handle period slider changes
     */
    if (investmentPeriodInput) {
        investmentPeriodInput.addEventListener('input', function() {
            if (periodValueDisplay) {
                periodValueDisplay.textContent = this.value;
            }
            calculateResults();
        });
    }

    /**
     * Calculate and display results in real-time
     */
    function calculateResults() {
        if (selectedROI === null) return;

        const amount = parseFloat(investmentAmountInput.value);
        const period = parseInt(investmentPeriodInput.value);

        // Validate inputs
        if (isNaN(amount) || amount <= 0 || isNaN(period) || period < 1 || period > 24) {
            liveResults.style.display = 'none';
            return;
        }

        // Calculate ROI return and total revenue
        const roiReturn = (amount * (selectedROI / 100)) * period;
        const totalRevenue = amount + roiReturn;

        // Update display
        document.getElementById('roiReturn').textContent = formatCurrency(roiReturn);
        document.getElementById('totalRevenue').textContent = formatCurrency(totalRevenue);

        // Show results
        liveResults.style.display = 'block';
    }

    // ========================================================================
    // 4.4 CALCULATE ROI BUTTON LOGIC & SUMMARY CARD (MOD B)
    // ========================================================================

    const calculateBtn = document.getElementById('calculateBtn');
    const summaryCard = document.getElementById('summaryCard');
    const printSummaryBtn = document.getElementById('printSummaryBtn');
    const shareSummaryBtn = document.getElementById('shareSummaryBtn');

    /**
     * Generate and display summary card
     */
    function generateSummaryCard() {
        const userName = fullNameInput.value.trim();
        const selectedTierName = document.querySelector('.tier-option.selected .option-name').textContent;
        const amount = parseFloat(investmentAmountInput.value);
        const period = parseInt(investmentPeriodInput.value);
        const roiReturn = (amount * (selectedROI / 100)) * period;
        const totalRevenue = amount + roiReturn;
        const currentDate = new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Update summary elements
        document.getElementById('summaryName').textContent = userName || 'N/A';
        document.getElementById('summaryTier').textContent = selectedTierName + ' Plan';
        document.getElementById('summaryAmount').textContent = formatCurrency(amount);
        document.getElementById('summaryPeriod').textContent = period + ' month' + (period !== 1 ? 's' : '');
        document.getElementById('summaryRate').textContent = selectedROI + '% MoM';
        document.getElementById('summaryROI').textContent = formatCurrency(roiReturn);
        document.getElementById('summaryTotal').textContent = formatCurrency(totalRevenue);
        
        // Update date
        document.querySelector('.summary-footer p').textContent = 'Generated on ' + currentDate;

        // Show summary card with animation
        summaryCard.style.display = 'block';
        setTimeout(() => {
            summaryCard.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    }

    /**
     * Print summary card
     */
    if (printSummaryBtn) {
        printSummaryBtn.addEventListener('click', function() {
            const printWindow = window.open('', '_blank');
            const summaryHTML = document.getElementById('summaryCard').innerHTML;
            
            printWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>ROI Investment Summary</title>
                    <style>
                        body {
                            font-family: 'Inter', Arial, sans-serif;
                            background-color: #0A0A0A;
                            color: #F5F5F0;
                            padding: 20px;
                        }
                        .summary-card {
                            background: white;
                            color: #0A0A0A;
                            padding: 40px;
                            border-radius: 12px;
                            max-width: 500px;
                            margin: 0 auto;
                        }
                        h3 {
                            color: #1565C0;
                            border-bottom: 2px solid #1565C0;
                            padding-bottom: 16px;
                        }
                        .summary-section {
                            display: flex;
                            justify-content: space-between;
                            padding: 12px 0;
                            border-bottom: 1px solid #e0e0e0;
                        }
                        .summary-label {
                            color: #666;
                            font-size: 0.9rem;
                        }
                        .summary-value {
                            font-weight: 700;
                        }
                        .summary-section.highlight {
                            background-color: #f0f4ff;
                            padding: 16px 12px;
                            border-radius: 8px;
                            border-left: 3px solid #1565C0;
                            margin: 12px 0;
                        }
                        .summary-footer {
                            text-align: center;
                            color: #999;
                            font-size: 0.85rem;
                            margin-top: 24px;
                            padding-top: 16px;
                            border-top: 1px solid #e0e0e0;
                        }
                    </style>
                </head>
                <body>
                    <div class="summary-card">
                        ${summaryHTML}
                    </div>
                </body>
                </html>
            `);
            
            printWindow.document.close();
            setTimeout(() => {
                printWindow.print();
            }, 250);
        });
    }

    /**
     * Share summary card (copy to clipboard)
     */
    if (shareSummaryBtn) {
        shareSummaryBtn.addEventListener('click', function() {
            const userName = fullNameInput.value.trim();
            const selectedTierName = document.querySelector('.tier-option.selected .option-name').textContent;
            const amount = parseFloat(investmentAmountInput.value);
            const period = parseInt(investmentPeriodInput.value);
            const roiReturn = (amount * (selectedROI / 100)) * period;
            const totalRevenue = amount + roiReturn;
            const currencySymbol = getCurrencySymbol();

            const summaryText = `
🎯 ROI Investment Summary - ROI Invest

👤 Investor: ${userName}
💼 Tier: ${selectedTierName} Plan
💰 Investment: ${currencySymbol} ${amount.toLocaleString()}
📅 Period: ${period} months
📊 ROI Rate: ${selectedROI}% Monthly

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ PROJECTED RETURNS:
✨ Total ROI: ${currencySymbol} ${roiReturn.toLocaleString('en-US', {maximumFractionDigits: 2})}
✨ Total Revenue: ${currencySymbol} ${totalRevenue.toLocaleString('en-US', {maximumFractionDigits: 2})}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Generated with ROI Invest Calculator
            `.trim();

            // Copy to clipboard
            navigator.clipboard.writeText(summaryText).then(() => {
                // Show feedback
                const originalText = shareSummaryBtn.textContent;
                shareSummaryBtn.textContent = '✓ Copied!';
                setTimeout(() => {
                    shareSummaryBtn.textContent = originalText;
                }, 2000);
            }).catch(err => {
                console.error('Failed to copy:', err);
            });
        });
    }

    if (calculateBtn) {
        calculateBtn.addEventListener('click', function() {
            let isValid = true;
            const tierErrorMsg = document.querySelector('.tier-error-msg');

            // Check if tier is selected
            if (selectedROI === null) {
                if (tierErrorMsg) {
                    tierErrorMsg.textContent = 'Please select an investment tier.';
                    tierErrorMsg.style.display = 'block';
                }
                isValid = false;
            } else {
                if (tierErrorMsg) {
                    tierErrorMsg.style.display = 'none';
                    tierErrorMsg.textContent = '';
                }
            }

            // Validate investment amount
            const amountValue = investmentAmountInput.value.trim();
            const amountNum = parseFloat(amountValue);
            const amountErrorMsg = investmentAmountInput.parentElement.querySelector('.error-msg');

            if (amountValue === '' || isNaN(amountNum) || amountNum <= 0) {
                if (amountErrorMsg) {
                    amountErrorMsg.textContent = 'Please enter a valid investment amount.';
                    amountErrorMsg.style.display = 'block';
                }
                investmentAmountInput.classList.add('error');
                isValid = false;
            } else {
                if (amountErrorMsg) {
                    amountErrorMsg.style.display = 'none';
                }
                investmentAmountInput.classList.remove('error');
            }

            // Validate investment period (already handled by slider constraints)
            const periodNum = parseInt(investmentPeriodInput.value);
            const periodErrorMsg = investmentPeriodInput.parentElement.querySelector('.error-msg');

            if (isNaN(periodNum) || periodNum < 1 || periodNum > 24) {
                if (periodErrorMsg) {
                    periodErrorMsg.textContent = 'Please enter a period between 1 and 24 months.';
                    periodErrorMsg.style.display = 'block';
                }
                isValid = false;
            } else {
                if (periodErrorMsg) {
                    periodErrorMsg.style.display = 'none';
                }
            }

            // If all valid, calculate, generate summary, and scroll
            if (isValid) {
                calculateResults();
                generateSummaryCard();
                setTimeout(function() {
                    summaryCard.scrollIntoView({ behavior: 'smooth' });
                }, 100);
            }
        });
    }

});
