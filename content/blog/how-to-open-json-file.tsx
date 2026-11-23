import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'how-to-open-json-file',
  title: 'How to Open a JSON File on Windows, Mac or Phone?',
  description: 'How to open a JSON file on Windows, Mac or your phone: in a browser, Notepad, VS Code or Excel. Plus an easy way to read big JSON files.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Basics', 'Viewing'],
  tools: ['json-viewer', 'json-table-viewer', 'json-to-excel'],
};

export default function Post() {
  return (
    <>
      <p>
        Someone sent you a file that ends in <code>.json</code>. Or you downloaded your data from an app and got a
        folder full of them. When you double-click one, your computer asks which app to use. Or it shows a big block of
        text that is hard to read.
      </p>
      <p>This guide shows you simple ways to open a JSON file and actually read it, on any device.</p>

      <p>
        <strong>Quick answer:</strong> A JSON file is plain text, so you can open it with any text editor, such as
        Notepad on Windows or TextEdit on Mac. To read it easily, use a JSON viewer. It shows the data as a tree that you
        can open and close.
      </p>

      <h2>What is a JSON file?</h2>
      <p>
        JSON is a text format for storing data. A JSON file holds names and values, like{' '}
        <code>{`"city": "Paris"`}</code>, grouped with curly braces and square brackets. It is not a program. It is just
        text. If you are new to JSON, start with <Link href="/blog/what-is-json">What Is JSON?</Link>
      </p>

      <h2>How to open a JSON file online (any device)</h2>
      <p>
        The easiest way to read JSON is with a JSON viewer. It turns the text into a tree, so you can see the structure
        quickly.
      </p>
      <ol>
        <li>
          Open the <Link href="/json-viewer">JSON Viewer</Link>.
        </li>
        <li>Upload the file, drag it onto the viewer, or paste the text.</li>
        <li>Switch to the Tree tab. Click any object or array to open or close it.</li>
      </ol>
      <p>
        Each part of the tree shows how many keys or items it holds. Text, numbers, true/false values and null each get
        their own colour. This works on Windows, Mac, Linux and phones, because it all runs in your web browser.
      </p>

      <h3>If the file is a list of records</h3>
      <p>
        Many JSON files hold a list of similar items, such as orders or contacts. These are easier to read as a table.
        Paste the file into the <Link href="/json-table-viewer">JSON Table Viewer</Link> to see one row per item and one
        column per field. You can sort by any column, and type in the filter box to show only matching rows.
      </p>

      <h2>How to open a JSON file in your web browser</h2>
      <p>
        You can drag a JSON file from your desktop into a browser window. Firefox has a built-in JSON viewer. It shows
        the data as a tree, and it has a tab for the raw text. Other browsers may only show the raw text. That is fine for small
        files, but hard to read for long ones.
      </p>

      <h2>How to open a JSON file on Windows</h2>
      <ol>
        <li>Right-click the file.</li>
        <li>
          Choose <strong>Open with</strong>, then pick <strong>Notepad</strong>.
        </li>
      </ol>
      <p>
        If Notepad is not in the list, click <strong>Choose another app</strong> and find it there. Do you want all JSON
        files to open with the same app? Then choose the option to always use that app.
      </p>

      <h2>How to open a JSON file on Mac</h2>
      <ol>
        <li>Control-click (or right-click) the file.</li>
        <li>
          Choose <strong>Open With</strong>, then <strong>TextEdit</strong>.
        </li>
      </ol>
      <p>
        To change the default app, select the file and choose <strong>File → Get Info</strong>. Pick an app under “Open
        with”, then click <strong>Change All</strong>.
      </p>

      <h2>How to open a JSON file in VS Code</h2>
      <p>
        If you plan to edit JSON, a code editor is better than Notepad. Visual Studio Code (VS Code) is a free code editor
        for Windows, Mac and Linux. It understands JSON without any add-ons:
      </p>
      <ul>
        <li>It colours keys and values so they are easy to tell apart.</li>
        <li>It underlines errors, such as a missing comma.</li>
        <li>You can fold (hide) sections you don’t need to see.</li>
        <li>
          It can tidy the layout with <strong>Format Document</strong>. The shortcut is Shift + Alt + F on Windows,
          Shift + Option + F on Mac, or Ctrl + Shift + I on Linux.
        </li>
      </ul>
      <p>
        Don’t open JSON in Word or other word processors. When you edit, they can change straight quotes into curly
        “smart” quotes. That breaks the JSON. See <Link href="/blog/common-json-errors">common JSON errors</Link> for more
        mistakes like this.
      </p>

      <h2>How to open a JSON file in Excel</h2>
      <p>Excel does not open JSON with a simple double-click. There are two ways to get JSON data into a spreadsheet.</p>

      <h3>Option 1: Convert it to an Excel file</h3>
      <ol>
        <li>
          Open the <Link href="/json-to-excel">JSON to Excel converter</Link>.
        </li>
        <li>Paste the JSON or upload the file, then check the preview.</li>
        <li>Click “Download .xlsx” and open the file in Excel, Google Sheets or Numbers.</li>
      </ol>
      <p>
        Each object becomes a row, and each key becomes a column. Nested data (data inside other data), like{' '}
        <code>address.city</code>, can get its own column. Long ID numbers are saved as text, so Excel does not round them.
      </p>

      <h3>Option 2: Use Excel’s own import</h3>
      <p>
        Recent versions of Excel for Windows can import JSON with a feature called Power Query. Go to{' '}
        <strong>Data → Get Data → From File → From JSON</strong> and pick the file. Then use the editor that opens to turn
        the records into a table. Menu names can differ a little between Excel versions.
      </p>
      <p>
        Both options work best when the JSON is a list of similar records. To learn what can go wrong with nested data,
        read <Link href="/blog/json-to-csv-without-losing-data">how to convert JSON to CSV without losing data</Link>.
      </p>

      <h2>How to open a JSON file on iPhone or Android</h2>
      <p>Phones don’t usually come with an app for JSON. The simplest way is to use your phone’s web browser:</p>
      <ol>
        <li>Save the JSON file to your phone, for example in the Files app or your Downloads folder.</li>
        <li>Open the JSON Viewer in your browser.</li>
        <li>Upload the file and switch to the Tree tab.</li>
      </ol>
      <p>If the JSON came in a message or email, you can also copy the text and paste it into the viewer.</p>

      <h2>What if the JSON file is very large?</h2>
      <p>
        Text editors can slow down or freeze on very big files. The JSON Viewer only draws the parts you open. It also
        loads big arrays in small parts. So large files stay easy to use. For more help, see our tips for{' '}
        <Link href="/blog/large-json-files">working with large JSON files</Link>.
      </p>

      <h2>Common questions</h2>

      <h3>What program opens a JSON file?</h3>
      <p>
        Any text editor can open a JSON file, including Notepad, TextEdit and VS Code. A JSON viewer is better for
        reading it, because it shows the structure clearly.
      </p>

      <h3>Why does my JSON file show up as one long line?</h3>
      <p>
        JSON is often saved without spaces or line breaks to keep it small. This is called <em>minified</em> JSON. A JSON
        formatter adds the line breaks back. Our guide on <Link href="/blog/how-to-format-json">how to format JSON</Link>{' '}
        shows you how.
      </p>

      <h3>Can I convert a JSON file to Excel?</h3>
      <p>
        Yes, if the file holds a list of records. A JSON to Excel converter turns it into an .xlsx file. Each record gets
        its own row.
      </p>

      <h3>Is it safe to open a JSON file?</h3>
      <p>
        A JSON file is just text. Opening it in a text editor or a viewer does not run anything. Still, only trust the
        data inside if you trust where the file came from.
      </p>
    </>
  );
}
