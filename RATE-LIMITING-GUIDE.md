# Server-Side Rate Limiting Guide

## Overview
This guide explains how to add server-side rate limiting to your Supabase Edge Functions to prevent spam and abuse.

## Why Server-Side Rate Limiting?
- Client-side rate limiting (in `form-validation.js`) can be bypassed
- Server-side enforcement is required for real protection
- Prevents API abuse and spam submissions

---

## Method 1: Using Upstash Redis (Recommended)

### Setup Steps:

1. **Create Upstash Redis Account**
   - Go to [https://upstash.com](https://upstash.com)
   - Create a free Redis database
   - Get your `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`

2. **Add to Supabase Environment Variables**
   ```bash
   # In your Supabase project settings
   UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your-token-here
   ```

3. **Create Rate Limiter Utility**

Create file: `supabase/functions/_shared/rate-limiter.ts`

```typescript
import { createClient } from 'https://esm.sh/@upstash/redis@latest';

const redis = createClient({
  url: Deno.env.get('UPSTASH_REDIS_REST_URL')!,
  token: Deno.env.get('UPSTASH_REDIS_REST_TOKEN')!,
});

export interface RateLimitConfig {
  maxRequests: number;  // e.g., 5
  windowSeconds: number; // e.g., 60 (1 minute)
}

export async function checkRateLimit(
  identifier: string, // e.g., email or IP
  config: RateLimitConfig
): Promise<{ allowed: boolean; remaining: number; resetIn: number }> {
  const key = `ratelimit:${identifier}`;

  try {
    // Get current count
    const count = await redis.incr(key);

    // Set expiry on first request
    if (count === 1) {
      await redis.expire(key, config.windowSeconds);
    }

    // Get TTL (time to live)
    const ttl = await redis.ttl(key);

    const allowed = count <= config.maxRequests;
    const remaining = Math.max(0, config.maxRequests - count);

    return {
      allowed,
      remaining,
      resetIn: ttl > 0 ? ttl : config.windowSeconds
    };
  } catch (error) {
    console.error('Rate limit check failed:', error);
    // Fail open - allow request if Redis is down
    return { allowed: true, remaining: config.maxRequests, resetIn: 0 };
  }
}
```

4. **Update Edge Functions to Use Rate Limiting**

Example for `supabase/functions/send-welcome-email/index.ts`:

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { checkRateLimit } from '../_shared/rate-limiter.ts';

serve(async (req) => {
  try {
    const { to, name, membershipType } = await req.json();

    // Rate limit by email
    const rateLimit = await checkRateLimit(to, {
      maxRequests: 3,  // 3 emails
      windowSeconds: 3600  // per hour
    });

    if (!rateLimit.allowed) {
      return new Response(
        JSON.stringify({
          error: 'Rate limit exceeded',
          message: `Too many requests. Try again in ${rateLimit.resetIn} seconds.`,
          resetIn: rateLimit.resetIn
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Remaining': rateLimit.remaining.toString(),
            'X-RateLimit-Reset': rateLimit.resetIn.toString()
          }
        }
      );
    }

    // Continue with email sending logic...
    // ... rest of your function

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
```

---

## Method 2: Using Supabase Database (Simple Alternative)

If you don't want to use Redis, you can use Supabase itself:

### Create Rate Limit Table:

```sql
CREATE TABLE rate_limits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  identifier TEXT NOT NULL,  -- email or IP
  action_type TEXT NOT NULL,  -- 'email_send', 'registration', etc.
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(identifier, action_type, created_at)
);

-- Index for fast lookups
CREATE INDEX idx_rate_limits_lookup
ON rate_limits(identifier, action_type, created_at DESC);

-- Auto-delete old entries (keep last 24 hours)
CREATE OR REPLACE FUNCTION cleanup_rate_limits()
RETURNS void AS $$
BEGIN
  DELETE FROM rate_limits
  WHERE created_at < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;
```

### Edge Function Example:

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

async function checkRateLimit(
  identifier: string,
  actionType: string,
  maxRequests: number,
  windowMinutes: number
) {
  const since = new Date();
  since.setMinutes(since.getMinutes() - windowMinutes);

  // Count recent requests
  const { data, error, count } = await supabase
    .from('rate_limits')
    .select('*', { count: 'exact', head: true })
    .eq('identifier', identifier)
    .eq('action_type', actionType)
    .gte('created_at', since.toISOString());

  if (error) throw error;

  if (count >= maxRequests) {
    return { allowed: false, count };
  }

  // Log this request
  await supabase
    .from('rate_limits')
    .insert([{ identifier, action_type }]);

  return { allowed: true, count: count + 1 };
}
```

---

## Recommended Rate Limits:

| Action | Max Requests | Time Window |
|--------|-------------|-------------|
| Member Registration | 3 | 1 hour |
| Project Submission | 5 | 1 day |
| Email Send | 3 | 1 hour |
| Password Reset | 5 | 1 hour |
| Login Attempts | 10 | 15 minutes |

---

## Testing Rate Limiting:

```bash
# Test in console
curl -X POST https://your-project.supabase.co/functions/v1/send-welcome-email \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"to":"test@example.com","name":"Test","membershipType":"explorer"}'

# Run multiple times to trigger rate limit
```

---

## Important Notes:

1. **Use Service Role Key** in edge functions for rate limit checks (not anon key)
2. **Fail Open** - If rate limiting fails, allow the request (don't block legitimate users)
3. **Clean Up** - Regularly delete old rate limit records
4. **Monitor** - Log rate limit triggers to detect abuse patterns

---

## Implementation Priority:

✅ **High Priority:**
- Member registration
- Email sending

⚠️ **Medium Priority:**
- Project submissions
- Password resets

📊 **Low Priority:**
- Content updates (already protected by admin auth)
- Read operations (usually don't need rate limiting)
