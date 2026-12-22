import { sizeLabels } from "../data/menu.js";
import "../styles/size.css";

export default function SizeSelector({
  prices = {},
  selectedSize = "",
  onSelect,
  disabled = false
}) {

  const availableSizes = Object.entries(prices);

  if (availableSizes.length === 0) {
    return (
      <div className="size-empty">
        Select a product first.
      </div>
    );
  }

  return (
    <div
      className="size-options"
      role="group"
      aria-label="Product size"
    >

      {availableSizes.map(([size, price]) => (

        <button
          type="button"
          key={size}
          disabled={disabled}
          aria-pressed={selectedSize === size}
          className={`size-button ${
            selectedSize === size ? "active" : ""
          }`}
          onClick={() => onSelect(size, price)}
        >

          <span className="size-letter">
            {size}
          </span>

          {size !== "Regular" && (
            <small className="size-label">
              {sizeLabels[size] || size}
            </small>
          )}

          <strong className="size-price">
            ₱{price.toLocaleString("en-PH")}
          </strong>

        </button>

      ))}

    </div>
  );
}