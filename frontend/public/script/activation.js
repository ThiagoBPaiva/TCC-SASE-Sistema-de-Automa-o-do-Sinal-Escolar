
const groupsList = document.querySelector("#groups-list");
const groupTemplate = document.querySelector("#group-template");

const warningNewGroup = document.querySelector("#warning-new-group");
const warningActiveGroup = document.querySelector("#warning-active-group");

const discardButton = document.querySelector("#discard-button");
const activateButton = document.querySelector("#activate-button");

const feedback = document.querySelector("#activation-feedback");

const STATUS_URL = "/auth/allTime";
const UPDATE_ACTIVITY_URL = "/auth/update/activityTime";


// ==========================================
// ESTADO DA APLICAÇÃO
// ==========================================

let groups = [];
let activeGroup = null;
let selectedGroup = null;


// ==========================================
// CONSULTA DOS GRUPOS
// ==========================================

async function loadGroups() {

    try {

        const response = await authenticatedFetch(STATUS_URL, {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Não foi possível carregar os grupos.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Formato de dados inválido.");
        }

        groups = data;

        // Identifica o grupo ativo através do activity
        activeGroup = groups.find(group =>
            group.activity === "on"
        ) || null;

        // Nenhum grupo será selecionado automaticamente
        selectedGroup = null;

        renderGroups();
        updateInterface();

    } catch (error) {

        console.error(error);

        groupsList.replaceChildren();

        feedback.textContent =
            "Não foi possível carregar os grupos.";

    }

}


// ==========================================
// CONSTRUÇÃO DO DOM
// ==========================================

function renderGroups() {

    groupsList.replaceChildren();

    groups.forEach(group => {

        const clone = groupTemplate.content.cloneNode(true);

        const card = clone.querySelector(".group-card");
        const radio = clone.querySelector("input[type='radio']");
        const groupName = clone.querySelector(".group-name");
        const groupTitle = clone.querySelector(".group-title");

        // Nome do grupo
        groupName.textContent = group.groupName;

        // Identificação do grupo
        radio.value = group.id;
        radio.dataset.groupId = group.id;

        // Identifica o grupo ativo
        if (group.activity === "on") {

            const badge = document.createElement("span");

            badge.className = "active-badge";
            badge.textContent = "Ativo agora";

            groupTitle.appendChild(badge);

        }

        // Seleção atual
        const isSelected =
            selectedGroup !== null &&
            String(selectedGroup.id) === String(group.id);

        radio.checked = isSelected;

        if (isSelected) {
            card.classList.add("selected");
        } else {
            card.classList.remove("selected");
        }

        // Evento de seleção
        radio.addEventListener("change", () => {

            selectedGroup = group;

            feedback.textContent = "";

            renderGroups();
            updateInterface();

        });

        groupsList.appendChild(clone);

    });

}


// ==========================================
// ATUALIZAÇÃO DA INTERFACE
// ==========================================

function updateInterface() {

    // Não há grupos cadastrados
    if (groups.length === 0) {

        warningNewGroup.textContent = "nenhum grupo";
        warningActiveGroup.textContent = "nenhum grupo";

        activateButton.textContent = "Nenhum grupo disponível";
        activateButton.disabled = true;

        discardButton.disabled = true;

        return;
    }

    discardButton.disabled = false;

    // Identifica o grupo ativo
    if (!activeGroup) {

        warningActiveGroup.textContent = "nenhum grupo ativo";

    } else {

        warningActiveGroup.textContent =
            activeGroup.groupName;

    }

    // Nenhuma seleção
    if (!selectedGroup) {

        warningNewGroup.textContent = "nenhum grupo selecionado";

        activateButton.textContent = "Selecione um grupo";
        activateButton.disabled = true;

        return;
    }

    warningNewGroup.textContent = selectedGroup.groupName;

    // Verifica se o grupo selecionado já está ativo
    const isActive =
        String(selectedGroup.id) === String(activeGroup?.id);

    activateButton.textContent =
        `Ativar grupo ${selectedGroup.groupName}`;

    activateButton.disabled = isActive;

}


// ==========================================
// DESCARTAR SELEÇÃO
// ==========================================

discardButton.addEventListener("click", () => {

    selectedGroup = null;

    feedback.textContent =
        "Seleção descartada.";

    renderGroups();
    updateInterface();

});


// ==========================================
// ATIVAÇÃO DEFINITIVA DO GRUPO
// ==========================================

activateButton.addEventListener("click", async () => {

    if (!selectedGroup) return;

    // Impede ativar novamente o grupo que já está ativo
    if (
        activeGroup &&
        String(selectedGroup.id) === String(activeGroup.id)
    ) {
        return;
    }

    const confirmed = confirm(
        `Deseja ativar o grupo ${selectedGroup.groupName}?`
    );

    if (!confirmed) return;

    try {

        activateButton.disabled = true;
        discardButton.disabled = true;

        feedback.textContent = "Ativando grupo...";

        const response = await authenticatedFetch(UPDATE_ACTIVITY_URL, {
            method: "POST",
            // credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: selectedGroup.id,
                activity: "on"
            })
        });

        if (!response.ok) {

            throw new Error(
                "Não foi possível ativar o grupo."
            );

        }

        // Busca novamente os grupos no banco
        await loadGroups();

        feedback.textContent =
            "Grupo ativado com sucesso.";

    } catch (error) {

        console.error(error);

        feedback.textContent =
            "Erro ao ativar o grupo. Tente novamente.";

        updateInterface();

    } finally {

        discardButton.disabled = groups.length === 0;

    }

});


// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener("DOMContentLoaded", loadGroups);
