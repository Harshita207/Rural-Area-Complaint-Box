
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("complaintForm");

    if (!form) {
        console.error("Complaint form not found!");
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitButton = form.querySelector(
            'button[type="submit"]'
        );

        const complaint = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            village: document.getElementById("village").value.trim(),
            category: document.getElementById("category").value,
            title: document.getElementById("title").value.trim(),
            description: document.getElementById("description").value.trim()
        };

        if (
            !complaint.name ||
            !complaint.email ||
            !complaint.village ||
            !complaint.category ||
            !complaint.title ||
            !complaint.description
        ) {
            alert("Please fill in all required fields.");
            return;
        }

        try {
            submitButton.disabled = true;
            submitButton.textContent = "Submitting...";

            const response = await fetch(
                "http://localhost:5000/api/complaints",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(complaint)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to submit complaint."
                );
            }

            alert(
                result.message ||
                "Complaint submitted successfully!"
            );

            form.reset();

        } catch (error) {
            console.error("Error:", error);
            alert(
                "Unable to submit complaint. Please check whether your backend server is running."
            );
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Complaint";
        }
    });
});
