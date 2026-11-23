import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-vs-xml',
  title: 'What Is the Difference Between JSON and XML?',
  description: 'JSON vs XML in simple English. See both side by side, compare size, attributes and comments, and learn when to still use XML instead of JSON.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'XML'],
  tools: ['json-to-xml', 'xml-to-json', 'json-formatter'],
};

export default function Post() {
  return (
    <>
      <p>
        JSON and XML are two ways to write data as plain text. Both let one program send data to another. Both can be
        read by people, too. But they look very different, and each one is better at different jobs.
      </p>
      <p>
        This guide puts them side by side. You will see how they differ in syntax, size and features. You will also see
        where each one is still used today.
      </p>

      <p>
        <strong>Quick answer:</strong> JSON is a light format made of objects, lists and simple values. It is the usual
        choice for web APIs. XML wraps data in opening and closing tags, like HTML. It also has attributes, comments and
        namespaces. XML is still used for RSS feeds, SOAP services and office documents.
      </p>

      <h2>What are JSON and XML?</h2>
      <p>
        <strong>JSON</strong> stands for JavaScript Object Notation. It stores data as key-value pairs. A key is a name,
        and the value is the data that goes with it. Pairs are grouped inside curly braces. If you are new to it, start
        with <Link href="/blog/what-is-json">What is JSON?</Link>
      </p>
      <p>
        <strong>XML</strong> stands for Extensible Markup Language. It wraps each piece of data in tags. A tag is a name
        inside angle brackets, such as <code>{`<title>`}</code>. “Extensible” means you can invent your own tag names.
      </p>

      <h2>JSON vs XML syntax, side by side</h2>
      <p>Here is the same book written both ways. First in JSON:</p>
      <pre><code>{`{
  "book": {
    "id": 42,
    "title": "Emma",
    "author": "Jane Austen",
    "tags": ["novel", "classic"],
    "inPrint": true
  }
}`}</code></pre>
      <p>And now in XML:</p>
      <pre><code>{`<?xml version="1.0" encoding="UTF-8"?>
<book id="42">
  <title>Emma</title>
  <author>Jane Austen</author>
  <tags>
    <tag>novel</tag>
    <tag>classic</tag>
  </tags>
  <inPrint>true</inPrint>
</book>`}</code></pre>
      <p>A few things stand out:</p>
      <ul>
        <li>
          In XML, every value sits between an opening tag and a closing tag. JSON just writes the key once, then the
          value.
        </li>
        <li>
          The XML version puts <code>id</code> in an <em>attribute</em>, which is extra information inside the opening
          tag. JSON has no attributes. Everything is a normal key.
        </li>
        <li>
          JSON has a real list type, called an <em>array</em>, written with square brackets. XML has no arrays. You
          repeat the same tag instead.
        </li>
        <li>
          JSON knows basic types. <code>42</code> is a number and <code>true</code> is a boolean (a true or false value).
          In XML, everything is text unless a separate schema (a file that describes the data) says otherwise. You can read more in{' '}
          <Link href="/blog/json-data-types">JSON data types</Link>.
        </li>
      </ul>

      <h2>Which is smaller, JSON or XML?</h2>
      <p>
        JSON is usually smaller. XML repeats every tag name in the closing tag. In large files, this makes a big
        difference. Smaller files take less time to send over a network.
      </p>
      <p>
        The difference gets smaller when the data is compressed (packed into fewer bytes), for example with gzip. Most web
        servers compress what they send. So in real use, the size difference is often smaller than it first looks.
      </p>

      <h2>Which is easier to read?</h2>
      <p>
        For simple records, most people find JSON easier. There are fewer symbols, and the structure is easy to see. If
        your JSON arrives as one long line, paste it into the <Link href="/json-formatter">JSON Formatter</Link> to add
        line breaks and indentation.
      </p>
      <p>
        XML is better at <em>documents</em> that mix text and markup. This is called mixed content. For example:
      </p>
      <pre><code>{`<p>Please read <b>all</b> of the terms.</p>`}</code></pre>
      <p>
        JSON has no natural way to write text with markup inside it. That is one reason why document formats are built
        on XML.
      </p>

      <h2>Attributes, comments and other XML features</h2>
      <h3>Attributes</h3>
      <p>
        XML lets you choose between a child element (a tag inside another tag) and an attribute. For example, <code>{`<book id="42">`}</code> or{' '}
        <code>{`<book><id>42</id></book>`}</code>. JSON only has keys, so there is one way to write it.
      </p>
      <h3>Comments</h3>
      <p>
        XML supports comments, written like <code>{`<!-- note -->`}</code>. Standard JSON has no comments at all. See{' '}
        <Link href="/blog/json-comments">JSON comments</Link> for the workarounds.
      </p>
      <h3>Namespaces</h3>
      <p>
        A namespace is a short prefix added to tag names. You need it when one file uses two sets of tag names. It stops
        the same name from meaning two things. JSON has nothing like this.
      </p>
      <h3>Schemas and queries</h3>
      <p>
        Both formats have tools to describe and search data. XML has XML Schema (XSD) and XPath. JSON has JSON Schema
        and JSONPath.
      </p>

      <h2>When is XML still used?</h2>
      <p>XML is older than JSON, and many formats are built on it. You will still meet XML in:</p>
      <ul>
        <li><strong>RSS and Atom feeds</strong> for blogs and podcasts.</li>
        <li><strong>SOAP web services</strong>, common in banking, government and older business systems.</li>
        <li>
          <strong>Office files.</strong> <code>.docx</code>, <code>.xlsx</code> and <code>.pptx</code> files are ZIP
          archives full of XML files.
        </li>
        <li><strong>SVG images</strong>, which are written in XML.</li>
        <li><strong>Sitemaps</strong> (<code>sitemap.xml</code>) that tell search engines about your pages.</li>
        <li>
          <strong>Some config files</strong>, such as Maven’s <code>pom.xml</code> and Android layout files.
        </li>
      </ul>

      <h2>When should you use JSON?</h2>
      <p>For most new projects, JSON is the simpler choice. Use it when:</p>
      <ul>
        <li>You are building or calling a web API.</li>
        <li>
          Your data goes to JavaScript in a browser. <code>JSON.parse</code> is built in, so there is nothing extra to
          install.
        </li>
        <li>Your data is records and lists, not documents with mixed text.</li>
        <li>You want a small, simple format that every language can read.</li>
      </ul>
      <p>
        Use XML when a standard or a partner system needs it. Also use it when you work with documents and need
        attributes, namespaces or mixed content.
      </p>

      <h2>How to convert between JSON and XML</h2>
      <p>
        There is no single official way to convert between the two, because XML has attributes and JSON has arrays. So a
        converter has to follow its own rules.
      </p>
      <p>
        The <Link href="/json-to-xml">JSON to XML converter</Link> turns keys into elements and arrays into repeated
        elements. Keys that start with <code>@</code> become attributes, and a <code>#text</code> key sets the element’s
        text:
      </p>
      <pre><code>{`{ "price": { "@currency": "EUR", "#text": 9.5 } }

<price currency="EUR">9.5</price>`}</code></pre>
      <p>
        The <Link href="/xml-to-json">XML to JSON converter</Link> follows the same rules in reverse, so you can convert
        back and forth. Elements that appear more than once become arrays.
      </p>
      <p>
        Watch out for one problem. If a tag appears only once, it may become a single value instead of an array. Your code
        then breaks when it expects a list. Turn on “Always use arrays” in the converter to get the same shape every time.
      </p>

      <h2>Common questions</h2>
      <h3>Is JSON replacing XML?</h3>
      <p>
        For new web APIs, JSON is the most common choice. But XML is not going away. RSS, SVG, sitemaps and office files
        are all built on it.
      </p>
      <h3>Is JSON faster than XML?</h3>
      <p>
        JSON is often smaller and quicker to read, but it depends on the data and the program that reads it. For most apps, the
        difference is too small to notice.
      </p>
      <h3>Can JSON have attributes like XML?</h3>
      <p>
        No. In JSON you use a normal key instead. Converters often mark attributes with a prefix, such as{' '}
        <code>@id</code>, so they can turn them back into attributes later.
      </p>
      <h3>Does XML have data types?</h3>
      <p>
        Not on its own. Every value in XML is text. An XML Schema can set types, such as numbers and dates, for a
        program to check.
      </p>
    </>
  );
}
