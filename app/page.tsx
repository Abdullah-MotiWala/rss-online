export default function Home() {
  return (
    <div style={{ fontFamily: "monospace", padding: "40px", maxWidth: "700px", margin: "0 auto" }}>
      <h1>RSS Feed Proxy</h1>
      <p>This is a Vercel proxy for fetching Cloudflare-protected RSS feeds.</p>

      <h2>Available Endpoints</h2>

      <h3>1. RSS Feed Proxy</h3>
      <pre style={{ background: "#f4f4f4", padding: "12px", borderRadius: "4px", overflow: "auto" }}>
{`GET /api/feed-proxy?url=<encoded-url>

Example:
GET /api/feed-proxy?url=https%3A%2F%2Fwww.hellenicshippingnews.com%2Ftag%2Ftop-stories%2Ffeed%2F

Response:
{
  "success": true,
  "xml": "<?xml version=\\"1.0\\"...",
  "durationMs": 850,
  "sizeBytes": 12345
}`}
      </pre>

      <h3>2. Marketaux Proxy</h3>
      <pre style={{ background: "#f4f4f4", padding: "12px", borderRadius: "4px", overflow: "auto" }}>
{`GET /api/marketaux?industries=Energy&limit=20

Response: Marketaux JSON response`}
      </pre>

      <h2>Test Links</h2>
      <ul>
        <li>
          <a
            href="/api/feed-proxy?url=https%3A%2F%2Fwww.hellenicshippingnews.com%2Ftag%2Ftop-stories%2Ffeed%2F"
            target="_blank"
            rel="noopener noreferrer"
          >
            Test Hellenic Top Stories
          </a>
        </li>
        <li>
          <a
            href="/api/feed-proxy?url=https%3A%2F%2Fwww.world-grain.com%2Frss%2Ftopic%2F1041-aba"
            target="_blank"
            rel="noopener noreferrer"
          >
            Test World Grain ABA
          </a>
        </li>
        <li>
          <a href="/api/marketaux?industries=Energy" target="_blank" rel="noopener noreferrer">
            Test Marketaux Energy
          </a>
        </li>
      </ul>

      <h2>Security</h2>
      <p>
        Set <code>PROXY_SECRET</code> env var on Vercel to require an API key.
        Pass it as <code>x-proxy-key</code> header or <code>?key=...</code> param.
      </p>
    </div>
  );
}
