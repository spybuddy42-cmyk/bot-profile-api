export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Send a POST request" });
  }

  try {
    const { token, guild_id, nick, bio, avatar_url, banner_url } = req.body;

    if (!token || !guild_id) {
      return res.status(400).json({ error: "Missing token or guild_id" });
    }

    const payload = {};
    if (nick) payload.nick = nick === "reset" ? null : nick;
    if (bio) payload.bio = bio === "reset" ? null : bio;

    async function toBase64(url) {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to download image");
      const type = response.headers.get("content-type") || "image/png";
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      return `data:${type};base64,${base64}`;
    }

    if (avatar_url) {
      payload.avatar = avatar_url === "reset" ? null : await toBase64(avatar_url);
    }
    if (banner_url) {
      payload.banner = banner_url === "reset" ? null : await toBase64(banner_url);
    }

    const discordRes = await fetch(`https://discord.com{guild_id}/members/@me`, {
      method: "PATCH",
      headers: {
        "Authorization": `Bot ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await discordRes.json();
    return res.status(discordRes.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
