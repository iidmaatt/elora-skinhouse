const supabaseClient = window.eloraSupabase;
const resetForm = document.querySelector("#reset-form");
const intro = document.querySelector("#reset-intro");
const message = document.querySelector("#reset-message");
const button = document.querySelector("#reset-button");
const backLink = document.querySelector("#reset-back");
let recoveryVerified = false;

function showError(text) {
  message.classList.remove("success");
  message.textContent = text;
}

function showForm() {
  recoveryVerified = true;
  intro.textContent = "Enter a new password for your Elora administrator account.";
  resetForm.hidden = false;
  message.textContent = "";
}

if (!supabaseClient) {
  intro.textContent = "The secure connection could not be started. Please reload this page.";
} else {
  supabaseClient.auth.onAuthStateChange((event, session) => {
    if (event === "PASSWORD_RECOVERY" && session) showForm();
  });

  supabaseClient.auth.getSession().then(({ data, error }) => {
    if (error) {
      intro.textContent = "This password reset link could not be verified. Request a new link and try again.";
      showError(error.message);
      return;
    }

    const hashParams = new URLSearchParams(window.location.hash.slice(1));
    const queryParams = new URLSearchParams(window.location.search);
    const recoveryType = hashParams.get("type") === "recovery" ||
      queryParams.get("type") === "recovery";

    if (data.session && recoveryType) {
      showForm();
    } else if (!recoveryVerified) {
      intro.textContent = "This password reset link is missing, expired, or has already been used. Request a new reset email.";
    }
  });
}

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient || !recoveryVerified) return;

  const password = document.querySelector("#new-password").value;
  const confirmation = document.querySelector("#confirm-password").value;

  if (password.length < 8) {
    showError("Your password must contain at least 8 characters.");
    return;
  }
  if (password !== confirmation) {
    showError("The passwords do not match.");
    document.querySelector("#confirm-password").focus();
    return;
  }

  button.disabled = true;
  button.textContent = "Saving…";

  const { error } = await supabaseClient.auth.updateUser({ password });

  if (error) {
    showError("Could not update your password: " + error.message);
    button.disabled = false;
    button.innerHTML = 'Save new password <span>↗</span>';
    return;
  }

  message.classList.add("success");
  message.textContent = "Your password has been updated. You can now sign in to the admin panel.";
  intro.textContent = "Password successfully changed.";
  resetForm.hidden = true;
  backLink.textContent = "Continue to admin sign in ↗";
  await supabaseClient.auth.signOut();
});
