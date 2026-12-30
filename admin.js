const supabaseClient = window.eloraSupabase;
const loginPanel = document.querySelector("#login-panel");
const dashboard = document.querySelector("#dashboard");
const loginForm = document.querySelector("#login-form");
const loginMessage = document.querySelector("#login-message");
const loginButton = document.querySelector("#login-button");
const dashboardMessage = document.querySelector("#dashboard-message");

function showLogin(message = "") {
  dashboard.hidden = true;
  loginPanel.hidden = false;
  loginMessage.textContent = message;
}

function showDashboard() {
  loginPanel.hidden = true;
  dashboard.hidden = false;
}

function setLoginBusy(isBusy) {
  loginButton.disabled = isBusy;
  loginButton.textContent = isBusy ? "Signing in…" : "Sign in ↗";
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-FI", {
    style: "currency",
    currency: "EUR"
  }).format(Number(value) || 0);
}

function safeImageUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value, window.location.href);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

async function verifyAdmin(user) {
  const { data, error } = await supabaseClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

async function loadProducts() {
  dashboardMessage.textContent = "Loading products from Supabase…";
  const { data, error } = await supabaseClient
    .from("products")
    .select("id, name, slug, category, price, image_url, stock_quantity, active")
    .order("name", { ascending: true });

  if (error) {
    dashboardMessage.textContent = "Could not load products: " + error.message;
    return;
  }

  const products = data || [];
  document.querySelector("#active-product-count").textContent =
    products.filter((product) => product.active).length;
  document.querySelector("#all-product-count").textContent = products.length;
  document.querySelector("#low-stock-count").textContent =
    products.filter((product) => Number(product.stock_quantity) <= 5).length;

  const tableBody = document.querySelector("#products-table-body");
  tableBody.replaceChildren();

  if (!products.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.className = "table-empty";
    cell.textContent = "No products found in the catalogue.";
    row.append(cell);
    tableBody.append(row);
  }

  products.forEach((product) => {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const productWrap = document.createElement("div");
    productWrap.className = "admin-product-name";

    const imageUrl = safeImageUrl(product.image_url);
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = "";
      image.loading = "lazy";
      productWrap.append(image);
    }

    const details = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = product.name;
    const slug = document.createElement("small");
    slug.textContent = product.slug;
    details.append(name, slug);
    productWrap.append(details);
    nameCell.append(productWrap);

    const priceCell = document.createElement("td");
    priceCell.textContent = formatPrice(product.price);

    const stockCell = document.createElement("td");
    stockCell.textContent = Number(product.stock_quantity) + " units";

    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = "status-pill" + (product.active ? "" : " inactive");
    status.textContent = product.active ? "Active" : "Hidden";
    statusCell.append(status);

    row.append(nameCell, priceCell, stockCell, statusCell);
    tableBody.append(row);
  });

  dashboardMessage.textContent = products.length + " products loaded from your Supabase database.";
}

async function enterDashboard(user) {
  const isAdmin = await verifyAdmin(user);
  if (!isAdmin) {
    await supabaseClient.auth.signOut();
    showLogin("This account does not have Elora administrator access.");
    return;
  }

  document.querySelector("#signed-in-as").textContent = "Signed in as " + user.email;
  showDashboard();
  await loadProducts();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  setLoginBusy(true);

  const email = document.querySelector("#admin-email").value.trim();
  const password = document.querySelector("#admin-password").value;

  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showLogin("Sign-in failed. Check your email and password, then try again.");
    setLoginBusy(false);
    return;
  }

  try {
    await enterDashboard(data.user);
  } catch (adminError) {
    console.error(adminError);
    await supabaseClient.auth.signOut();
    showLogin("Admin check failed: " + (adminError?.message || "Unknown error. Check the browser console."));
  }

  setLoginBusy(false);
});

document.querySelector("#sign-out-button").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    dashboardMessage.textContent = "Could not sign out: " + error.message;
    return;
  }
  loginForm.reset();
  showLogin("You have been signed out.");
});

document.querySelector("#refresh-products").addEventListener("click", loadProducts);

async function initialiseAdmin() {
  if (!supabaseClient) {
    showLogin("Supabase connection could not be started. Please refresh the page.");
    loginButton.disabled = true;
    return;
  }

  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
    showLogin("Could not check your session. Please refresh the page.");
    return;
  }

  if (data.session?.user) {
    try {
      await enterDashboard(data.session.user);
    } catch (adminError) {
      console.error(adminError);
      await supabaseClient.auth.signOut();
      showLogin("Admin check failed: " + (adminError?.message || "Unknown error. Check the browser console."));
    }
  }
}

initialiseAdmin();