# Edge Functions Deployment Guide
## Supabase Edge Functions for Voices of Tomorrow

This guide will help you deploy the email notification Edge Functions to your Supabase project.

---

## Prerequisites

Before you begin, make sure you have:

1. ✅ A Supabase account and project set up
2. ✅ [Supabase CLI](https://supabase.com/docs/guides/cli) installed
3. ✅ Node.js and npm installed on your computer
4. ✅ A Resend API key (free tier available at [resend.com](https://resend.com))

---

## Step 1: Install Supabase CLI

### Windows (PowerShell):
```powershell
scoop install supabase
```

Or download the Windows installer from: https://github.com/supabase/cli/releases

### macOS:
```bash
brew install supabase/tap/supabase
```

### Linux:
```bash
npm install -g supabase
```

### Verify Installation:
```bash
supabase --version
```

---

## Step 2: Login to Supabase CLI

```bash
supabase login
```

This will open a browser window. Follow the prompts to authenticate with your Supabase account.

---

## Step 3: Link Your Project

1. Get your project reference ID from your Supabase dashboard:
   - Go to Settings → General
   - Copy the **Reference ID**

2. Link the CLI to your project:
```bash
supabase link --project-ref YOUR_PROJECT_REF
```

Replace `YOUR_PROJECT_REF` with your actual project reference ID.

You'll be prompted to enter your database password (from when you created the project).

---

## Step 4: Set Up Environment Secrets

Your Edge Functions need access to your Resend API key. Store it as a secret:

```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key_here
```

**Get your Resend API Key:**
1. Sign up at [resend.com](https://resend.com)
2. Go to API Keys section
3. Create a new API key
4. Copy the key (starts with `re_`)

---

## Step 5: Deploy Edge Functions

Navigate to your project directory and deploy both functions:

```bash
# Navigate to your project folder
cd "C:\Users\USER\Documents\glober site"

# Deploy the welcome email function
supabase functions deploy send-welcome-email

# Deploy the project notification function
supabase functions deploy send-project-notification
```

You should see output like:
```
✓ Deployed Function send-welcome-email
✓ Deployed Function send-project-notification
```

---

## Step 6: Update Edge Function Code

Before deployment, you need to update the email functions to use environment variables instead of hardcoded API keys.

### Update `send-welcome-email/index.ts`:

Find this line:
```typescript
const RESEND_API_KEY = 're_Z8HLuq74_4aqUc7eVHJ8HAYKwvzMxBMJG'
```

Replace with:
```typescript
const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')
```

### Update `send-project-notification/index.ts`:

Make the same change if the file exists.

---

## Step 7: Configure Email Sending Domain

By default, Resend sends from `onboarding@resend.dev` which works for testing but shows a warning.

### For Production (Optional):

1. Go to Resend dashboard → Domains
2. Add your own domain (e.g., `voicesoftomorrow.org`)
3. Add the DNS records they provide
4. Update the `from` field in the Edge Functions:

```typescript
from: 'notifications@yourdomain.com',  // Change this
```

**For now**, you can keep using `onboarding@resend.dev` for testing.

---

## Step 8: Test Your Edge Functions

### Test via Supabase Dashboard:

1. Go to your Supabase dashboard
2. Click **Edge Functions** in the sidebar
3. Select `send-welcome-email`
4. Click **Invoke Function**
5. Use this test payload:

```json
{
  "email": "your-email@example.com",
  "name": "Test User",
  "membershipType": "changemaker"
}
```

6. Click **Send Request**
7. Check your email inbox

### Test via Code:

The join.html form already calls these functions automatically when users:
- Submit the member registration form → sends welcome email
- Submit a project → sends project confirmation email

---

## Step 9: Monitor Function Logs

View real-time logs to debug issues:

```bash
supabase functions logs send-welcome-email
```

Or view in the dashboard:
1. Go to Edge Functions
2. Click on a function
3. Click the **Logs** tab

---

## Step 10: Set Up Function URLs (Optional)

If you want to call functions from external services:

Get the function URL:
```bash
supabase functions list
```

The URL format is:
```
https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-welcome-email
```

Call it with:
```bash
curl -X POST https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-welcome-email \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "name": "John", "membershipType": "explorer"}'
```

---

## Troubleshooting

### Error: "Missing API key"

**Solution:**
- Make sure you set the secret: `supabase secrets set RESEND_API_KEY=your_key`
- Verify with: `supabase secrets list`

### Error: "Failed to deploy"

**Solution:**
- Check that you're in the right directory (where `supabase` folder exists)
- Verify you're linked: `supabase projects list`
- Re-link if needed: `supabase link --project-ref YOUR_REF`

### Emails not sending

**Solution:**
1. Check function logs: `supabase functions logs send-welcome-email`
2. Verify Resend API key is valid at resend.com
3. Check spam folder
4. Verify the `from` email is either `onboarding@resend.dev` or your verified domain

### CORS errors in browser

**Solution:**
The `_shared/cors.ts` file already handles CORS. Make sure it's deployed properly.

### Function timeout

**Solution:**
Supabase Edge Functions have a 150-second timeout. Email sending is fast, but if you add heavy processing:
- Optimize your code
- Use async operations
- Consider background jobs for heavy tasks

---

## Edge Functions Architecture

### Files Structure:
```
supabase/functions/
├── send-welcome-email/
│   └── index.ts                    # Sends welcome email to new members
├── send-project-notification/
│   └── index.ts                    # Sends confirmation for project submissions
└── _shared/
    └── cors.ts                     # CORS headers for all functions
```

### How They Work:

1. **User submits form** on join.html
2. **Frontend validates** using form-validation.js
3. **Data saved to Supabase** (members or projects table)
4. **Edge Function triggered** (optional: via database trigger or direct call)
5. **Email sent via Resend API**
6. **User receives confirmation**

---

## Cost Estimates

### Supabase Edge Functions:
- **Free tier**: 500,000 invocations/month
- **Paid**: $10/month for 2M invocations

### Resend Email API:
- **Free tier**: 100 emails/day, 3,000/month
- **Paid**: Starting at $20/month for 50,000 emails

For a growing youth platform, the free tiers should be sufficient initially!

---

## Updating Functions

When you make changes to Edge Function code:

1. Edit the function files locally
2. Redeploy:
   ```bash
   supabase functions deploy send-welcome-email
   ```
3. Check logs to verify:
   ```bash
   supabase functions logs send-welcome-email
   ```

---

## Security Best Practices

✅ **Do:**
- Use environment secrets for API keys
- Validate input data in functions
- Use CORS headers properly
- Monitor function logs regularly
- Rate limit if needed

❌ **Don't:**
- Hardcode API keys in function files
- Expose sensitive data in responses
- Allow unlimited function calls (add rate limiting)
- Use service_role key in frontend code

---

## Next Steps

Once Edge Functions are deployed:

1. ✅ Test both member registration and project submission
2. ✅ Monitor email delivery rates
3. ✅ Set up custom email domain (optional)
4. ✅ Add email templates for other notifications:
   - Project approval emails
   - Community updates
   - Event invitations
5. ✅ Consider adding database triggers to auto-call functions

---

## Alternative: Database Triggers (Advanced)

Instead of calling Edge Functions from frontend, you can trigger them automatically when data is inserted:

```sql
-- Create a webhook to call Edge Function on new member
CREATE OR REPLACE FUNCTION notify_new_member()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM extensions.http_post(
    url := 'https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-welcome-email',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb,
    body := json_build_object(
      'email', NEW.email,
      'name', NEW.full_name,
      'membershipType', NEW.membership_type
    )::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to members table
CREATE TRIGGER on_member_insert
  AFTER INSERT ON members
  FOR EACH ROW
  EXECUTE FUNCTION notify_new_member();
```

This way, emails send automatically without frontend code!

---

## Support & Resources

- **Supabase Docs**: https://supabase.com/docs/guides/functions
- **Resend Docs**: https://resend.com/docs
- **Deno Docs**: https://deno.land/manual
- **Community**: https://github.com/supabase/supabase/discussions

---

## Status Checklist

Use this to track your deployment progress:

- [ ] Supabase CLI installed
- [ ] Logged into Supabase CLI
- [ ] Project linked
- [ ] Resend API key obtained
- [ ] RESEND_API_KEY secret set
- [ ] send-welcome-email deployed
- [ ] send-project-notification deployed
- [ ] Test email sent successfully
- [ ] Forms tested end-to-end
- [ ] Logs monitored (no errors)
- [ ] Custom domain configured (optional)
- [ ] Database triggers set up (optional)

---

🎉 **Congratulations!** Your Edge Functions are now deployed and ready to send emails to your community members!
