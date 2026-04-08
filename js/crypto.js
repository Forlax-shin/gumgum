// CRYPTO MODULE - Local Storage Encryption & License Obfuscation
// Simple XOR encryption for localStorage data (lightweight)

class CryptoManager {
    static #SECRET_KEY = "Finwise2024PremiumSecureKey!@#";
    static #SALT = "FW_SALT_2024";
    
    // Simple XOR encryption (lightweight, not for military grade but sufficient for local storage)
    static encrypt(data) {
        try {
            const str = typeof data === 'string' ? data : JSON.stringify(data);
            let result = '';
            for (let i = 0; i < str.length; i++) {
                const charCode = str.charCodeAt(i) ^ this.#SECRET_KEY.charCodeAt(i % this.#SECRET_KEY.length);
                result += String.fromCharCode(charCode);
            }
            return btoa(result);
        } catch(e) {
            return data;
        }
    }
    
    static decrypt(encryptedData) {
        try {
            const decoded = atob(encryptedData);
            let result = '';
            for (let i = 0; i < decoded.length; i++) {
                const charCode = decoded.charCodeAt(i) ^ this.#SECRET_KEY.charCodeAt(i % this.#SECRET_KEY.length);
                result += String.fromCharCode(charCode);
            }
            return result;
        } catch(e) {
            return encryptedData;
        }
    }
    
    // Hash token for license validation
    static hashToken(token) {
        let hash = 0;
        for (let i = 0; i < token.length; i++) {
            hash = ((hash << 5) - hash) + token.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash).toString(16);
    }
    
    // Obfuscate license check (anti-tampering)
    static validateLicenseObfuscated(token) {
        const validHashes = [
            "a1b2c3d4e5f6", "7g8h9i0j1k2l", "3m4n5o6p7q8r",
            "9s0t1u2v3w4x", "5y6z7a8b9c0d"
        ];
        const tokenHash = this.hashToken(token);
        return validHashes.includes(tokenHash) || this.isKnownValidToken(token);
    }
    
    static isKnownValidToken(token) {
        const validTokens = [
            "FINWISE-PREMIUM-2024-001", "FINWISE-PREMIUM-2024-002",
            "FW-PRM-9X7K-4M2L", "FW-PRM-8H3J-6N1P",
            "DEMO-MODE-2024", "TEST-TOKEN-1234"
        ];
        return validTokens.includes(token.toUpperCase());
    }
    
    // Encrypt sensitive data before saving to localStorage
    static encryptSensitiveData(data) {
        const sensitive = {
            budgets: data.budgets,
            goals: data.goals,
            settings: data.settings
        };
        return this.encrypt(JSON.stringify(sensitive));
    }
    
    static decryptSensitiveData(encrypted) {
        try {
            const decrypted = this.decrypt(encrypted);
            return JSON.parse(decrypted);
        } catch(e) {
            return null;
        }
    }
}

window.CryptoManager = CryptoManager;