const PORTFOLIO_URL = "https://bogdanstanescu.com";

export const Footer = () => {
  return (
    <footer className="my-7">
      <p className="text-center text-sm text-gray-500">
        Crafted with{" "}
        <span role="img" aria-label="love">
          ❤️
        </span>{" "}
        by{" "}
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener"
          className="font-semibold text-gray-700 underline"
        >
          Bogdan Stanescu
        </a>
      </p>
    </footer>
  );
};
