export const site = {
  telegramUsername: "sapfiofcl",
};

export function getTelegramLink() {
  const username = site.telegramUsername.replace(/^@/, "");

  return username
    ? `https://t.me/${username}`
    : "";
}