import { useState } from "react";

function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
}

function toISODate(date) {
    if (!(date instanceof Date)) date = new Date(date);
    return date.toISOString();
}

export default function CreatePresidentForm({chapterName = null}) {
    const [form, setForm] = useState({
        username: "",
        password: "",
        email: "",
        phone: "",
        role: ""
    });
    const [touched, setTouched] = useState({});
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    function getDefaultPassword(username, phone) {
        const trimmedUsername = username.trim();
        const last4 = phone.replace(/\D/g, "").slice(-4);
        if (!trimmedUsername || last4.length < 4) return "";
        const namePart = trimmedUsername.charAt(0).toUpperCase() + trimmedUsername.slice(1);
        return `${namePart}@${last4}`;
    }

    function handleChange(field, value) {
        setForm(prev => {
            let newForm = { ...prev, [field]: value };
            if (field === "username" || field === "phone") {
                newForm.password = getDefaultPassword(
                    field === "username" ? value : prev.username,
                    field === "phone" ? value : prev.phone
                );
            }
            return newForm;
        });
        setTouched(prev => ({ ...prev, [field]: true }));
        setApiError("");
    }

    function isValid(field) {
        if (field === "username") {
            const trimmed = form.username.trim();
            return trimmed.length >= 3 && trimmed.length <= 50;
        }
        if (field === "password") return form.password.length >= 6;
        if (field === "email") {
            const trimmed = form.email.trim();
            return trimmed.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
        }
        if (field === "phone") return /^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""));
        if (field === "role") return !!form.role;
        return true;
    }

    function isFormValid() {
        return (
            isValid("username") &&
            isValid("password") &&
            isValid("email") &&
            isValid("phone") &&
            isValid("role")
        );
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setApiError("");
        setSuccessMessage("");
        if (!isFormValid()) {
            setTouched({
                username: true,
                password: true,
                email: true,
                phone: true,
                role: true
            });
            return;
        }
        setLoading(true);

        const trimmedUsername = form.username.trim();
        const trimmedEmail = form.email.trim();
        const phoneDigits = form.phone.replace(/\D/g, "");
        const generatedPassword = getDefaultPassword(trimmedUsername, phoneDigits);

        try {
            const now = new Date();
            const renewal = addMonths(now, 6);

            const createRes = await fetch(
                `${import.meta.env.VITE_BACKEND_SERVER}/admin/create-member`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: trimmedEmail,
                        password: generatedPassword,
                        username: trimmedUsername,
                        phone_number: `+91${phoneDigits}`,
                        role: form.role,
                        status: true,
                        membership_status: true,
                        chapter_name: chapterName ? chapterName : "",
                        join_date: toISODate(now),
                        renewal_date: toISODate(renewal)
                    })
                }
            );
            let createJson;
            try {
                createJson = await createRes.json();
            } catch {
                throw new Error("Failed to parse server response");
            }

            if (!createRes.ok) {
                const serverError = createJson && (createJson.error || createJson.message);
                if (createRes.status === 409) {
                    throw new Error(serverError || "Username or email is already registered.");
                }
                throw new Error(serverError || "Member creation failed");
            }

            const payload = {
                receiver: trimmedUsername,
                header: "Welcome to SIB Platform!",
                content: `Hello and welcome to the Sengunthar In Business family! Your account has been created successfully. You can now log in to access all features and participate in chapter activities. If you have any questions or need assistance, feel free to reach out to support.`
            };

            try {
                await fetch(
                    `${import.meta.env.VITE_BACKEND_SERVER}/notification/createnotificationwithoutsender`,
                    {
                        method: "POST",
                        credentials: "include",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(payload)
                    }
                );
            } catch (notifyErr) {
                // Optionally log notification error, but do not block user creation
                console.error("Notification error:", notifyErr);
            }
            setSuccessMessage(
                createJson?.emailSent === false
                    ? "Member created successfully, but the credentials email could not be sent."
                    : "Member created successfully!"
            );
            setTimeout(() => setSuccessMessage(""), 3500);
            setForm({
                username: "",
                password: "",
                email: "",
                phone: "",
                role: ""
            });
            setTouched({});
        } catch (err) {
            setApiError(err.message || "Unexpected error occurred");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full max-w-full mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 p-6 sm:p-8">
            <form noValidate onSubmit={handleSubmit}>
                <h1 className="text-2xl md:text-3xl font-bold text-center mb-1 text-gray-900 dark:text-gray-50">
                    Create New Member
                </h1>
                <div className="text-center text-gray-600 dark:text-gray-300 text-sm mb-6">
                    Fill in the details to register a new member
                </div>

                <div className="mb-3">
                    <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        Username <span className="text-red-500">*</span>
                    </label>
                    <input
                        className={`w-full rounded-lg border p-2.5 text-gray-800 dark:text-white dark:bg-gray-800 focus:outline-none transition-all duration-200
                        ${touched.username ? (isValid("username") ? "border-green-400" : "border-red-400") : "border-gray-300 dark:border-gray-700"}
                        `}
                        type="text"
                        maxLength={50}
                        autoFocus
                        autoComplete="off"
                        value={form.username}
                        onChange={e => handleChange("username", e.target.value)}
                        disabled={loading}
                    />
                    {touched.username && !isValid("username") && (
                        <p className="text-xs text-red-500 mt-1">Username must be between 3 and 50 characters.</p>
                    )}
                </div>

                <div className="mb-3">
                    <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        Email <span className="text-red-500">*</span>
                    </label>
                    <input
                        className={`w-full rounded-lg border p-2.5 text-gray-800 dark:text-white dark:bg-gray-800 focus:outline-none transition-all duration-200
                        ${touched.email ? (isValid("email") ? "border-green-400" : "border-red-400") : "border-gray-300 dark:border-gray-700"}
                    `}
                        type="email"
                        maxLength={100}
                        value={form.email}
                        onChange={e => handleChange("email", e.target.value)}
                        placeholder="example@email.com"
                        disabled={loading}
                    />
                    {touched.email && !isValid("email") && (
                        <p className="text-xs text-red-500 mt-1">Please enter a valid email address.</p>
                    )}
                </div>

                <div className="mb-3">
                    <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                        className={`w-full rounded-lg border p-2.5 text-gray-800 dark:text-white dark:bg-gray-800 focus:outline-none transition-all duration-200
                        ${touched.phone ? (isValid("phone") ? "border-green-400" : "border-red-400") : "border-gray-300 dark:border-gray-700"}
                    `}
                        type="text"
                        maxLength={14}
                        placeholder="9234567890"
                        value={form.phone}
                        onChange={e => handleChange("phone", e.target.value)}
                        disabled={loading}
                    />
                </div>

                <div className="mb-6">
                    <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        Role <span className="text-red-500">*</span>
                    </label>
                    <select
                        className={`w-full rounded-lg border p-2.5 text-gray-800 dark:text-white dark:bg-gray-800 focus:outline-none transition-all duration-200 cursor-pointer
                        ${touched.role ? (isValid("role") ? "border-green-400" : "border-red-400") : "border-gray-300 dark:border-gray-700"}
                    `}
                        value={form.role}
                        onChange={e => handleChange("role", e.target.value)}
                        disabled={loading}
                    >
                        <option value="">Select a role</option>
                        <option value="member">Member</option>
                        <option value="coordinator">Coordinator</option>
                        <option value="president">President</option>
                    </select>
                </div>

                <div className="mb-3">
                    <label className="block font-semibold text-gray-700 dark:text-gray-200 mb-1">
                        Password <span className="text-red-500">*</span>
                    </label>
                    <input
                        className={`w-full rounded-lg border p-2.5 text-gray-800 dark:text-white dark:bg-gray-800 focus:outline-none transition-all duration-200
                        ${touched.password ? (isValid("password") ? "border-green-400" : "border-red-400") : "border-gray-300 dark:border-gray-700"}
                    `}
                        type="text"
                        value={form.password}
                        onChange={e => handleChange("password", e.target.value)}
                        placeholder="Password"
                        readOnly
                        disabled
                    />
                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 pl-1">
                        Auto-generated: Name@[last4digits of phone]
                    </div>
                </div>

                <button
                    type="submit"
                    className="w-full rounded-lg py-2.5 bg-amber-400 hover:bg-amber-500 text-gray-900 font-bold text-lg transition-colors border border-amber-300 dark:bg-amber-300 dark:hover:bg-amber-400 dark:text-gray-900 dark:border-amber-500 shadow-sm disabled:bg-gray-200 disabled:text-gray-400"
                    disabled={loading || !chapterName}
                >
                    {loading ? "Creating..." : "Create Member"}
                </button>
                <div className="text-xs text-center text-gray-500 dark:text-gray-400 mt-4">
                    All fields are required
                </div>
                <div className="text-sm text-center text-gray-500 dark:text-gray-400 mt-4">
                    Note: User credentials will be sent to the user by the system.
                </div>
                {apiError && (
                    <div className="mt-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-center text-sm text-red-700 dark:text-red-300 font-semibold whitespace-pre-wrap">
                        {apiError}
                    </div>
                )}
                {successMessage && (
                    <div className="mt-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-center text-sm font-semibold">
                        {successMessage}
                    </div>
                )}
            </form>
        </div>
    );
}
