import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useParams,
} from "react-router";
import {
  getFeaturedCategories,
  getGame,
  getHotDeals,
  searchGames,
} from "./steam";
import "./App.css";

function HomePage() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getHotDeals()
      .then((data) => {
        setDeals(data);
      })
      .catch(() => {
        setError("We could not load the latest deals.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section>
      <p>Hot deals</p>

      <h1>Find your next PC game deal.</h1>

      <p>
        Search current prices, compare discounts, and discover games worth
        adding to your library.
      </p>

      {loading && <p>Loading deals...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && deals.length === 0 && (
        <p>No discounted deals found right now.</p>
      )}

      {!loading && !error && deals.length > 0 && (
        <div className="deal-grid">
          {deals.map((deal) => (
            <Link
              className="deal-card"
              key={deal.dealID}
              to={`/deal/${deal.appID}`}
            >
              <img src={deal.thumb} alt={deal.title} />
              <h2>{deal.title}</h2>
              <p>Sale price: ${deal.salePrice}</p>
              <p>Original price: ${deal.normalPrice}</p>
              <p>{Math.round(Number(deal.savings))}% off</p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const results = await searchGames(query);
      setGames(results);
    } catch {
      setError("We could not complete that search.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <p>Search the Steam catalog</p>
      <h1>Find a game.</h1>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Try Portal, Hades, or Skyrim"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />

        <button type="submit">Search</button>
      </form>

      {loading && <p>Searching...</p>}
      {error && <p>{error}</p>}

      <div className="search-results">
        {games.map((game) => (
          <Link className="search-card" key={game.id} to={`/deal/${game.id}`}>
            <img src={game.tiny_image} alt={game.name} />
            <h2>{game.name}</h2>
            {game.price ? (
              <p>${(game.price.final / 100).toFixed(2)}</p>
            ) : (
              <p>Price unavailable</p>
            )}
          </Link>
        ))}
  
      </div>
    </section>
  );
}

function CategoryPage() {
  const [featured, setFeatured] = useState({});
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getFeaturedCategories()
      .then((data) => {
        setFeatured(data);
      })
      .catch(() => {
        setError("We could not load the categories.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  function normalizeItem(item) {
    const finalCents = item.final_price ?? item.price?.final;
    const originalCents = item.original_price ?? item.price?.initial;

    if (!item.id || !item.name) {
      return null;
    }

    const calculatedDiscount =
      originalCents && finalCents
        ? Math.round((1 - finalCents / originalCents) * 100)
        : 0;

    return {
      id: item.id,
      name: item.name,
      image: item.header_image || item.tiny_image,
      finalPrice: finalCents ? finalCents / 100 : null,
      discount: Number(item.discount_percent ?? calculatedDiscount),
    };
  }

  const specials = (featured.specials?.items ?? [])
    .map(normalizeItem)
    .filter(Boolean);

  const topSellers = (featured.top_sellers?.items ?? [])
    .map(normalizeItem)
    .filter(Boolean);

  const newReleases = (featured.new_releases?.items ?? [])
    .map(normalizeItem)
    .filter(Boolean);

  const allFeatured = Array.from(
    new Map(
      [...specials, ...topSellers, ...newReleases].map((item) => [
        item.id,
        item,
      ])
    ).values()
  );

  const categoryData = {
    all: allFeatured,
    discounts: allFeatured.filter((item) => item.discount >= 25),
    budget: allFeatured.filter(
      (item) => item.finalPrice !== null && item.finalPrice <= 10
    ),
    top_sellers: topSellers,
    new_releases: newReleases,
  };

  const categoryOptions = [
    {
      id: "all",
      title: "All Featured",
      description: "Browse the latest Steam highlights.",
    },
    {
      id: "discounts",
      title: "Big Discounts",
      description: "Games with at least 25% off.",
    },
    {
      id: "budget",
      title: "Under $10",
      description: "Affordable games for your library.",
    },
    {
      id: "top_sellers",
      title: "Top Sellers",
      description: "Popular games players are buying.",
    },
    {
      id: "new_releases",
      title: "New Releases",
      description: "Recently released games.",
    },
  ];

  const visibleItems = categoryData[selectedCategory] ?? [];
  const selectedTitle = categoryOptions.find(
    (category) => category.id === selectedCategory
  )?.title;

  return (
    <section>
      <p>Explore the store</p>
      <h1>Browse categories.</h1>

      {loading && <p>Loading categories...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && (
        <>
          <div className="category-grid">
            {categoryOptions.map((category) => (
              <button
                className={`category-tile ${
                  selectedCategory === category.id ? "active" : ""
                }`}
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
              >
                <strong>{category.title}</strong>
                <span>{category.description}</span>
              </button>
            ))}
          </div>

          <h2 className="category-heading">{selectedTitle}</h2>

          <div className="deal-grid">
            {visibleItems.map((item) => (
              <Link className="deal-card" key={item.id} to={`/deal/${item.id}`}>
                <img src={item.image} alt={item.name} />
                <h2>{item.name}</h2>

                {item.finalPrice !== null && (
                  <p>${item.finalPrice.toFixed(2)}</p>
                )}

                {item.discount > 0 && <p>{item.discount}% off</p>}
              </Link>
            ))}
          </div>

          {visibleItems.length === 0 && (
            <p>No games were found in this category right now.</p>
          )}
        </>
      )}
    </section>
  );
}

function DealDetailsPage() {
  const { appId } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getGame(appId)
      .then((data) => {
        setGame(data);
      })
      .catch(() => {
        setError("We could not load this game.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [appId]);

  if (loading) {
    return (
      <section>
        <p>Loading game details...</p>
      </section>
    );
  }

  if (error || !game?.success) {
    return (
      <section>
        <p>{error || "Game details are unavailable."}</p>
      </section>
    );
  }

  const details = game.data;
  const price = details.price_overview;

  return (
    <section>
      <p>Game details</p>

      <h1>{details.name}</h1>

      <img
        className="detail-image"
        src={details.header_image}
        alt={details.name}
      />

      {price ? (
        <>
          <p>Current price: ${(price.final / 100).toFixed(2)}</p>
          <p>Original price: ${(price.initial / 100).toFixed(2)}</p>
          <p>{price.discount_percent}% off</p>
        </>
      ) : (
        <p>Price information is unavailable.</p>
      )}

      <p>{details.short_description}</p>

      <a
        className="steam-button"
        href={`https://store.steampowered.com/app/${appId}`}
        target="_blank"
        rel="noreferrer"
      >
        View on Steam
      </a>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <header>
        <h2>StealaDeal</h2>

        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/search">Search</NavLink>
          <NavLink to="/category">Category</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/category" element={<CategoryPage />} />
          <Route path="/deal/:appId" element={<DealDetailsPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
