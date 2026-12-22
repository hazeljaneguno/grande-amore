
import "../styles/size.css";

export default function SizeSelector({
  prices,
  selectedSize,
  onSelect
}) {
  return (
    <div className="size-options">
      {Object.entries(prices).map(([size, price]) => (
        <button
          type="button"
          key={size}
          className={
            `size-button ${
              selectedSize === size ? "active" : ""
            }`
          }
          onClick={() => onSelect(size, price)}
        >
          <span>{size}</span>
          <strong>₱{price}</strong>
        </button>
      ))}
    </div>
  );
}
