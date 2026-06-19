# Security & Deployment Guide

## 🔐 CRITICAL SECURITY ITEMS

### 1. Move Email API Key to Backend (HIGH PRIORITY)

**Current Issue:**
- Resend API key is exposed in `email-config.js` (frontend code)
- This is a security risk as anyone can view your API key in browser DevTools

**Solution:**
Follow the instructions in `EDGE-FUNCTIONS-DEPLOYMENT.md` to:
1. Install Supabase CLI
2. Deploy email functions to Supabase Edge Functions
3. Store API key as environment variable
4. Update frontend to call Edge Functions instead of Resend API directly

**Steps:**
```bash
# 1. Install Supabase CLI
scoop install supabase  # Windows
# OR brew install supabase  # Mac

# 2. Login
supabase login

# 3. Link project
supabase link --project-ref aockmuqtykuszcrlvild

# 4. Set secret
supabase secrets set RESEND_API_KEY=your_key_here

# 5. Deploy functions
supabase functions deploy send-welcome-email
supabase functions deploy send-project-notification
```

### 2. Environment Variables

When deploying to production, use environment variables for:
- Supabase API URL
- Supabase Anon Key
- Any other API keys

**For Vercel/Netlify:**
Add these in your hosting dashboard's environment variables section.

### 3. Database Security

Your current setup uses Row Level Security (RLS). Verify these policies in Supabase:

**Members table:**
- SELECT: Public can read
- INSERT: Public can insert (for registration)
- UPDATE: Only authenticated users can update their own data
- DELETE: Only admins

**Projects table:**
- SELECT: Public can read approved projects
- INSERT: Authenticated users can insert
- UPDATE: Only admins can update
- DELETE: Only admins

To check/update RLS policies:
1. Go to Supabase Dashboard
2. Click "Authentication" → "Policies"
3. Select each table
4. Review and update as needed

---

## 🚀 DEPLOYMENT CHECKLIST

### Before Deploying:

- [ ] Update Supabase keys (if using production instance)
- [ ] Move email API key to Edge Functions
- [ ] Update `email-config.js` BASE_URL for production domain
- [ ] Add social media links (or remove sections)
- [ ] Test all forms
- [ ] Test member registration and login
- [ ] Test admin dashboard
- [ ] Test password reset
- [ ] Update contact email addresses
- [ ] Add real content/images
- [ ] Test on mobile devices

### Deployment Platforms (Choose One):

#### Option 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# For production
vercel --prod
```

#### Option 2: Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Deploy
netlify deploy

# For production
netlify deploy --prod
```

#### Option 3: GitHub Pages
1. Create GitHub repository
2. Push code
3. Go to Settings → Pages
4. Select branch and folder
5. Save

**Note:** GitHub Pages doesn't support server-side functions. You MUST use Edge Functions for emails.

### After Deployment:

- [ ] Test live site thoroughly
- [ ] Verify email notifications work
- [ ] Test member registration flow
- [ ] Test admin login
- [ ] Check all pages load correctly
- [ ] Test on different browsers (Chrome, Firefox, Safari, Edge)
- [ ] Test on mobile devices
- [ ] Set up custom domain (if applicable)
- [ ] Add SSL certificate (usually automatic with Vercel/Netlify)
- [ ] Submit to search engines
- [ ] Set up analytics (Google Analytics, etc.)

---

## 📊 MONITORING & MAINTENANCE

### Regular Tasks:

**Weekly:**
- Check Supabase usage (database, storage, auth)
- Review new member registrations
- Approve/reject pending projects
- Monitor error logs

**Monthly:**
- Check email delivery rates (Resend dashboard)
- Review member engagement
- Update featured stories
- Backup database (Supabase has automatic backups)

### Supabase Limits (Free Tier):
- Database: 500 MB
- Storage: 1 GB
- Bandwidth: 5 GB/month
- Monthly Active Users: 50,000

If you exceed these, consider upgrading to Pro ($25/month).

### Resend Limits (Free Tier):
- 100 emails/day
- 3,000 emails/month

For more, upgrade to paid plan ($20/month for 50,000 emails).

---

## 🐛 TROUBLESHOOTING

### Common Issues:

**1. "Email not confirmed" error on login**
Solution: Disable email confirmation in Supabase (Authentication → Providers → Email)

**2. Forms not submitting**
- Check browser console for errors
- Verify Supabase connection
- Check network tab for failed requests

**3. Data not loading**
- Verify internet connection
- Check Supabase is online
- Review RLS policies
- Check browser console for errors

**4. Password reset not working**
- Verify email is being sent (check Resend dashboard)
- Check spam folder
- Ensure redirectTo URL is correct

**5. Admin dashboard not loading members**
- Verify members table has data
- Check RLS policies allow SELECT
- Review browser console for errors

---

## 📞 SUPPORT RESOURCES

- **Supabase Docs**: https://supabase.com/docs
- **Resend Docs**: https://resend.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Netlify Docs**: https://docs.netlify.com

---

## 🎯 NEXT STEPS

1. **Immediate:** Move email API to backend (security)
2. **This Week:** Deploy to production
3. **This Month:**
   - Add social media accounts
   - Create video tutorial content
   - Gather real member testimonials
   - Add more featured stories
4. **Ongoing:**
   - Moderate content
   - Engage with community
   - Share success stories
   - Grow membership

---

**Last Updated:** 2025-01-15

Your site is production-ready! Just complete the security steps above before going live. 🚀
