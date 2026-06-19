// Supabase Edge Function: Send Welcome Email
// Handles new member registration emails securely

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const RESEND_API_URL = 'https://api.resend.com/emails'

interface EmailRequest {
  to: string
  name: string
  membershipType: string
  age?: number
  country?: string
  email?: string
  baseUrl: string
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const emailData: EmailRequest = await req.json()

    // Validate required fields
    if (!emailData.to || !emailData.name || !emailData.membershipType || !emailData.baseUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: to, name, membershipType, baseUrl' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Welcome email template for new member
    const welcomeEmailHtml = `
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
            <h2>Hi ${emailData.name}! 👋</h2>
            <p>We're thrilled to have you join our global community of young changemakers!</p>

            <p><strong>Your Membership:</strong> ${emailData.membershipType.charAt(0).toUpperCase() + emailData.membershipType.slice(1)}</p>

            <h3>What's Next?</h3>
            <ul>
              <li>✨ Explore inspiring stories from youth around the world</li>
              <li>🚀 Share your own projects and ideas</li>
              <li>🤝 Connect with other changemakers in your area of interest</li>
              <li>📚 Access resources to grow your impact</li>
            </ul>

            <a href="${emailData.baseUrl}/index.html" class="button">Explore the Platform</a>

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
    `

    // Admin notification template
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>🎉 New Member Registration</h2>
        <p>A new member has joined Voices of Tomorrow!</p>

        <table style="border-collapse: collapse; width: 100%; max-width: 500px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${emailData.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Email:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${emailData.to}</td>
          </tr>
          ${emailData.age ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Age:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${emailData.age}</td>
          </tr>
          ` : ''}
          ${emailData.country ? `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Country:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${emailData.country}</td>
          </tr>
          ` : ''}
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Membership:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${emailData.membershipType}</td>
          </tr>
        </table>

        <p style="margin-top: 20px;">
          <a href="${emailData.baseUrl}/admin-dashboard.html" style="background: #1976D2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">View in Dashboard</a>
        </p>
      </body>
      </html>
    `

    // Send welcome email to new member
    const welcomeResponse = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: emailData.to,
        subject: '🎉 Welcome to Voices of Tomorrow!',
        html: welcomeEmailHtml
      })
    })

    const welcomeData = await welcomeResponse.json()

    if (!welcomeResponse.ok) {
      throw new Error(`Failed to send welcome email: ${welcomeData.message}`)
    }

    // Send notification to admin
    const adminResponse = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: 'admin@voicesoftomorrow.org',
        subject: '🎉 New Member Registration',
        html: adminEmailHtml
      })
    })

    const adminData = await adminResponse.json()

    return new Response(
      JSON.stringify({
        success: true,
        welcomeEmail: welcomeData,
        adminEmail: adminData
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )

  } catch (error) {
    console.error('Error sending email:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    )
  }
})
