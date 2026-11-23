import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'fix-llm-json',
  title: 'How to Fix Broken JSON from ChatGPT and Other AI Tools?',
  description: 'Why AI tools like ChatGPT give broken JSON, and how to fix it: stop it early, check every reply, and repair what is left.',
  date: '2026-11-23',
  readingMinutes: 5,
  tags: ['AI', 'LLM', 'Debugging'],
  tools: ['json-repair', 'json-schema-validator', 'json-token-counter'],
};

export default function Post() {
  return (
    <>
      <p>
        You asked an AI tool for JSON. What you got back <em>almost</em> works, but your code can’t read it. This
        happens a lot when you build apps with LLMs. An LLM (large language model) is an AI that writes text, like
        ChatGPT.
      </p>
      <p>
        The good news: there are only a few causes. You can fix them in three steps. Stop what you can. Check every
        reply. Then repair the rest.
      </p>

      <p>
        <strong>Quick answer:</strong> Use your AI provider’s JSON mode or structured output if it has one. Then check
        each reply against a JSON Schema. If a reply is still broken, run it through a JSON repair tool. After that,
        check it again.
      </p>

      <h2>What usually goes wrong?</h2>
      <ul>
        <li>
          <strong>Extra text around the JSON.</strong> The reply starts with “Sure! Here’s the data you asked for:”.
          Then comes the object. Sometimes there is a short note at the end, too.
        </li>
        <li>
          <strong>Markdown code fences.</strong> The JSON comes wrapped in <code>```json … ```</code>. The model does
          this because it is used to writing answers for a chat window.
        </li>
        <li>
          <strong>JavaScript or Python habits.</strong> You may see single quotes, keys without quotes, an extra comma
          at the end of a list, or comments. You may also see <code>True</code>, <code>False</code> and{' '}
          <code>None</code> instead of <code>true</code>, <code>false</code> and <code>null</code>.
        </li>
        <li>
          <strong>Cut-off output.</strong> The reply hit the model’s output limit. So the JSON just stops. A string is
          not closed, and a few brackets are missing.
        </li>
        <li>
          <strong>Valid JSON, wrong shape.</strong> Your code can read it. But a field is missing, has a different
          name, or has the wrong type.
        </li>
      </ul>

      <h2>Step 1: Stop the problem early</h2>
      <h3>Use the provider’s structured output feature</h3>
      <p>
        Most LLM APIs now have a feature for this. It may be called structured output, JSON mode or tool calling. It
        forces the model to give valid JSON. Often it can also follow a JSON Schema that you send.
      </p>
      <p>
        This removes most syntax problems before they start. So use it whenever you can.
      </p>
      <h3>Be clear in the prompt</h3>
      <p>
        Maybe you can’t use structured output. Then say exactly what you want. For example: “Respond with only a JSON
        object, no explanation and no code fences.”
      </p>
      <p>
        After that, add an example of the exact shape you want. Examples work better than descriptions.
      </p>
      <h3>Leave room for the whole answer</h3>
      <p>
        Cut-off output happens when the model runs out of tokens. A token is a small piece of text, often part of a
        word. Guess how big the answer will be. Then set the maximum output tokens well above that number.
      </p>
      <p>
        For long lists, ask for fewer items in each request. Then ask for the next part in a new request. The{' '}
        <Link href="/json-token-counter">JSON Token Counter</Link> shows how many tokens a sample reply uses. It also
        shows how much you save by asking for minified JSON (JSON with no extra spaces).
      </p>

      <h2>Step 2: Check every reply</h2>
      <p>
        Never send model output straight into your app. First, parse it. To parse means to read the text and turn it
        into data.
      </p>
      <p>
        Then check its structure against a JSON Schema. A schema lists the fields you need, their types and the values
        that are allowed.
      </p>
      <p>
        If the check fails, treat it like any other bad input. Try again, use a backup plan, or report the error.
      </p>
      <p>
        You can build and test your schema in the <Link href="/json-schema-validator">JSON Schema Validator</Link>.
        Or make a first draft from a good example with the{' '}
        <Link href="/json-schema-generator">Schema Generator</Link>.
      </p>

      <h2>Step 3: Repair what is still broken</h2>
      <p>
        A simple first step is to cut out the JSON before you parse it. If there is a code fence, take the part inside
        it. If not, start from the first <code>{'{'}</code> or <code>[</code>:
      </p>
      <pre><code>{`function extractJson(reply) {
  const fenced = reply.match(/\`\`\`(?:json)?\\s*([\\s\\S]*?)\`\`\`/);
  const text = fenced ? fenced[1] : reply;
  const start = text.search(/[[{]/);
  return start === -1 ? text : text.slice(start);
}`}</code></pre>
      <p>
        This deals with chatty replies and code fences. But some problems need a real repair step. These include
        quotes, commas, Python words and cut-off output.
      </p>
      <p>
        For these, you need a parser that accepts small mistakes. It should fix each problem and tell you what it
        changed.
      </p>
      <p>
        Paste a broken reply into <Link href="/json-repair">JSON Repair</Link> to see how this works. Here is what it
        does:
      </p>
      <ul>
        <li>It removes the extra text and code fences.</li>
        <li>It puts quotes around keys.</li>
        <li>It changes single quotes to double quotes.</li>
        <li>It changes Python words to JSON words.</li>
        <li>It removes extra commas at the end of lists and objects.</li>
        <li>It closes cut-off output.</li>
        <li>It lists every fix it made.</li>
      </ul>
      <p>
        Repair is a safety net. It does not replace checking. A repaired, cut-off reply is valid JSON, but some data is
        still missing. So always check the result against your schema before you use it.
      </p>

      <h2>A good order to follow</h2>
      <ol>
        <li>Ask for structured output. If you can’t, use a strict prompt with an example.</li>
        <li>Try <code>JSON.parse</code> on the raw reply.</li>
        <li>If that fails, cut out the JSON and repair it. Write down what was repaired in your logs.</li>
        <li>Check the result against your JSON Schema.</li>
        <li>
          If the check fails, try once more. Put the error messages in the new prompt. If it still fails, stop and
          show a clear error.
        </li>
      </ol>

      <h2>Common questions</h2>
      <h3>Why does ChatGPT add text around my JSON?</h3>
      <p>
        The model is trained to chat with people. So it often adds a friendly line before or after the data. Ask for
        “only a JSON object”, or use structured output, to stop this.
      </p>
      <h3>Why does the JSON from my AI tool stop in the middle?</h3>
      <p>
        The reply hit the output token limit. Set a higher limit, or ask for fewer items in each request.
      </p>
      <h3>Is repaired JSON safe to use?</h3>
      <p>
        Not on its own. Repair fixes the syntax, but data may still be missing or wrong. Always check the result
        against a JSON Schema first.
      </p>
      <h3>What is the best way to get valid JSON from an LLM?</h3>
      <p>
        Use the provider’s structured output or JSON mode, if it has one. It stops most syntax problems before they
        start.
      </p>
    </>
  );
}
