# Social Media Links Setup

## Current Status
All social media links across the website currently point to `href="#"` (placeholders).

## Files to Update
When your social media accounts are ready, update links in these files:
- `index.html`
- `inspiration.html`
- `join.html`
- `learn.html`
- `map.html`
- `resources/video-tutorials.html`
- `resources/project-planning-templates.html`
- `resources/leadership-toolkit.html`

## How to Update

### Find and Replace
Search for: `<a href="#">Facebook</a>`
Replace with: `<a href="https://facebook.com/yourpage" target="_blank" rel="noopener">Facebook</a>`

Do the same for:
- **Instagram**: `https://instagram.com/yourhandle`
- **Twitter/X**: `https://twitter.com/yourhandle`
- **YouTube**: `https://youtube.com/@yourchannel`
- **LinkedIn**: `https://linkedin.com/company/yourcompany`

## Alternative: Remove Social Links
If you don't plan to use social media, you can remove the social media sections entirely from the footer.

Find this section in each file:
```html
<div class="footer-section">
    <h3>Follow Us</h3>
    <ul>
        <li><a href="#">Facebook</a></li>
        <li><a href="#">Instagram</a></li>
        ...
    </ul>
</div>
```

And delete it.
