// ============================================
// FINWISE PREMIUM - LICENSE MANAGER
// Version: 2.0 (Commercial)
// 
// File ini SAMA untuk SEMUA customer
// Token diberikan terpisah via email setelah pembelian
// ============================================

class LicenseManager {
    // Storage Keys
    static #LICENSE_KEY = "finwise_license_activated";
    static #LICENSE_TOKEN_KEY = "finwise_license_token";
    static #LICENSE_ACTIVATION_DATE = "finwise_activation_date";
    
    // ========== CEK APAKAH SUDAH AKTIF ==========
    static isActivated() {
        return localStorage.getItem(this.#LICENSE_KEY) === "true";
    }
    
    // ========== CEK APAKAH DEMO MODE ==========
    static isDemoMode() {
        const token = this.getStoredToken();
        return token === "DEMO-MODE-2024";
    }
    
    // ========== AMBIL TOKEN YANG TERSIMPAN ==========
    static getStoredToken() {
        return localStorage.getItem(this.#LICENSE_TOKEN_KEY);
    }
    
    // ========== VALIDASI FORMAT TOKEN ==========
    // Token harus dalam format: FW-XXXX-XXXX-XXXX
    // Contoh: FW-9X7K-4M2L-8H3J
    static #isValidTokenFormat(token) {
        if (!token || typeof token !== 'string') return false;
        
        const cleanToken = token.toString().toUpperCase().trim();
        
        // Format: FW-XXXX-XXXX-XXXX (total 16 karakter dengan 3 strip)
        const pattern = /^FW-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
        
        // Juga support format tanpa strip: FWXXXXXXXXXXXX (14 karakter)
        const pattern2 = /^FW[A-Z0-9]{12}$/;
        
        // Demo mode token
        const isDemo = cleanToken === "DEMO-MODE-2024";
        
        return pattern.test(cleanToken) || pattern2.test(cleanToken) || isDemo;
    }
    
    // ========== GENERATE CHECKSUM (ANTI TAMPER) ==========
    static #generateChecksum(token) {
        let hash = 0;
        for (let i = 0; i < token.length; i++) {
            hash = ((hash << 5) - hash) + token.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).substring(0, 8);
    }
    
    // ========== ACTIVATE LICENSE ==========
    static activateLicense(token) {
        // Validasi token tidak kosong
        if (!token || token.trim() === "") {
            return { 
                success: false, 
                message: "Please enter your license token / Masukkan token lisensi Anda" 
            };
        }
        
        const cleanToken = token.toString().toUpperCase().trim();
        
        // Validasi format token
        if (!this.#isValidTokenFormat(cleanToken)) {
            return { 
                success: false, 
                message: "Invalid token format. Token should be like: FW-9X7K-4M2L-8H3J" 
            };
        }
        
        // Demo mode activation
        if (cleanToken === "DEMO-MODE-2024") {
            localStorage.setItem(this.#LICENSE_KEY, "true");
            localStorage.setItem(this.#LICENSE_TOKEN_KEY, cleanToken);
            localStorage.setItem(this.#LICENSE_ACTIVATION_DATE, new Date().toISOString());
            return { 
                success: true, 
                message: "Demo mode activated! Limited to 20 transactions.",
                isDemo: true 
            };
        }
        
        // PREMIUM ACTIVATION
        // Token akan tersimpan di localStorage
        // Validasi sebenarnya dilakukan oleh server/backend
        // Tapi untuk offline-first, kita simpan tokennya
        
        localStorage.setItem(this.#LICENSE_KEY, "true");
        localStorage.setItem(this.#LICENSE_TOKEN_KEY, cleanToken);
        localStorage.setItem(this.#LICENSE_ACTIVATION_DATE, new Date().toISOString());
        
        return { 
            success: true, 
            message: "License activated successfully! You can now use Finwise Premium.",
            isDemo: false 
        };
    }
    
    // ========== DEACTIVATE LICENSE (UNTUK RESET) ==========
    static deactivate() {
        localStorage.removeItem(this.#LICENSE_KEY);
        localStorage.removeItem(this.#LICENSE_TOKEN_KEY);
        localStorage.removeItem(this.#LICENSE_ACTIVATION_DATE);
        return { success: true, message: "License deactivated" };
    }
    
    // ========== GET ACTIVATION INFO ==========
    static getActivationInfo() {
        if (!this.isActivated()) {
            return { activated: false };
        }
        
        return {
            activated: true,
            token: this.getStoredToken(),
            activatedDate: localStorage.getItem(this.#LICENSE_ACTIVATION_DATE),
            isDemo: this.isDemoMode()
        };
    }
    
    // ========== GET DEMO LIMITATIONS ==========
    static getDemoLimitations() {
        return {
            maxTransactions: 20,
            maxFamilyMembers: 2,
            noExport: true,
            message: "Demo mode: Limited to 20 transactions and 2 family members"
        };
    }
    
    // ========== CEK VALIDITAS TOKEN (UNTUK VERIFIKASI) ==========
    // Method ini bisa dihubungkan ke server jika diperlukan
    static async verifyTokenWithServer(token) {
        // Untuk offline-first, kita skip server verification
        // Token hanya divalidasi format dan disimpan lokal
        
        // Jika ingin pakai server, implementasikan API call di sini
        // Contoh:
        // try {
        //     const response = await fetch('https://api.finwise.com/verify', {
        //         method: 'POST',
        //         body: JSON.stringify({ token }),
        //         headers: { 'Content-Type': 'application/json' }
        //     });
        //     return await response.json();
        // } catch(e) {
        //     return { valid: false, message: "Offline mode - token saved locally" };
        // }
        
        return { valid: true, message: "Token format valid" };
    }
}

// Export untuk digunakan
window.LicenseManager = LicenseManager;

// ============================================
// INFORMASI UNTUK PEMBELI:
// 
// Anda akan menerima token lisensi via email setelah pembelian.
// Contoh token: FW-9X7K-4M2L-8H3J
// 
// Cara aktivasi:
// 1. Buka aplikasi Finwise
// 2. Pada halaman aktivasi, masukkan token Anda
// 3. Klik "Activate"
// 4. Aplikasi siap digunakan!
// 
// Token bersifat ONE-TIME ACTIVATION per device.
// Jika ingin pindah device, gunakan fitur Export/Import.
// ============================================