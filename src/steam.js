const STEAM_API_URL = "https://proxy.cors.dev/https://store.steampowered.com/api";

async function request(endpoint) {
  const response = await fetch(`${STEAM_API_URL}${endpoint}`, {
    credentials: "omit",
  });

  if (!response.ok) {
    throw new Error("Steam request failed.");
  }

  return response.json();
}

let featuredCategoriesCache = null;

export async function getHotDeals() {
  const data = await getFeaturedCategories();
  const items = data.specials?.items ?? [];

  return items
    .filter(
      (item) =>
        item.discounted &&
        Number(item.discount_percent) >= 5 &&
        item.original_price &&
        item.final_price &&
        Number(item.final_price) < Number(item.original_price)
    )
    .map((item) => ({
      dealID: String(item.id),
      title: item.name,
      salePrice: (item.final_price / 100).toFixed(2),
      normalPrice: (item.original_price / 100).toFixed(2),
      savings: item.discount_percent,
      thumb: item.header_image,
      appID: item.id,
    }));
}

export async function searchGames(title) {
  const encodedTitle = encodeURIComponent(title);
  const data = await request(`/storesearch/?term=${encodedTitle}&cc=us&l=en`);

  return data.items ?? [];
}

export async function getGame(appId) {
  const data = await request(
    `/appdetails?appids=${encodeURIComponent(appId)}&cc=us&l=en`
  );

  return data[appId];
}

export async function getFeaturedCategories() {
  if (featuredCategoriesCache) {
    return featuredCategoriesCache;
  }

  const data = await request("/featuredcategories/?cc=us&l=en");

  featuredCategoriesCache = data;
  return data;
}
