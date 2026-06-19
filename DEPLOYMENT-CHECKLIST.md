# 🚀 Production Deployment Checklist

## Pre-Deployment Checklist

### ✅ Database Setup (Supabase)

- [ ] **Run SQL Schema**
  - Execute `supabase-schema.sql` in Supabase SQL Editor
  - Verify all tables created: `site_content`, `members`, `projects`, `featured_stories`, `audit_log`
  - Check that Row Level Security (RLS) is enabled on all tables

- [ ] **Insert Default Data**
  ```sql
  -- Verify site_content has default values
  SELECT * FROM site_content;

  -- Verify featured_stories has sample stories
  SELECT * FROM featured_stories;
  ```

- [ ] **Configure RLS Policies**
  - Go to Supabase → Database → Policies
  - Verify each table has appropriate policies:
    - `site_content`: Public read, authenticated write
    - `members`: Public insert, authenticated read/update
    - `projects`: Public insert, authenticated read/update
    - `featured_stories`: Public read, authenticated all
    - `audit_log`: Authenticated read only

---

### ✅ Authentication Configuration

- [ ] **Enable Email Authentication**
  - Supabase → Authentication → Providers → Email
  - Enable "Email" provider
  - ⚠️ **Enable "Confirm email"** (recommended for production)
  - Set "Minimum Password Length" to 6 characters

- [ ] **Configure Email Templates**
  - Supabase → Authentication → Email Templates
  - Customize:
    - Confirm signup
    - Magic Link
    - Change Email Address
    - Reset Password

- [ ] **Set Site URL**
  - Supabase → Authentication → URL Configuration
  - Site URL: `https://your-domain.com`
  - Redirect URLs: Add all valid redirect URLs

- [ ] **Create Admin Account**
  - Open `admin-signup.html`
  - Create your admin account
  - Verify role is set to 'admin' in user metadata

---

### ✅ Edge Functions Deployment

- [ ] **Deploy Edge Functions**
  ```bash
  # Install Supabase CLI
  npm install -g supabase

  # Login to Supabase
  supabase login

  # Link to your project
  supabase link --project-ref YOUR_PROJECT_REF

  # Deploy functions
  supabase functions deploy send-welcome-email
  supabase functions deploy send-project-notification
  ```

- [ ] **Set Function Secrets**
  ```bash
  # If using Resend for emails
  supabase secrets set RESEND_API_KEY=your_key_here

  # If using rate limiting with Upstash
  supabase secrets set UPSTASH_REDIS_REST_URL=your_url
  supabase secrets set UPSTASH_REDIS_REST_TOKEN=your_token
  ```

- [ ] **Test Edge Functions**
  ```bash
  # Test welcome email function
  curl -X POST https://YOUR_PROJECT.supabase.co/functions/v1/send-welcome-email \
    -H "Authorization: Bearer YOUR_ANON_KEY" \
    -H "Content-Type: application/json" \
    -d '{"to":"test@example.com","name":"Test User","membershipType":"explorer"}'
  ```

---

### ✅ Security Checklist

- [ ] **Environment Variables**
  - Never commit `supabase-config.js` with real keys to public repos
  - Anon key is safe to expose (RLS protects it)
  - Service role key should ONLY be in edge functions
  - Never use service role key in client-side code

- [ ] **HTTPS Only**
  - Ensure your domain uses HTTPS
  - Enable "Force HTTPS" in hosting settings

- [ ] **CORS Configuration**
  - Supabase → Settings → API
  - Add your production domain to allowed origins

- [ ] **Admin Access Control**
  - ✅ Verify `admin-dashboard.html` checks for admin role
  - ✅ Test that regular members can't access admin dashboard
  - Test by logging in as regular member and trying to access `/admin-dashboard.html`

- [ ] **Input Sanitization**
  - ✅ All admin content forms use `FormValidator.sanitizeInput()`
  - ✅ All user forms have spam protection (honeypot fields)
  - ✅ Client-side validation in place

---

### ✅ Email Configuration

