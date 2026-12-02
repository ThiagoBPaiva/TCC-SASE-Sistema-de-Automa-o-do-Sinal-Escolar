// ============================================
// ELEMENTOS DO FORMULÁRIO
// ============================================

const form = document.querySelector("#user-update-form");

const emailInput = document.querySelector("#new-email");
const newPasswordInput = document.querySelector("#new-password");
const confirmPasswordInput = document.querySelector("#confirm-password");
const currentPasswordInput = document.querySelector("#current-password");

const feedback = document.querySelector("#form-feedback");
const saveButton = document.querySelector("#save-button");


// ============================================
// CONFIGURAÇÕES
// ============================================

const UPDATE_URL = "/auth/updateDateUser";


// ============================================
// FEEDBACK
// ============================================

function showFeedback(message, type) {
    feedback.textContent = message;
    feedback.className = `form-feedback ${type}`;
    feedback.hidden = false;
}

function hideFeedback() {
    feedback.textContent = "";
    feedback.className = "form-feedback";
    feedback.hidden = true;
}


// ============================================
// VALIDAÇÃO DOS CAMPOS
// ============================================

function validateForm() {

    const email = emailInput.value.trim();
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;
    const oldPassword = currentPasswordInput.value;

    if (!email) {
        showFeedback("Informe o novo e-mail.", "error");
        emailInput.focus();
        return false;
    }

    if (!emailInput.validity.valid) {
        showFeedback("Digite um endereço de e-mail válido.", "error");
        emailInput.focus();
        return false;
    }

    if (!newPassword) {
        showFeedback("Informe a nova senha.", "error");
        newPasswordInput.focus();
        return false;
    }

    if (!confirmPassword) {
        showFeedback("Confirme sua nova senha.", "error");
        confirmPasswordInput.focus();
        return false;
    }

    if (newPassword !== confirmPassword) {
        showFeedback(
            "A confirmação da nova senha não corresponde.",
            "error"
        );

        confirmPasswordInput.focus();
        return false;
    }

    if (!oldPassword) {
        showFeedback("Informe sua senha atual.", "error");
        currentPasswordInput.focus();
        return false;
    }

    return true;
}


// ============================================
// LEITURA DA RESPOSTA
// ============================================

async function readResponse(response) {

    const responseText = await response.text();

    if (!responseText) {
        return {};
    }

    try {
        return JSON.parse(responseText);

    } catch (error) {

        console.error(
            "Resposta inesperada do servidor:",
            responseText
        );

        return {
            rawResponse: responseText
        };
    }
}


// ============================================
// ENVIO DO FORMULÁRIO
// ============================================

form.addEventListener("submit", async (event) => {

    event.preventDefault();

    hideFeedback();

    if (!validateForm()) {
        return;
    }


    // ========================================
    // CAPTURA DOS DADOS
    // ========================================

    const oldPassword = currentPasswordInput.value;

    if (!oldPassword) {
        showFeedback("Informe sua senha atual.", "error");
        currentPasswordInput.focus();
        return;
    }

    const userData = {
        email: emailInput.value.trim(),
        password: newPasswordInput.value,
        oldPassword: oldPassword
    };


    // ========================================
    // ESTADO DO BOTÃO
    // ========================================

    saveButton.disabled = true;
    saveButton.textContent = "Salvando...";


    try {

        // ====================================
        // REQUISIÇÃO AUTENTICADA
        // ====================================

        const response = await authenticatedFetch(UPDATE_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(userData)

        });


        // ====================================
        // RESPOSTA DO BACKEND
        // ====================================

        const result = await readResponse(response);


        // ====================================
        // TRATAMENTO DE ERROS
        // ====================================

        if (
            !response.ok ||
            (result.code && result.code >= 400) ||
            result.error
        ) {

            const errorMessage =
                result.error ||
                result.message ||
                `Erro ao atualizar os dados. Código: ${response.status}`;

            showFeedback(errorMessage, "error");


            // Senha atual incorreta
            if (errorMessage.toLowerCase().includes("senha")) {

                currentPasswordInput.value = "";
                currentPasswordInput.focus();

            }

            console.error("Erro retornado pelo backend:", {
                status: response.status,
                response: result
            });

            return;
        }


        // ====================================
        // SUCESSO
        // ====================================

        showFeedback(
            result.message || "Dados atualizados com sucesso!",
            "success"
        );


        // Limpar campos
        emailInput.value = "";
        newPasswordInput.value = "";
        confirmPasswordInput.value = "";
        currentPasswordInput.value = "";


    } catch (error) {

        console.error("Erro ao atualizar usuário:", error);

        showFeedback(
            "Não foi possível estabelecer comunicação com o servidor.",
            "error"
        );

    } finally {

        saveButton.disabled = false;
        saveButton.textContent = "Salvar alterações";

    }

});
