import Link from 'next/link';
import type { PostMeta } from '@/lib/blog';

export const meta: PostMeta = {
  slug: 'json-to-python-classes',
  title: 'How to Convert JSON to Python Classes?',
  description: 'Convert JSON to Python classes with dataclasses, Pydantic models or TypedDict. Learn which to pick, how data checks work and how to fix odd key names.',
  date: '2026-11-23',
  readingMinutes: 6,
  tags: ['Python', 'Code Generation'],
  tools: ['json-to-python', 'json-schema-generator', 'json-formatter'],
};

export default function Post() {
  return (
    <>
      <p>
        Python reads JSON in one line. But what you get back is a lot of dictionaries and lists. Then you type{' '}
        <code>{`data["user"]["address"]["city"]`}</code> and hope every key is spelled right. If one is wrong, you only
        find out when the code runs.
      </p>
      <p>
        Classes fix this. A class gives your data named fields, so your editor can help you. Some class types can even
        check the data for you. This guide shows the three common choices and when to use each one.
      </p>

      <p>
        <strong>Quick answer:</strong> Read the JSON with <code>json.loads()</code>. Then load it into a dataclass, a
        Pydantic model or a TypedDict. Use Pydantic if you want the data checked and nested objects converted for you. Use
        TypedDict if you only want type hints.
      </p>

      <h2>What does json.loads give you?</h2>
      <p>
        <code>json.loads()</code> turns JSON text into plain Python values. (Use <code>json.load()</code>, without the
        “s”, to read from a file.) Each JSON type becomes a built-in Python type:
      </p>
      <ul>
        <li>An object becomes a <code>dict</code>.</li>
        <li>An array becomes a <code>list</code>.</li>
        <li>A string becomes a <code>str</code>.</li>
        <li>A whole number becomes an <code>int</code>, and a decimal becomes a <code>float</code>.</li>
        <li>
          <code>true</code> and <code>false</code> become <code>True</code> and <code>False</code>, and <code>null</code>{' '}
          becomes <code>None</code>.
        </li>
      </ul>
      <p>
        This works, but a <code>dict</code> has no fixed shape. Your editor can’t suggest keys, and a typo only shows up
        as a <code>KeyError</code> when the code runs.
      </p>
      <p>Here is the sample we will use:</p>
      <pre><code>{`{
  "id": 42,
  "name": "Ada Lovelace",
  "email": null,
  "address": { "city": "London", "country": "UK" }
}`}</code></pre>

      <h2>Option 1: How to use dataclasses</h2>
      <p>
        A <strong>dataclass</strong> is a normal Python class that writes its own <code>__init__</code> (setup method)
        for you. It is
        part of the standard library, so there is nothing to install.
      </p>
      <pre><code>{`import json
from dataclasses import dataclass

@dataclass
class Address:
    city: str
    country: str

@dataclass
class User:
    id: int
    name: str
    email: str | None
    address: Address

data = json.loads(text)
user = User(**{**data, "address": Address(**data["address"])})
print(user.address.city)`}</code></pre>
      <p>Two things to know:</p>
      <ul>
        <li>
          <strong>Nested objects are not converted for you.</strong> <code>{`User(**data)`}</code> would leave{' '}
          <code>address</code> as a plain dict. You have to build the inner class yourself, as above.
        </li>
        <li>
          <strong>Types are not checked.</strong> If <code>id</code> arrives as the text <code>{`"42"`}</code>, the
          dataclass just stores the text. The type hints are only for you and your editor.
        </li>
      </ul>
      <p>The <code>{`str | None`}</code> syntax needs Python 3.10 or newer. On older versions, use <code>Optional[str]</code>.</p>

      <h2>Option 2: How to use Pydantic models</h2>
      <p>
        <strong>Pydantic</strong> is a popular library that checks data against your class. It is used by FastAPI and
        many other projects. You install it with <code>pip install pydantic</code>.
      </p>
      <pre><code>{`from pydantic import BaseModel

class Address(BaseModel):
    city: str
    country: str

class User(BaseModel):
    id: int
    name: str
    email: str | None = None
    address: Address

user = User.model_validate_json(text)
print(user.address.city)`}</code></pre>
      <p>Pydantic does the work that dataclasses leave to you:</p>
      <ul>
        <li>It reads the JSON text and builds the nested <code>Address</code> for you.</li>
        <li>
          It checks every field. A required field may be missing, or a value may have the wrong type. Then you get a
          clear <code>ValidationError</code> that names the field.
        </li>
        <li>
          By default it converts close matches. The text <code>{`"42"`}</code> becomes the number <code>42</code>. You can
          turn on strict mode if you don’t want that.
        </li>
      </ul>
      <p>
        These examples use Pydantic version 2. If you already have a dict, use <code>User.model_validate(data)</code>{' '}
        instead.
      </p>

      <h2>Option 3: How to use TypedDict</h2>
      <p>
        A <strong>TypedDict</strong> describes the keys of a dict. It adds type hints only. At runtime your data is still
        a plain dict, and nothing is checked.
      </p>
      <pre><code>{`import json
from typing import TypedDict

class Address(TypedDict):
    city: str
    country: str

class User(TypedDict):
    id: int
    name: str
    email: str | None
    address: Address

user: User = json.loads(text)
print(user["address"]["city"])`}</code></pre>
      <p>
        A type checker, such as mypy or Pyright, now warns you about wrong keys. This is useful when you want to keep
        working with dicts. For example, you may want to pass them straight back to <code>json.dumps()</code>. For keys
        that may be missing, wrap the type in <code>NotRequired[…]</code> (Python 3.11 or newer).
      </p>

      <h2>Which one should you pick?</h2>
      <ul>
        <li>
          <strong>Pydantic</strong> when the data comes from outside your program: an API, a file, user input. You want it
          checked.
        </li>
        <li>
          <strong>Dataclasses</strong> when you trust the data and don’t want an extra library.
        </li>
        <li>
          <strong>TypedDict</strong> when you want type hints but need to keep plain dicts.
        </li>
      </ul>

      <h2>What about keys that aren’t valid Python names?</h2>
      <p>
        JSON keys can be any text. Python names can’t. A key like <code>{`"user-name"`}</code> has a dash, and{' '}
        <code>{`"class"`}</code> is a reserved word (a word Python keeps for itself). You can’t use either as a field
        name.
      </p>
      <p>
        In Pydantic, give the field a valid Python name and tell it the real JSON key with an <strong>alias</strong>:
      </p>
      <pre><code>{`from pydantic import BaseModel, Field

class User(BaseModel):
    user_name: str = Field(alias="user-name")
    class_: str = Field(alias="class")

user = User.model_validate_json('{"user-name": "ada", "class": "admin"}')
print(user.user_name)              # ada
print(user.model_dump(by_alias=True))  # original keys again`}</code></pre>
      <p>
        With TypedDict you can use the other way of writing it, which accepts any key:{' '}
        <code>{`User = TypedDict("User", {"user-name": str})`}</code>. With dataclasses, you have to rename the keys by
        hand before you create the object.
      </p>

      <h2>How to generate Python classes from JSON</h2>
      <p>
        Writing classes for a large API response takes a while. The{' '}
        <Link href="/json-to-python">JSON to Python generator</Link> does it for you:
      </p>
      <ol>
        <li>Paste a sample that is typical of your data.</li>
        <li>Set the name of the root class and pick dataclasses, Pydantic models or TypedDict.</li>
        <li>Copy the code or download it as a file.</li>
      </ol>
      <p>
        Nested classes, arrays and optional fields are worked out from the sample. Some keys aren’t valid Python names,
        like <code>user-name</code> or <code>class</code>. They become snake_case fields (lowercase words joined by
        underscores) with an alias. So the Pydantic model still accepts the original JSON.
      </p>
      <p>
        Nested classes are written before the classes that use them, so the file runs as it is.
      </p>
      <p>
        If your sample is one long line, run it through the <Link href="/json-formatter">JSON Formatter</Link> first. It is
        much easier to check the generated classes against JSON you can actually read.
      </p>
      <p>
        Remember that a generator only knows your sample. A field may be <code>null</code> in every item, or missing from
        all of them. In that case, check the result and fix the type yourself.
      </p>
      <p>
        Do other teams or other languages need the same rules? Make a JSON Schema from the same sample with the{' '}
        <Link href="/json-schema-generator">JSON Schema Generator</Link>. A schema is a file that describes what valid data
        looks like. It works with any programming language. See <Link href="/blog/what-is-json-schema">what JSON Schema is</Link>.
      </p>

      <h2>Common questions</h2>

      <h3>How do I convert JSON to a Python object?</h3>
      <p>
        Use <code>json.loads()</code> to get a dict, then pass it to a class. With Pydantic you can skip the first step:{' '}
        <code>User.model_validate_json(text)</code> reads the JSON text directly.
      </p>

      <h3>How do I turn a class back into JSON?</h3>
      <p>
        For a dataclass, use <code>json.dumps(dataclasses.asdict(user))</code>. For a Pydantic model, use{' '}
        <code>user.model_dump_json()</code>, and add <code>by_alias=True</code> to get the original key names back.
      </p>

      <h3>Is Pydantic better than dataclasses?</h3>
      <p>
        Not better, just different. Pydantic checks and converts data. You want that where data comes into your program.
        Dataclasses are lighter and built in, which is fine for data you already trust.
      </p>

      <h3>Why does json.loads fail on my data?</h3>
      <p>
        Often the text is a printed Python dict, with single quotes and <code>True</code> or <code>None</code>. That is not
        JSON. See <Link href="/blog/common-json-errors">the most common JSON errors</Link> for the fix.
      </p>
    </>
  );
}
