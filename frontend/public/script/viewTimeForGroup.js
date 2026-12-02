const groupNameElement = document.querySelector("#group-name");
const activeGroupName = document.querySelector("#active-group-name");
const scheduleList = document.querySelector("#schedules-list");
const feedback = document.querySelector("#schedules-feedback");

const deleteGroupButton = document.querySelector("#delete-group")
    || document.querySelector("#delete-group-btn");

// ID do grupo recebido pela rota /auth/schedules/:id

const currentUrl = new URL(window.location.href);

const groupId =
    currentUrl.searchParams.get("id") ||
    currentUrl.pathname.split("/").filter(Boolean).at(-1);

console.log(groupId);

// URLs

const STATUS_URL = `http://127.0.0.1:3000/auth/schedules/get/${groupId}`;
const DELETE_GROUP_URL = "http://127.0.0.1:3000/auth/group/delete";
const DELETE_TIME_URL = "http://127.0.0.1:3000/auth/time/delete";


const GROUPS_URL = "http://127.0.0.1:3000/auth/allTime";

async function loadGroupInfo() {

    try {

        const response = await authenticatedFetch(GROUPS_URL, {
            method: "GET",
            // credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Não foi possível carregar os dados do grupo.");
        }

        const data = await response.json();

        const group = data.find(item =>
            String(item.id) === String(groupId)
        );

        if (!group) {
            throw new Error("Grupo não encontrado.");
        }

        groupNameElement.textContent = group.groupName;

        activeGroupName.textContent =
            group.activity === "on"
                ? "Este grupo está ativo."
                : "Este grupo está inativo.";

    } catch (error) {

        console.error("Erro ao carregar dados do grupo:", error);

        groupNameElement.textContent = "Grupo não encontrado";
        activeGroupName.textContent = "Não foi possível consultar o estado do grupo.";

    }

}

let schedules = [];

// ==========================================
// CONSULTA DOS HORÁRIOS
// ==========================================

async function loadSchedules() {

    try {

        if (!groupId) {
            throw new Error("ID do grupo não encontrado.");
        }

        const response = await authenticatedFetch(STATUS_URL, {
            method: "GET",
            // credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Não foi possível carregar os horários.");
        }

        // A resposta é diretamente um array

        const data = await response.json();

        schedules = data;

        renderSchedules();

    } catch (error) {

        console.error("Erro ao consultar horários:", error);

        feedback.textContent = error.message;

    }

}

// ==========================================
// FORMATAÇÃO DO HORÁRIO
// ==========================================

function formatTime(time) {

    const [hours, minutes] = time.split(":");

    return `${hours.padStart(2, "0")}:${minutes.padStart(2, "0")}`;

}

// ==========================================
// RENDERIZAÇÃO DOS HORÁRIOS
// ==========================================

function renderSchedules() {

    scheduleList.replaceChildren();

    if (schedules.length === 0) {

        feedback.textContent = "Nenhum horário cadastrado neste grupo.";

        return;

    }

    feedback.textContent = "";

    // Ordena os horários

    const orderedSchedules = [...schedules].sort((a, b) =>
        a.time.localeCompare(b.time)
    );

    orderedSchedules.forEach(schedule => {

        // Cria a linha

        const row = document.createElement("div");
        row.className = "schedule-item";

        // Horário

        const time = document.createElement("span");
        time.className = "schedule-time";
        time.textContent = formatTime(schedule.time);

        // Botão excluir

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-schedule";
        deleteButton.textContent = "Excluir";

        deleteButton.addEventListener("click", () => {
            deleteSchedule(schedule.id);
        });

        // Seta

        const arrow = document.createElement("span");
        arrow.className = "schedule-arrow";
        arrow.textContent = "›";

        // Adiciona os elementos à linha

        row.append(time, deleteButton, arrow);

        // Adiciona a linha à lista

        scheduleList.appendChild(row);

    });

}

// ==========================================
// EXCLUSÃO DO HORÁRIO
// ==========================================

async function deleteSchedule(id) {

    console.log("ID recebido para exclusão:", id);

    if (id === undefined || id === null || id === "") {
        console.error("ID inválido.");
        feedback.textContent = "ID do horário inválido.";
        return;
    }

    const confirmed = confirm(
        "Deseja realmente excluir este horário?"
    );

    if (!confirmed) return;

    const deleteButtons = scheduleList.querySelectorAll(".delete-schedule");

    deleteButtons.forEach(button => button.disabled = true);

    feedback.textContent = "Excluindo horário...";

    try {

        const bodyData = { id: id };

        console.log("Dados enviados:", bodyData);

        const response = await authenticatedFetch(DELETE_TIME_URL, {
            method: "DELETE",
            // credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bodyData)
        });

        const responseData = await response.text();

        console.log("Status HTTP:", response.status);
        console.log("Resposta do servidor:", responseData);

        if (!response.ok) {
            throw new Error(
                responseData || "Não foi possível excluir o horário."
            );
        }

        schedules = schedules.filter(schedule =>
            String(schedule.id) !== String(id)
        );

        renderSchedules();

        feedback.textContent = "Horário excluído com sucesso.";

    } catch (error) {

        console.error("Erro na exclusão:", error);

        feedback.textContent = error.message;

        deleteButtons.forEach(button => button.disabled = false);

    }

}

// ==========================================
// EXCLUSÃO DO GRUPO
// ==========================================

deleteGroupButton?.addEventListener("click", async () => {

    if (!groupId) {

        feedback.textContent = "ID do grupo não encontrado.";

        return;

    }

    const confirmed = confirm(
        "Deseja realmente excluir este grupo? Esta ação não poderá ser desfeita."
    );

    if (!confirmed) return;

    try {

        deleteGroupButton.disabled = true;

        feedback.textContent = "Excluindo grupo...";

        const response = await authenticatedFetch(DELETE_GROUP_URL, {
            method: "DELETE",
            // credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: groupId
            })
        });

        if (!response.ok) {
            throw new Error("Não foi possível excluir o grupo.");
        }

        feedback.textContent = "Grupo excluído com sucesso.";

        // Redireciona após a exclusão

        window.location.href = "/auth/groups";

    } catch (error) {

        console.error("Erro ao excluir grupo:", error);

        feedback.textContent = error.message;

        deleteGroupButton.disabled = false;

    }

});

// ==========================================
// INICIALIZAÇÃO
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    loadSchedules();
    loadGroupInfo();
});
