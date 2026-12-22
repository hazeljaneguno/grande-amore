
import { useState, useEffect, useRef } from "react";

import {
  ChevronDown,
  Check,
  Search,
  CupSoda
} from "lucide-react";

import "./CustomSelect.css";

export default function CustomSelect({
  options = [],
  value,
  onChange,
  placeholder = "Select product",
  category = "Products"
}) {

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(
      search.toLowerCase()
    )
  );

  /* CLOSE WHEN CLICKING OUTSIDE */

  useEffect(() => {

    function handleOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
        setSearch("");
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutside
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutside
      );
    };

  }, []);

  /* FOCUS SEARCH */

  useEffect(() => {
    if (open) {
      searchRef.current?.focus();
    }
  }, [open]);

  /* SELECT OPTION */

  function selectOption(option) {
    onChange(option);
    setOpen(false);
    setSearch("");
  }

  return (
    <div
      className="custom-select"
      ref={dropdownRef}
      onKeyDown={event => {
        if (event.key === "Escape") {
          setOpen(false);
          setSearch("");
        }
      }}
    >

      {/* SELECT BUTTON */}

      <button
        type="button"
        className={`select-trigger ${open ? "open" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen(previous => !previous)}
      >

        <CupSoda
          size={19}
          className="select-icon"
        />

        <span className={value ? "" : "placeholder"}>
          {value || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`select-arrow ${open ? "rotate" : ""}`}
        />

      </button>

      {/* DROPDOWN */}

      {open && (
        <div className="select-dropdown">

          <div className="select-search">

            <Search size={17} />

            <input
              ref={searchRef}
              type="text"
              placeholder="Search product..."
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

          </div>

          <div className="select-category">
            {category}
          </div>

          <div className="select-options">

            {filteredOptions.map(option => (

              <button
                type="button"
                key={option}
                className={`select-option ${
                  value === option ? "selected" : ""
                }`}
                aria-pressed={value === option}
                onClick={() => selectOption(option)}
              >

                <span>{option}</span>

                {value === option && (
                  <Check size={17} />
                )}

              </button>

            ))}

            {filteredOptions.length === 0 && (
              <div className="select-empty">
                No products found.
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
