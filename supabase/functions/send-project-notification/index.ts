// Supabase Edge Function: Send Project Notification
// Handles project submission confirmation and admin notifications

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
const RESEND_API_URL = 'https://api.resend.com/emails'

interface ProjectEmailRequest {
  to: string
  projectName: string
  category: string
  description: string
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
    const projectData: ProjectEmailRequest = await req.json()

    // Validate required fields
    if (!projectData.to || !projectData.projectName || !projectData.category || !projectData.description || !projectData.baseUrl) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: to, projectName, category, description, baseUrl' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Confirmation email template for project submitter
    const confirmationEmailHtml = `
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

            <p><strong>Project:</strong> ${projectData.projectName}</p>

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
    `

    // Admin notification template
    const adminEmailHtml = `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6;">
        <h2>🚀 New Project Submission</h2>
        <p>A new project has been submitted for review!</p>

        <table style="border-collapse: collapse; width: 100%; max-width: 500px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Project Name:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${projectData.projectName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Submitted By:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${projectData.to}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Category:</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${projectData.category}</td>
          </tr>
        </table>

        <h3>Description:</h3>
        <p style="background: #f3f4f6; padding: 15px; border-left: 4px solid #F59E0B;">${projectData.description}</p>

        <p style="margin-top: 20px;">
          <a href="${projectData.baseUrl}/admin-dashboard.html" style="background: #F59E0B; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Review in Dashboard</a>
        </p>
      </body>
      </html>
    `

    // Send confirmation email to project submitter
    const confirmationResponse = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: projectData.to,
        subject: '🚀 Project Submitted Successfully!',
        html: confirmationEmailHtml
      })
    })

    const confirmationData = await confirmationResponse.json()

    if (!confirmationResponse.ok) {
      throw new Error(`Failed to send confirmation email: ${confirmationData.message}`)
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
        subject: '🚀 New Project Submission',
        html: adminEmailHtml
      })
    })

    const adminData = await adminResponse.json()

    return new Response(
      JSON.stringify({
        success: true,
        confirmationEmail: confirmationData,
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
