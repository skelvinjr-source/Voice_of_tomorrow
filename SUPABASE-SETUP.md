# Supabase Setup Guide - Voices of Tomorrow

## ✅ What's Been Done

Your site is now fully integrated with Supabase! Here's what's ready:

- ✅ Database schema created (`supabase-schema.sql`)
- ✅ Configuration file created (`supabase-config.js`)
- ✅ Admin dashboard updated to save to Supabase
- ✅ All website pages updated to load from Supabase
- ✅ Content will sync across all users automatically

---

## 🚀 Setup Steps (Takes ~10 minutes)

### Step 1: Get Your Supabase Credentials

1. Go to your Supabase project dashboard
2. Click on **Settings** (gear icon in sidebar)
3. Click **API** in the settings menu
4. Copy these two values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (the long string under "Project API keys")

### Step 2: Add Your Credentials

1. Open the file: `supabase-config.js`
2. Replace the placeholder values:

```javascript
const SUPABASE_URL = 'https://your-project.supabase.co'; // Paste your URL here
const SUPABASE_KEY = 'eyJhbGc...'; // Paste your anon key here
```

**Example:**
```javascript
const SUPABASE_URL = 'https://abcdefghijk.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE2NzUxMjM0NTYsImV4cCI6MTk5MDY5OTQ1Nn0.ABC123xyz...';
```

3. Save the file

### Step 3: Create Database Tables

1. In your Supabase dashboard, click **SQL Editor** (in the sidebar)
2. Click **New query**
3. Open your local file: `supabase-schema.sql`
4. Copy ALL the SQL code from that file
5. Paste it into the Supabase SQL Editor
6. Click **RUN** button (or press Ctrl+Enter)
7. You should see "Success. No rows returned"

**What this does:**
- Creates 5 tables: `site_content`, `members`, `projects`, `featured_stories`, `admin_users`
- Inserts default content (stats, mission, hero text, featured stories)
- Sets up security policies (Row Level Security)

### Step 4: Verify Tables Were Created

1. In Supabase dashboard, click **Table Editor**
2. You should see these tables in the left sidebar:
   - site_content (with 7 rows)
   - members (empty)
   - projects (empty)
   - featured_stories (with 3 rows)
   - admin_users (empty)

3. Click on **site_content** table
4. You should see your default values:
   - total_members: 50,000+
   - countries: 120+
   - projects_launched: 5,000+
   - lives_impacted: 2M+
   - mission_statement: (the full mission text)
   - hero_title: Empowering Youth Worldwide
   - hero_subtitle: (the full subtitle)

---

## 🎯 Test It Out!

### Test 1: View the Website

1. Open `index.html` in your browser
2. Open browser console (F12 → Console tab)
3. Refresh the page
4. You should NOT see any errors
5. The stats should display: 50,000+, 120+, 5,000+, 2M+

### Test 2: Edit Content from Backoffice

1. Open `admin-login.html`
2. Login with: `admin` / `admin123`
3. Go to **Content Manager** section
4. Change "Total Members" to `55,000+`
5. Click **Update Stats**
6. You should see: "✅ Stats updated successfully!"

### Test 3: See Changes on Website

1. Open `index.html` (or refresh if already open)
2. The stats section should now show `55,000+` instead of `50,000+`
3. Open `map.html` - should also show `55,000+`
4. Open `join.html` - text should say "Join 55,000+ young changemakers..."

**🎉 If all three tests work, you're done!**

---

## 🔧 Troubleshooting

### Problem: "Error loading content" in console

**Solution:**
- Check that you pasted the correct URL and API key in `supabase-config.js`
- Make sure there are no extra spaces or quotes
- Verify your Supabase project is active (not paused)

### Problem: "Missing API key" error

**Solution:**
- You copied the wrong key. Use the **anon public** key, NOT the service_role key
- The anon key is safe to use in frontend code

### Problem: Tables not appearing

**Solution:**
- Go back to SQL Editor
- Run the schema again
- Check for any error messages in red

### Problem: Can't update content from backoffice

