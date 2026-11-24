"use client"
import { useState } from "react";


export default function Home() {

  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");

  const [documentName, setDocumentName] = useState("")
  const [documentContent, setDocumentContent] = useState("")



  async function handleUserInfo() {

    const response = await fetch("/api/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email, username
      })
    });
    const data = await response.json();
    console.log(data)

    setUsername("")
    setEmail("")
  }

  async function handleDocumentInfo() {
    const response = await fetch("/api/documents", {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: JSON.stringify({
        documentContent, documentName
      })
    });
    const data = await response.json();
    console.log(data)
  }

  async function handleSumbit() {
    if (!message.trim()) return;

    setLoading(true);
    setAnswer("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-TYpe": "application/json",
        },
        body: JSON.stringify({
          message,
        }),
      });

      const data = await response.json();
      setAnswer(data.answer);

    } catch (error) {
      console.error(error);
      setAnswer("Something went wrong");
    } finally {
      setLoading(false)
    }
  }


  return (
    <main>
      <h1>AI Document thingy</h1>

      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask something..." />

      <button
        onClick={handleSumbit}
        disabled={loading}
      >
        {loading ? "Thinking..." : "Ask"}
      </button>

      {answer && (
        <div>
          <h2>AI:</h2>
          <p>{answer}</p>
        </div>
      )}
      <div>





        <input

          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="email"
        />

        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="username"
        />
        <button
          onClick={handleUserInfo}
        // disabled={loading}
        >
          Submit
        </button>

      </div>

      <div>
        <input
          type="text"
          value={documentName}
          onChange={(e) => setDocumentName(e.target.value)}
          placeholder="docuemtnname"
        />

        <input
          type="text"
          value={documentContent}
          onChange={(e) => setDocumentContent(e.target.value)}
          placeholder="documentcontent"
        />

        <button
          onClick={handleDocumentInfo}
        >
          Submit
        </button>


      </div>

    </main>
  );
}
