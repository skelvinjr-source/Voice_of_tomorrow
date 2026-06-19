// Email Configuration for Resend
// ✅ SECURITY: Email API key is now securely stored in Supabase Edge Functions
// This file is kept for reference only - emails are now sent via Edge Functions

// DEPRECATED: API key moved to Edge Functions for security
// const RESEND_API_KEY = 'MOVED_TO_EDGE_FUNCTIONS';
// const RESEND_API_URL = 'https://api.resend.com/emails';

// Get the base URL dynamically (works in dev and production)
const BASE_URL = typeof window !== 'undefined' ? window.location.origin : 'https://voicesoftomorrow.org';

// Email addresses
const EMAIL_CONFIG = {
    fromEmail: 'onboarding@resend.dev', // Resend test email (change to your domain later)
    adminEmail: 'admin@voicesoftomorrow.org', // Where admin notifications go
    replyTo: 'hello@voicesoftomorrow.org',
    baseUrl: BASE_URL
};

// DEPRECATED: This function is no longer used.
// Emails are now sent via Supabase Edge Functions for security.
// Use supabaseClient.functions.invoke('send-welcome-email') or 'send-project-notification' instead.
async function sendEmail(to, subject, html) {
    console.warn('⚠️ sendEmail() is deprecated. Use Supabase Edge Functions instead.');
    console.warn('Example: await supabaseClient.functions.invoke("send-welcome-email", { body: {...} })');

    // Return null to maintain compatibility with old code
    return null;
}

// Email Templates
const EmailTemplates = {
    // Welcome email for new members
    welcomeMember: (name, membershipType) => `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #1976D2 0%, #1565C0 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 30px; }
                .button { display: inline-block; background: #F59E0B; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
                .footer { text-align: center; padding: 20px; color: #6B7280; font-size: 0.875rem; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Welcome to Voices of Tomorrow!</h1>
                </div>
                <div class="content">
                    <h2>Hi ${name}! 👋</h2>
                    <p>We're thrilled to have you join our global community of young changemakers!</p>

                    <p><strong>Your Membership:</strong> ${membershipType.charAt(0).toUpperCase() + membershipType.slice(1)}</p>

                    <h3>What's Next?</h3>
                    <ul>
                        <li>✨ Explore inspiring stories from youth around the world</li>
                        <li>🚀 Share your own projects and ideas</li>
                        <li>🤝 Connect with other changemakers in your area of interest</li>
                        <li>📚 Access resources to grow your impact</li>
                    </ul>

                    <a href="${EMAIL_CONFIG.baseUrl}/index.html" class="button">Explore the Platform</a>

                    <p>Your voice matters. Your story matters. Together, we're creating a better tomorrow.</p>

                    <p>Welcome aboard! 🌟</p>

                    <p><em>— The Voices of Tomorrow Team</em></p>
                </div>
                <div class="footer">
                    <p>Voices of Tomorrow | Empowering Youth Worldwide</p>
                    <p>If you have any questions, reply to this email or contact us at hello@voicesoftomorrow.org</p>
                </div>
            </div>
        </body>
        </html>
    `,

    // Admin notification for new member
    adminNewMember: (name, email, age, country, membershipType) => `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>🎉 New Member Registration</h2>
            <p>A new member has joined Voices of Tomorrow!</p>

            <table style="border-collapse: collapse; width: 100%; max-width: 500px;">
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${name}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${email}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Age:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${age}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Country:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${country}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Membership:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${membershipType}</td>
                </tr>
            </table>

            <p style="margin-top: 20px;">
                <a href="${EMAIL_CONFIG.baseUrl}/admin-dashboard.html" style="background: #1976D2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Dashboard</a>
            </p>
        </body>
        </html>
    `,

    // Project submission confirmation to user
    projectSubmitted: (projectName, email) => `
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 30px; }
                .footer { text-align: center; padding: 20px; color: #6B7280; font-size: 0.875rem; }
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🚀 Project Submitted Successfully!</h1>
                </div>
                <div class="content">
                    <h2>Thank you for sharing your project!</h2>

                    <p><strong>Project:</strong> ${projectName}</p>

                    <p>We've received your submission and our team will review it within <strong>5-7 business days</strong>.</p>

                    <h3>What happens next?</h3>
                    <ol>
                        <li>Our team reviews your project details</li>
                        <li>We may reach out if we need additional information</li>
                        <li>Once approved, your project will be featured on our platform!</li>
                        <li>You'll receive a notification when the review is complete</li>
                    </ol>

                    <p>Your initiative to create positive change is inspiring. We can't wait to share your story with the world!</p>

                    <p><em>— The Voices of Tomorrow Team</em></p>
                </div>
                <div class="footer">
                    <p>Questions? Reply to this email or contact us at support@voicesoftomorrow.org</p>
                </div>
            </div>
        </body>
        </html>
    `,

    // Admin notification for new project submission
    adminNewProject: (projectName, submitterEmail, category, description) => `
        <!DOCTYPE html>
        <html>
        <body style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h2>🚀 New Project Submission</h2>
            <p>A new project has been submitted for review!</p>

            <table style="border-collapse: collapse; width: 100%; max-width: 500px;">
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Project Name:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${projectName}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Submitted By:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${submitterEmail}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Category:</td>
                    <td style="padding: 8px; border: 1px solid #ddd;">${category}</td>
                </tr>
            </table>

            <h3>Description:</h3>
            <p style="background: #f3f4f6; padding: 15px; border-left: 4px solid #F59E0B;">${description}</p>

            <p style="margin-top: 20px;">
                <a href="${EMAIL_CONFIG.baseUrl}/admin-dashboard.html" style="background: #F59E0B; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Review in Dashboard</a>
            </p>
        </body>
        </html>
    `
};

// Export for use in forms
window.EmailService = {
    sendEmail,
    EmailTemplates,
    EMAIL_CONFIG
};
