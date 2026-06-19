// Payment Configuration
// Update these settings with your actual payment details

const PAYMENT_CONFIG = {
    // PayPal Settings
    paypal: {
        enabled: true,
        email: 'your-paypal-email@example.com', // UPDATE THIS!
        businessName: 'Voices of Tomorrow',
        currency: 'USD'
    },

    // Bank Transfer Settings
    bankTransfer: {
        enabled: true,
        bankName: 'Your Bank Name', // UPDATE THIS!
        accountName: 'Your Account Name', // UPDATE THIS!
        accountNumber: '1234567890', // UPDATE THIS!
        routingNumber: '987654321', // UPDATE THIS! (US) or Sort Code (UK)
        swift: 'BANKUS33XXX', // UPDATE THIS! (for international)
        iban: '', // UPDATE THIS! (if applicable)
        currency: 'USD',
        instructions: 'Please include your name and "Grant Service" or "Sponsorship" in the payment reference.'
    },

    // Cryptocurrency Settings
    crypto: {
        enabled: true,
        provider: 'Coinbase Commerce', // or 'BTCPay Server'
        wallets: {
            bitcoin: 'bc1q...your-btc-address', // UPDATE THIS!
            ethereum: '0x...your-eth-address', // UPDATE THIS!
            usdt: '0x...your-usdt-address' // UPDATE THIS!
        },
        instructions: 'Send exact amount to the address shown. Payment confirmed after 1-3 confirmations.'
    },

    // Paystack (for Africa)
    paystack: {
        enabled: false, // Set to true if you want to use Paystack
        publicKey: 'pk_test_your_key_here', // UPDATE THIS!
        currency: 'NGN'
    },

    // Stripe (future)
    stripe: {
        enabled: false, // Set to true when you set up Stripe
        publishableKey: 'pk_test_your_key_here' // UPDATE THIS!
    },

    // Commission rates
    commissions: {
        sponsorship: 20, // 20% commission on sponsorships
        grantSuccessFee: 10 // 10% success fee on grants
    },

    // Contact for payment support
    support: {
        email: 'payments@voicesoftomorrow.org', // UPDATE THIS!
        phone: '+1-XXX-XXX-XXXX' // UPDATE THIS!
    }
};

// Export for use in other files
window.PaymentConfig = PAYMENT_CONFIG;
