class ContactMessage {
    constructor(name, email, message, agreement) {
        this.name = name;
        this.email = email;
        this.message = message;
        this.agreement = agreement;
    }

    printFormatted() {
        console.log("----- Новое сообщение -----");
        console.log(`Имя: ${this.name}`);
        console.log(`Email: ${this.email}`);
        console.log(`Сообщение: ${this.message}`);
        console.log(`Согласие на обработку данных: ${this.agreement ? "Да" : "Нет"}`);
        console.log("---------------------------");
    }
}

const contactForm = document.querySelector("#contact-form");

if (contactForm) {
    const fields = {
        name: document.querySelector("#name"),
        email: document.querySelector("#email"),
        message: document.querySelector("#message"),
        agreement: document.querySelector('input[name="agreement"]')
    };

    const hints = {
        name: document.querySelector("#name-hint"),
        email: document.querySelector("#email-hint"),
        message: document.querySelector("#message-hint"),
        agreement: document.querySelector("#agreement-hint")
    };

    const formStatus = document.querySelector("#form-status");

    function validateField(fieldName) {
        const field = fields[fieldName];
        let error = "";

        if (fieldName === "name" && !field.value.trim()) {
            error = "Введите имя.";
        } else if (fieldName === "email") {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!field.value.trim()) error = "Введите электронную почту.";
            else if (!emailPattern.test(field.value.trim())) error = "Введите корректный email.";
        } else if (fieldName === "message" && !field.value.trim()) {
            error = "Введите сообщение.";
        } else if (fieldName === "agreement" && !field.checked) {
            error = "Необходимо согласиться на обработку данных.";
        }

        hints[fieldName].textContent = error || (fieldName === "agreement" ? "" : "Заполнено.");
        field.classList.toggle("invalid-field", Boolean(error));
        return !error;
    }

    ["name", "email", "message"].forEach((fieldName) => {
        fields[fieldName].addEventListener("input", () => validateField(fieldName));
    });
    fields.agreement.addEventListener("change", () => validateField("agreement"));

    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        const isValid = Object.keys(fields).map(validateField).every(Boolean);

        if (!isValid) {
            formStatus.textContent = "Пожалуйста, исправьте ошибки в форме.";
            return;
        }

        const contactMessage = new ContactMessage(
            fields.name.value.trim(),
            fields.email.value.trim(),
            fields.message.value.trim(),
            fields.agreement.checked
        );
        contactMessage.printFormatted();

        formStatus.textContent = "Отправка...";
        try {
            const response = await fetch("http://localhost:8000/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(contactMessage)
            });

            if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
            const result = await response.json();
            formStatus.textContent = result.data?.message || "Данные успешно отправлены.";
            contactForm.reset();
            Object.values(hints).forEach((hint) => hint.textContent = "");
            Object.values(fields).forEach((field) => field.classList.remove("invalid-field"));
        } catch (error) {
            console.error("Не удалось отправить форму:", error);
            formStatus.textContent = "Не удалось отправить данные. Проверьте, запущен ли сервер.";
        }
    });
}
