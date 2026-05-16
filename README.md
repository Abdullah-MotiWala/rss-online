# RSS Feed Proxy (Vercel)

Why this exists: Hellenic Shipping is behind Cloudflare. AWS datacenter IPs (Singapore especially) are blocked with HTTP 415. Vercel's outbound IPs are not blocked. This proxy fetches feeds from Vercel and your AWS app calls this proxy.

## Architecture

```
AWS App (Singapore)
   ↓ fetch
Vercel Function (US East / Europe)
   ↓ fetch
Hellenic Shipping (Cloudflare-protected)
   ✓ Returns RSS XML
```

## Deploy to Vercel

```bash
# 1. Push to GitHub
git init
git add .
git commit -m "RSS feed proxy"
git remote add origin https://github.com/YOUR_USER/rss-feed-proxy.git
git push -u origin main

# 2. Deploy via Vercel CLI (or use Vercel dashboard)
npm install -g vercel
vercel --prod

# 3. Add environment variables on Vercel
#    - MARKETAUX_API_KEY = YkC6V6cQ4Hrfm0O0nxCTYuUCNP4El5lvMNJnUhX1
#    - (optional) PROXY_SECRET = your-secret-key
```

## Test After Deploy

Visit in browser:
- `https://your-proxy.vercel.app/api/feed-proxy?url=https%3A%2F%2Fwww.hellenicshippingnews.com%2Ftag%2Ftop-stories%2Ffeed%2F`
- Should return JSON with `"success": true` and full XML.

## Allowed Domains

Only these hosts can be proxied (security):
- `www.hellenicshippingnews.com`
- `hellenicshippingnews.com`
- `www.world-grain.com`
- `world-grain.com`

To add more: edit `app/api/feed-proxy/route.ts` → `ALLOWED_HOSTS`.

## Security

Set `PROXY_SECRET` on Vercel to require an API key:
- AWS app passes header: `x-proxy-key: your-secret`
- Or query param: `?key=your-secret`
- Without secret, anyone can use your proxy (rate limits still apply).

## Cost

Vercel Hobby plan free tier:
- 100k function invocations/month
- Your app: ~16 calls × every 5 min × 24h × 30 days = ~138k/month
- Just barely over free tier — consider longer cache or upgrade

To reduce cost:
- Increase cache: `s-maxage=600` (10 min) instead of 300
- AWS app caches results too