- [ ] **Set Up Email Provider**
  - If using Resend:
    - Get API key from [resend.com](https://resend.com)
    - Verify your sending domain
    - Update `fromEmail` in email templates

- [ ] **Test Email Sending**
  - Register a test member
  - Verify welcome email is received
  - Submit a test project
  - Verify project notification is received

- [ ] **Email Deliverability**
  - Add SPF record to DNS
  - Add DKIM record to DNS
  - Test with [mail-tester.com](https://www.mail-tester.com)

---

### ✅ File Hosting Setup

**Option 1: Netlify (Recommended)**

- [ ] Create Netlify account
- [ ] Connect GitHub repo (or drag & drop files)
- [ ] Configure build settings:
  - Build command: (leave empty, static site)
  - Publish directory: `/`
- [ ] Set custom domain
- [ ] Enable HTTPS (automatic)

**Option 2: Vercel**

- [ ] Create Vercel account
- [ ] Import project from GitHub
- [ ] Framework: Other
- [ ] Output directory: `./`
- [ ] Set custom domain

**Option 3: GitHub Pages**

- [ ] Push to GitHub repository
- [ ] Settings → Pages
- [ ] Source: Deploy from branch
- [ ] Branch: main, folder: / (root)
- [ ] Custom domain (optional)

---

### ✅ Final Testing

- [ ] **Test Registration Flow**
  1. Go to `/join.html`
  2. Fill out member registration form
  3. Submit and verify:
     - ✅ Account created in Supabase Auth
     - ✅ Member record in database
     - ✅ Welcome email received
     - ✅ Can login at `/member-login.html`

- [ ] **Test Project Submission**
  1. Submit a project via join.html
  2. Verify:
     - ✅ Project appears in admin dashboard as "pending"
     - ✅ Notification email received
     - ✅ Admin can approve/reject

- [ ] **Test Admin Dashboard**
  1. Login at `/admin-login.html`
  2. Verify all sections load:
     - ✅ Dashboard stats
     - ✅ Members list
     - ✅ Projects list
     - ✅ Featured stories
     - ✅ Content manager
     - ✅ Analytics
  3. Test content editing:
     - Update homepage stats
     - Refresh homepage, verify changes appear

- [ ] **Test Password Reset**
  1. Go to `/member-login.html`
  2. Click "Forgot password"
  3. Enter email and submit
  4. Check email for reset link
  5. Click link, set new password
  6. Login with new password

- [ ] **Mobile Testing**
  - Test on mobile device or Chrome DevTools
  - Verify responsive design works
  - Test mobile menu
  - Test forms on mobile

- [ ] **Browser Testing**
  - Test on Chrome
  - Test on Firefox
  - Test on Safari
  - Test on Edge

---

### ✅ Performance Optimization

- [ ] **Enable Compression**
  - Netlify/Vercel does this automatically
  - For custom hosting, enable gzip

- [ ] **Image Optimization**
  - If you add images, use WebP format
  - Compress images before upload
  - Use lazy loading: `<img loading="lazy">`

- [ ] **CDN Configuration**
  - Most hosting providers include CDN
  - Verify static assets are cached

---

### ✅ Monitoring & Analytics

- [ ] **Set Up Error Tracking**
  - Optional: Add Sentry for error tracking
  - Monitor Supabase logs: Supabase → Logs

- [ ] **Analytics**
  - Add Google Analytics (optional)
  - Add Plausible Analytics (privacy-friendly)
  - Monitor Supabase Analytics dashboard

- [ ] **Uptime Monitoring**
  - Set up UptimeRobot or similar
  - Monitor site availability
  - Get alerts if site goes down

---

### ✅ Documentation

- [ ] **Update Email Addresses**
  - Replace all `@voicesoftomorrow.org` with your actual domain
  - Update in:
    - Footer contact info
    - Email templates
    - `email-config.js`

- [ ] **Update Site URL**
  - Search for `voicesoftomorrow.org` and replace with your domain
  - Update in:
    - `email-config.js` (BASE_URL)
    - Email templates (baseUrl)
    - Supabase auth settings

- [ ] **Create Admin Documentation**
  - Document how to use admin dashboard
  - Document how to approve projects
  - Document how to manage featured stories

---

## Post-Deployment

### ✅ Go-Live Checklist

- [ ] **DNS Configuration**
  - Point domain to hosting provider
  - Wait for DNS propagation (up to 48 hours)
  - Verify HTTPS certificate is active

- [ ] **Social Media Setup**
  - Create Facebook page
  - Create Instagram account
  - Create Twitter/X account
  - Update footer links with actual URLs

- [ ] **SEO Basics**
  - Add meta descriptions to all pages
  - Add Open Graph tags
  - Submit sitemap to Google Search Console
  - Add favicon

- [ ] **Backup Strategy**
  - Supabase includes automatic backups
  - Consider weekly manual exports
  - Download database backup:
    ```bash
    supabase db dump > backup.sql
    ```

---

## Maintenance Tasks

### Weekly
- [ ] Review new member registrations
- [ ] Review and approve/reject pending projects
- [ ] Check audit logs for suspicious activity
- [ ] Monitor email delivery rates

### Monthly
- [ ] Update featured stories
- [ ] Update homepage stats if needed
- [ ] Review analytics
- [ ] Check for Supabase updates
- [ ] Backup database manually

### Quarterly
- [ ] Review and update content
- [ ] Security audit
- [ ] Performance review
- [ ] Update dependencies if any

---

## Emergency Contacts & Resources

- **Supabase Support**: https://supabase.com/support
- **Documentation**: https://supabase.com/docs
- **Community**: https://github.com/supabase/supabase/discussions

---

## 🎉 Launch Checklist Summary

Before going live, ensure:
- ✅ All database tables created with RLS enabled
- ✅ Admin account created and tested
- ✅ Edge functions deployed and tested
- ✅ Email sending working
- ✅ All forms tested (registration, project submission, password reset)
- ✅ Mobile responsive design verified
- ✅ HTTPS enabled
- ✅ Custom domain configured
- ✅ Analytics and monitoring in place

**You're ready to launch!** 🚀
