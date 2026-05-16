import express from "express";
import path from "path";
import axios from "axios";
import * as cheerio from "cheerio";
import { createServer as createViteServer } from "vite";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Liveticker Proxy & Parser
  app.get("/api/ticker", async (req, res) => {
    try {
      const fetchWithHeaders = async (url: string) => {
        return axios.get(url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "de-DE,de;q=0.9,en-US;q=0.8,en;q=0.7",
            "Cache-Control": "no-cache",
            "Referer": "https://www.24h-rennen.de/",
          },
          timeout: 10000
        });
      };

      let response;
      try {
        response = await fetchWithHeaders("https://www.24h-rennen.de/liveticker.php");
      } catch (err: any) {
        console.warn("Direct ticker fetch failed, trying proxy...", err.message);
        response = await axios.get("https://corsproxy.io/?https://www.24h-rennen.de/liveticker.php", {
          headers: { "User-Agent": "Mozilla/5.0" },
          timeout: 10000
        });
      }

      const $ = cheerio.load(response.data);
      const messages: any[] = [];

      $(".liveticker-item, .ticker-item, .item, .entry, article").each((i, el) => {
        const time = $(el).find(".liveticker-time, .time, .ticker-time").text().trim();
        const content = $(el).find(".liveticker-content, .text, .content, .ticker-content").text().trim() || 
                        $(el).find("p").first().text().trim();
        const id = $(el).attr("id") || `ticker-${i}-${time}`;

        if (content && content.length > 5) {
          messages.push({ id, time, content });
        }
      });

      if (messages.length === 0) {
        $("div").each((i, el) => {
          const className = $(el).attr("class") || "";
          if (className.includes("ticker") || className.includes("entry")) {
            const text = $(el).text().trim();
            if (text.length > 30) {
              messages.push({
                id: `fb-${i}`,
                time: "Live",
                content: text
              });
            }
          }
        });
      }

      res.json(messages.slice(0, 50));
    } catch (error: any) {
      console.error("Ticker fetch error:", error.message);
      res.status(500).json({ error: "Failed to fetch ticker" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
