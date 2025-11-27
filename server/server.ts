// NOTE: This file is for reference to show the Backend implementation request.
// It will not run in the browser preview. The browser preview uses services/mockStream.ts

/*
import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors());

const COMPLEX_DATA = { ... }; // Same data as mockStream.ts

app.get('/stream-json', async (req, res) => {
  // Set headers for streaming
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Transfer-Encoding', 'chunked');

  const jsonString = JSON.stringify(COMPLEX_DATA, null, 2);
  const totalLength = jsonString.length;
  let cursor = 0;

  // Function to send chunks
  const sendChunk = () => {
    if (cursor >= totalLength) {
      res.end();
      return;
    }

    const chunkSize = 20; // Small chunk size
    const end = Math.min(cursor + chunkSize, totalLength);
    const chunk = jsonString.slice(cursor, end);

    res.write(chunk);
    cursor = end;

    // Schedule next chunk
    setTimeout(sendChunk, 100);
  };

  sendChunk();
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
*/