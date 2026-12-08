export const config = {
  hasLauncher: Boolean(process.env.NEXT_PUBLIC_LAUNCHER_URL),
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, ""),
  launcherUrl: process.env.NEXT_PUBLIC_LAUNCHER_URL || process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/7sAgTFTTa",
  discordUrl: process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/7sAgTFTTa",
};
