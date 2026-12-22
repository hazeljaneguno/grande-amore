
/* ========================================
   GRANDE AMORE MENU
======================================== */

export const menu = [

  /* MILK TEA */

  {
    category: "Milk Tea",
    products: [
      "Cookies N Cream",
      "Wintermelon",
      "Taro",
      "Brown Sugar",
      "Okinawa",
      "Choco",
      "Matcha",
      "Red Velvet"
    ].map(name => ({
      name,
      prices: { S: 39, M: 49, L: 59 }
    }))
  },


  /* ICED COFFEE */

  {
    category: "Iced Coffee",
    products: [
      "Cappuccino",
      "Caramel Macchiato",
      "Spanish Latte",
      "Mocha",
      "Matcha Latte"
    ].map(name => ({
      name,
      prices: { M: 45, L: 55 }
    }))
  },


  /* MILKSHAKE */

  {
    category: "Milkshake",
    products: [
      "Taro",
      "Cookies N Cream",
      "Cappuccino",
      "Caramel Macchiato",
      "Fudge (Choco)",
      "Matcha"
    ].map(name => ({
      name,
      prices: { S: 45, M: 55, L: 65 }
    }))
  },


  /* PUFF SERIES */

  {
    category: "Puff Series",
    products: [
      "Taro Puff",
      "Okinawa Puff",
      "Matcha Puff",
      "Red Velvet Puff",
      "Wintermelon Puff"
    ].map(name => ({
      name,
      prices: { M: 55, L: 65 }
    }))
  },


  /* FRUIT SHAKE */

  {
    category: "Fruit Shake",
    products: [
      "Mango Graham",
      "Strawberry Mango",
      "Mango Oreo"
    ].map(name => ({
      name,
      prices: { S: 45, M: 55, L: 65 }
    }))
  },


  /* FRUIT SODA */

  {
    category: "Fruit Soda",
    products: [
      "Lychee",
      "Blueberry",
      "Strawberry",
      "Green Apple",
      "Mix Berries"
    ].map(name => ({
      name,
      prices: { M: 39, L: 49 }
    }))
  },


  /* SNACKS */

  {
    category: "Snacks",
    products: [
      {
        name: "Fries - BBQ",
        prices: { Regular: 25 }
      },
      {
        name: "Fries - Sour Cream",
        prices: { Regular: 25 }
      },
      {
        name: "Fries - Cheese",
        prices: { Regular: 25 }
      },
      {
        name: "Siomai",
        prices: { Regular: 30 }
      }
    ]
  }

];


/* ========================================
   ADD-ONS
======================================== */

export const addons = [
  {
    name: "Crystal",
    price: 10
  },
  {
    name: "Pearl",
    price: 10
  },
  {
    name: "Crushed Graham/Oreo",
    price: 10
  },
  {
    name: "Cream Puff",
    price: 10
  }
];


/* ========================================
   SIZE LABELS
======================================== */

export const sizeLabels = {
  S: "Small",
  M: "Medium",
  L: "Large",
  Regular: "Regular"
};
