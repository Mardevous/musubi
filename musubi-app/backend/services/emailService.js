import { createTransporter } from "../config/mailer.js";

export async function sendTestEmail() {

    const transporter = createTransporter();

    const info = await transporter.sendMail({

        from: process.env.MAIL_FROM,

        to: "camille@example.com",

        subject: "Premier mail Musubi",

        text: "Le service d'envoi de mails fonctionne !",

        html: `
            <h1>Bienvenue sur Musubi</h1>
            <p>Notre service d'envoi de mails fonctionne !</p>
        `

    });

    console.log("Mail envoyé :", info.messageId);

    return info;
}

export async function sendActivationEmail(email, token) {

    const transporter = createTransporter();

    const activationLink = accountLink("/activate-account", token);

    const info = await transporter.sendMail({

        from: process.env.MAIL_FROM,

        to: email,

        subject: "Bienvenue sur Musubi - Activez votre compte",

        text: `
            Bienvenue sur Musubi !

            Créez votre mot de passe en suivant ce lien :

            ${activationLink}

            Ce lien est valable pendant 24 heures.
        `,

        html: `
            <div style="
                background-color: #F8F5F0;
                padding: 40px;
                font-family: Arial, sans-serif;
                color: #541342;
            ">

                <h1 style="color: #C51612;">
                    musubi.
                </h1>

                <h2>La distance n'efface pas les liens.</h2>

                <p>Bienvenue sur Musubi !</p>

                <p>
                    Pour finaliser votre inscription,
                    créez votre mot de passe.
                </p>

                <a href="${activationLink}"
                    style="
                        display: inline-block;
                        background-color: #C51612;
                        color: #FFFFFF;
                        padding: 15px 25px;
                        text-decoration: none;
                        border-radius: 8px;
                    ">
                    Créer mon mot de passe
                </a>

                <p>
                    Ce lien est valable pendant 24 heures
                    et ne peut être utilisé qu'une seule fois.
                </p>

                <hr>

                <p>Deux personnes. Un même fil.</p>

                <small>
                    Si vous n'êtes pas à l'origine de cette
                    inscription, ignorez ce message.
                </small>

            </div>
        `
    });

    return info;
}

function accountLink(path, token) {
    const url = new URL(path, process.env.CLIENT_URL || "http://localhost:5173");
    url.searchParams.set("token", token);
    return url.href;
}

export async function sendPasswordResetEmail(email, token) {
    return createTransporter().sendMail({
        from: process.env.MAIL_FROM,
        to: email,
        subject: "Musubi - Réinitialisez votre mot de passe",
        text: [
            "Pour choisir un nouveau mot de passe, ouvrez ce lien valable 30 minutes :",
            accountLink("/reset-password", token),
            "Si vous n'êtes pas à l'origine de cette demande, ignorez ce message."
        ].join("\n\n")
    });
}
