// PWA MODULE - Progressive Web App functionality

class PWAManager {
    static deferredPrompt = null;
    static isInstalled = false;
    
    static init() {
        // Check if app is already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            this.isInstalled = true;
            this.hideInstallButton();
        }
        
        // Listen for beforeinstallprompt event
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });
        
        // Listen for app installed event
        window.addEventListener('appinstalled', () => {
            this.isInstalled = true;
            this.deferredPrompt = null;
            this.hideInstallButton();
            this.showNotification('Finwise has been installed on your device!', 'success');
        });
        
        // Setup install button
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) {
            installBtn.addEventListener('click', () => this.installApp());
        }
        
        // Register service worker
        this.registerServiceWorker();
    }
    
    static showInstallButton() {
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) {
            installBtn.classList.remove('hidden');
        }
    }
    
    static hideInstallButton() {
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) {
            installBtn.classList.add('hidden');
        }
    }
    
    static async installApp() {
        if (!this.deferredPrompt) {
            this.showNotification('Install prompt not available. You can manually install from browser menu.', 'info');
            return;
        }
        
        this.deferredPrompt.prompt();
        const { outcome } = await this.deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('User accepted the install prompt');
            this.isInstalled = true;
            this.hideInstallButton();
        } else {
            console.log('User dismissed the install prompt');
        }
        
        this.deferredPrompt = null;
    }
    
    static async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('Service Worker registered successfully:', registration);
            } catch (error) {
                console.log('Service Worker registration failed:', error);
            }
        }
    }
    
    static showNotification(message, type = 'info') {
        if (typeof UI !== 'undefined' && UI.showNotification) {
            UI.showNotification(message, type);
        } else {
            alert(message);
        }
    }
    
    // Check for updates
    static checkForUpdates() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.ready.then(registration => {
                registration.update();
            });
        }
    }
}

window.PWAManager = PWAManager;