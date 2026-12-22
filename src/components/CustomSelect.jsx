
import {
  useState,
  useEffect,
  useRef,
  useId
} from "react";

import {
  ChevronDown,
  Check,
  Search,
  CupSoda,
  Coffee,
  Milk,
  Citrus,
  GlassWater,
  Sandwich,
  X
} from "lucide-react";

import "./CustomSelect.css";


/* ========================================
   CATEGORY ICONS
======================================== */

const categoryIcons = {
  "Milk Tea": CupSoda,
  "Iced Coffee": Coffee,
  "Milkshake": Milk,
  "Puff Series": CupSoda,
  "Fruit Shake": Citrus,
  "Fruit Soda": GlassWater,
  "Snacks": Sandwich
};


/* ========================================
   CUSTOM SELECT COMPONENT
======================================== */

export default function CustomSelect({
  options = [],
  value = "",
  onChange,
  placeholder = "Select product",
  category = "Products"
}) {

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const triggerRef = useRef(null);

  const dropdownId = useId();

  const Icon = categoryIcons[category] || CupSoda;


  /* ========================================
     NORMALIZE PRODUCTS
  ======================================== */

  const normalizedOptions = options
    .map(option =>
      typeof option === "string"
        ? option
        : option?.name
    )
    .filter(name => typeof name === "string");

  const filteredOptions = normalizedOptions.filter(
    option =>
      option.toLowerCase().includes(
        search.trim().toLowerCase()
      )
  );


  /* ========================================
     CLOSE WHEN CLICKING OUTSIDE
  ======================================== */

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


  /* ========================================
     FOCUS SEARCH ON DESKTOP ONLY
  ======================================== */

  useEffect(() => {

    if (
      open &&
      window.matchMedia(
        "(hover: hover) and (pointer: fine)"
      ).matches
    ) {
      searchRef.current?.focus();
    }

  }, [open]);


  /* ========================================
     DROPDOWN FUNCTIONS
  ======================================== */

  function closeDropdown(restoreFocus = false) {

    setOpen(false);
    setSearch("");

    if (restoreFocus) {
      triggerRef.current?.focus();
    }

  }

  function toggleDropdown() {

    if (open) {
      closeDropdown();
    } else {
      setSearch("");
      setOpen(true);
    }

  }

  function selectOption(option) {

    onChange(option);
    closeDropdown(true);

  }


  /* ========================================
     KEYBOARD SUPPORT
  ======================================== */

  function handleKeyDown(event) {

    if (event.key === "Escape" && open) {

      event.preventDefault();
      closeDropdown(true);

    }

  }


  /* ========================================
     USER INTERFACE
  ======================================== */

  return (

    <div
      className="custom-select"
      ref={dropdownRef}
      onKeyDown={handleKeyDown}
    >

      {/* SELECT TRIGGER */}

      <button
        ref={triggerRef}
        type="button"
        className={`select-trigger ${
          open ? "open" : ""
        }`}
        aria-expanded={open}
        aria-controls={open ? dropdownId : undefined}
        aria-label={`Product: ${value || placeholder}`}
        onClick={toggleDropdown}
      >

        <Icon
          size={20}
          strokeWidth={1.8}
          className="select-icon"
        />

        <span className={value ? "" : "placeholder"}>
          {value || placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`select-arrow ${
            open ? "rotate" : ""
          }`}
        />

      </button>


      {/* DROPDOWN MENU */}

      {open && (

        <div
          className="select-dropdown"
          id={dropdownId}
        >

          {/* SEARCH */}

          <div className="select-search">

            <Search size={17} />

            <input
              ref={searchRef}
              type="search"
              aria-label="Search products"
              placeholder="Search product..."
              value={search}
              autoComplete="off"
              onChange={event =>
                setSearch(event.target.value)
              }
            />

            {search && (

              <button
                type="button"
                className="select-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  searchRef.current?.focus();
                }}
              >
                <X size={16} />
              </button>

            )}

          </div>


          {/* CATEGORY */}

          <div className="select-category">

            <span>{category}</span>

            <span>
              {filteredOptions.length} products
            </span>

          </div>


          {/* PRODUCT OPTIONS */}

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


            {/* EMPTY RESULT */}

            {filteredOptions.length === 0 && (

              <div className="select-empty">

                <Search size={25} />

                <strong>No products found</strong>

                <p>Try searching another product.</p>

              </div>

            )}

          </div>

        </div>

      )}

    </div>

  );

}
