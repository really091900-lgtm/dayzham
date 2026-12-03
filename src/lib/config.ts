export const config = {
  authApi: process.env.NEXT_PUBLIC_AUTH_API_URL || "",
  paymentsApi: process.env.NEXT_PUBLIC_PAYMENTS_API_URL || "",
  launcherUrl: process.env.NEXT_PUBLIC_LAUNCHER_URL || process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/",
  discordUrl: process.env.NEXT_PUBLIC_DISCORD_URL || "https://discord.gg/",
};
