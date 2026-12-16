import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./supabase-config.js";

const $ = (id) => document.getElementById(id);
const message = $("message");
const authView = $("auth-view");
const spaceView = $("space-view");
let isSignup = false;

function showMessage(text, isError = false) {
  message.textContent = text;
  message.classList.remove("hidden");
  message.style.background = isError ? "#fff0ed" : "#f0f4f0";
}
function hideMessage() { message.classList.add("hidden"); }

if (!SUPABASE_URL || !SUPABASE_ANON_KEY ||
    SUPABASE_URL.includes("VOTRE_PROJET") || SUPABASE_ANON_KEY.includes("VOTRE_CLE")) {
  showMessage("Configuration manquante : renseignez l’URL Supabase et la clé publique anon dans supabase-config.js.", true);
  $("submit").disabled = true;
  $("toggle").disabled = true;
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  $("toggle").addEventListener("click", () => {
    isSignup = !isSignup;
    $("heading").textContent = isSignup ? "Créer un compte" : "Bienvenue";
    $("intro").textContent = isSignup ? "Créez votre accès personnel à SLOW IA." : "Connectez-vous pour retrouver votre espace personnel.";
    $("submit").textContent = isSignup ? "Créer mon compte" : "Se connecter";
    $("toggle").textContent = isSignup ? "J’ai déjà un compte" : "Créer un compte";
    $("password").setAttribute("autocomplete", isSignup ? "new-password" : "current-password");
    hideMessage();
  });

  $("auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();
    const button = $("submit");
    button.disabled = true;
    const email = $("email").value.trim();
    const password = $("password").value;
    try {
      const result = isSignup
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (isSignup && !result.data.session) {
        showMessage("Compte créé. Consultez votre boîte e-mail pour confirmer votre adresse avant de vous connecter.");
      } else {
        showMessage(isSignup ? "Compte créé avec succès." : "Connexion réussie.");
      }
    } catch (error) {
      showMessage(error.message || "Une erreur est survenue.", true);
    } finally {
      button.disabled = false;
    }
  });

  $("logout").addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showMessage(error.message, true);
  });

  async function renderSession(session) {
    hideMessage();
    if (!session) {
      authView.classList.remove("hidden");
      spaceView.classList.add("hidden");
      return;
    }
    authView.classList.add("hidden");
    spaceView.classList.remove("hidden");
    $("user-email").textContent = session.user.email || "Adresse non disponible";
    $("profile-status").textContent = "Votre compte est actif. Les préférences personnelles seront disponibles ici.";
    const { error } = await supabase.from("profiles").upsert(
      { id: session.user.id },
      { onConflict: "id", ignoreDuplicates: true }
    );
    if (error) $("profile-status").textContent = "Compte connecté. Le profil sera initialisé après application de la migration SQL.";
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    renderSession(session);
  });
  supabase.auth.getSession().then(({ data, error }) => {
    if (error) showMessage(error.message, true);
    renderSession(data.session);
  });
}