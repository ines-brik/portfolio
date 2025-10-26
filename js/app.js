/*const resumeBtns = document.querySelectorAll(".resume-btn");
 
resumeBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {

      const resumeDetails = document.querySelectorAll('.resume-detail');

      // Retirer active de tous les boutons et contenus

      resumeBtns.forEach(btn => {
        btn.classList.remove("active");
      });

      // Activer le bouton cliqué
      btn.classList.add("active");

      resumeDetails.forEach(detail => {
        detail.classList.remove("active");
      });
      resumeDetails[idx].classList.add('active');

    });
});  */

const resumeBtns = document.querySelectorAll(".resume-btn");
const resumeDetails = document.querySelectorAll(".resume-detail");
const defaultImg = document.querySelector(".resume-default-img");

resumeBtns.forEach((btn, idx) => {
  btn.addEventListener("click", () => {

    // Boutons
    resumeBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    // Contenus
    resumeDetails.forEach(detail => detail.classList.remove("active"));
    resumeDetails[idx].classList.add("active");

    // ✅ Masquer l'image une fois qu'on clique
    defaultImg.style.display = "none";
  });
});



/* ---------- Popup / carrousel : script corrigé ---------- */

// éléments popup
const popup = document.getElementById("popup");
const closePopup = document.getElementById("closePopup");
const carousels = document.querySelectorAll(".carousel");

// éléments texte à l'intérieur de la popup (adaptable selon ton HTML)
const popupTitle = document.getElementById("popupTitle");      // <h3 id="popupTitle">
const popupDescEl = document.querySelector(".popupDesc") || document.getElementById("popupDesc");
const popupTechEl = document.getElementById("popupTech") || document.querySelector(".popup-tech");

// helper : ouvrir popup avec key du projet
function openProjectPopup(projectKey, card) {
  // masquer tous les carrousels
  carousels.forEach(c => c.style.display = "none");

  // afficher carrousel correspondant
  const selectedCarousel = document.querySelector(`.carousel[data-project="${projectKey}"]`);
  if (selectedCarousel) selectedCarousel.style.display = "flex";

  // titre : prends h1/h3 présent dans la carte (fallback = clé)
  const titleEl = card.querySelector("h1, h2, h3");
  const titleText = titleEl ? titleEl.textContent.trim() : projectKey;
  if (popupTitle) popupTitle.textContent = titleText;

  // description & technos : priorité -> attributs data -> élément .meta caché -> .public-desc -> fallback vide
  const dataDesc = card.getAttribute("data-popup-desc");
  const dataTech = card.getAttribute("data-popup-tech");

  let descText = "";
  let techText = "";

  if (dataDesc) descText = dataDesc;
  else {
    const metaDesc = card.querySelector(".meta .popup-desc");
    if (metaDesc) descText = metaDesc.textContent.trim();
    else {
      const publicDesc = card.querySelector(".public-desc, .project-info p");
      descText = publicDesc ? publicDesc.textContent.trim().slice(0, 280) : ""; // coupe un peu si c'est long
    }
  }

  if (dataTech) techText = dataTech;
  else {
    const metaTech = card.querySelector(".meta .popup-tech");
    techText = metaTech ? metaTech.textContent.trim() : "";
  }

  if (popupDescEl) popupDescEl.textContent = descText;
  if (popupTechEl) popupTechEl.innerHTML = techText ? `<strong>Technologies :</strong> ${techText}` : "";

  // afficher popup (et empêcher scroll page)
  popup.style.display = "flex";
  popup.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";

  // push state pour permettre la flèche retour du navigateur
  history.pushState({ popupOpen: true, project: projectKey }, "", `#${projectKey}`);
}

// attacher les handlers aux cartes
document.querySelectorAll(".project-card").forEach(card => {
  // On autorise plusieurs triggers : la carte entière, le bouton .open-popup, ou la video container .project-vidbox
  const triggers = Array.from(card.querySelectorAll(".open-popup, .project-vidbox"));
  // si pas de triggers explicitement trouvés, on écoute la carte entière
  if (triggers.length === 0) triggers.push(card);

  triggers.forEach(trigger => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const projectKey = card.getAttribute("data-project");
      if (!projectKey) {
        console.warn("La .project-card n'a pas d'attribut data-project !");
        return;
      }
      openProjectPopup(projectKey, card);
    });
  });
});

// fermeture via bouton
if (closePopup) {
  closePopup.addEventListener("click", () => {
    popup.style.display = "none";
    popup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    // revenir dans l'historique (si pushState a été appelé)
    if (history.state && history.state.popupOpen) history.back();
  });
}

// fermer si clic sur l'overlay (en dehors du contenu)
popup.addEventListener("click", (e) => {
  if (e.target === popup) {
    popup.style.display = "none";
    popup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (history.state && history.state.popupOpen) history.back();
  }
});

// gestion du popstate (flèche retour navigateur)
window.addEventListener("popstate", (e) => {
  // si on revient vers un état où le popup n'est plus ouvert, on le ferme
  if (!e.state || !e.state.popupOpen) {
    popup.style.display = "none";
    popup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  } else {
    // si on navigue vers un state avec popupOpen true, on peut (optionnel) rouvrir
    // openProjectPopup(e.state.project, document.querySelector(`.project-card[data-project="${e.state.project}"]`));
  }
});
