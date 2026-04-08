// APP INITIALIZATION MODULE

document.addEventListener('DOMContentLoaded', function() {
    console.log("Finwise Premium starting...");
    
    // Check license activation
    if (!LicenseManager.isActivated()) {
        console.log("Not activated, showing license screen");
        const licenseScreen = document.getElementById('licenseScreen');
        const mainApp = document.getElementById('mainApp');
        
        if (licenseScreen) licenseScreen.classList.remove('hidden');
        if (mainApp) mainApp.classList.add('hidden');
        
        setupLicenseListeners();
    } else {
        console.log("Activated, showing main app");
        const licenseScreen = document.getElementById('licenseScreen');
        const mainApp = document.getElementById('mainApp');
        
        if (licenseScreen) licenseScreen.classList.add('hidden');
        if (mainApp) mainApp.classList.remove('hidden');
        
        initializeApp();
        
        // Show demo notification if in demo mode
        if (LicenseManager.isDemoMode()) {
            const demoNotif = document.getElementById('demoNotification');
            if (demoNotif) {
                demoNotif.classList.remove('hidden');
                const closeBtn = document.getElementById('closeDemoNotif');
                if (closeBtn) {
                    closeBtn.addEventListener('click', function() {
                        demoNotif.classList.add('hidden');
                    });
                }
            }
        }
    }
    
    function setupLicenseListeners() {
        const activateBtn = document.getElementById('activateBtn');
        const licenseInput = document.getElementById('licenseToken');
        const buyLink = document.getElementById('buyLink');
        const demoLink = document.getElementById('demoLink');
        
        if (activateBtn) {
            activateBtn.addEventListener('click', function() {
                const token = licenseInput ? licenseInput.value.trim() : '';
                console.log("Activating with token:", token);
                
                if (!token) {
                    showLicenseError('Please enter your license token');
                    return;
                }
                
                const result = LicenseManager.activateLicense(token);
                console.log("Activation result:", result);
                
                if (result.success) {
                    location.reload();
                } else {
                    showLicenseError(result.message);
                }
            });
        }
        
        if (buyLink) {
            buyLink.addEventListener('click', function(e) {
                e.preventDefault();
                alert('Purchase Finwise Premium: https://finwise.gumroad.com/l/premium\n\nContact support for purchase');
            });
        }
        
        if (demoLink) {
            demoLink.addEventListener('click', function(e) {
                e.preventDefault();
                const result = LicenseManager.activateLicense('DEMO-MODE-2024');
                if (result.success) {
                    location.reload();
                }
            });
        }
        
        function showLicenseError(msg) {
            const errorDiv = document.getElementById('licenseError');
            if (errorDiv) {
                errorDiv.textContent = msg;
                errorDiv.classList.remove('hidden');
                setTimeout(function() {
                    errorDiv.classList.add('hidden');
                }, 3000);
            }
        }
    }
    
    function initializeApp() {
        console.log("Initializing app...");
        
        // Load settings
        const settings = Storage.getSettings();
        if (settings.darkMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
        if (settings.privacyMode) {
            document.body.classList.add('privacy-blur');
        }
        if (settings.focusMode) {
            document.body.classList.add('focus-mode');
        }
        
        // Load language
        const savedLang = Storage.getLanguage() || 'en';
        if (typeof UI !== 'undefined' && UI.setLanguage) {
            UI.setLanguage(savedLang);
        }
        
        // Setup global event listeners
        setupGlobalListeners();
        
        // Initialize PWA
        if (typeof PWAManager !== 'undefined') {
            PWAManager.init();
        }
        
        // Initialize UI
        if (typeof UI !== 'undefined') {
            UI.refreshUserUI();
            UI.renderDashboard();
            UI.currentView = 'dashboard';
        }
    }
    
    function setupGlobalListeners() {
        // Navigation
        const navItems = document.querySelectorAll('.side-nav li');
        navItems.forEach(function(li) {
            li.addEventListener('click', function() {
                navItems.forEach(function(l) { l.classList.remove('active'); });
                li.classList.add('active');
                const view = li.dataset.view;
                if (typeof UI !== 'undefined') {
                    UI.currentView = view;
                    if (view === 'dashboard') UI.renderDashboard();
                    else if (view === 'transactions') UI.renderTransactions();
                    else if (view === 'budgets') UI.renderBudgets();
                    else if (view === 'goals') UI.renderGoals();
                    else if (view === 'simulation') UI.renderSimulation();
                    else if (view === 'reports') UI.renderReports();
                    else if (view === 'settings') UI.renderSettings();
                }
            });
        });
        
        // User dropdown
        const userBtn = document.getElementById('userDropdownBtn');
        const userMenu = document.getElementById('userDropdownMenu');
        if (userBtn) {
            userBtn.addEventListener('click', function(e) { 
                e.stopPropagation(); 
                if (userMenu) userMenu.classList.toggle('hidden');
            });
        }
        document.addEventListener('click', function() { 
            if (userMenu) userMenu.classList.add('hidden'); 
        });
        
        // Manage users button
        const manageUsersBtn = document.getElementById('manageUsersBtn');
        if (manageUsersBtn && typeof UI !== 'undefined') {
            manageUsersBtn.addEventListener('click', function() { UI.openUserModal(); });
        }
        
        // Quick Add button
        const quickAddBtn = document.getElementById('quickAddBtn');
        if (quickAddBtn && typeof UI !== 'undefined') {
            quickAddBtn.addEventListener('click', function() { UI.openQuickAddModal(); });
        }
        
        // Theme toggles
        const darkToggle = document.getElementById('darkModeToggle');
        if (darkToggle) {
            darkToggle.addEventListener('click', function() {
                const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
                document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
                const settings = Storage.getSettings();
                settings.darkMode = !isDark;
                Storage.saveSettings(settings);
            });
        }
        
        const privacyToggle = document.getElementById('privacyToggle');
        if (privacyToggle) {
            privacyToggle.addEventListener('click', function() {
                document.body.classList.toggle('privacy-blur');
                const settings = Storage.getSettings();
                settings.privacyMode = document.body.classList.contains('privacy-blur');
                Storage.saveSettings(settings);
            });
        }
        
        const focusToggle = document.getElementById('focusModeToggle');
        if (focusToggle) {
            focusToggle.addEventListener('click', function() {
                document.body.classList.toggle('focus-mode');
                const settings = Storage.getSettings();
                settings.focusMode = document.body.classList.contains('focus-mode');
                Storage.saveSettings(settings);
                if (typeof UI !== 'undefined' && UI.currentView === 'dashboard') UI.renderDashboard();
            });
        }
        
        // Language toggle
        const langToggle = document.getElementById('langToggle');
        if (langToggle && typeof UI !== 'undefined') {
            langToggle.addEventListener('click', function() {
                const newLang = currentLang === 'en' ? 'id' : 'en';
                UI.setLanguage(newLang);
            });
        }
        
        // Form submissions
        const txnForm = document.getElementById('transactionForm');
        if (txnForm && typeof UI !== 'undefined') {
            txnForm.addEventListener('submit', function(e) { 
                e.preventDefault(); 
                UI.saveTransactionFromForm(); 
            });
        }
        
        const goalForm = document.getElementById('goalForm');
        if (goalForm && typeof UI !== 'undefined') {
            goalForm.addEventListener('submit', function(e) { 
                e.preventDefault(); 
                UI.saveGoalFromForm(); 
            });
        }
        
        // Modal close handlers
        const closeBtns = document.querySelectorAll('.close-modal, .modal .btn-secondary.close-modal');
        closeBtns.forEach(function(btn) {
            btn.addEventListener('click', function() {
                const modal = btn.closest('.modal');
                if (modal) modal.classList.add('hidden');
            });
        });
        
        window.addEventListener('click', function(e) { 
            if (e.target.classList && e.target.classList.contains('modal')) {
                e.target.classList.add('hidden');
            }
        });
    }
});