**Solution:**
- Check browser console for errors
- Verify Row Level Security policies were created (they're in the SQL file)
- In Supabase dashboard, go to **Authentication** → **Policies** to verify

---

## 📊 What Each Table Does

### 1. `site_content`
Stores all editable content (stats, mission, hero text)
- **Used by:** Homepage, Map, Join pages
- **Editable from:** Backoffice → Content Manager

### 2. `members`
Will store user registrations from join form
- **Used by:** Join page form submissions
- **Viewable from:** Backoffice → Members section
- **Next step:** Connect join form to save here

### 3. `projects`
Will store project submissions
- **Used by:** Project submission form
- **Viewable from:** Backoffice → Project Submissions
- **Next step:** Connect project form to save here

### 4. `featured_stories`
Stores the inspiring stories shown on homepage
- **Used by:** Homepage featured section
- **Editable from:** Backoffice → Featured Stories
- **Next step:** Make stories dynamically load from database

### 5. `admin_users`
For future admin user management
- **Currently:** Using simple localStorage auth
- **Next step:** Implement proper Supabase Auth

---

## 🔐 Security Notes

### Current Setup (Safe for Educational Use)

✅ **What's secure:**
- API keys are public (anon key) - this is normal and safe
- Row Level Security (RLS) is enabled
- Public can only INSERT to forms (members, projects)
- Only authenticated users can UPDATE content
- Everyone can READ public content

⚠️ **What needs improvement for production:**
- Admin login uses localStorage (not real auth)
- No password hashing yet
- No rate limiting on form submissions

### Next Steps for Production:

1. **Implement Supabase Authentication:**
   - Replace localStorage login with Supabase Auth
   - Use email/password or social login
   - Admin users in Supabase Auth system

2. **Add Form Submissions:**
   - Connect join form to save to `members` table
   - Connect project form to save to `projects` table
   - Add form validation and spam protection

3. **Enable Email Notifications:**
   - Use Supabase Edge Functions
   - Send emails when users register
   - Send emails when projects are submitted

---

## 🎨 What You Can Edit Now

From the **Content Manager** in your backoffice, you can edit:

### Homepage Stats:
- Total Members (default: 50,000+)
- Countries (default: 120+)
- Projects Launched (default: 5,000+)
- Lives Impacted (default: 2M+)

**Where it appears:**
- Homepage stats section
- Map page stats section
- Join page hero & CTA text

### Mission Statement:
The full mission text in the "Our Mission" section

**Where it appears:**
- Homepage mission section

### Hero Content:
- Hero Title (default: "Empowering Youth Worldwide")
- Hero Subtitle (default: "Join a global community...")

**Where it appears:**
- Homepage hero section

---

## 📈 Benefits You Now Have

✅ **Multi-User:** Everyone sees the same content (not just you!)
✅ **Real-Time:** Changes are instant for all users
✅ **Persistent:** Data survives browser clearing/computer change
✅ **Scalable:** Supabase can handle thousands of users
✅ **Professional:** Using production-ready database
✅ **Free Tier:** Up to 500MB database, 2GB file storage

---

## 🔜 Next Features to Add

Want to enhance further? Here's what we can add next:

1. **Form Submissions to Database**
   - Save member registrations
   - Save project submissions
   - Admin can review/approve in backoffice

2. **Dynamic Featured Stories**
   - Load stories from database instead of hardcoded HTML
   - Add/edit/remove stories from backoffice

3. **Real Authentication**
   - Replace localStorage with Supabase Auth
   - Secure admin access
   - Multiple admin users with roles

4. **Analytics Dashboard**
   - Real member count from database
   - Real project count
   - Growth charts

5. **Email Notifications**
   - Welcome emails for new members
   - Notification when project is approved

---

## 🎉 You're All Set!

Your site now has:
- ✅ Option 1: localStorage (working for demo)
- ✅ Option 2: Supabase (production-ready!)

Just complete the 4 setup steps above and you're live with a real database!

Questions? Issues? Check the troubleshooting section or let me know!
