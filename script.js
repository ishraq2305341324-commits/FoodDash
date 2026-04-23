var defaultDishes = {
  bangladeshi: [
    { id: "b1", name: "Kacchi Biryani", price: 280 },
    { id: "b2", name: "Hilsa Fish Curry", price: 320 },
    { id: "b3", name: "Beef Bhuna", price: 250 }
  ],
  indian: [
    { id: "i1", name: "Butter Chicken", price: 300 },
    { id: "i2", name: "Paneer Tikka", price: 260 },
    { id: "i3", name: "Dal Makhani", price: 200 }
  ],
  chinese: [
    { id: "c1", name: "Fried Rice", price: 180 },
    { id: "c2", name: "Chicken Manchurian", price: 220 },
    { id: "c3", name: "Beef Chow Mein", price: 240 }
  ],
  continental: [
    { id: "co1", name: "Grilled Chicken", price: 350 },
    { id: "co2", name: "Pasta Carbonara", price: 290 },
    { id: "co3", name: "Beef Steak", price: 480 }
  ]
};

var restaurantInfo = {
  bangladeshi: { label: "🇧🇩 Bangladeshi Kitchen", emoji: "🍛" },
  indian: { label: "🇮🇳 Indian Spice House", emoji: "🌶️" },
  chinese: { label: "🥡 Chinese Garden", emoji: "🥢" },
  continental: { label: "🍽️ Continental Corner", emoji: "🥩" }
};

var cart = [];

function loadDishes() {
  var saved = localStorage.getItem("fooddash_dishes");
  if (saved) {
    return JSON.parse(saved);
  }
  localStorage.setItem("fooddash_dishes", JSON.stringify(defaultDishes));
  return defaultDishes;
}

function saveDishes(dishes) {
  localStorage.setItem("fooddash_dishes", JSON.stringify(dishes));
}

function renderAll() {
  var dishes = loadDishes();
  var container = document.getElementById("restaurants-container");
  container.innerHTML = "";

  var restaurants = ["bangladeshi", "indian", "chinese", "continental"];

  restaurants.forEach(function(key) {
    var info = restaurantInfo[key];
    var list = dishes[key] || [];

    var block = document.createElement("div");
    block.className = "restaurant-block";

    var title = document.createElement("div");
    title.className = "restaurant-title";
    title.textContent = info.label;
    block.appendChild(title);

    var grid = document.createElement("div");
    grid.className = "dishes-grid";

    list.forEach(function(dish) {
      var card = document.createElement("div");
      card.className = "dish-card";

      card.innerHTML =
        '<div class="dish-emoji">' + info.emoji + '</div>' +
        '<div class="dish-name">' + dish.name + '</div>' +
        '<div class="dish-price">৳' + dish.price + '</div>' +
        '<div class="card-actions">' +
          '<button class="btn-add-cart" onclick="addToCart(\'' + dish.id + '\', \'' + key + '\')">+ Cart</button>' +
          '<button class="btn-edit" onclick="editDish(\'' + dish.id + '\', \'' + key + '\')">Edit</button>' +
          '<button class="btn-delete" onclick="deleteDish(\'' + dish.id + '\', \'' + key + '\')">Delete</button>' +
        '</div>';

      grid.appendChild(card);
    });

    block.appendChild(grid);
    container.appendChild(block);
  });
}

function addDish() {
  var restaurant = document.getElementById("add-restaurant").value;
  var name = document.getElementById("add-name").value.trim();
  var price = parseInt(document.getElementById("add-price").value);

  if (!name || !price || price < 1) {
    alert("Please enter a valid dish name and price.");
    return;
  }

  var dishes = loadDishes();
  var newId = restaurant[0] + Date.now();
  dishes[restaurant].push({ id: newId, name: name, price: price });
  saveDishes(dishes);

  document.getElementById("add-name").value = "";
  document.getElementById("add-price").value = "";

  renderAll();
}

function deleteDish(id, restaurant) {
  if (!confirm("Delete this dish?")) return;

  var dishes = loadDishes();
  dishes[restaurant] = dishes[restaurant].filter(function(d) {
    return d.id !== id;
  });
  saveDishes(dishes);
  renderAll();
}

function editDish(id, restaurant) {
  var dishes = loadDishes();
  var dish = dishes[restaurant].find(function(d) {
    return d.id === id;
  });

  if (!dish) return;

  var newName = prompt("Edit dish name:", dish.name);
  if (newName === null) return;
  newName = newName.trim();
  if (!newName) {
    alert("Name cannot be empty.");
    return;
  }

  var newPriceStr = prompt("Edit price:", dish.price);
  if (newPriceStr === null) return;
  var newPrice = parseInt(newPriceStr);
  if (!newPrice || newPrice < 1) {
    alert("Please enter a valid price.");
    return;
  }

  dish.name = newName;
  dish.price = newPrice;
  saveDishes(dishes);
  renderAll();
}

function addToCart(id, restaurant) {
  var dishes = loadDishes();
  var dish = dishes[restaurant].find(function(d) {
    return d.id === id;
  });
  if (!dish) return;

  var existing = cart.find(function(item) {
    return item.id === id;
  });

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: dish.id, name: dish.name, price: dish.price, qty: 1 });
  }

  updateCartUI();
}

function removeFromCart(id) {
  cart = cart.filter(function(item) {
    return item.id !== id;
  });
  updateCartUI();
}

function updateCartUI() {
  var count = 0;
  cart.forEach(function(item) {
    count += item.qty;
  });
  document.getElementById("cart-count").textContent = count;

  var itemsDiv = document.getElementById("cart-items");
  itemsDiv.innerHTML = "";

  if (cart.length === 0) {
    itemsDiv.innerHTML = '<div class="empty-cart">Your cart is empty 🛒</div>';
    document.getElementById("cart-total").textContent = "৳0";
    return;
  }

  var total = 0;
  cart.forEach(function(item) {
    total += item.price * item.qty;

    var row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML =
      '<div>' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        '<div style="font-size:13px;color:#888">x' + item.qty + '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:10px">' +
        '<div class="cart-item-price">৳' + (item.price * item.qty) + '</div>' +
        '<button class="btn-remove" onclick="removeFromCart(\'' + item.id + '\')">✕</button>' +
      '</div>';

    itemsDiv.appendChild(row);
  });

  document.getElementById("cart-total").textContent = "৳" + total;
}

function toggleCart() {
  var panel = document.getElementById("cart-panel");
  var overlay = document.getElementById("cart-overlay");
  panel.classList.toggle("open");
  overlay.classList.toggle("open");
}

function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  alert("🎉 Order placed successfully! Thank you for ordering from FoodDash!");
  cart = [];
  updateCartUI();
  toggleCart();
}

renderAll();
