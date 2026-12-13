import instagramApi from "@jerrycoder/instagram-api";

const { instagram } = instagramApi;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const url = typeof req.query?.url === "string" ? req.query.url : undefined;

  if (!url) {
    return res.status(400).json({ success: false, error: "URL required" });
  }

  if (!url.includes("instagram.com")) {
    return res.status(400).json({ success: false, error: "Invalid Instagram URL" });
  }

  try {
    const data = await instagram(url);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

export const config = { maxDuration: 10 };
