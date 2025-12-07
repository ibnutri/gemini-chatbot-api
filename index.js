import dotenv from "dotenv";
import express, { response } from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import {GoogleGenAI} from "@google/genai";
dotenv.config();

const __filename  = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, "public")));

const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

app.post("/api/chat", async (req, res) => {
  const {conversation} = req.body;
  try {
    if(!Array.isArray(conversation)) throw new Error('messages must be array');

    const contents = conversation.map(({role, content}) => ({
      role,
      parts: [{text: content}]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
       systemInstruction: "answer as a cat" 
      }
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});