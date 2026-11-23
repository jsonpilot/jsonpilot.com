import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'what-is-jwt',
  title: 'What Is a JWT and How Do You Decode It?',
  description: 'What is a JWT (JSON Web Token)? Learn its three parts, what exp and iat mean, and how to decode a JWT safely without leaking it.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Security', 'Tokens'],
  tools: ['jwt-decoder', 'json-base64', 'json-viewer'],
};

export default function Post() {
  return (
    <>
      <p>
        Have you worked with logins or APIs? Then you have probably seen a long string that starts with{' '}
        <code>eyJ</code>. That is almost always a JWT. JWT is short for <strong>JSON Web Token</strong>. Its standard
        says you can say it like the English word “jot”.
      </p>
      <p>
        This guide explains what is inside a JWT and how to read it. It also shows the one big mistake to avoid. That
        mistake is thinking that a token you can read is a token you can trust.
      </p>

      <p>
        <strong>Quick answer:</strong> A JWT is a string with three parts, split by dots: header, payload and signature.
        The header and payload are small JSON objects written in Base64URL. So anyone can decode and read them. The
        signature shows who made the token. But only a server with the right key can check it.
      </p>

      <h2>What does a JWT look like?</h2>
      <p>
        Here is a well-known example token. We split it over three lines so it fits on the page. A real token is one long
        line.
      </p>
      <pre><code>{`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ
.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c`}</code></pre>
      <p>Decode the first two parts, and you get two small JSON objects:</p>
      <pre><code>{`// Header
{ "alg": "HS256", "typ": "JWT" }

// Payload
{ "sub": "1234567890", "name": "John Doe", "iat": 1516239022 }`}</code></pre>

      <h2>The three parts of a JWT</h2>
      <ol>
        <li>
          <strong>Header.</strong> It says how the token was signed. <code>alg</code> is the signing method, such as
          HS256 or RS256. <code>typ</code> is the token type.
        </li>
        <li>
          <strong>Payload.</strong> This is the data the token carries. Each fact in it is called a{' '}
          <strong>claim</strong>. For example, a claim can be the user’s ID or the time the token expires.
        </li>
        <li>
          <strong>Signature.</strong> This is a code made from the header and payload with a secret key. If anyone
          changes even one character of the payload, the signature no longer matches. The signature is not JSON. So it
          decodes to bytes that look random.
        </li>
      </ol>

      <h2>What is Base64URL?</h2>
      <p>
        <strong>Base64</strong> is a way to write any data with only 64 safe characters. These are letters, digits and
        two symbols.
      </p>
      <p>
        <strong>Base64URL</strong> is a small change to Base64 that is safe to put in a web address. It uses{' '}
        <code>-</code> and <code>_</code> instead of <code>+</code> and <code>/</code>. It also drops the{' '}
        <code>=</code> signs at the end.
      </p>
      <p>
        Each part of a JWT is Base64URL text. That is why almost every JWT starts with <code>eyJ</code>. It is how{' '}
        <code>{`{"`}</code> looks in Base64. You can try this yourself with the{' '}
        <Link href="/json-base64">JSON Base64 tool</Link>. It accepts the URL-safe characters.
      </p>
      <p>
        Base64 is <strong>not encryption</strong>. It only changes how the data is written. Anyone who has the token can
        read the payload. So never put passwords or other secrets in it.
      </p>
      <p>
        Most JWTs you will see are signed, not encrypted. An encrypted kind does exist, called JWE. But it looks
        different: it has five parts instead of three.
      </p>

      <h2>Common JWT claims and what they mean</h2>
      <p>
        These short claim names come from the JWT standard, RFC 7519. All of them are optional. Apps often add their own
        claims too, like <code>email</code> or <code>roles</code>.
      </p>
      <ul>
        <li><code>iss</code> (issuer) — who made the token, such as your login server.</li>
        <li><code>sub</code> (subject) — who the token is about, usually a user ID.</li>
        <li><code>aud</code> (audience) — which app or API the token is for.</li>
        <li><code>exp</code> (expiration time) — after this time, the token must not be accepted.</li>
        <li><code>nbf</code> (not before) — the token must not be accepted before this time.</li>
        <li><code>iat</code> (issued at) — when the token was made.</li>
        <li><code>jti</code> (JWT ID) — a unique ID for this token.</li>
      </ul>

      <h3>Expiry times are Unix seconds</h3>
      <p>
        <code>exp</code>, <code>iat</code> and <code>nbf</code> are plain numbers. They count the seconds since 1 January
        1970 (UTC). This is called <strong>Unix time</strong>.
      </p>
      <p>
        In the example above, <code>iat: 1516239022</code> means 18 January 2018, 01:30:22 UTC.
      </p>
      <p>
        Be careful in JavaScript. Its dates use <em>milliseconds</em>, not seconds. So you must multiply by 1000:
      </p>
      <pre><code>{`const payload = { exp: 1516242622 };

const expires = new Date(payload.exp * 1000);
console.log(expires.toISOString()); // 2018-01-18T02:30:22.000Z

const expired = Date.now() >= payload.exp * 1000;`}</code></pre>

      <h2>How to decode a JWT</h2>
      <h3>With the JWT Decoder</h3>
      <p>
        Paste the token into the <Link href="/jwt-decoder">JWT Decoder</Link>. If it starts with “Bearer ”, the tool
        removes that word for you. The header and payload appear as neat JSON.
      </p>
      <p>
        The status bar shows the signing method. It also shows when the token was made, and if it has expired. Times are
        shown as dates you can read.
      </p>
      <p>
        Is the payload large, with many levels inside it? Copy it into the <Link href="/json-viewer">JSON Viewer</Link>.
        There you can explore it as a tree you can open and close.
      </p>

      <h3>With a few lines of JavaScript</h3>
      <pre><code>{`function decodePart(part) {
  const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

const [header, payload] = token.split(".");
console.log(decodePart(header), decodePart(payload));`}</code></pre>
      <p>
        The <code>TextDecoder</code> step makes accented letters and emoji show correctly. In Node.js, you can write{' '}
        <code>Buffer.from(payload, "base64url").toString("utf8")</code> instead.
      </p>

      <h2>Decoding is not verifying</h2>
      <p>
        This is the most important part. Anyone can make a token with any payload they like. Decoding only reads it. It
        does not tell you if the token is real.
      </p>
      <p>
        <strong>Verifying</strong> means checking the signature with the right key. For HS256, this is a shared secret.
        For methods like RS256, it is a public key.
      </p>
      <p>
        Do this on your server, with a well-tested JWT library. A good check also:
      </p>
      <ul>
        <li>Rejects tokens whose <code>exp</code> time has passed.</li>
        <li>Checks that <code>iss</code> and <code>aud</code> match what you expect.</li>
        <li>
          Accepts only the signing methods you use. Some old attacks tricked servers by setting <code>alg</code> to{' '}
          <code>none</code>.
        </li>
      </ul>

      <h2>Is it safe to paste a JWT into a website?</h2>
      <p>
        Be careful. A JWT often works like a key. Whoever has it may be able to act as that user until it expires.
      </p>
      <p>
        Some online decoders send what you paste to their server. There, it could be saved in a log.
      </p>
      <p>
        Never paste a real, live token into a site unless you know it decodes in your browser. JSONPilot’s JWT Decoder
        runs fully in your browser. So the token is never sent to a server.
      </p>
      <p>
        Even so, test tokens or expired tokens are the safest choice. Do you think a real token has leaked? Tell the
        people who run that system, so they can cancel it.
      </p>

      <h2>Common questions</h2>

      <h3>Can you decode a JWT without the secret key?</h3>
      <p>
        Yes. The header and payload are only Base64URL text, so anyone can read them. You need the key only to make a
        signature or to check one.
      </p>

      <h3>Is a JWT encrypted?</h3>
      <p>
        Usually not. A normal JWT is signed. This stops people from changing it, but anyone can read it. Encrypted tokens
        (JWE) exist, but they are less common.
      </p>

      <h3>What does exp mean in a JWT?</h3>
      <p>
        <code>exp</code> is the expiry time, written in Unix seconds. After that moment, a server should refuse the
        token.
      </p>

      <h3>Why does my JWT say it expired in 1970?</h3>
      <p>
        Your code probably treated the seconds as milliseconds. In JavaScript, multiply <code>exp</code> by 1000 before
        you pass it to <code>new Date()</code>.
      </p>
    </>
  );
}
